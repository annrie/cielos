<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { SceneImages } from './sand/scene'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { wordsOf } from '../../words'
import { buttonOf } from './heroButton'
import { CLEAR_AT, cropOf, SandScene, SWAP_AT, TURN_SECONDS } from './sand/scene'
import { fitButton, fitSceneMenu, isDark, setTheme, shrinkToFit, watchSight } from './useHeroScene'
import './scene.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  words?: Words
}>()

const t = wordsOf(props.words)
const cta = buttonOf(props.button)

const root = document.documentElement
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
// 見本のページでは、上に別のものがあるのでメニューに手を出さず、絵も近づくまで読まない
const onTop = !!document.querySelector('.section-hero--sand')

// 砂に出ている側。サイトの明暗(html.dark)が変わると波が寄せ、砂が隠れた瞬間に追いつく。
// ヘッダーの切り替え・OS の設定変更・浮き輪のどれでも、同じ道筋で波が来る
const isEvening = ref(isDark())
const isTurning = ref(false)
const isUnder = ref(false) // 波が砂の上の文字にかかっている間
// waiting: 下敷きの絵だけ / ready: 砂に彫った題字が出ている / flat: WebGL が使えず、絵と普通の文字で見せる
const stage = ref<'waiting' | 'ready' | 'flat'>('waiting')

const beachEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const titleEl = ref<HTMLElement>()
const wordEl = ref<HTMLElement>()
const leadEl = ref<HTMLElement>()
const getEl = ref<HTMLElement>()

const name = computed(() => props.siteName || 'cielos')
const image = (file: string) => `${props.themeUri || ''}/src/assets/images/hero/${file}`
const alt = computed(() => {
  if (!isEvening.value)
    return t('A summer beach seen from directly above. Two sets of footprints follow the edge of the water, and a straw hat and sandals lie on the sand')
  return stage.value === 'flat'
    ? t('A beach at dusk seen from directly above. Two sets of footprints follow the edge of the water')
    : t('A beach at dusk seen from directly above. The long shadows of two people standing close together stretch from the edge of the water')
})

let scene: SandScene | null = null
let turning: { seconds: number, toEvening: boolean, done: () => void } | null = null
let isSeen = onTop
let isGone = false
let frame = 0
let last = 0

// ===== 波 =====

// 波が来ていない間は、ゆるく揺れるだけなので毎秒 30 回で足りる
const IDLE_GAP = 1000 / 30 - 4

function tick(now: number) {
  frame = 0
  if (!scene)
    return
  if (!turning && now - last < IDLE_GAP)
    return run()

  const elapsed = Math.min(0.1, (now - last) / 1000)
  last = now
  if (turning) {
    turning.seconds += elapsed
    isUnder.value = turning.seconds < CLEAR_AT
    if (onTop)
      root.classList.toggle('hero-scene-turning', isUnder.value)
    if (turning.seconds > SWAP_AT)
      isEvening.value = turning.toEvening
    if (turning.seconds >= TURN_SECONDS)
      finishTurn()
    else
      scene.turn(turning.seconds, turning.toEvening)
  }
  scene.draw(elapsed)
  run()
}

function run() {
  // 波の途中で「動きを減らす」に変わったら、途中で止めずに終わらせる。
  // Chromium では、描画中に matches を読むと change が届かないことがあるので、ここで見る
  if (calm.matches)
    return finishTurn()
  if (!frame && scene && isSeen && !document.hidden)
    frame = requestAnimationFrame(tick)
}

function wake() {
  last = performance.now()
  run()
}

function settle(toEvening: boolean) {
  isEvening.value = toEvening
  scene?.rest(toEvening)
  scene?.draw(0)
}

function finishTurn() {
  if (!turning)
    return
  const { toEvening, done } = turning
  turning = null
  isTurning.value = false
  isUnder.value = false
  if (onTop)
    root.classList.remove('hero-scene-turning')
  settle(toEvening)
  done()
}

function turn(toEvening: boolean) {
  // 見えていないときと、動きを減らす設定のときは、波を出さずに替える
  if (!scene || !isSeen || document.hidden || calm.matches) {
    settle(toEvening)
    return
  }
  return new Promise<void>((done) => {
    turning = { seconds: 0, toEvening, done }
    isTurning.value = true
    wake()
  })
}

// 波の途中で明暗がまた変わることがあるので、引き終えるたびに照らし合わせる
let isSyncing = false
async function syncSide() {
  if (isSyncing)
    return
  isSyncing = true
  while (isEvening.value !== isDark())
    await turn(isDark())
  isSyncing = false
}

function callWave() {
  if (!isTurning.value)
    setTheme(isEvening.value ? 'light' : 'dark')
}

// ===== 置き場所 =====

let fitted = ''

/** 長いサイト名とキャッチフレーズは縮めて、足跡の手前(縦長では画面の幅)に収める */
function fit() {
  const [beach, title, word] = [beachEl.value, titleEl.value, wordEl.value]
  if (!beach || !title || !word)
    return
  const width = beach.clientWidth
  const height = beach.clientHeight
  if (!width || !height)
    return
  // 横長では、いちばん左の足跡(絵の幅の .523)より手前まで
  const { tall, scale, x } = cropOf(width, height)
  const edge = tall ? width * 0.95 : scale * 0.523 - x
  shrinkToFit(title, 'offsetWidth', edge - title.offsetLeft, 0.1)
  const lead = leadEl.value
  if (lead) {
    // 折り返す前の長さで測る。縮めても入らないときだけ折り返す
    lead.style.maxWidth = 'none'
    shrinkToFit(lead, 'offsetWidth', edge - lead.offsetLeft, 0.6)
    lead.style.maxWidth = `${edge - lead.offsetLeft}px`
  }
  const get = getEl.value
  if (get) {
    // 麦わら帽子(横長では絵の幅の .339 から、縦長では絵の高さの .772 まで)にかからない所まで。
    // 正方形に近い横長では板が帽子の上にあるので、足跡まで使う
    const isAbove = !tall && width / height <= 1.46
    const room = tall
      ? edge - (width + x - scale / 1.5 * 0.772)
      : (isAbove ? edge : scale * 0.339 - x) - get.offsetLeft
    fitButton(get, room - (tall ? 6 : 26))
  }
  if (onTop) {
    root.classList.toggle('hero-sand-tall', tall)
    fitSceneMenu()
  }

  const { fontSize, fontFamily } = getComputedStyle(title)
  const size = Number.parseFloat(fontSize)
  const key = [width, height, size, devicePixelRatio].join()
  if (!scene || key === fitted)
    return
  fitted = key
  scene.layout(width, height, {
    text: name.value,
    font: fontFamily,
    size,
    x: title.offsetLeft,
    y: title.offsetTop + word.offsetTop + size * 0.84,
    width: word.offsetWidth,
  })
  scene.draw(0)
}

let fitFrame = 0
function fitSoon() {
  fitFrame ||= requestAnimationFrame(() => {
    fitFrame = 0
    fit()
  })
}

// ===== 準備 =====

async function load(file: string) {
  const img = new Image()
  img.src = image(file)
  await img.decode()
  return img
}

let images: SceneImages | null = null

function build() {
  if (!images || !canvasEl.value || isGone)
    return
  try {
    scene = new SandScene(canvasEl.value, images)
    scene.rest(isEvening.value)
    fitted = ''
    fit()
    stage.value = 'ready'
    wake()
  }
  catch (error) {
    console.warn('[HeroSand] Showing the picture and plain text instead:', error)
    scene = null
    stage.value = 'flat'
  }
}

let isPrepared = false
async function prepare() {
  if (isPrepared)
    return
  isPrepared = true
  try {
    const [day, evening, couple] = await Promise.all([
      load('sand-day.webp'),
      load('sand-evening.webp'),
      load('sand-couple.webp'),
      document.fonts.load('400 100px Lobster', name.value),
    ])
    images = { day, evening, couple }
  }
  catch (error) {
    console.warn('[HeroSand] Could not load the picture:', error)
    stage.value = 'flat'
    return
  }
  build()
}

// 端末の都合で WebGL が取り上げられたら、戻るまで絵と普通の文字で見せる
function onLost(event: Event) {
  event.preventDefault()
  scene = null
  finishTurn()
  stage.value = 'flat'
}

let themeObserver: MutationObserver | null = null
let sizeObserver: ResizeObserver | null = null
let nearObserver: IntersectionObserver | null = null
let seenObserver: IntersectionObserver | null = null

onMounted(() => {
  const beach = beachEl.value!
  themeObserver = new MutationObserver(syncSide)
  themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
  sizeObserver = new ResizeObserver(fitSoon)
  sizeObserver.observe(beach)
  document.fonts.ready.then(fitSoon)

  seenObserver = watchSight(beach, (isIn) => {
    isSeen = isIn
    if (isSeen)
      wake()
    else
      finishTurn()
  })
  nearObserver = watchSight(beach, (isNear) => {
    if (isNear)
      prepare()
  }, '100% 0px')

  document.addEventListener('visibilitychange', wake)
  calm.addEventListener('change', wake)
  canvasEl.value!.addEventListener('webglcontextlost', onLost)
  canvasEl.value!.addEventListener('webglcontextrestored', build)
  syncSide()
})

onUnmounted(() => {
  isGone = true
  cancelAnimationFrame(frame)
  cancelAnimationFrame(fitFrame)
  for (const observer of [themeObserver, sizeObserver, nearObserver, seenObserver])
    observer?.disconnect()
  document.removeEventListener('visibilitychange', wake)
  calm.removeEventListener('change', wake)
  turning?.done()
  scene?.dispose()
  scene = null
  root.classList.remove('hero-scene-turning', 'hero-scene-compact', 'hero-sand-tall')
})
</script>

<template>
  <div
    class="hero-sand hero-scene"
    :class="[`is-${stage}`, { 'is-evening': isEvening, 'is-turning': isTurning, 'is-under': isUnder }]"
  >
    <div ref="beachEl" class="hero-sand__beach">
      <img
        class="hero-sand__ground"
        :src="image(isEvening ? 'sand-evening.webp' : 'sand-day.webp')"
        width="2048"
        height="1365"
        :alt="alt"
        :loading="onTop ? 'eager' : 'lazy'"
        :fetchpriority="onTop ? 'high' : 'auto'"
      >
      <canvas ref="canvasEl" class="hero-sand__scene" aria-hidden="true" />

      <!-- 題字は canvas が砂に彫る。ここは場所と大きさを決め、読み上げと検索に渡す -->
      <h1 ref="titleEl" class="hero-sand__title">
        <span ref="wordEl">{{ name }}</span>
      </h1>
      <p v-if="tagline" ref="leadEl" class="hero-sand__lead">
        {{ tagline }}
      </p>

      <a v-if="cta" ref="getEl" class="hero-sand__get" v-bind="cta.link">
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
          <path class="hero-sand__plank" d="M5 9 38 5 92 7 168 4 246 6 292 5 296 22 292 33 297 46 294 74 240 76 150 73 70 77 8 74 3 58 7 44 2 30Z" />
          <path class="hero-sand__plank-foot" d="M8 66 70 69 150 65 240 68 291 66 292 72 240 74 150 71 70 75 9 72Z" />
          <path class="hero-sand__plank-grain" d="M12 24C60 18 110 29 170 22S260 20 286 25M14 52C70 58 120 46 190 54S262 50 288 53" />
          <path class="hero-sand__plank-chip" d="M7 12 30 8 24 14ZM270 8 291 8 292 18 282 12ZM8 60 18 66 8 70Z" />
          <circle class="hero-sand__nail" cx="14" cy="40" r="2.6" />
          <circle class="hero-sand__nail" cx="285" cy="40" r="2.6" />
        </svg>
        <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
      </a>

      <button class="hero-sand__wave" type="button" :aria-disabled="isTurning" @click="callWave">
        <i aria-hidden="true" /><span>{{ isEvening ? t('Bring in the daytime tide') : t('Bring in the evening tide') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* 器の大きさはヘッダーの型や管理バーで変わるので、画面ではなく器を基準に測る(cqw / cqh) */
.hero-sand {
  container: hero-sand / size;
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 118px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも絵を通す */
.section-hero .hero-sand {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-sand__beach {
  --fg: var(--hero-sand-day-fg);
  --title-fg: var(--hero-sand-day-title);
  --plank: var(--hero-sand-day-plank);
  --grain: var(--hero-sand-day-plank-grain);
  --chip: var(--hero-sand-day-plank-chip);
  --fall: 6px 8px 0;
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--hero-sand-day-ground);
  color: var(--fg);
  font-family: "Zen Kaku Gothic New", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
}
.is-evening .hero-sand__beach {
  --fg: var(--hero-sand-evening-fg);
  --title-fg: var(--hero-sand-evening-title);
  --plank: var(--hero-sand-evening-plank);
  --grain: var(--hero-sand-evening-plank-grain);
  --chip: var(--hero-sand-evening-plank-chip);
  --fall: -11px -5px 0; /* 夕日は海の側から差す */
  background: var(--hero-sand-evening-ground);
}
.hero-sand__beach > * { position: absolute; }
.hero-sand__beach :focus-visible { outline: 3px solid var(--hero-scene-ink); outline-offset: 3px; box-shadow: 0 0 0 3px var(--hero-scene-paper); }

/* 下敷きの絵。sand/scene.ts の layout() と同じ切り方にして、canvas に替わっても動いて見えないようにする */
.hero-sand__ground {
  --s: max(100cqw, 150cqh);
  top: calc((var(--s) / 1.5 - 100cqh) * -.62);
  left: calc(100cqw - var(--s));
  width: var(--s);
  max-width: none;
  height: calc(var(--s) / 1.5);
}
.hero-sand__scene { inset: 0; width: 100%; height: 100%; visibility: hidden; }
.is-ready .hero-sand__scene { visibility: visible; }

.hero-sand__title {
  top: 22cqh;
  left: 4.6cqw;
  display: flex;
  align-items: flex-end;
  height: min(24.7cqw, 48.3cqh);
  margin: 0;
  font: 400 calc(var(--title-size) * var(--fit, 1))/1.05 Lobster, cursive;
  letter-spacing: normal;
  opacity: 0;
  pointer-events: none;
  white-space: nowrap;
  --title-size: min(23.5cqw, 46cqh);
}
.is-flat .hero-sand__title { opacity: 1; }

.hero-sand__lead {
  top: calc(22cqh + min(25.5cqw, 50cqh));
  left: 5.6cqw;
  width: max-content;
  margin: 0;
  font-size: calc(clamp(17px, 2cqw, 34px) * var(--fit, 1));
  line-height: 1.5;
  letter-spacing: .02em;
  transition: opacity 420ms, color 900ms;
}
/* global.css はダーク時に、見本の中の見出しと段落を白くする */
.hero-sand__beach .hero-sand__title { color: var(--title-fg); }
.hero-sand__beach .hero-sand__lead { color: var(--fg); }
/* 波が来ている間、砂の上の文字は消える */
.is-under .hero-sand__lead { opacity: 0; }

/* 流れ着いた板 */
.hero-sand__get {
  bottom: 7.5cqh;
  left: 5.2cqw;
  display: flex;
  gap: .7em;
  align-items: center;
  width: max-content;
  padding: .8em 2em .85em 1.7em;
  color: var(--hero-scene-ink);
  --get-size: clamp(16px, 1.4cqw, 22px);
  font-size: calc(var(--get-size) * var(--fit, 1));
  line-height: 1.5;
  text-decoration: none;
  rotate: -2.5deg;
}
.hero-sand__get svg {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(var(--fall) rgb(var(--hero-sand-shadow-rgb) / .34));
  transition: filter 180ms;
}
.hero-sand__get { isolation: isolate; }
.hero-sand__get.is-stacked { flex-direction: column; gap: .2em; align-items: flex-start; }
.hero-sand__get:hover svg { filter: drop-shadow(2px 3px 0 rgb(var(--hero-sand-shadow-rgb) / .42)) brightness(1.06); }
.hero-sand__get b { font-size: 1.9em; font-weight: 900; line-height: 1; }
.hero-sand__get path { stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hero-sand__plank { fill: var(--plank); stroke: var(--hero-sand-line); stroke-width: 2.4; }
.hero-sand__plank-foot { fill: var(--grain); }
.hero-sand__plank-grain { fill: none; stroke: var(--grain); stroke-width: 1.6; }
.hero-sand__plank-chip { fill: var(--chip); }
.hero-sand__nail { fill: var(--hero-sand-line); }

/* 波が来ると、板は浮いて流される。長さは sand/scene.ts の TURN_SECONDS と同じ */
.is-turning .hero-sand__get { animation: hero-sand-float 6.2s ease-in-out; }
@keyframes hero-sand-float {
  0%, 12% { translate: 0 0; rotate: -2.5deg; }
  24% { translate: -10px -8px; rotate: -6deg; }
  38% { translate: 8px 5px; rotate: 1deg; }
  52% { translate: -4px -3px; rotate: -4deg; }
  68%, 100% { translate: 0 0; rotate: -2.5deg; }
}

/* 沖に浮いている浮き輪を押すと、波が寄せる */
.hero-sand__wave {
  top: 9cqh;
  right: 2.6cqw;
  display: grid;
  gap: 12px;
  justify-items: center;
  width: clamp(124px, 11.5cqw, 176px);
  padding: 0;
  border: 0;
  background: none;
  color: var(--hero-sand-tag-fg);
  font: inherit;
  cursor: pointer;
}
.hero-sand__wave i {
  width: 78%;
  aspect-ratio: 1;
  border: 2px solid var(--hero-sand-line);
  border-radius: 50%;
  background:
    radial-gradient(closest-side, transparent 47%, var(--hero-sand-line) 47.5% 50%, transparent 50.5%),
    repeating-conic-gradient(from -22deg, var(--hero-sand-buoy) 0 45deg, var(--hero-sand-buoy-band) 0 90deg);
  mask: radial-gradient(closest-side, transparent 47%, #000 47.5%);
  animation: hero-sand-bob 5.2s ease-in-out infinite alternate;
}
.hero-sand__wave span { box-sizing: border-box; width: max-content; max-width: 9.8em; padding: .4em .8em .45em; border-radius: .5em; background: var(--hero-sand-tag); font-size: clamp(14px, 1.05cqw, 17px); line-height: 1.5; text-align: center; text-wrap: balance; }
.hero-sand__wave:hover i { animation-duration: 1.4s; }
.is-turning .hero-sand__wave { pointer-events: none; }
@keyframes hero-sand-bob {
  from { translate: -3px 2px; rotate: -7deg; }
  to { translate: 4px -4px; rotate: 8deg; }
}

/* 縦長: 絵を 90 度回し、海を下に置く */
@container hero-sand (orientation: portrait) {
  .hero-sand__ground {
    --s: max(100cqh, 150cqw);
    top: calc(100cqh - var(--s));
    left: calc(100cqw + (var(--s) / 1.5 - 100cqw) * .98);
    transform: rotate(90deg);
    transform-origin: 0 0;
  }
  .hero-sand__title { top: 11cqh; left: 6cqw; height: min(36.8cqw, 21cqh); --title-size: min(35cqw, 20cqh); }
  .hero-sand__lead { top: calc(11cqh + min(39cqw, 22.5cqh)); left: 7cqw; font-size: calc(clamp(17px, 4.7cqw, 34px) * var(--fit, 1)); }
  .hero-sand__get { right: 5cqw; bottom: 48cqh; left: auto; --get-size: clamp(16px, 4.1cqw, 24px); }
  .hero-sand__get.is-stacked { bottom: calc(48cqh - 1.7em); }
  .hero-sand__wave { top: auto; right: 5cqw; bottom: 4cqh; grid-template-columns: auto auto; align-items: center; width: auto; }
  .hero-sand__wave i { width: clamp(74px, 20cqw, 120px); }
  .hero-sand__wave span { order: -1; font-size: clamp(15px, 4cqw, 20px); }
}

/* 縦長でも背が低めのとき: キャッチフレーズが帽子に重なるので、帽子の右へ */
@container hero-sand (orientation: portrait) and (min-aspect-ratio: 1/2) {
  .hero-sand__lead { left: calc(5cqw + max(100cqh, 150cqw) * .138); }
}

/* 小さめの横長: 板が帽子に触れないように寄せる */
@container hero-sand (orientation: landscape) and (max-width: 1100px) {
  .hero-sand__get { left: 3.4cqw; }
}

/* 横向きのスマホと、横に広くて背の低い窓: 題字から板までを詰める */
@container hero-sand (orientation: landscape) and ((max-height: 520px) or ((max-height: 660px) and (min-aspect-ratio: 2.1))) {
  .hero-sand__title { top: 15cqh; height: 43cqh; --title-size: min(23.5cqw, 41cqh); }
  .hero-sand__lead { top: 61cqh; }
  .hero-sand__get { bottom: 5cqh; padding-block: .5em .55em; }
}
@container hero-sand (orientation: landscape) and (max-height: 520px) and (max-width: 720px) {
  .hero-sand__get { left: 2.4cqw; padding-inline: 1.2em 1.4em; --get-size: 14px; }
}

/* 正方形に近い横長: 帽子が左へ寄って板に重なるので、板を帽子の上へ */
@container hero-sand (orientation: landscape) and (max-aspect-ratio: 1.46) {
  .hero-sand__get { bottom: 22cqh; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-sand__beach *, .is-turning .hero-sand__get { animation: none; transition: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--sand { background-color: var(--hero-sand-day-ground); }
html.dark .section-hero.section-hero--sand { background-color: var(--hero-sand-evening-ground); }

/* スマホのアドレスバーが縮むたびに砂を彫り直さないよう、高さを小さい側で固定する */
.section-hero.section-hero--sand {
  min-height: max(360px, calc(100svh - var(--header-h-actual, var(--header-h, 64px)) - var(--wp-admin--admin-bar--height, 0px)));
}
body.header-pattern-transparent .section-hero.section-hero--sand { min-height: max(360px, calc(100svh - var(--wp-admin--admin-bar--height, 0px))); }

/* ===== 透明ヘッダーを、砂の上のメニューとして見せる(トップだけ) =====
   右の海には浮き輪があるので、メニューは左の砂に寄せ、足跡の手前までに収める */
html:not(.dark) body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) {
  --header-fg: var(--hero-sand-day-fg);
  --header-hover-fg: var(--hero-sand-day-fg);
  --header-active-fg: var(--hero-sand-day-fg);
  color: var(--hero-sand-day-fg) !important;
}
html.dark body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) {
  --header-fg: var(--hero-sand-evening-fg);
  --header-hover-fg: var(--hero-sand-evening-fg);
  --header-active-fg: var(--hero-sand-evening-fg);
  /* 夕方の砂は中くらいの明るさなので、札で文字の後ろを明るくする */
  --header-hover-bg: color-mix(in srgb, var(--hero-scene-paper) 12%, transparent);
  --header-active-bg: color-mix(in srgb, var(--hero-scene-paper) 28%, transparent);
  color: var(--hero-sand-evening-fg) !important;
}
html body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) {
  --header-hover-bg: rgb(var(--hero-scene-ink-rgb) / .1);
  --header-active-bg: rgb(var(--hero-scene-ink-rgb) / .14);
  pointer-events: none; /* 浮き輪の上まで広がっているので、押せるのはメニューの中身だけにする */
}
/* custom-links.css はダーク時にリンクを白くする */
html body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a { color: var(--header-fg) !important; }
/* 波の間は見えないので押させない。li を外すと、下位メニューの余白を通ったときに一覧が閉じる */
html:not(.hero-scene-turning) body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) :is(nav#menu li, a, button, #mobile-menu) { pointer-events: auto; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #header-desktop { padding-right: calc(max(100vw, 150svh) * .477) !important; padding-left: calc(4.6vw - .5rem) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) nav#menu { justify-content: flex-start !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) nav#menu > ul { gap: .25rem !important; }
/* 縮んで折り返さず、入りきらないことが fitSceneMenu に伝わるようにする */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) nav#menu :is(> ul, > ul > li, > button) { flex: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #header-mobile { justify-content: flex-start !important; padding-left: calc(4.6vw - .25rem) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #header-mobile > a { display: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #header-mobile button { color: var(--header-fg) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #header-mobile > div { flex-direction: row-reverse; }
@media (min-width: 1024px) {
  html.hero-scene-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--sand) #header.header-transparent:not(.is-scrolled) #mobile-menu[data-open] { margin-left: 4.6vw; }
}

/* 問い合わせボタン(ai-chat-proto)は、縦長では右下の浮き輪に重なるので左下へ。
   縦長かどうかは画面ではなく器の向きで決まる(fit が判定)。横長では左下に板がある */
html.hero-sand-tall .aicp-widget:not(.is-open) { right: auto; bottom: 5dvh; left: 5vw; }
</style>
