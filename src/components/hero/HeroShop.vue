<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { ShopSettings, Sign } from './shop/hours'
import type { Place } from './shop/layout'
import { computed, nextTick, onMounted, onUnmounted, ref, shallowReactive, shallowRef } from 'vue'
import { emsOf, wordsOf } from '../../words'
import { isLatinName, loadLetters } from './building/lettering'
import { layer } from './drawing'
import { buttonOf } from './heroButton'
import { EMBLEM, FRONT } from './shop/goods'
import { readShop, shopTime, signOf } from './shop/hours'
import { arrange, FONT, frameOf } from './shop/layout'
import { fitLine, fitSceneMenu, innerWidth, isDark, loadHeroImage, sceneHeaderHeight, setTheme, watchSight } from './useHeroScene'
import './scene.css'
import './shop/fonts.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  shop?: ShopSettings
  words?: Words
}>()

const t = wordsOf(props.words)
const cta = buttonOf(props.button)
const name = props.siteName || 'cielos'
const shop = props.shop ?? readShop(undefined)

const root = document.documentElement
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
// 見本のページでは、上に別のものがあるのでメニューに手を出さず、絵も近づくまで読まない
const onTop = !!document.querySelector('.section-hero--shop')

// いまの側はサイトの明暗(html.dark)だけで決める。替わるときの順番(夕日 → 明かり)は CSS の遅れで作るので、
// 途中で明暗がまた変わっても、そこから戻る
const isNight = ref(isDark())
const isReady = ref(false)
const isSeen = ref(onTop)
const isPulled = ref(false)
const place = shallowRef<Place | null>(null)
/**
 * 読み終えた絵。読めなければ null のままで、空は地の色、2人は無しで見せる。
 * 使うのは src だけだが、手放すと CSS が使う前に片付けられて読み直しになるので、絵のまま持つ
 */
const art = shallowReactive<Record<'day' | 'evening' | 'couple', HTMLImageElement | null>>({ day: null, evening: null, couple: null })

const stageEl = ref<HTMLElement>()
const leadEl = ref<HTMLElement>()
const faceEl = ref<HTMLElement>()

const call = computed(() => isNight.value ? t('Turn off the lights') : t('Turn on the lights'))
const alt = computed(() => isNight.value
  ? t('A shopping street after sunset. The shopkeeper waves from inside the lit shop, and two people close together on the sidewalk look in')
  : t('A shop front in a seaside town. The big window reflects the summer sky and the sea, and two people close together on the sidewalk look in'))
const image = (loaded: HTMLImageElement | null) => loaded ? `url("${loaded.src}")` : 'none'

// ===== 札 =====

const signNow = () => signOf(shop, shopTime(shop.zone), isNight.value, t)
const sign = shallowRef<Sign>(signNow())
const isFlipping = ref(false)
const flipTimers: number[] = []

/** 時刻が来たら札を返す。返っている途中は、終わってから見直す */
function turnSign() {
  const next = signNow()
  if (isFlipping.value || (next.state === sign.value.state && next.line === sign.value.line))
    return
  if (!isReady.value || !isSeen.value || document.hidden || calm.matches) {
    sign.value = next
    return
  }
  isFlipping.value = true
  flipTimers[0] = window.setTimeout(() => {
    sign.value = signNow()
  }, 260)
  flipTimers[1] = window.setTimeout(() => {
    isFlipping.value = false
  }, 620)
}

function syncSide() {
  if (isNight.value === isDark())
    return
  isNight.value = isDark()
  turnSign()
}

function pull() {
  isPulled.value = true
  setTheme(isNight.value ? 'light' : 'dark')
}

// ===== 置き場所 =====

let brush: CanvasRenderingContext2D | null = null
let known = ''
function fit(isForced = false) {
  const stage = stageEl.value
  const width = stage?.clientWidth
  const height = stage?.clientHeight
  if (!stage || !width || !height)
    return
  const clear = onTop ? sceneHeaderHeight() : 0
  const key = [width, height, clear].join()
  if (key === known && !isForced)
    return
  known = key

  const frame = frameOf(width, height, clear)
  stage.classList.toggle('is-tall', frame.tall)
  stage.classList.toggle('is-low', frame.low)
  stage.style.setProperty('--u', String(frame.unit))
  stage.style.setProperty('--b', String(frame.board))
  fitFace(frame.tall)

  const band = fitLead(frame.lead)
  brush ??= layer(1, 1)
  place.value = arrange({
    frame,
    name,
    trade: shop.trade,
    hasEmblem: !!EMBLEM[shop.trade],
    band,
    g: brush,
  })
}

/** 一言の帯。折り返したときは、行の長さまで帯を縮める */
function fitLead({ size, room }: { size: number, room: number }) {
  const lead = leadEl.value
  if (!lead)
    return { width: 0, height: 0 }
  lead.style.fontSize = `${size}px`
  lead.style.maxWidth = `${room}px`
  const text = document.createRange()
  text.selectNodeContents(lead.firstElementChild!)
  lead.style.maxWidth = `${Math.min(room, Math.ceil(text.getBoundingClientRect().width) + lead.offsetWidth - innerWidth(lead) + 1)}px`
  return { width: lead.offsetWidth, height: lead.offsetHeight }
}

/** 立て看板の文言は、いつも2段。大小の文字を別々に縮め、入らなければ折り返す */
function fitFace(tall: boolean) {
  const face = faceEl.value
  if (!face)
    return
  for (const el of face.querySelectorAll<HTMLElement>('b, span'))
    fitLine(el, innerWidth(face), el.localName === 'b' ? (tall ? 17 : 19) : 11.5)
}

let fitFrame = 0
function fitSoon() {
  // 店構えは、準備が終わるまで prepare() が割り付ける
  fitFrame ||= requestAnimationFrame(() => {
    fitFrame = 0
    // メニューは、店構えの準備を待たずに画面の幅へ合わせる
    if (onTop)
      fitSceneMenu()
    if (isReady.value)
      fit()
  })
}

// ===== 準備 =====

/** 読めなければ代わりの書体で出す */
async function loadFont(text: string, weight: string, family = FONT) {
  try {
    await loadLetters(text, weight, family)
  }
  catch (error) {
    console.warn('[HeroShop] Could not load the font:', error)
  }
}

/** 書体を待つ長さ。回線が遅いときや応答が止まったときに、店名とリンクを隠したままにしない */
const WAIT = 2500

let isGone = false
let isPrepared = false
async function prepare() {
  if (isPrepared)
    return
  isPrepared = true
  // 絵は、届いたものから出す
  for (const [key, file] of [['day', 'shop-day'], ['evening', 'airport-night'], ['couple', 'sand-couple']] as const) {
    loadHeroImage(props.themeUri, file, key === 'couple').then((loaded) => {
      art[key] = loaded
    })
  }
  // 字は、大きさを測ってから置くので先に読む
  const fonts = Promise.all([
    isLatinName(name) ? loadFont(name, '400', 'Lobster') : loadFont(name, '900'),
    loadFont(sign.value.state + (cta?.lead ?? ''), '900'),
    loadFont(call.value + sign.value.line + (props.tagline ?? '') + (cta?.label ?? ''), '700'),
  ])
  await Promise.race([fonts, new Promise(done => setTimeout(done, WAIT))])
  if (isGone)
    return
  fit()
  await nextTick()
  // 置いた場所を先に確定させ、出すときに動かないようにする
  void stageEl.value?.offsetWidth
  isReady.value = true
  await fonts
  if (!isGone)
    fit(true)
}

let clock = 0
let themeObserver: MutationObserver | null = null
let sizeObserver: ResizeObserver | null = null
let nearObserver: IntersectionObserver | null = null
let seenObserver: IntersectionObserver | null = null

onMounted(() => {
  const stage = stageEl.value!
  themeObserver = new MutationObserver(syncSide)
  themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
  sizeObserver = new ResizeObserver(fitSoon)
  sizeObserver.observe(stage)
  // ヘッダーの書体が届くと、メニューの幅と高さが変わる
  document.fonts.ready.then(fitSoon)
  seenObserver = watchSight(stage, (isIn) => {
    isSeen.value = isIn
  })
  nearObserver = watchSight(stage, (isNear) => {
    if (isNear)
      prepare()
  }, '100% 0px')
  clock = window.setInterval(turnSign, 1000)
  syncSide()
})

onUnmounted(() => {
  isGone = true
  cancelAnimationFrame(fitFrame)
  clearInterval(clock)
  flipTimers.forEach(clearTimeout)
  for (const observer of [themeObserver, sizeObserver, nearObserver, seenObserver])
    observer?.disconnect()
  root.classList.remove('hero-scene-compact')
})
</script>

<template>
  <div class="hero-shop hero-scene" :class="{ 'is-ready': isReady, 'is-night': isNight, 'is-still': !isSeen }">
    <div
      ref="stageEl"
      class="hero-shop__stage"
      :style="{ ...place?.vars, '--image-day': image(art.day), '--image-evening': image(art.evening), '--image-couple': image(art.couple) }"
    >
      <div class="hero-shop__scene" role="img" :aria-label="alt">
        <div class="hero-shop__wall" />
        <!-- 奥から、壁・夕空・照明・映り込み・品と店の人。昼は、映った空の上に店の中をうっすら重ねる -->
        <div class="hero-shop__glass" :style="place?.glass">
          <div class="hero-shop__room" />
          <div class="hero-shop__dusk" />
          <span v-for="(glow, i) in place?.glows" :key="i" class="hero-shop__glow" :style="glow" />
          <div class="hero-shop__mirror">
            <span /><span />
          </div>
          <div class="hero-shop__goods" v-html="place?.goods" />
          <div class="hero-shop__glare" />
        </div>
        <div class="hero-shop__street">
          <svg v-if="place" class="hero-shop__joints" :viewBox="place.joints.viewBox"><path :d="place.joints.d" /></svg>
          <div class="hero-shop__light" :style="place?.light">
            <div class="hero-shop__shadow" :class="{ 'is-latin': place?.isLatin }" :style="{ fontSize: place?.size }">
              <span v-if="place?.ribbon" class="hero-shop__ribbon" :style="place.ribbon" />
              <span v-for="(letter, i) in place?.letters" :key="i" :style="letter.shadow">{{ letter.text }}</span>
            </div>
          </div>
        </div>
        <div class="hero-shop__door" :style="place?.door">
          <div class="hero-shop__pane" :style="place?.pane">
            <div class="hero-shop__mirror">
              <span /><span />
            </div>
            <div class="hero-shop__goods" :style="place?.behind.style" v-html="place?.behind.art" />
            <div class="hero-shop__glare" />
          </div>
        </div>
        <svg v-if="place?.front" class="hero-shop__front" viewBox="0 0 200 170" :style="place.front">
          <ellipse cx="104" cy="168" rx="98" ry="7" />
          <g v-html="FRONT[shop.trade]" />
        </svg>
        <div v-if="art.couple" class="hero-shop__pair" :style="place?.pair">
          <span /><span />
        </div>
      </div>

      <svg v-if="place?.emblem" class="hero-shop__emblem" viewBox="0 0 48 48" aria-hidden="true" :style="place.emblem" v-html="EMBLEM[shop.trade]" />
      <h1 class="hero-shop__name" :style="place?.name">
        <span class="sr-only">{{ name }}</span>
        <span class="hero-shop__letters" :class="{ 'is-latin': place?.isLatin }" aria-hidden="true" :style="{ fontSize: place?.size }">
          <span v-for="(letter, i) in place?.letters" :key="i" :style="letter.style">{{ letter.text }}</span>
        </span>
      </h1>
      <p v-if="tagline" ref="leadEl" class="hero-shop__lead" :style="place?.lead">
        <span>{{ tagline }}</span>
      </p>

      <p class="hero-shop__tag" :style="place?.tag">
        <span
          class="hero-shop__plate"
          :class="{ 'is-closed': !sign.isOpen, 'is-alone': !sign.line, 'is-flipping': isFlipping }"
          :style="{ '--word': `${Math.min(27, 81 / emsOf(sign.state))}em` }"
        >
          <b>{{ sign.state }}</b>{{ ' ' }}<small v-if="sign.line" :class="{ 'is-long': emsOf(sign.line) > 9 }">{{ sign.line }}</small>
        </span>
      </p>

      <button class="hero-shop__cord" type="button" @click="pull">
        <span class="hero-shop__switch" :class="{ 'is-pulled': isPulled }" @animationend="isPulled = false">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5a6.8 6.8 0 0 0-4 12.3c.8.6 1.2 1.3 1.2 2.2h5.6c0-.9.4-1.6 1.2-2.2a6.8 6.8 0 0 0-4-12.3zM9.3 18.6h5.4v1.6H9.3zM10.3 21.2h3.4v1.3h-3.4z" />
          </svg>
          {{ call }}
        </span>
      </button>

      <a v-if="cta" class="hero-shop__board" v-bind="cta.link">
        <span ref="faceEl" class="hero-shop__face">
          <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
          <svg viewBox="0 0 60 20" aria-hidden="true"><path d="M3 11q24-3 51-1M44 3q5 5 11 7-7 3-11 8" /></svg>
        </span>
      </a>
    </div>
  </div>
</template>

<style scoped>
/* --u: 1440×900 を 1 とした大きさ(縦長では、幅 390 を 1 とした大きさ) / --b: 立て看板の大きさ
   --late: 昼へ戻るとき、明かりが消えるのを待つ長さ / --on: 夜へ替わるとき、夕日を見せてから明かりをつけるまで */
.hero-shop {
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 118px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも壁を通す */
.section-hero .hero-shop {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-shop__stage {
  --u: 1;
  --b: 1;
  --late: .75s;
  --on: 1.6s;
  --wall: var(--hero-shop-day-wall);
  --wall-deep: var(--hero-shop-day-wall-deep);
  --wall-light: var(--hero-shop-day-wall-light);
  --door: var(--hero-shop-day-door);
  --door-deep: var(--hero-shop-day-door-deep);
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--wall);
  color: var(--hero-shop-ink);
  font-family: "Zen Maru Gothic", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
  transition: background-color .9s var(--late);
}
.is-night .hero-shop__stage {
  --late: 0s;
  --wall: var(--hero-shop-night-wall);
  --wall-deep: var(--hero-shop-night-wall-deep);
  --wall-light: var(--hero-shop-night-wall-light);
  --door: var(--hero-shop-night-door);
  --door-deep: var(--hero-shop-night-door-deep);
}
.hero-shop__stage > *,
.hero-shop__scene > *,
.hero-shop__glass > *,
.hero-shop__pane > *,
.hero-shop__mirror > * { position: absolute; }
.hero-shop__scene,
.hero-shop__wall,
.hero-shop__room,
.hero-shop__dusk,
.hero-shop__mirror,
.hero-shop__mirror > *,
.hero-shop__goods,
.hero-shop__glare { inset: 0; }
.hero-shop:not(.is-ready) .hero-shop__stage > * { visibility: hidden; }
.hero-shop__stage :focus-visible { outline: 3px solid var(--hero-shop-fg); outline-offset: 3px; border-radius: 6px; box-shadow: 0 0 0 8px var(--hero-shop-ink); }

/* ===== 店構え ===== */
/* 羽目板はガラスの高さから下だけ。メニューの後ろは無地にする */
.hero-shop__wall::before {
  position: absolute;
  inset: calc(var(--glass-top) - var(--frame) - 7px) 0 0;
  border-top: 3px solid var(--wall-light);
  background: repeating-linear-gradient(90deg, var(--wall-deep) 0 2px, transparent 2px calc(var(--u) * 46px));
  content: "";
}
.hero-shop__wall::after { position: absolute; top: calc(var(--ground) - var(--u) * 16px); right: 0; left: 0; height: calc(var(--u) * 16px); background: var(--wall-deep); content: ""; }
.hero-shop__glass {
  overflow: hidden;
  box-shadow: 0 0 0 var(--frame) var(--wall-light), 0 0 0 calc(var(--frame) + 3px) var(--wall-deep), 0 calc(var(--frame) + 9px) 0 3px var(--wall-deep);
}
.hero-shop__door { background: var(--door); box-shadow: 0 0 0 var(--frame) var(--wall-deep); transition: background-color .9s var(--late); }
.hero-shop__door::before { position: absolute; right: 13.5%; bottom: 5%; left: 13.5%; height: 9%; border-radius: calc(var(--u) * 5px); background: var(--door-deep); content: ""; }
.hero-shop__door::after { position: absolute; top: 50%; left: 4.6%; width: 4.2%; height: 19%; border-radius: 99px; background: linear-gradient(90deg, var(--hero-shop-brass-light), var(--hero-shop-brass)); content: ""; }
.hero-shop__pane { position: absolute; overflow: hidden; border-radius: calc(var(--u) * 5px); box-shadow: 0 0 0 calc(var(--u) * 5px) var(--door-deep); }

/* ===== ガラス =====
   日が暮れると、まずガラス一面に夕日が映り、--on だけ間をおいて明かりが1つずつつく。扉のガラスには夕日が残る */
.hero-shop__room {
  background:
    repeating-linear-gradient(90deg, var(--hero-shop-plank) 0 1.5px, transparent 1.5px calc(var(--u) * 62px)),
    linear-gradient(var(--hero-shop-paper-1), var(--hero-shop-paper-2) 16%, var(--hero-shop-paper-3) 42%, var(--hero-shop-paper-4));
}
.hero-shop__mirror > *,
.hero-shop__dusk { background: var(--image-day) var(--sky-x) var(--sky-y) / var(--sky-w) auto no-repeat, linear-gradient(var(--hero-shop-day-sky-top), var(--hero-shop-day-sky-bottom)); }
.hero-shop__mirror > :first-child,
.hero-shop__dusk { background-image: var(--image-evening), linear-gradient(var(--hero-shop-night-sky-top), var(--hero-shop-night-sky-bottom)); transition: opacity .35s .15s; }
.hero-shop__mirror > :last-child { transition: opacity 1s var(--late); }
.is-night .hero-shop__mirror > :last-child { opacity: 0; transition: opacity .9s; }
.is-night .hero-shop__glass .hero-shop__mirror > :first-child { opacity: 0; transition: opacity .6s calc(var(--on) + .05s); }
.hero-shop__dusk {
  background-position: 50% 0, 0 0;
  background-size: 112% auto, auto;
  opacity: 0;
  -webkit-mask: linear-gradient(#000 4%, rgb(0 0 0 / .55) 13%, transparent 27%);
  mask: linear-gradient(#000 4%, rgb(0 0 0 / .55) 13%, transparent 27%);
}
.is-night .hero-shop__dusk { opacity: 1; transition: opacity .5s var(--on); }
.hero-shop__goods { opacity: .48; transition: opacity .4s .1s; }
.hero-shop__goods :deep(svg) { display: block; width: 100%; height: 100%; overflow: visible; }
.is-night .hero-shop__goods { opacity: 1; transition: opacity .6s calc(var(--on) + .05s); }
.is-night .hero-shop__pane .hero-shop__goods { opacity: 0; }
.hero-shop__glare {
  background: linear-gradient(112deg, transparent 12%, rgb(var(--hero-shop-glare) / .16) 12.1% 21%, transparent 21.1% 24%, rgb(var(--hero-shop-glare) / .1) 24.1% 27%, transparent 27.1%);
  box-shadow: inset 0 calc(var(--u) * 14px) calc(var(--u) * 10px) var(--hero-shop-eaves);
  transition: opacity .9s var(--late);
}
.is-night .hero-shop__glare { opacity: .4; }
.hero-shop__glow {
  background: radial-gradient(closest-side, rgb(var(--hero-shop-glow) / .95), rgb(var(--hero-shop-glow-low) / .5) 38%, transparent);
  opacity: 0;
  transition: opacity .16s calc((2 - var(--i)) * .12s);
  translate: -50% -22%;
}
/* animation にすると、画面の外から戻るたびにつき直す */
.is-night .hero-shop__glow { opacity: 1; transition: opacity .34s calc(var(--on) + var(--i) * .28s); }
/* 明るくなりかけて一度沈み、つく。var() を含む宣言は、読めない値があると前の宣言に戻らず無効になるので、分けて足す */
@supports (transition-timing-function: linear(0, 1)) {
  .is-night .hero-shop__glow { transition-timing-function: linear(0, .9 30%, .25 48%, 1); }
}
.hero-shop__goods :deep(.hero-shop__bulb) { fill: var(--hero-shop-bulb-off); transition: fill .16s calc((2 - var(--i)) * .12s); }
.is-night .hero-shop__goods :deep(.hero-shop__bulb) { fill: var(--hero-shop-bulb-on); transition: fill .1s calc(var(--on) + var(--i) * .28s); }

/* ===== 歩道 ===== */
.hero-shop__street { top: var(--ground); right: 0; bottom: 0; left: 0; overflow: hidden; background: linear-gradient(var(--hero-shop-day-stone-top), var(--hero-shop-day-stone-bottom)); }
.hero-shop__street::before { position: absolute; inset: 0; background: linear-gradient(var(--hero-shop-night-stone-top), var(--hero-shop-night-stone-bottom)); opacity: 0; transition: opacity .9s var(--late); content: ""; }
.is-night .hero-shop__street::before { opacity: 1; }
.hero-shop__joints { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--hero-shop-day-joint); stroke-width: 1.6; }
.is-night .hero-shop__joints { stroke: var(--hero-shop-night-joint); }
.hero-shop__light { position: absolute; inset: 0; background: linear-gradient(var(--hero-shop-light-1), var(--hero-shop-light-2) 60%, var(--hero-shop-light-3)); opacity: 0; transition: opacity .25s; }
.is-night .hero-shop__light { opacity: 1; transition: opacity .75s var(--on) steps(3, end); }
.hero-shop__shadow { position: absolute; inset: 0; color: var(--hero-shop-shadow); font-weight: 900; line-height: 1; opacity: .82; filter: blur(1.4px); }
.hero-shop__shadow > span { position: absolute; top: 0; left: 0; transform-origin: 0 0; white-space: pre; }
.hero-shop__shadow > .hero-shop__ribbon { right: 0; bottom: 0; background: currentcolor; }

/* 店先の品。夜は、店の明かりを背に受けて暗くなる */
.hero-shop__front { overflow: visible; transition: filter .9s var(--late); }
.hero-shop__front > ellipse { fill: var(--hero-shop-front-shade); }
.is-night .hero-shop__front { filter: sepia(.25) brightness(.68); }

/* ===== 2人。いつも同じ場所に立ち、周りだけが替わる ===== */
.hero-shop__pair > * {
  position: absolute;
  inset: 0;
  background: var(--hero-shop-day-people);
  -webkit-mask: var(--image-couple) 0 0 / 100% 100% no-repeat;
  mask: var(--image-couple) 0 0 / 100% 100% no-repeat;
  transition: background-color .9s var(--late), opacity .3s;
}
.is-night .hero-shop__pair > :last-child { background-color: var(--hero-shop-night-people); }
/* 昼の足もとの影。店名の影と同じく、右下へ落ちる */
.hero-shop__pair::before { position: absolute; top: 96.6%; left: 20%; width: 86%; height: 3.4%; border-radius: 50%; background: var(--hero-shop-feet-shade); filter: blur(2px); transition: opacity .4s; content: ""; }
.is-night .hero-shop__pair::before { opacity: 0; }
/* 店の明かりを背に受けて、影が手前へ伸びる。明かりは窓の中ほどにあるので、外側へ流れる */
.hero-shop__pair > :first-child { background: linear-gradient(transparent 8%, var(--hero-shop-shadow) 62%); opacity: 0; transform: skewX(13deg) scaleY(-.46); transform-origin: 50% 98.5%; }
.is-night .hero-shop__pair > :first-child { opacity: .8; transition: opacity .75s var(--on) steps(3, end); }
.is-tall .hero-shop__pair > :first-child { transform: skewX(-14deg) scaleY(-.4); }

/* ===== ガラスに書いた店名・印・一言 ===== */
.hero-shop__name,
.hero-shop__lead,
.hero-shop__tag { margin: 0; padding: 0; font-family: inherit; pointer-events: none; }
.hero-shop__name { width: 0; }
.hero-shop__letters {
  position: absolute;
  color: var(--hero-shop-day-paint);
  font-weight: 900;
  line-height: 1;
  text-shadow: .022em .034em 0 var(--hero-shop-day-paint-edge), .09em .17em .07em var(--hero-shop-day-paint-shade);
  transition: color .4s .25s, text-shadow .4s .25s;
}
.hero-shop__letters > span { position: absolute; top: 0; left: 0; transform-origin: 50% 0; white-space: pre; }
.hero-shop__stage .is-latin { font-family: Lobster, sans-serif; font-weight: 400; }
.is-night .hero-shop__letters { color: var(--hero-shop-night-paint); text-shadow: .022em .034em 0 transparent, .09em .17em .07em transparent; transition: color .35s calc(var(--on) + .05s), text-shadow .35s calc(var(--on) + .05s); }

.hero-shop__lead {
  width: max-content;
  padding: .36em 1.35em .42em;
  background: var(--hero-shop-day-paint);
  clip-path: polygon(0 0, 100% 0, calc(100% - .55em) 50%, 100% 100%, 0 100%, .55em 50%);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: .06em;
  text-align: center;
  transition: background-color .4s .25s;
  translate: -50% 0;
}
.hero-shop__lead > span { display: -webkit-box; overflow: hidden; color: var(--hero-shop-day-paint-edge); -webkit-box-orient: vertical; -webkit-line-clamp: 2; word-break: auto-phrase; text-wrap: balance; transition: color .4s .25s; }
.is-night .hero-shop__lead { background: var(--hero-shop-night-paint); transition: background-color .35s calc(var(--on) + .05s); }
.is-night .hero-shop__lead > span { color: var(--hero-shop-night-paint-cut); transition: color .35s calc(var(--on) + .05s); }

.hero-shop__emblem { overflow: visible; fill: currentcolor; color: var(--hero-shop-day-paint); filter: drop-shadow(.8px 1.4px 0 var(--hero-shop-day-paint-edge)); pointer-events: none; transition: color .4s .25s, filter .4s .25s; }
.hero-shop__emblem :deep(:is(.is-line, .is-cut)) { fill: none; stroke: currentcolor; stroke-width: 3.4; stroke-linecap: round; }
.hero-shop__emblem :deep(.is-cut) { stroke: var(--hero-shop-day-glass); stroke-width: 2.4; transition: stroke .4s .25s; }
.is-night .hero-shop__emblem { color: var(--hero-shop-night-paint); filter: none; transition: color .35s calc(var(--on) + .05s), filter .35s calc(var(--on) + .05s); }
.is-night .hero-shop__emblem :deep(.is-cut) { stroke: var(--hero-shop-night-glass); transition: stroke .35s calc(var(--on) + .05s); }

/* ===== 扉の札。1em は札の幅の 1/100 ===== */
.hero-shop__tag { perspective: 900px; transform-origin: 50% -34%; }
.is-ready .hero-shop__tag { animation: hero-shop-sway 2.6s cubic-bezier(.3, 0, .3, 1); }
@keyframes hero-shop-sway {
  0% { rotate: -5deg; }
  22% { rotate: 3.4deg; }
  44% { rotate: -2deg; }
  66% { rotate: 1.1deg; }
  84% { rotate: -.4deg; }
  100% { rotate: 0deg; }
}
.hero-shop__tag::before {
  --thread: transparent calc(50% - .9em), var(--hero-shop-paper) calc(50% - .8em) calc(50% + .8em), transparent calc(50% + .9em);
  position: absolute;
  right: 13%;
  bottom: calc(100% - 4em);
  left: 13%;
  height: 30em;
  background: linear-gradient(to bottom right, var(--thread)) 0 0 / 50% 100% no-repeat, linear-gradient(to bottom left, var(--thread)) 100% 0 / 50% 100% no-repeat;
  content: "";
}
.hero-shop__tag::after { position: absolute; bottom: calc(100% + 23.5em); left: calc(50% - 3em); width: 6em; height: 6em; border-radius: 50%; background: var(--hero-shop-pin); content: ""; }
.hero-shop__plate {
  --face: var(--hero-shop-paper);
  --line: var(--hero-shop-ink);
  position: relative;
  display: grid;
  gap: 3em;
  justify-items: center;
  padding: 12em 0 11em;
  border-radius: 7em;
  background: var(--face);
  box-shadow: inset 0 0 0 1.4em var(--line), inset 0 0 0 3em var(--face), inset 0 0 0 3.8em var(--line), 0 5em 7em var(--hero-shop-tag-shade);
  color: var(--line);
}
.hero-shop__plate.is-closed { --face: var(--hero-shop-ink); --line: var(--hero-shop-paper); }
.hero-shop__plate.is-alone { padding: 17em 0; }
.hero-shop__plate > b { margin-right: -.04em; font-size: var(--word); font-weight: 900; line-height: 1.05; letter-spacing: .04em; }
.hero-shop__plate > small { font-size: max(10.5em, 11px); text-align: center; text-wrap: balance; font-variant-numeric: tabular-nums; line-height: 1.2; letter-spacing: .03em; }
/* 英語など、札の幅いっぱいになる文だけ、縁から離す */
.hero-shop__plate > .is-long { padding: 0 .45em; }
.hero-shop__plate.is-flipping { animation: hero-shop-flip .6s cubic-bezier(.45, 0, .3, 1); }
@keyframes hero-shop-flip {
  0% { transform: none; }
  43% { transform: rotateY(90deg); }
  43.1% { transform: rotateY(-90deg); }
  100% { transform: none; }
}

/* ===== 明かりのひも。押せる範囲は動かさず、札とひもだけを引き下げる ===== */
.hero-shop__cord {
  top: calc(var(--glass-top) - var(--frame));
  left: calc(var(--glass-left) + var(--u) * 24px);
  padding: calc(var(--u) * 30px) 0 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: clamp(14.5px, calc(var(--u) * 18px), 30px);
  cursor: pointer;
}
.hero-shop__switch {
  position: relative;
  display: flex;
  gap: .45em;
  align-items: center;
  min-height: 44px;
  padding: .62em 1em .62em .75em;
  border-radius: .5em;
  background: var(--hero-shop-yellow);
  box-shadow: inset 0 0 0 2px transparent, 0 .2em 0 var(--hero-shop-yellow-edge), 0 .45em .8em var(--hero-shop-switch-shade);
  color: var(--hero-shop-ink);
  line-height: 1.2;
  white-space: nowrap;
  transition: translate .3s cubic-bezier(.2, .8, .2, 1), background-color .3s, color .3s, box-shadow .3s;
}
.hero-shop__switch::before { position: absolute; bottom: calc(100% - 2px); left: 1.9em; width: max(2px, .14em); height: 320px; background: var(--hero-shop-paper); content: ""; }
.hero-shop__switch > svg { flex: none; width: 1.45em; height: 1.45em; fill: currentcolor; }
.is-night .hero-shop__switch { background: var(--hero-shop-ink); box-shadow: inset 0 0 0 2px var(--hero-shop-yellow), 0 .2em 0 var(--hero-shop-ink-edge), 0 .45em .8em var(--hero-shop-switch-shade); color: var(--hero-shop-yellow); }
.hero-shop__cord:hover .hero-shop__switch { translate: 0 max(4px, calc(var(--u) * 7px)); }
.hero-shop__switch.is-pulled { animation: hero-shop-pull .5s cubic-bezier(.3, 1.6, .5, 1); }
.hero-shop__stage .hero-shop__cord:focus-visible { outline: none; box-shadow: none; }
.hero-shop__cord:focus-visible .hero-shop__switch { outline: 3px solid var(--hero-shop-fg); outline-offset: 3px; box-shadow: 0 0 0 9px var(--hero-shop-ink); }
@keyframes hero-shop-pull { 30% { translate: 0 calc(var(--u) * 24px); } }

/* ===== 立て看板 ===== */
.hero-shop__board {
  bottom: calc(var(--b) * 34px);
  left: calc(var(--door-left) - var(--b) * 122px);
  width: calc(var(--b) * 212px);
  filter: drop-shadow(calc(var(--b) * 9px) calc(var(--b) * 10px) calc(var(--b) * 7px) var(--hero-shop-board-shade));
  text-decoration: none;
  transform-origin: 50% 100%;
  transition: rotate .3s cubic-bezier(.2, .8, .2, 1);
}
.hero-shop__board::before,
.hero-shop__board::after { position: absolute; bottom: calc(var(--b) * -16px); width: calc(var(--b) * 15px); height: calc(var(--b) * 40px); background: var(--hero-shop-day-board-leg); transition: background-color .9s var(--late); content: ""; }
.hero-shop__board::before { left: calc(var(--b) * 6px); }
.hero-shop__board::after { right: calc(var(--b) * 6px); }
.hero-shop__face {
  position: relative;
  z-index: 1;
  display: grid;
  gap: calc(var(--b) * 7px);
  justify-items: center;
  padding: calc(var(--b) * 24px) calc(var(--b) * 8px) calc(var(--b) * 18px);
  border: calc(var(--b) * 13px) solid var(--hero-shop-day-board);
  border-radius: calc(var(--b) * 9px);
  background: var(--hero-shop-slate);
  font-size: calc(var(--b) * 21px);
  line-height: 1.2;
  text-align: center;
  transition: border-color .9s var(--late);
}
.hero-shop__stage .hero-shop__face { color: var(--hero-shop-chalk); }
.hero-shop__face > :is(b, span) { width: max-content; font-size: calc(1em * var(--fit, 1)); }
.hero-shop__face > b { font-size: calc(2.9em * var(--fit, 1)); font-weight: 900; line-height: 1.02; }
.hero-shop__face > svg { width: 62%; margin-top: .15em; fill: none; stroke: var(--hero-shop-yellow); stroke-linecap: round; stroke-linejoin: round; stroke-width: 2.6; transition: translate .3s cubic-bezier(.2, .8, .2, 1); }
.hero-shop__board:hover { rotate: -1.6deg; }
.hero-shop__board:hover .hero-shop__face > svg { translate: 8% 0; }
.is-night .hero-shop__face { border-color: var(--hero-shop-night-board); }
.is-night .hero-shop__board::before,
.is-night .hero-shop__board::after { background: var(--hero-shop-night-board-leg); }

/* ===== 縦長と、低い横長 ===== */
.is-tall .hero-shop__board { bottom: 16px; left: 18px; width: calc(var(--u) * 138px); }
.is-tall .hero-shop__face { gap: calc(var(--u) * 4px); padding: calc(var(--u) * 12px) 4px calc(var(--u) * 10px); border-width: calc(var(--u) * 8px); font-size: calc(var(--u) * 14px); }
.is-tall .hero-shop__cord { left: calc(var(--glass-left) + 12px); padding-top: calc(var(--u) * 12px); font-size: calc(var(--u) * 15px); }
.is-low .hero-shop__cord { left: calc(var(--glass-left) + 10px); padding-top: 6px; }

/* 替わるたびに合成の層を作り直すと、Safari で一瞬止まる。見えている間は層を持ったままにする */
.hero-shop:not(.is-still) :is(.hero-shop__dusk, .hero-shop__mirror > *, .hero-shop__goods, .hero-shop__glare, .hero-shop__glow, .hero-shop__light, .hero-shop__pair > *) { will-change: opacity; }

/* 見えていない間と、出すまで、動きを減らす設定のときは、一度に替える */
:is(.is-still, .hero-shop:not(.is-ready)) .hero-shop__stage,
:is(.is-still, .hero-shop:not(.is-ready)) .hero-shop__stage :deep(*) { transition: none !important; animation: none !important; }
:is(.is-still, .hero-shop:not(.is-ready)) .hero-shop__stage :deep(*)::before,
:is(.is-still, .hero-shop:not(.is-ready)) .hero-shop__stage :deep(*)::after { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .hero-shop__stage,
  .hero-shop__stage :deep(*) { transition: none !important; animation: none !important; }
  .hero-shop__stage :deep(*)::before,
  .hero-shop__stage :deep(*)::after { transition: none !important; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--shop { background-color: var(--hero-shop-day-wall); }
html.dark .section-hero.section-hero--shop { background-color: var(--hero-shop-night-wall); }

/* メニューは右寄せのまま、右端を扉の端に合わせる */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--shop) #header.header-transparent:not(.is-scrolled) #header-desktop { padding-right: max(24px, 3.8%) !important; }
</style>
