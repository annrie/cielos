<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

type Side = 'night' | 'day'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
}>()

// 裏返しの長さ。引く・盤が滑り出る → 真横まで → ひと呼吸 → 裏まで → 戻る。
// 短くするとレコードに見えなくなるので、縮めない
const TURN_MS = 3400

const root = document.documentElement

// 表示する面はサイトの明暗(html.dark)だけで決める。
// ヘッダーの切り替え・OS の設定変更・裏返しボタンのどれでも、同じ道筋で裏返る
const wantedSide = (): Side => root.classList.contains('dark') ? 'night' : 'day'

const side = ref<Side>(wantedSide())
const isTurning = ref(false)
const isReady = ref(false)

const tableEl = ref<HTMLElement>()
const recordEl = ref<HTMLElement>()
const discEl = ref<HTMLElement>()
const jacketEl = ref<HTMLElement>()
const nightLabelEl = ref<HTMLElement>()

const name = computed(() => props.siteName || 'cielos')

// 縦書きでは和文と欧文のあいだの空白が間延びして見えるので詰める
const obiText = computed(() => (props.tagline || '')
  .replace(/([\u3000-\u9FFF])\s+(\w)/g, '$1$2')
  .replace(/(\w)\s+([\u3000-\u9FFF])/g, '$1$2'))

const image = (file: string) => `${props.themeUri || ''}/src/assets/images/hero/${file}`

const faces = computed(() => [
  {
    id: 'night' as Side,
    label: '夜の面',
    image: image('record-night.webp'),
    width: 1536,
    height: 1024,
    alt: '夕日の沈む海を、浜辺に並んで座って眺める二人の後ろ姿',
    tracks: [
      { no: 'B1', title: 'ブロックエディタで Vue を動かす', href: '/wordpress-block-editor-vue/' },
      { no: 'B2', title: 'トップの見本を見る', href: '/hero-showcase/' },
    ],
  },
  {
    id: 'day' as Side,
    label: '昼の面',
    image: image('record-day.webp'),
    width: 2000,
    height: 1333,
    alt: '真夏の昼の海を、浜辺に並んで座って眺める二人の後ろ姿',
    tracks: [
      { no: 'A1', title: 'テーマで Vite を使う', href: '/wordpress-theme-vite/' },
      { no: 'A2', title: 'テーマを UnoCSS で組む', href: '/wordpress-theme-unocss/' },
    ],
  },
])

// 隠れている面と盤のラベルの絵は、まだ展開されていない。回り出してからでは間に合わず、
// 絵の抜けたジャケットが回るので、先に展開しておく。通信が遅いときは 1 秒で見切って回す
function prepareImages(record: HTMLElement) {
  const decoded = Promise.allSettled([...record.querySelectorAll('img')].map(img => img.decode()))
  return Promise.race([decoded, new Promise(resolve => setTimeout(resolve, 1000))])
}

async function turn(to: Side) {
  const [record, disc, jacket] = [recordEl.value, discEl.value, jacketEl.value]
  if (!record || !disc || !jacket || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    side.value = to
    return
  }

  // is-turning が付くと両面とも表示されるので、準備を待つ間は付けない
  root.classList.add('hero-record-turning')
  await prepareImages(record)
  isTurning.value = true
  side.value = to
  await nextTick()

  const slow = 'cubic-bezier(.45, 0, .55, 1)'
  const options: KeyframeAnimationOptions = { duration: TURN_MS, direction: to === 'day' ? 'normal' : 'reverse' }

  const moves = [
    // 一歩引いて、全体を見せてから戻る
    record.animate([
      { scale: '1', easing: slow },
      { scale: 'var(--stage)', offset: 0.2 },
      { scale: 'var(--stage)', offset: 0.8, easing: slow },
      { scale: '1' },
    ], options),
    // 背の側から裏返す。真横の前後だけゆっくりにして、盤を見せる
    jacket.animate([
      { transform: 'translateX(0) rotateY(0deg)', offset: 0 },
      { transform: 'translateX(0) rotateY(0deg)', offset: 0.18, easing: 'cubic-bezier(.5, 0, .7, .8)' },
      { transform: 'translateX(calc(var(--peek) * .4)) rotateY(76deg)', offset: 0.41, easing: 'linear' },
      { transform: 'translateX(calc(var(--peek) * .6)) rotateY(104deg)', offset: 0.59, easing: 'cubic-bezier(.3, .2, .5, 1)' },
      { transform: 'translateX(var(--peek)) rotateY(180deg)', offset: 0.82 },
      { transform: 'translateX(var(--peek)) rotateY(180deg)', offset: 1 },
    ], options),
    // 盤は滑り出てから、ジャケットの後ろを通って反対側へ
    disc.animate([
      { left: 'calc(100% - var(--d) - var(--edge))', easing: slow },
      { left: 'calc(100% - var(--d) * .82)', offset: 0.2, easing: slow },
      { left: 'calc(62% - var(--d) / 2)', offset: 0.42 },
      { left: 'calc(38% - var(--d) / 2)', offset: 0.58, easing: slow },
      { left: 'calc(var(--d) * -.18)', offset: 0.8, easing: slow },
      { left: 'var(--edge)' },
    ], options),
    // 盤は2回転する。真横の前後だけゆるめ、ラベルのロゴを読める向きで見せる
    disc.animate([
      { rotate: '0deg', easing: 'cubic-bezier(.4, 0, .7, .8)' },
      { rotate: '340deg', offset: 0.4, easing: 'linear' },
      { rotate: '380deg', offset: 0.6, easing: 'cubic-bezier(.3, .2, .6, 1)' },
      { rotate: '720deg' },
    ], { duration: TURN_MS }),
  ]
  if (nightLabelEl.value) {
    moves.push(nightLabelEl.value.animate([
      { opacity: 1 },
      { opacity: 1, offset: 0.48 },
      { opacity: 0, offset: 0.52 },
      { opacity: 0 },
    ], options))
  }
  // 表に出す面は、真横(どちらの面も見えない瞬間)で入れ替える。
  // backface-visibility だけに任せると、WebKit で裏の面が反転して表に出ることがある
  const swapAtSide = (from: string, till: string): Keyframe[] => [
    { visibility: from },
    { visibility: from, offset: 0.5 },
    { visibility: till, offset: 0.5 },
    { visibility: till },
  ]
  moves.push(
    jacket.querySelector('.hero-record__face--night')!.animate(swapAtSide('visible', 'hidden'), options),
    jacket.querySelector('.hero-record__face--day')!.animate(swapAtSide('hidden', 'visible'), options),
  )
  // 途中で部品が外されると finished は reject されるので、allSettled で受ける
  await Promise.allSettled(moves.map(move => move.finished))

  isTurning.value = false
  root.classList.remove('hero-record-turning')
}

// 回転中に明暗がまた変わることがあるので、回り終えるたびに照らし合わせる
let isSyncing = false
async function syncSide() {
  if (isSyncing)
    return
  isSyncing = true
  while (isReady.value && side.value !== wantedSide())
    await turn(wantedSide())
  isSyncing = false
}

// 明暗の保存とアイコンの同期は nav-control.js が受け持つ
function flip() {
  document.dispatchEvent(new CustomEvent('cielos:set-theme', { detail: side.value === 'night' ? 'light' : 'dark' }))
}

// サイト名とキャッチフレーズは利用者が決めるので、長いときは文字を縮めて収める
function shrinkToFit(el: HTMLElement | null, size: 'offsetWidth' | 'offsetHeight', room: number) {
  if (!el)
    return
  el.style.setProperty('--fit', '1')
  const ratio = room / el[size]
  if (ratio < 1)
    el.style.setProperty('--fit', String(Math.max(ratio, 0.2)))
}

function fitText() {
  tableEl.value?.querySelectorAll<HTMLElement>('.hero-record__face').forEach((face) => {
    const art = face.querySelector<HTMLElement>('.hero-record__art')!
    const title = face.querySelector<HTMLElement>('.hero-record__title')!
    const obi = face.querySelector<HTMLElement>('.hero-record__obi')!
    const text = face.querySelector<HTMLElement>('.hero-record__obi-text')
    const buy = face.querySelector<HTMLElement>('.hero-record__buy')!

    // ラベルに入る幅は、ラベルの字の大きさのおよそ 2.9 倍まで(直径の .43 ÷ 字の大きさ .15)
    const labelRoom = 2.9 * Number.parseFloat(getComputedStyle(title).fontSize)
    tableEl.value!.style.setProperty('--label-fit', String(Math.min(1, labelRoom / title.offsetWidth)))

    shrinkToFit(title, 'offsetWidth', art.offsetLeft + art.offsetWidth - title.offsetLeft - 12)
    if (text)
      shrinkToFit(text, 'offsetHeight', Math.min(obi.clientHeight, buy.offsetTop) - text.offsetTop - 12)
  })
}

// トップの透明ヘッダーで、メニューが横一列に入りきらないときは「メニュー」ボタンに替える
function fitMenu() {
  root.classList.remove('hero-record-compact')
  if (!document.querySelector('.site-wrapper > .section-hero--record'))
    return
  const nav = document.querySelector<HTMLElement>('#header.header-transparent nav#menu')
  const first = nav?.querySelector('li')
  // 右寄せなので、あふれた項目は左へはみ出す
  if (nav && first && first.getBoundingClientRect().left < nav.getBoundingClientRect().left - 1)
    root.classList.add('hero-record-compact')
}

function fit() {
  fitText()
  fitMenu()
}

let themeObserver: MutationObserver | null = null
let sizeObserver: ResizeObserver | null = null

onMounted(() => {
  themeObserver = new MutationObserver(syncSide)
  themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })

  sizeObserver = new ResizeObserver(fit)
  sizeObserver.observe(tableEl.value!)
  document.fonts.ready.then(fit)

  // 開いた直後は回さずに、いまの明暗の面を出す
  side.value = wantedSide()
  requestAnimationFrame(() => {
    isReady.value = true
    syncSide()
  })
})

onUnmounted(() => {
  isReady.value = false
  themeObserver?.disconnect()
  sizeObserver?.disconnect()
  root.classList.remove('hero-record-turning', 'hero-record-compact')
})
</script>

<template>
  <div
    class="hero-record"
    :class="{ 'is-day': side === 'day', 'is-turning': isTurning, 'is-ready': isReady }"
  >
    <h1 class="sr-only">
      {{ name }}<template v-if="tagline">
        — {{ tagline }}
      </template>
    </h1>
    <div ref="tableEl" class="hero-record__table">
      <div ref="recordEl" class="hero-record__record">
        <div ref="discEl" class="hero-record__disc" aria-hidden="true">
          <!-- ロゴ(太陽とサイト名)。真横になった瞬間に、夜の太陽と昼の太陽が入れ替わる -->
          <div class="hero-record__label hero-record__label--day">
            <img :src="image('record-label-day.webp')" width="720" height="720" alt="" decoding="sync">
          </div>
          <div ref="nightLabelEl" class="hero-record__label hero-record__label--night">
            <img :src="image('record-label-night.webp')" width="720" height="720" alt="" decoding="sync">
          </div>
          <span>{{ name }}</span>
        </div>

        <div ref="jacketEl" class="hero-record__jacket">
          <div class="hero-record__spine" aria-hidden="true" />
          <section
            v-for="face in faces"
            :key="face.id"
            class="hero-record__face"
            :class="`hero-record__face--${face.id}`"
            :aria-label="face.label"
            :inert="side !== face.id"
          >
            <div class="hero-record__art">
              <img
                :src="face.image"
                :width="face.width"
                :height="face.height"
                :alt="face.alt"
                :fetchpriority="side === face.id ? 'high' : 'low'"
                decoding="sync"
              >
            </div>
            <!-- 題字と帯の文字は、上の h1 と同じ内容なので読み上げない -->
            <p class="hero-record__title" aria-hidden="true">
              {{ name }}
            </p>
            <ol class="hero-record__tracks">
              <li v-for="track in face.tracks" :key="track.no">
                <span>{{ track.no }}</span><a :href="track.href">{{ track.title }}</a>
              </li>
            </ol>
            <div class="hero-record__obi">
              <p v-if="obiText" class="hero-record__obi-text" aria-hidden="true">
                {{ obiText }}
              </p>
              <p class="hero-record__obi-sub">
                昼の面と夜の面、両面収録
              </p>
              <a class="hero-record__buy" href="https://github.com/annrie/cielos" target="_blank" rel="noopener">
                <b>0円</b><span>ダウンロード</span>
              </a>
            </div>
          </section>
        </div>
      </div>

      <button class="hero-record__flip" type="button" @click="flip">
        <span>裏返して</span><span>{{ side === 'night' ? '昼の面へ' : '夜の面へ' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* 器の大きさはヘッダーの型や管理バーで変わるので、画面ではなく器を基準に測る(cqw / cqh) */
.hero-record {
  container: hero-record / size;
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 110px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも絵を通す */
.section-hero .hero-record {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-record__table {
  --obi-w: clamp(176px, 17.5cqw, 300px);
  --peek: clamp(96px, 10.4cqw, 180px);
  --h: 100cqh;
  --edge: 14px;
  --stage: .76; /* 裏返す間、一歩引いて見せる倍率 */
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--hero-record-night-table);
  color: var(--hero-record-ink);
  font-family: "Zen Kaku Gothic New", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
}

.is-day .hero-record__table { background: var(--hero-record-day-table); }
.is-ready .hero-record__table { transition: background-color 1500ms ease-in-out 700ms; }

.hero-record__table :is(p, ol, li) { margin: 0; padding: 0; list-style: none; }
.hero-record__table a { color: inherit; text-decoration: none; }
.hero-record__table a:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.hero-record__table :focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }

.hero-record__record { position: absolute; inset: 0; perspective: 3800px; }

/* 盤: 夜の面では右、昼の面では左からのぞく */
.hero-record__disc {
  --d: calc(var(--h) * .95);
  position: absolute;
  top: calc(var(--h) * .025);
  left: calc(100% - var(--d) - var(--edge));
  width: var(--d);
  height: var(--d);
  border-radius: 50%;
  background:
    conic-gradient(from 20deg, transparent 0 8%, rgb(var(--hero-record-vinyl-shine-rgb) / .13) 13%, transparent 19% 56%, rgb(var(--hero-record-vinyl-shine-rgb) / .11) 62%, transparent 69%),
    radial-gradient(circle, transparent 0 66%, var(--hero-record-vinyl-edge) 66.2% 66.8%, transparent 67% 69%, var(--hero-record-vinyl-edge) 69.2% 98%, var(--hero-record-vinyl-rim) 98.4%),
    repeating-radial-gradient(circle, var(--hero-record-vinyl) 0 2px, var(--hero-record-vinyl-groove) 3px 4px);
  box-shadow: 0 16px 34px rgb(var(--hero-record-shadow-rgb) / .45);
}
.is-day .hero-record__disc { left: var(--edge); }

/* 盤のラベル: テーマのロゴと同じ、太陽にサイト名を重ねた形。昼の太陽は青空の地に置く */
.hero-record__label { position: absolute; inset: 0; width: 47%; height: 47%; margin: auto; overflow: hidden; border-radius: 50%; }
.hero-record__label img { width: 100%; max-width: none; height: 100%; }
.hero-record__label--day { background: var(--hero-record-day-sky); }
.hero-record__label--day img { scale: 1.18; }
.hero-record__label--night { background: var(--hero-record-vinyl-edge); }
.hero-record__label--night img { scale: 1.42; }
.is-day .hero-record__label--night { opacity: 0; }

.hero-record__disc span {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--hero-record-label-fg);
  font: 400 calc(var(--d) * .15 * var(--label-fit, 1))/1 Lobster, cursive;
  text-shadow: 0 .03em .07em rgb(var(--hero-record-shadow-rgb) / .6);
  white-space: nowrap;
}

/* ジャケット: 本物と同じく、裏返すと帯と盤の左右が入れ替わる */
.hero-record__jacket { position: absolute; inset: 0 var(--peek) 0 0; transform-style: preserve-3d; }
.is-day .hero-record__jacket { transform: translateX(var(--peek)) rotateY(180deg); }

.hero-record__face { position: absolute; inset: 0; backface-visibility: hidden; box-shadow: 0 14px 30px rgb(var(--hero-record-shadow-rgb) / .42); }
.hero-record__face--day { transform: rotateY(180deg); }
/* 止まっている間は裏の面を隠す(回転中は turn() が真横で入れ替える) */
.hero-record:not(.is-turning, .is-day) .hero-record__face--day,
.hero-record.is-day:not(.is-turning) .hero-record__face--night { visibility: hidden; }

/* 背: 裏返す間だけ厚みを付ける。帯が巻いてあるので帯と同じ色 */
.hero-record__spine {
  position: absolute;
  inset: 0 auto 0 -6px;
  width: 12px;
  background: linear-gradient(var(--hero-record-obi) 83%, var(--hero-record-tag) 83%);
  transform: rotateY(-90deg);
  visibility: hidden;
}
.is-turning .hero-record__spine { visibility: visible; }
.is-turning .hero-record__face--night { transform: translateZ(6px); }
.is-turning .hero-record__face--day { transform: rotateY(180deg) translateZ(6px); }

.hero-record__art { position: absolute; inset: 0 0 0 var(--obi-w); overflow: hidden; }
.hero-record__face--day .hero-record__art { inset: 0 var(--obi-w) 0 0; }
.hero-record__art img { display: block; width: 100%; max-width: none; height: 100%; object-fit: cover; object-position: 70% 50%; }

/* 夜の砂浜の手前に、宵の影を落として曲目を読ませる。二人の足元には夕暮れの陰として薄くかかる */
.hero-record__face--night .hero-record__art::after {
  content: "";
  position: absolute;
  inset: 74% 0 0;
  background: linear-gradient(to right, rgb(var(--hero-record-night-shade-rgb) / .62), rgb(var(--hero-record-night-shade-rgb) / .3) 45%, transparent 62%);
  mask-image: linear-gradient(transparent, #000 55%);
}

/* global.css に「ダーク時は .hero-showcase-mount の p・li を明るくする」指定があり、
   山吹の帯まで白文字になる。色は継承に任せず、要素ごとに書く */
.hero-record__table .hero-record__title {
  position: absolute;
  /* 縮めた分だけ下げ、傾きもゆるめて、長い名前の右端がメニューに届かないようにする */
  top: calc(var(--title-top) + var(--title-size) * (1 - var(--fit, 1)) * .7);
  left: calc(var(--obi-w) + 4.2cqw);
  color: var(--hero-record-night-fg);
  font-family: Lobster, cursive;
  font-size: calc(var(--title-size) * var(--fit, 1));
  font-weight: 400;
  line-height: 1.15;
  white-space: nowrap;
  transform: rotate(calc(-5deg * var(--fit, 1)));
  transform-origin: 0 100%;
  pointer-events: none;
  --title-top: max(36px, calc(var(--h) * .043));
  --title-size: min(16cqw, calc(var(--h) * .272));
}
.hero-record__table .hero-record__face--day .hero-record__title { left: 4.2cqw; color: var(--hero-record-day-fg); }

.hero-record__tracks { position: absolute; bottom: calc(var(--h) * .03); left: calc(var(--obi-w) + 4.2cqw); font-size: clamp(17px, 1.55cqw, 24px); line-height: 1.45; }
.hero-record__table .hero-record__tracks li { color: var(--hero-record-night-fg); white-space: nowrap; }
.hero-record__tracks a { display: inline-block; padding: 5px 0; }
.hero-record__tracks span { display: inline-block; width: 2.2em; font-weight: 900; }
.hero-record__face--day .hero-record__tracks { left: 4.2cqw; }
.hero-record__table .hero-record__face--day .hero-record__tracks li { color: var(--hero-record-ink); }

/* 帯 */
.hero-record__obi { position: absolute; inset: 0 auto 0 0; width: var(--obi-w); background: var(--hero-record-obi); box-shadow: 5px 2px 11px rgb(var(--hero-record-shadow-rgb) / .3); }
.hero-record__face--day .hero-record__obi { inset: 0 0 0 auto; box-shadow: -5px 2px 11px rgb(var(--hero-record-shadow-rgb) / .26); }

.hero-record__table .hero-record__obi-text {
  position: absolute;
  top: calc(var(--h) * .045);
  right: 13%;
  color: var(--hero-record-ink);
  font-size: calc(var(--obi-size) * var(--fit, 1));
  font-weight: 900;
  line-height: 1.2;
  letter-spacing: .02em;
  white-space: nowrap;
  writing-mode: vertical-rl;
  --obi-size: min(3.7cqw, calc(var(--h) * .056));
}
.hero-record__table .hero-record__obi-sub {
  position: absolute;
  top: calc(var(--h) * .05);
  left: 12%;
  color: var(--hero-record-ink);
  font-size: min(1.85cqw, calc(var(--h) * .03));
  line-height: 1.45;
  letter-spacing: .08em;
  white-space: nowrap;
  writing-mode: vertical-rl;
}

.hero-record__table .hero-record__buy {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: .5em;
  justify-content: center;
  height: max(17%, 84px);
  padding: 0 12%;
  background: var(--hero-record-tag);
  color: var(--hero-record-tag-fg);
  font-size: clamp(17px, 1.6cqw, 26px);
  line-height: 1.45;
}
.hero-record__buy b { font-size: 2.1em; font-weight: 900; line-height: 1; }
.hero-record__table .hero-record__buy:hover { background: var(--hero-record-tag-hover); text-decoration: none; }
.hero-record__table .hero-record__buy:focus-visible { outline-offset: -8px; }

/* 盤に貼った札 */
.hero-record__flip {
  position: absolute;
  z-index: 2;
  top: 50%;
  right: calc(var(--peek) * .5);
  padding: 22px 14px;
  border: 0;
  background: var(--hero-record-paper);
  box-shadow: 0 5px 12px rgb(var(--hero-record-shadow-rgb) / .35);
  color: var(--hero-record-ink);
  font-family: inherit;
  font-size: clamp(18px, 1.6cqw, 25px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: .08em;
  writing-mode: vertical-rl;
  translate: 50% -50%;
  cursor: pointer;
  transition: opacity 260ms;
}
.is-day .hero-record__flip { right: calc(100% - var(--peek) * .5); }
.hero-record__flip span { display: inline-block; }
.hero-record__flip:hover { background: var(--hero-record-paper-hover); }
.hero-record__table .hero-record__flip:focus-visible { outline-color: var(--hero-record-obi); }

/* 裏返す間は札を消し、二人の上を横切らせない */
.is-turning .hero-record__flip { opacity: 0; pointer-events: none; }

/* 小さめの横長: 題字・メニュー・曲目が二人や互いに触れないように詰める */
@container hero-record (max-width: 1180px) {
  .hero-record__tracks { font-size: 15.5px; }
  .hero-record__art img { object-position: 62% 50%; }
}

/* 横向きのスマホ: 題字をヘッダーの下へ */
@container hero-record (max-width: 930px) and (min-aspect-ratio: 1/1) {
  .hero-record__table .hero-record__title { --title-top: 56px; --title-size: min(15cqw, calc(var(--h) * .24)); }
  .hero-record__tracks { font-size: 14px; }
  .hero-record__tracks a { padding: 3px 0; }
}

/* スマホ・縦長: 帯は細く、値札と札は下端に並べる */
@container hero-record (max-width: 760px) or (max-aspect-ratio: 1/1) {
  .hero-record__table { --obi-w: 68px; --peek: 22px; --bar: 104px; --edge: 6px; --stage: .62; }
  .hero-record__jacket { bottom: var(--bar); }
  .hero-record__disc { --d: calc((var(--h) - var(--bar)) * .8); top: calc((var(--h) - var(--bar)) * .1); }

  /* 値札が帯の下に出るので、背もそこまで伸ばして境目を合わせる */
  .hero-record__spine { bottom: calc(var(--bar) * -1); background: linear-gradient(var(--hero-record-obi) calc(100% - var(--bar)), var(--hero-record-tag) 0); }

  /* 絵の上に空を継ぎ足し、題字と入道雲を離す */
  .hero-record__face--night .hero-record__art { background: var(--hero-record-night-sky); }
  .hero-record__face--day .hero-record__art { background: var(--hero-record-day-sky); }
  .hero-record__art img { position: absolute; bottom: 0; height: var(--art-h, 75%); object-position: 76.5% 50%; mask-image: linear-gradient(transparent, #000 9%); }

  /* 昼: 曲目が二人の影にかかるので、砂の色を薄く敷く。裾(絵の下から約11%)より下に収める */
  .hero-record__face--day .hero-record__art::after {
    content: "";
    position: absolute;
    inset: auto 0 0;
    height: calc(var(--art-h, 75%) * .105);
    background: linear-gradient(to right, rgb(var(--hero-record-day-sand-rgb) / .62) 62%, transparent 92%);
    mask-image: linear-gradient(transparent, #000 30%);
  }

  .hero-record__table .hero-record__title { --title-top: 62px; left: calc(var(--obi-w) + max(14px, 2.6cqw)); --title-size: min(31cqw, 210px); }
  .hero-record__table .hero-record__face--day .hero-record__title { left: max(14px, 2.6cqw); }

  .hero-record__tracks { bottom: 6px; left: calc(var(--obi-w) + 16px); font-size: clamp(14px, 3.85cqw, 20px); }
  .hero-record__face--day .hero-record__tracks { left: 16px; }
  .hero-record__tracks a { padding: 3px 0; }

  .hero-record__table .hero-record__obi-text { right: 0; left: 0; width: 1.2em; margin: auto; --obi-size: min(38px, calc(var(--h) * .049)); }
  .hero-record__table .hero-record__obi-sub { display: none; }

  .hero-record__table .hero-record__buy { inset: 100% auto auto 0; width: 58cqw; height: var(--bar); padding: 0 22px; font-size: 18px; }
  .hero-record__table .hero-record__face--day .hero-record__buy { right: 0; left: auto; }

  .hero-record__flip,
  .is-day .hero-record__flip { top: auto; right: 0; bottom: 0; left: auto; width: 42cqw; height: var(--bar); padding: 0 8px; box-shadow: none; font-size: 17px; letter-spacing: 0; writing-mode: horizontal-tb; translate: none; }
  .is-day .hero-record__flip { right: 58cqw; }
  .hero-record__table .hero-record__flip:focus-visible { outline-color: var(--hero-record-ink); outline-offset: -8px; }
}

/* 背の低いスマホ: 曲目を詰めて、二人の足元にかからないようにする */
@container hero-record (max-width: 760px) and (max-height: 700px) {
  .hero-record__tracks { font-size: 14px; line-height: 20px; }
  .hero-record__tracks a { padding: 2px 0; }
  .hero-record__art { --art-h: 85%; }
  .hero-record__table .hero-record__title { --title-top: 50px; --title-size: 29cqw; }
}

@media (prefers-reduced-motion: reduce) {
  .is-ready .hero-record__table,
  /* a11y.ts が全要素に付ける .001ms の変化で、面の入れ替えが 1 コマ遅れることがある */
  .hero-record__flip, .hero-record__face { transition: none; }
}
</style>

<style>
/* 帯と札の書体。本文用の書体と違い dist/fonts には置かない(functions.php が全ページで先読みするため)。
   漢字の束は 400KB を超えるので、下の2つに無い字を使ったときだけ読まれるよう先に宣言する */
@font-face {
  font-family: "Zen Kaku Gothic New";
  font-weight: 900;
  font-display: swap;
  src: url("../../assets/fonts/zen-kaku-gothic-new/zen-kaku-gothic-new-900-kanji.woff2") format("woff2");
  unicode-range: U+4E00-9FFF;
}
@font-face {
  font-family: "Zen Kaku Gothic New";
  font-weight: 900;
  font-display: swap;
  src: url("../../assets/fonts/zen-kaku-gothic-new/zen-kaku-gothic-new-900.woff2") format("woff2");
  unicode-range: U+20-7E, U+A0-FF, U+2010, U+2013-2014, U+2016, U+2018-201A, U+201C-201E, U+2022, U+2025-2026, U+3000-3015, U+301C-301D, U+301F-3020, U+3041-3094, U+309B-309E, U+30A1-30FE, U+4E0B, U+4E21, U+4F7F, U+5186, U+52D5, U+53CE, U+591C, U+663C, U+672C, U+7A7A, U+7D44, U+88CF, U+898B, U+8FD4, U+9332, U+9762, U+FF01-FF03, U+FF05-FF0C, U+FF0E-FF5D;
}
@font-face {
  font-family: "Zen Kaku Gothic New";
  font-weight: 700;
  font-display: swap;
  src: url("../../assets/fonts/zen-kaku-gothic-new/zen-kaku-gothic-new-700.woff2") format("woff2");
  unicode-range: U+20-7E, U+A0-FF, U+2010, U+2013-2014, U+2016, U+2018-201A, U+201C-201E, U+2022, U+2025-2026, U+3000-3015, U+301C-301D, U+301F-3020, U+3041-3094, U+309B-309E, U+30A1-30FE, U+4E0B, U+4E21, U+4F7F, U+5186, U+52D5, U+53CE, U+591C, U+663C, U+672C, U+7A7A, U+7D44, U+88CF, U+898B, U+8FD4, U+9332, U+9762, U+FF01-FF03, U+FF05-FF0C, U+FF0E-FF5D;
}

/* 部品が動き出すまでの地。明暗どちらでも、盤を置く台と同じ色にしておく */
.section-hero.section-hero--record {
  min-height: max(360px, calc(100dvh - var(--header-h-actual, var(--header-h, 64px)) - var(--wp-admin--admin-bar--height, 0px)));
  background-color: var(--hero-record-day-table);
}
html.dark .section-hero.section-hero--record { background-color: var(--hero-record-night-table); }
body.header-pattern-transparent .section-hero.section-hero--record { min-height: max(360px, calc(100dvh - var(--wp-admin--admin-bar--height, 0px))); }
.section-hero--record::before,
.section-hero--record::after { display: none; }

/* global.css はダーク時にページ全体を 80% の濃さにしている。夜の絵と帯がくすむので、このページだけ戻す */
html.dark:has(.section-hero--record, .hero-record) { opacity: 1; }

/* ===== 透明ヘッダーをジャケットに刷ったメニューとして見せる(トップだけ) =====
   帯は夜が左、昼が右。メニューが帯に重ならないよう、その側だけ空ける */
.site-wrapper:has(> .section-hero--record) {
  --record-obi-w: clamp(176px, 17.5vw, 300px);
  --record-peek: clamp(96px, 10.4vw, 180px);
}
@media (max-width: 760px), (max-aspect-ratio: 1/1) {
  .site-wrapper:has(> .section-hero--record) { --record-obi-w: 68px; --record-peek: 22px; }
}

body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(#header-desktop, #header-mobile) {
  padding-right: calc(var(--record-obi-w) + 14px) !important;
  padding-left: calc(var(--record-peek) + 14px) !important;
}
html.dark body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(#header-desktop, #header-mobile) {
  padding-right: calc(var(--record-peek) + 14px) !important;
  padding-left: calc(var(--record-obi-w) + 14px) !important;
}
html.dark body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) {
  --header-fg: var(--hero-record-night-fg);
  --header-hover-fg: var(--hero-record-night-fg);
  --header-active-fg: var(--hero-record-night-fg);
}
/* 下位メニューは、札と同じ生成りの紙にする */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(nav#menu ul ul, nav#mobile-menu) {
  --header-bg: var(--hero-record-paper);
  --header-fg: var(--hero-record-ink);
  --header-hover-fg: var(--hero-record-ink);
  --header-active-fg: var(--hero-record-ink);
  --header-hover-bg: rgb(var(--hero-record-ink-rgb) / .1);
  --header-active-bg: rgb(var(--hero-record-ink-rgb) / .16);
}

body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) { text-shadow: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a { white-space: nowrap; }
@media (max-width: 1180px) {
  body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) nav#menu > ul { gap: .125rem !important; }
  body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a { font-size: 15px; }
}

/* custom-links.css がダーク時に下位メニューの文字を白くするので、生成りの紙の上では紺に戻す */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(nav#menu ul ul, #mobile-menu) a { color: var(--hero-record-ink) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu ul ul a { height: auto !important; overflow: visible !important; white-space: normal !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu li > div > button { border-color: rgb(var(--hero-record-ink-rgb) / .3) !important; background: transparent !important; color: var(--hero-record-ink) !important; }

/* 入りきらないとき(fitMenu が判定)は、広い画面でもスマホ用のボタンと一覧を使う */
@media (min-width: 1024px) {
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #header-desktop { display: none !important; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #header-mobile { display: flex !important; align-items: center; justify-content: flex-end; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu[data-open] { display: block !important; width: min(100%, 420px); max-height: calc(100dvh - 80px); margin-left: auto; overflow: auto; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu :is(ul, li) { display: block !important; margin: 0; padding: 0; list-style: none; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu a { display: block; height: auto; padding: .6rem 1rem; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu li:not([aria-expanded="true"]) > ul { display: none !important; }
  html.hero-record-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #mobile-menu ul ul { position: static; min-width: 0; padding-left: 1rem; border: 0; background: transparent !important; box-shadow: none; }
}

/* 大きな題字がロゴの役目をするので、同じ名前の小さなロゴは出さない */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #header-desktop > a { display: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) #header-mobile > a { visibility: hidden; }

/* メニューはジャケットに刷ってある見立てなので、裏返す間は消し、回り終えたら戻す */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(#header-desktop, #header-mobile) { transition: opacity 260ms; }
html.hero-record-turning .aicp-widget:not(.is-open) { opacity: 0; pointer-events: none; }

html.hero-record-turning body.header-pattern-transparent .site-wrapper:has(> .section-hero--record) #header.header-transparent:not(.is-scrolled) :is(#header-desktop, #header-mobile) { opacity: 0; pointer-events: none; transition: none; }

/* 問い合わせボタン(ai-chat-proto)は右下に浮いていて、ダウンロードや裏返しボタンに重なる。
   帯の空いている所(ダウンロードの上)に置く。帯は夜が左、昼が右。
   窓を開いている間は手を出さず、プラグイン本来の位置と大きさ(スマホでは全画面)に任せる */
body:has(.section-hero--record) .aicp-widget:not(.is-open) { bottom: calc(max(17dvh, 84px) + 14px); }
html.dark body:has(.section-hero--record) .aicp-widget:not(.is-open) { right: auto; left: 1.25rem; }

/* 帯が細いか、背が低いときは丸いアイコンだけにする(名前は読み上げに残す) */
@media (max-width: 760px), (max-aspect-ratio: 1/1), (max-height: 600px) {
  body:has(.section-hero--record) .aicp-widget:not(.is-open) .aicp-widget__toggle { padding: .75rem; }
  body:has(.section-hero--record) .aicp-widget:not(.is-open) .aicp-widget__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
@media (max-width: 760px), (max-aspect-ratio: 1/1) {
  body:has(.section-hero--record) .aicp-widget:not(.is-open) { right: 12px; bottom: 116px; }
  html.dark body:has(.section-hero--record) .aicp-widget:not(.is-open) { right: auto; left: 12px; }
}
/* 横向きのスマホ: 帯の文字の下を避け、帯の内側の端に寄せる */
@media (max-height: 600px) and (min-aspect-ratio: 1/1) {
  html:not(.dark) body:has(.section-hero--record) .aicp-widget:not(.is-open) { right: 120px; }
  html.dark body:has(.section-hero--record) .aicp-widget:not(.is-open) { left: 12px; }
}
</style>
