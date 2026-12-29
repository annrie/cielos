<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { Area, Chart, Lettering, Place, Reading } from './weather/scene'
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { wordsOf } from '../../words'
import { buttonOf } from './heroButton'
import { fitButton, fitSceneMenu, isDark, setTheme, shrinkToFit, watchSight } from './useHeroScene'
import { frontOf, placeOf, survey, SWAP_AT, TURN_SECONDS, WeatherScene } from './weather/scene'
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
const onTop = !!document.querySelector('.section-hero--weather')

// 空に出ている側。サイトの明暗(html.dark)が変わると前線が通り、半分ほど過ぎた所で追いつく。
// ヘッダーの切り替え・OS の設定変更・前線のどれでも、同じ道筋で替わる
const isEvening = ref(isDark())
const isTurning = ref(false)
// waiting: 地の色と普通の文字 / ready: 天気図が出ている / flat: WebGL2 が使えず、地の色と普通の文字で見せる
const stage = ref<'waiting' | 'ready' | 'flat'>('waiting')
const place = shallowRef<Place | null>(null)
const front = computed(() => place.value && frontOf(place.value))
const readings = shallowRef<Reading[]>([])
const isDeep = ref(false) // キャッチフレーズが濃い帯の上にある

const stageEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const frontEl = ref<SVGGElement>()
const titleEl = ref<HTMLElement>()
const leadEl = ref<HTMLElement>()
const getEl = ref<HTMLElement>()

const name = computed(() => props.siteName || 'cielos')
const alt = computed(() => isEvening.value
  ? t('A weather map in sunset colors. Isobars circle the site title and two people close together in front of the setting sun, and the daytime sky shows beyond a stationary front')
  : t('A weather map in the colors of the summer sea. Isobars circle the site title, the sun, and two people close together, and the evening sky shows beyond a stationary front'))

let scene: WeatherScene | null = null
let turning: { seconds: number, toEvening: boolean, done: () => void } | null = null
let isSeen = onTop
let isGone = false
let frame = 0
let last = 0

// ヘッダーは部品の外にあるので、出ている側を根に伝えて、文字の縁の色を合わせる
watch(isEvening, (evening) => {
  if (onTop)
    root.classList.toggle('hero-weather-evening', evening)
}, { immediate: true })

// ===== 前線と等圧線 =====

// 線はゆっくりしか動かないので、ふだんは毎秒 30 回、数字はその3回に1回で足りる
const IDLE_GAP = 1000 / 30 - 4
let beat = 0
let busy: Area[] = []

function moveFront(at: number) {
  if (!place.value)
    return
  const px = (at * place.value.unit).toFixed(1)
  frontEl.value?.setAttribute('transform', place.value.tall ? `translate(0 ${px})` : `translate(${px} 0)`)
}

function paint(elapsed: number) {
  if (!scene)
    return
  scene.draw(elapsed)
  moveFront(scene.front)
  // 前線が通る間、数字は隠している
  if (!turning && (elapsed === 0 || ++beat % 3 === 0))
    readings.value = scene.readings(busy)
}

function tick(now: number) {
  frame = 0
  if (!scene)
    return
  if (!turning && !scene.isStirred && now - last < IDLE_GAP)
    return run()

  const elapsed = Math.min(0.1, (now - last) / 1000)
  last = now
  if (turning) {
    turning.seconds += elapsed
    if (turning.seconds > SWAP_AT)
      isEvening.value = turning.toEvening
    if (turning.seconds >= TURN_SECONDS)
      finishTurn()
    else
      scene.turn(turning.seconds, turning.toEvening)
  }
  paint(elapsed)
  run()
}

function run() {
  // 前線が通る途中で「動きを減らす」に変わったら、途中で止めずに終わらせる。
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
  tintLead()
  paint(0)
}

function finishTurn() {
  if (!turning)
    return
  const { toEvening, done } = turning
  turning = null
  isTurning.value = false
  settle(toEvening)
  done()
}

function turn(toEvening: boolean) {
  // 見えていないときと、動きを減らす設定のときは、前線を通さずに替える
  if (stage.value !== 'ready' || !isSeen || document.hidden || calm.matches) {
    settle(toEvening)
    return
  }
  return new Promise<void>((done) => {
    turning = { seconds: 0, toEvening, done }
    isTurning.value = true
    wake()
  })
}

// 前線が通る途中で明暗がまた変わることがあるので、通り終えるたびに照らし合わせる
let isSyncing = false
async function syncSide() {
  if (isSyncing)
    return
  isSyncing = true
  while (isEvening.value !== isDark())
    await turn(isDark())
  isSyncing = false
}

function callFront() {
  if (!isTurning.value)
    setTheme(isEvening.value ? 'light' : 'dark')
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch' || !scene || !stageEl.value)
    return
  const box = stageEl.value.getBoundingClientRect()
  scene.point(event.clientX - box.left, event.clientY - box.top)
}

// ===== 置き場所 =====

let couple: HTMLImageElement | null = null
let wanted: { key: string, place: Place, letters: Lettering } | null = null
let shown = ''

/** 長いサイト名とキャッチフレーズは縮めて、2人の手前(縦長では画面の幅)に収める */
function fit() {
  const [stageBox, title] = [stageEl.value, titleEl.value]
  if (!stageBox || !title)
    return
  const width = stageBox.clientWidth
  const height = stageBox.clientHeight
  if (!width || !height)
    return
  const next = placeOf(width, height)
  stageBox.style.setProperty('--shore', `${next.shore}px`)
  shrinkToFit(title, 'offsetWidth', width * (next.tall ? 0.9 : 0.6), 0.1)
  const lead = leadEl.value
  if (lead) {
    // 折り返す前の長さで測る。縮めても入らないときだけ折り返す
    const room = width * (next.tall ? 0.88 : 0.56)
    lead.style.maxWidth = 'none'
    shrinkToFit(lead, 'offsetWidth', room, 0.6)
    lead.style.maxWidth = `${room}px`
  }
  if (getEl.value) {
    // 2人の影絵にかからない所まで
    const coupleLeft = width / 2 + (next.coupleAt[0] - next.coupleSize[0] / 2) * next.unit
    fitButton(getEl.value, coupleLeft - getEl.value.offsetLeft - (next.tall ? 2 : 12))
  }
  if (onTop)
    fitSceneMenu()
  findBusy()

  if (stage.value === 'flat') {
    place.value = next
    nextTick(() => moveFront(next.rest))
    return
  }
  const { fontSize, fontFamily } = getComputedStyle(title)
  const size = Number.parseFloat(fontSize)
  wanted = {
    key: [width, height, size, name.value, devicePixelRatio].join(),
    place: next,
    letters: {
      text: name.value,
      font: fontFamily,
      size,
      x: title.offsetLeft,
      y: title.offsetTop + title.offsetHeight / 2 + size * 0.33,
    },
  }
  drawChart()
}

/** 気圧の数字は、文字とメニューを避けて置く */
function findBusy() {
  const box = stageEl.value!.getBoundingClientRect()
  const menus = onTop ? document.querySelectorAll('#header nav#menu > ul, #header [data-theme-toggle], #header [data-toggle="mobile-menu"]') : []
  busy = [leadEl.value, getEl.value, ...menus].flatMap((el): Area[] => {
    const area = el?.getBoundingClientRect()
    return area?.width
      ? [[area.left - box.left - 22, area.top - box.top - 12, area.right - box.left + 22, area.bottom - box.top + 12]]
      : []
  })
}

const nextJob = () => scene && wanted?.key !== shown ? wanted : null

let isDrawing = false

/** 等圧線を作り直す。計算の間に大きさがまた変わったら、続けて作り直す */
async function drawChart() {
  if (isDrawing || !couple)
    return
  isDrawing = true
  try {
    for (let job = nextJob(); job; job = nextJob()) {
      const chart = await survey(job.place, job.letters, couple)
      if (isGone)
        return
      shown = job.key
      await present(chart)
    }
  }
  catch (error) {
    goFlat(error)
  }
  finally {
    isDrawing = false
  }
}

async function present(chart: Chart) {
  if (!scene)
    return
  scene.show(chart)
  if (turning)
    scene.turn(turning.seconds, turning.toEvening)
  else
    scene.rest(isEvening.value)
  place.value = chart.place
  await nextTick()
  tintLead()
  paint(0)
  stage.value = 'ready'
  wake()
}

/** キャッチフレーズは、濃い帯の上なら白い字にする */
function tintLead() {
  const lead = leadEl.value
  if (!lead || !scene)
    return
  const depths = [0.1, 0.5, 0.9]
    .map(k => scene!.depth(lead.offsetLeft + lead.offsetWidth * k, lead.offsetTop + lead.offsetHeight / 2))
    .sort((a, b) => a - b)
  isDeep.value = depths[1] > (isEvening.value ? 4 : 5)
}

let fitFrame = 0
function fitSoon() {
  fitFrame ||= requestAnimationFrame(() => {
    fitFrame = 0
    fit()
  })
}

// ===== 準備 =====

function goFlat(error: unknown) {
  if (isGone)
    return
  console.warn('[HeroWeather] Showing the background color and plain text instead:', error)
  scene = null
  finishTurn()
  stage.value = 'flat'
  fit()
}

function build() {
  if (!couple || !canvasEl.value || isGone)
    return
  try {
    scene = new WeatherScene(canvasEl.value, couple)
  }
  catch (error) {
    return goFlat(error)
  }
  stage.value = 'waiting'
  shown = ''
  fit()
}

let isPrepared = false
async function prepare() {
  if (isPrepared)
    return
  isPrepared = true
  try {
    const image = new Image()
    image.src = `${props.themeUri || ''}/src/assets/images/hero/sand-couple.webp`
    await Promise.all([image.decode(), document.fonts.load('400 100px Lobster', name.value)])
    couple = image
  }
  catch (error) {
    return goFlat(error)
  }
  build()
}

// 端末の都合で WebGL が取り上げられたら、戻るまで地の色と普通の文字で見せる
function onLost(event: Event) {
  event.preventDefault()
  goFlat('The WebGL context was lost')
}

let themeObserver: MutationObserver | null = null
let sizeObserver: ResizeObserver | null = null
let nearObserver: IntersectionObserver | null = null
let seenObserver: IntersectionObserver | null = null

onMounted(() => {
  const stageBox = stageEl.value!
  themeObserver = new MutationObserver(syncSide)
  themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
  sizeObserver = new ResizeObserver(fitSoon)
  sizeObserver.observe(stageBox)
  document.fonts.ready.then(fitSoon)

  seenObserver = watchSight(stageBox, (isIn) => {
    isSeen = isIn
    if (isSeen)
      wake()
    else
      finishTurn()
  })
  nearObserver = watchSight(stageBox, (isNear) => {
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
  root.classList.remove('hero-scene-compact', 'hero-weather-evening')
})
</script>

<template>
  <div
    class="hero-weather hero-scene"
    :class="[`is-${stage}`, { 'is-evening': isEvening, 'is-turning': isTurning }]"
    @pointermove="onPointerMove"
    @pointerleave="scene?.leave()"
  >
    <div ref="stageEl" class="hero-weather__stage">
      <canvas ref="canvasEl" class="hero-weather__sky" role="img" :aria-label="alt" />
      <svg
        v-if="place && front"
        class="hero-weather__marks"
        :viewBox="`0 0 ${place.width} ${place.height}`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g ref="frontEl">
          <path v-if="stage === 'flat'" class="hero-weather__beyond" :d="front.beyond" />
          <path class="hero-weather__signs is-rim" :d="front.signs" />
          <path class="hero-weather__line is-rim" :d="front.line" :stroke-width="front.thick + 5" />
          <path class="hero-weather__signs" :d="front.signs" />
          <path class="hero-weather__line" :d="front.line" :stroke-width="front.thick" />
        </g>
        <g v-if="stage === 'ready'" class="hero-weather__hpa">
          <text
            v-for="(r, i) in readings"
            :key="i"
            dy=".35em"
            :transform="`translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) rotate(${r.turn.toFixed(1)})`"
          >{{ r.hpa }}</text>
        </g>
      </svg>

      <!-- 題字は canvas が塗る。ここは場所と大きさを決め、読み上げと検索に渡す -->
      <h1 ref="titleEl" class="hero-weather__title">
        <span>{{ name }}</span>
      </h1>
      <p v-if="tagline" ref="leadEl" class="hero-weather__lead" :class="{ 'is-deep': isDeep }">
        {{ tagline }}
      </p>

      <a v-if="cta" ref="getEl" class="hero-weather__get" v-bind="cta.link">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="9.5" />
          <path d="M24 3v7M24 38v7M3 24h7M38 24h7M9.2 9.2l5 5M33.8 33.8l5 5M9.2 38.8l5-5M33.8 14.2l5-5" />
        </svg>
        <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
      </a>

      <button class="hero-weather__turn" type="button" :aria-disabled="isTurning" @click="callFront">
        <span>{{ isEvening ? t('Let the daylight in') : t('Let the evening in') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* 器の大きさはヘッダーの型や管理バーで変わるので、画面ではなく器を基準に測る(cqw / cqh) */
.hero-weather {
  container: hero-weather / size;
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 118px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも空を通す */
.section-hero .hero-weather {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-weather__stage {
  --ground: var(--hero-weather-day-ground);
  --beyond: var(--hero-weather-evening-ground);
  --lead-fg: var(--hero-weather-day-lead);
  --glow: var(--hero-weather-day-glow);
  --halo: var(--hero-weather-day-halo);
  --halo-beyond: var(--hero-weather-evening-halo);
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--ground);
  color: var(--hero-weather-fg);
  font-family: "Zen Kaku Gothic New", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
}
.is-evening .hero-weather__stage {
  --ground: var(--hero-weather-evening-ground);
  --beyond: var(--hero-weather-day-ground);
  --lead-fg: var(--hero-weather-evening-lead);
  --glow: var(--hero-weather-evening-glow);
  --halo: var(--hero-weather-evening-halo);
  --halo-beyond: var(--hero-weather-day-halo);
}
.hero-weather__stage > * { position: absolute; }
.hero-weather__stage :focus-visible { outline: 3px solid var(--hero-weather-fg); outline-offset: 3px; border-radius: 4px; box-shadow: 0 0 0 3px var(--hero-weather-ink); }

.hero-weather__sky,
.hero-weather__marks { inset: 0; width: 100%; height: 100%; pointer-events: none; }
.hero-weather__sky { visibility: hidden; }
.is-ready .hero-weather__sky { visibility: visible; }

.hero-weather__signs { fill: var(--hero-weather-fg); }
.hero-weather__signs.is-rim { stroke: var(--hero-weather-ink); stroke-width: 5px; stroke-linejoin: round; }
.hero-weather__line { fill: none; stroke: var(--hero-weather-fg); }
.hero-weather__line.is-rim { stroke: var(--hero-weather-ink); }
.hero-weather__beyond { fill: var(--beyond); }

/* 地図の上の文字は、どの帯に乗っても読めるように縁を付ける */
.hero-weather__hpa {
  fill: var(--hero-weather-fg);
  stroke: var(--halo);
  stroke-width: 5px;
  stroke-linejoin: round;
  paint-order: stroke;
  font-size: clamp(11px, 1.6cqh, 17px);
  font-variant-numeric: tabular-nums;
  text-anchor: middle;
  transition: opacity 300ms;
}
.is-turning .hero-weather__hpa { opacity: 0; }

.hero-weather__title {
  top: 15.5cqh;
  left: 5.4cqw;
  display: flex;
  align-items: center;
  height: calc(var(--title-size) * 1.1);
  margin: 0;
  font: 400 calc(var(--title-size) * var(--fit, 1))/1.1 Lobster, cursive;
  letter-spacing: normal;
  pointer-events: none;
  white-space: nowrap;
  --title-size: min(29.5cqw, 47cqh);
}
.is-ready .hero-weather__title { opacity: 0; }

.hero-weather__lead {
  bottom: 24.5cqh;
  left: 5.8cqw;
  width: max-content;
  margin: 0;
  font-size: calc(clamp(17px, 2.1cqw, 36px) * var(--fit, 1));
  line-height: 1.45;
  letter-spacing: .02em;
  paint-order: stroke fill;
  stroke-linejoin: round;
  -webkit-text-stroke: 6px var(--glow);
}
/* global.css はダーク時に、見本の中の見出しと段落を白くする */
.hero-weather__stage .hero-weather__title { color: var(--hero-weather-paper); }
.hero-weather__stage .hero-weather__lead { color: var(--lead-fg); }
.hero-weather__stage .hero-weather__lead.is-deep,
.hero-weather:not(.is-ready) .hero-weather__lead { color: var(--hero-weather-fg); -webkit-text-stroke-color: var(--halo); }

/* 天気図の凡例の囲み */
.hero-weather__get {
  bottom: 7.5cqh;
  left: 5.8cqw;
  display: flex;
  gap: .6em;
  align-items: center;
  width: max-content;
  padding: .5em 1.2em .5em .8em;
  border: 3px solid var(--hero-weather-ink);
  border-radius: .35em;
  background: var(--hero-weather-paper);
  --get-size: clamp(16px, 1.45cqw, 24px);
  font-size: calc(var(--get-size) * var(--fit, 1));
  line-height: 1.45;
  text-decoration: none;
  transition: background 160ms;
}
.hero-weather__stage .hero-weather__get { color: var(--hero-weather-ink); }
.hero-weather__get:hover { background: var(--hero-weather-paper-hover); }
.hero-weather__get b { font-size: 2em; font-weight: 900; line-height: 1.15; }
.hero-weather__get svg {
  width: 2.5em;
  height: 2.5em;
  fill: var(--hero-weather-sign);
  stroke: var(--hero-weather-sign);
  stroke-width: 4;
  stroke-linecap: round;
  transition: rotate 700ms cubic-bezier(.2, .8, .2, 1);
}
.hero-weather__get:hover svg { rotate: 90deg; }
.hero-weather__get.is-stacked { display: grid; grid-template-columns: auto auto; gap: 0 .6em; }
.hero-weather__get.is-stacked svg { grid-row: span 2; }

/* 前線の向こう側には、もう次の時間の空が来ている。そこを押すと、前線が通る */
.hero-weather__turn {
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 15cqh;
  min-width: 76px;
  padding: 0 calc(2.2cqh + 4px) 0 0;
  border: 0;
  background: none;
  color: var(--hero-weather-fg);
  font: inherit;
  font-size: clamp(15px, 2cqh, 22px);
  letter-spacing: .12em;
  cursor: pointer;
  paint-order: stroke fill;
  stroke-linejoin: round;
  -webkit-text-stroke: 5px var(--halo-beyond);
}
.hero-weather__turn span { padding: .6em .2em; writing-mode: vertical-rl; transition: opacity 300ms, translate 260ms; }
.hero-weather__turn:hover span { translate: -6px 0; }
.hero-weather__turn:focus-visible { outline-offset: -6px; box-shadow: inset 0 0 0 3px var(--hero-weather-ink); }
.is-turning .hero-weather__turn { pointer-events: none; }
.is-turning .hero-weather__turn span { opacity: 0; }

/* 縦長: 前線を下に置き、下から上へ通す */
@container hero-weather (orientation: portrait) {
  .hero-weather__title { top: 9.5cqh; left: 5cqw; --title-size: min(44.5cqw, 27cqh); }
  .hero-weather__lead { top: calc(12.5cqh + min(49cqw, 30cqh)); bottom: auto; left: 6cqw; font-size: calc(clamp(17px, 4.9cqw, 36px) * var(--fit, 1)); }
  .hero-weather__get { bottom: calc(var(--shore, 20cqh) + 2.6cqh); left: 5.5cqw; --get-size: clamp(15px, 3.9cqw, 26px); }
  .hero-weather__turn {
    top: auto;
    left: 0;
    align-items: flex-end;
    justify-content: flex-start;
    width: auto;
    height: 15.5cqh;
    padding: 0 0 2.4cqh 6cqw;
    font-size: clamp(16px, 4.2cqw, 24px);
  }
  .hero-weather__turn span { writing-mode: horizontal-tb; }
  .hero-weather__turn:hover span { translate: 0 -5px; }
}

/* スマホ: ダウンロードを2段にして、2人との間を空ける */
@container hero-weather (orientation: portrait) and (max-width: 600px) {
  .hero-weather__get { display: grid; grid-template-columns: auto auto; gap: 0 .6em; padding: .45em 1em .5em .7em; }
  .hero-weather__get svg { grid-row: span 2; width: 2.9em; height: 2.9em; }
  .hero-weather__get b { line-height: 1.05; }
  .hero-weather__get span { line-height: 1.3; }
}

/* 横向きのスマホと、横に広くて背の低い窓: 題字からダウンロードまでを詰める */
@container hero-weather (orientation: landscape) and ((max-height: 520px) or ((max-height: 660px) and (min-aspect-ratio: 2.1))) {
  .hero-weather__title { top: 17cqh; --title-size: min(27cqw, 41cqh); }
  .hero-weather__lead { bottom: 26cqh; }
  .hero-weather__get { bottom: 5cqh; padding-block: .25em; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-weather__stage * { transition: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--weather { background-color: var(--hero-weather-day-ground); }
html.dark .section-hero.section-hero--weather { background-color: var(--hero-weather-evening-ground); }

/* スマホのアドレスバーが縮むたびに等圧線を作り直さないよう、高さを小さい側で固定する */
.section-hero.section-hero--weather {
  min-height: max(360px, calc(100svh - var(--header-h-actual, var(--header-h, 64px)) - var(--wp-admin--admin-bar--height, 0px)));
}
body.header-pattern-transparent .section-hero.section-hero--weather { min-height: max(360px, calc(100svh - var(--wp-admin--admin-bar--height, 0px))); }

/* ===== 透明ヘッダーを、天気図の上のメニューとして見せる(トップだけ) =====
   前線は文字の後ろを通るので、通る間もメニューは消さない。縁の色は、空に合わせて替える */
html:is(.dark, :not(.dark)) body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) {
  --halo: var(--hero-weather-day-halo);
  --sun: var(--hero-weather-day-sun);
  --header-fg: var(--hero-weather-fg);
  --header-hover-fg: var(--hero-weather-fg);
  --header-active-fg: var(--hero-weather-fg);
  --header-hover-bg: transparent;
  --header-active-bg: transparent;
  color: var(--hero-weather-fg) !important;
  pointer-events: none; /* 前線の上まで広がっているので、押せるのはメニューの中身だけにする */
}
html.hero-weather-evening body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) {
  --halo: var(--hero-weather-evening-halo);
  --sun: var(--hero-weather-evening-sun);
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) :is(nav#menu li, a, button, #mobile-menu) { pointer-events: auto; }

body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) #header-desktop { padding-right: 15svh !important; padding-left: calc(4.4vw - .5rem) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu { justify-content: flex-start !important; }
/* 縮んで折り返さず、入りきらないことが fitSceneMenu に伝わるようにする */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu :is(> ul, > ul > li, > button) { flex: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu > ul { gap: .25rem !important; }

body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a {
  gap: .5em;
  color: var(--hero-weather-fg) !important;
  font-weight: 700;
  paint-order: stroke fill;
  stroke-linejoin: round;
  -webkit-text-stroke: 5px var(--halo);
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a:hover { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: .4em; }
/* 項目の印は天気記号: 快晴・晴れ・くもり・雨。5つ目からはくり返す。今いるページは太陽の色 */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a::before {
  content: "";
  flex: none;
  width: 1.45em;
  height: 1.45em;
  border: 2.5px solid var(--hero-weather-fg);
  border-radius: 50%;
  outline: 2.5px solid var(--halo);
  background: var(--symbol, var(--halo));
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header nav#menu > ul > li:nth-child(4n+2) { --symbol: linear-gradient(90deg, var(--halo) calc(50% - 1.3px), var(--hero-weather-fg) 0 calc(50% + 1.3px), var(--halo) 0); }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header nav#menu > ul > li:nth-child(4n+3) { --symbol: radial-gradient(circle, var(--halo) 26%, var(--hero-weather-fg) 30% 46%, var(--halo) 50%); }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header nav#menu > ul > li:nth-child(4n) { --symbol: var(--hero-weather-fg); }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header nav#menu > ul > li:is(.current-menu-item, .is-active) { --symbol: var(--sun); }

/* 明暗とメニューのボタンも、天気記号と同じ丸にする */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) :is([data-theme-toggle], [data-toggle="mobile-menu"]) {
  border: 2.5px solid var(--hero-weather-fg);
  border-radius: 50% !important;
  outline: 2.5px solid var(--halo);
  background: var(--halo) !important;
  color: var(--hero-weather-fg) !important;
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) :is([data-theme-toggle], [data-toggle="mobile-menu"]):focus-visible { outline: 3px solid var(--sun); outline-offset: 3px; }

body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) #header-mobile { justify-content: flex-start !important; padding-left: calc(4.4vw - .25rem) !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) #header-mobile > a { display: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) #header-mobile > div { flex-direction: row-reverse; gap: .75rem; }
@media (min-width: 1024px) {
  html.hero-scene-compact body.header-pattern-transparent .site-wrapper:has(> .section-hero--weather) #header.header-transparent:not(.is-scrolled) #mobile-menu[data-open] { margin-left: 4.4vw; }
}

/* 問い合わせボタン(ai-chat-proto)は、2人の足元にかからないよう、いつも丸いアイコンだけにする */
body:has(.section-hero--weather) .aicp-widget:not(.is-open) .aicp-widget__toggle { padding: .75rem; }
body:has(.section-hero--weather) .aicp-widget:not(.is-open) .aicp-widget__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
