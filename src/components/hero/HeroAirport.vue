<script setup lang="ts">
import type { Words } from '../../words'
import type { NewsItem } from './airport/board'
import type { Art, Place } from './airport/scene'
import type { MenuItem } from './building/windows'
import type { HeroButton } from './heroButton'
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { emsOf, wordsOf } from '../../words'
import { departuresOf } from './airport/board'
import { AirportScene, weightOf } from './airport/scene'
import { coreName, loadLetters } from './building/lettering'
import { buttonOf } from './heroButton'
import { fitButton, fitLine, fitSceneMenu, innerWidth, isDark, loadHeroImage, sceneHeaderHeight, setTheme, watchSight } from './useHeroScene'
import './scene.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  menu?: MenuItem[]
  news?: NewsItem[]
  words?: Words
}>()

const t = wordsOf(props.words)
const cta = buttonOf(props.button)
const name = props.siteName || 'cielos'
const departures = departuresOf(props.news ?? [], props.menu ?? [], t)

const root = document.documentElement
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
// 見本のページでは、上に別のものがあるのでメニューに手を出さず、絵も近づくまで読まない
const onTop = !!document.querySelector('.section-hero--airport')

// いまの側。サイトの明暗(html.dark)が変わると飛行機が飛び立ち、次の飛行機が止まった所で追いつく。
// ヘッダーの切り替え・OS の設定変更・標識・飛行機のどれでも、同じ道筋で替わる
const isNight = ref(isDark())
/** 案内標識の側。飛んでいる間は、尾が標識の前を通ったときに替わる */
const isSignNight = ref(isNight.value)
const isTurning = ref(false)
const isReady = ref(false)
/** 絵を出せないとき。板を普通の文字で見せる */
const isPlain = ref(false)
const place = shallowRef<Place | null>(null)

const stageEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const ticketEl = ref<HTMLElement>()
const wordsEl = ref<HTMLElement>()

const calls = { toDay: t('Take off into the day'), toNight: t('Take off into the night') }
const call = computed(() => isSignNight.value ? calls.toDay : calls.toNight)
const alt = computed(() => isNight.value
  ? t('An airport lounge at sunset. A plane is parked on the runway outside, and two people stand close together by the window, watching the sun sink into the sea')
  : t('An airport lounge in the daytime. A plane is parked on the runway outside, and two people stand close together by the window, looking at the sea and the summer clouds'))
const px = (value: number) => `${value.toFixed(1)}px`
function boxStyle({ left, top, width, height }: { left: number, top: number, width: number, height: number }) {
  return { left: px(left), top: px(top), width: px(width), height: px(height) }
}

let scene: AirportScene | null = null
let turning: { toNight: boolean, done: () => void } | null = null
let isSeen = onTop
let isGone = false
let frame = 0
let last = 0

// ===== 飛行機とフラップ =====

function paint(isWhole = true) {
  if (!scene)
    return
  try {
    scene.draw(isWhole)
  }
  catch (error) {
    // めくる字は描く直前に用意するので、canvas の記憶域がここで足りなくなることもある
    return goPlain(error)
  }
  if (turning)
    stageEl.value?.style.setProperty('--edge', px(Math.max(0, Math.min(scene.edge, stageEl.value.clientWidth))))
  const sign = place.value?.sign
  const isAhead = !!turning && !!sign && scene.edge < sign.left + sign.width / 2
  isSignNight.value = turning ? turning.toNight !== isAhead : isNight.value
}

/** 飛行機とフラップが止まったら、描くのもやめる */
function tick(now: number) {
  frame = 0
  if (!scene)
    return
  const isMoving = scene.step(Math.min(100, now - last))
  last = now
  if (turning && !scene.isFlying)
    return finishTurn()
  paint(!!turning)
  if (isMoving)
    run()
}

function run() {
  // 飛んでいる途中で「動きを減らす」に変わったら、途中で止めずに終わらせる
  if (calm.matches)
    return turning ? finishTurn() : settle(isNight.value)
  if (!frame && scene && isSeen && !document.hidden)
    frame = requestAnimationFrame(tick)
}

function wake() {
  if (frame)
    return
  last = performance.now()
  tellTime()
  run()
}

function settle(toNight: boolean) {
  isNight.value = toNight
  scene?.rest(toNight)
  paint()
}

function finishTurn() {
  if (!turning)
    return
  const { toNight, done } = turning
  turning = null
  isTurning.value = false
  settle(toNight)
  done()
}

function turn(toNight: boolean) {
  // 見えていないときと、動きを減らす設定のときは、飛行機を飛ばさずに替える
  if (!scene || !isSeen || document.hidden || calm.matches) {
    settle(toNight)
    return
  }
  return new Promise<void>((done) => {
    turning = { toNight, done }
    isTurning.value = true
    scene!.depart(toNight)
    paint()
    wake()
  })
}

// 飛んでいる途中で明暗がまた変わることがあるので、着くたびに照らし合わせる
let isSyncing = false
async function syncSide() {
  if (isSyncing)
    return
  isSyncing = true
  while (isNight.value !== isDark())
    await turn(isDark())
  isSyncing = false
}

function takeOff() {
  if (!isTurning.value)
    setTheme(isNight.value ? 'light' : 'dark')
}

/** 板の時計。分が替わったらめくる */
function tellTime() {
  const now = new Date()
  const time = [now.getHours(), now.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
  if (scene?.setClock(time) && !frame) {
    paint()
    run()
  }
}

// 長い題は、指している間、続きへめくる
let leafTimer = 0
function peek(index: number) {
  clearInterval(leafTimer)
  if (!scene?.hasMore(index))
    return
  let page = 0
  const next = () => {
    if (isTurning.value || !isSeen || document.hidden)
      return
    scene?.leaf(index, ++page)
    paint()
    wake()
  }
  next()
  leafTimer = window.setInterval(next, 2600)
}
function unpeek(index: number) {
  clearInterval(leafTimer)
  scene?.leaf(index, 0)
  paint()
  wake()
}

// ===== 置き場所 =====

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

/** 搭乗券の文言は、縦長ではいつも2段に積み、大小の文字を別々に縮める */
function fitTicket(tall: boolean, width: number) {
  const [ticket, words] = [ticketEl.value, wordsEl.value]
  if (!ticket || !words)
    return
  // 半券と余白を除いた、文言に使える幅
  const room = width * (tall ? 0.56 : 0.36) - (ticket.offsetWidth - innerWidth(ticket)) - (ticket.nextElementSibling as HTMLElement).offsetWidth
  const lines = [...words.children] as HTMLElement[]
  for (const el of [words, ...lines]) {
    el.style.setProperty('--fit', '1')
    el.style.setProperty('max-width', 'none')
  }
  if (!tall)
    return fitButton(words, room)
  words.classList.add('is-stacked')
  for (const el of lines)
    fitLine(el, room, el.localName === 'b' ? 16 : 12.5)
}

let known = ''
function fit() {
  const stage = stageEl.value
  const width = stage?.clientWidth
  const height = stage?.clientHeight
  if (!stage || !width || !height)
    return
  const tall = height > width * 1.05
  const low = !tall && height < 520
  const scale = tall ? clamp(width / 390, 0.78, 1.7) : clamp(Math.min(width / 1440, height / 900), 0.5, 1.8)
  stage.classList.toggle('is-tall', tall)
  stage.style.setProperty('--u', String(scale))
  fitTicket(tall, width)
  if (onTop)
    fitSceneMenu()
  if (!scene)
    return

  const spec = { width, height, tall, low, scale, clear: onTop ? sceneHeaderHeight() : 0, name, tagline: props.tagline ?? '', callEms: Math.max(emsOf(calls.toDay), emsOf(calls.toNight)), departures }
  // 同じ寸法で割り付け直すと、めくれている途中のフラップが飛んでしまう
  const key = [width, height, spec.clear, devicePixelRatio].join()
  if (key === known)
    return
  known = key
  finishTurn()
  try {
    place.value = scene.arrange(spec)
    paint()
  }
  catch (error) {
    goPlain(error)
  }
}

function goPlain(error: unknown) {
  console.warn('[HeroAirport] Could not draw the departure board:', error)
  scene?.dispose()
  scene = null
  place.value = null
  isReady.value = false
  isPlain.value = true
  finishTurn()
}

let fitFrame = 0
function fitSoon() {
  fitFrame ||= requestAnimationFrame(() => {
    fitFrame = 0
    fit()
  })
}

// ===== 準備 =====

/** canvas は、あとから届いた書体で描き直さないので、先に読む。読めなければ代わりの書体で出す */
async function loadFont(text: string, weight: string) {
  try {
    await loadLetters(text, weight)
  }
  catch (error) {
    console.warn('[HeroAirport] Could not load the font:', error)
  }
}

/** 絵と書体を待つ長さ。回線が遅いときや応答が止まったときに、社名とリンクを隠したままにしない */
const WAIT = 2500
const WAIT_ROWS = 4000

let isPrepared = false
let waitTimer = 0
async function prepare() {
  if (isPrepared)
    return
  isPrepared = true
  // 過ぎたら、届くまではふつうの文字で出しておく
  waitTimer = window.setTimeout(() => {
    isPlain.value = true
  }, WAIT)
  const [[day, night, couple]] = await Promise.all([
    Promise.all(['airport-day', 'airport-night', 'sand-couple'].map(file => loadHeroImage(props.themeUri, file))),
    loadFont(name, weightOf(name)),
    loadFont(`${coreName(name)}空H0:`, '700'), // 尾翼の頭文字と、時計
  ])
  clearTimeout(waitTimer)
  if (isGone || !canvasEl.value)
    return
  build({ day, night, couple })

  // お知らせの題には、大きな漢字の束(435KB)がほぼ必ず要る。届くまでは、空のフラップを見せておく
  const letters = loadFont(departures.map(({ slot, title, kind }) => slot + title + kind).join(''), '700')
  const isLate = await Promise.race([
    letters.then(() => false),
    new Promise<boolean>(done => setTimeout(done, WAIT_ROWS, true)),
  ])
  openBoard('row', 'mark')
  if (isLate) {
    // 代わりの書体で開いてあるので、届いたらめくり直す
    await letters
    openBoard('row', 'mark')
  }
}

function openBoard(...kinds: Parameters<AirportScene['open']>) {
  if (!scene)
    return
  scene.open(...kinds)
  paint()
  wake()
}

function build(art: Art) {
  try {
    scene = new AirportScene(canvasEl.value!, art, () => calm.matches)
  }
  catch (error) {
    return goPlain(error)
  }
  scene.rest(isNight.value)
  tellTime()
  fit()
  isReady.value = !!scene
  isPlain.value = !scene
  openBoard('name', 'clock')
}

let clockTimer = 0
let themeObserver: MutationObserver | null = null
let sizeObserver: ResizeObserver | null = null
let nearObserver: IntersectionObserver | null = null
let seenObserver: IntersectionObserver | null = null

function onVisible() {
  if (document.hidden)
    finishTurn()
  else
    wake()
}

onMounted(() => {
  const stage = stageEl.value!
  themeObserver = new MutationObserver(syncSide)
  themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
  sizeObserver = new ResizeObserver(fitSoon)
  sizeObserver.observe(stage)
  document.fonts.ready.then(fitSoon)

  seenObserver = watchSight(stage, (isIn) => {
    isSeen = isIn
    if (isSeen)
      wake()
    else
      finishTurn()
  })
  nearObserver = watchSight(stage, (isNear) => {
    if (isNear)
      prepare()
  }, '100% 0px')

  clockTimer = window.setInterval(() => {
    if (isSeen && !document.hidden)
      tellTime()
  }, 1000)
  document.addEventListener('visibilitychange', onVisible)
  calm.addEventListener('change', wake)
  syncSide()
})

onUnmounted(() => {
  isGone = true
  cancelAnimationFrame(frame)
  cancelAnimationFrame(fitFrame)
  clearInterval(clockTimer)
  clearInterval(leafTimer)
  clearTimeout(waitTimer)
  for (const observer of [themeObserver, sizeObserver, nearObserver, seenObserver])
    observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisible)
  calm.removeEventListener('change', wake)
  turning?.done()
  scene?.dispose()
  scene = null
  root.classList.remove('hero-scene-compact')
})
</script>

<template>
  <div class="hero-airport hero-scene" :class="{ 'is-ready': isReady, 'is-plain': isPlain, 'is-night': isNight, 'is-turning': isTurning }">
    <div ref="stageEl" class="hero-airport__stage">
      <canvas ref="canvasEl" class="hero-airport__scene" role="img" :aria-label="alt" />

      <!-- 板の字は canvas のフラップで見せる。ここは読み上げ・検索・リンクと、絵を出せないときのため -->
      <div class="hero-airport__board">
        <h1 class="hero-airport__title">
          {{ name }}
        </h1>
        <p
          v-if="tagline"
          class="hero-airport__lead"
          :class="{ 'is-long': place && place.lead.lines > 1 }"
          :style="place ? { ...boxStyle(place.lead), 'fontSize': px(place.lead.size), 'lineHeight': px(place.lead.height / place.lead.lines), '--left': px(place.lead.left) } : undefined"
        >
          {{ tagline }}
        </p>
        <ol v-if="departures.length" class="hero-airport__rows">
          <li
            v-for="(row, i) in departures"
            :key="i"
            :hidden="!!place && i >= place.rows.length"
            :style="place?.rows[i] && boxStyle(place.rows[i])"
          >
            <a
              v-bind="row.link"
              @pointerenter="peek(i)"
              @pointerleave="unpeek(i)"
              @focus="peek(i)"
              @blur="unpeek(i)"
            >
              <component :is="row.date ? 'time' : 'span'" :datetime="row.date">{{ row.slot }}</component>{{ ' ' }}
              <b>{{ row.title }}</b>{{ ' ' }}
              <span v-if="row.kind">{{ row.kind }}</span>
            </a>
          </li>
        </ol>
      </div>

      <!-- 板から吊るした案内標識。飛行機も押せる -->
      <button
        v-if="!isPlain"
        class="hero-airport__turn"
        :class="{ 'is-dark': isSignNight, 'is-flipped': isSignNight !== isNight }"
        type="button"
        :style="place ? { ...boxStyle(place.sign), 'fontSize': px(place.sign.size), '--drop': px(place.sign.drop) } : undefined"
        :aria-disabled="isTurning"
        @click="takeOff"
      >
        <span class="hero-airport__sign">
          <span :key="String(isSignNight)" class="hero-airport__plate">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 19.5h18v2H3zM2.7 11.3l1.7-.5 2.3 1.7 4.2-1.3-4.3-6.1 2.3-.7 6.9 5.4 3.8-1.2c1.2-.4 2.2 0 2.5.8s-.3 1.7-1.5 2.1L6.2 16.2z" />
            </svg>
            {{ call }}
          </span>
        </span>
        <span class="hero-airport__jet" :style="place ? boxStyle({ ...place.jet, left: place.jet.left - place.sign.left, top: place.jet.top - place.sign.top }) : undefined" />
      </button>

      <a v-if="cta" class="hero-airport__pass" v-bind="cta.link">
        <span ref="ticketEl" class="hero-airport__ticket">
          <span ref="wordsEl" class="hero-airport__words">
            <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
          </span>
        </span>
        <span class="hero-airport__stub" aria-hidden="true" />
      </a>
    </div>
  </div>
</template>

<style scoped>
/* --u: 1440×900 を 1 とした大きさ(縦長では、幅 390 を 1 とした大きさ) / --edge: 飛び立つ飛行機の尾の位置 */
.hero-airport {
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 118px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも空を通す */
.section-hero .hero-airport {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-airport__stage {
  --u: 1;
  --edge: 0px;
  --ink: var(--hero-airport-day-ink);
  position: relative;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(var(--hero-airport-day-sky-top), var(--hero-airport-day-sky-bottom));
  color: var(--ink);
  font-family: "Zen Kaku Gothic New", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
}
.is-night .hero-airport__stage {
  --ink: var(--hero-airport-night-ink);
  background: linear-gradient(var(--hero-airport-night-sky-top), var(--hero-airport-night-sky-bottom));
}
.hero-airport__stage > * { position: absolute; }
.hero-airport__stage :focus-visible { outline: 3px solid var(--hero-airport-fg); outline-offset: 2px; border-radius: 4px; box-shadow: 0 0 0 7px var(--hero-airport-ink); }

.hero-airport__scene { inset: 0; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 400ms; }
.is-ready .hero-airport__scene { opacity: 1; }

/* ===== 案内板 ===== */
.hero-airport__board { inset: 0 0 auto; }
.hero-airport:not(.is-ready, .is-plain) :is(.hero-airport__board, .hero-airport__turn) { visibility: hidden; }
.hero-airport__title,
.hero-airport__lead { margin: 0; padding: 0; font-family: inherit; font-weight: 700; }
/* global.css はダーク時に、見本の中の見出しと段落を白くする */
.hero-airport__stage .hero-airport__title,
.hero-airport__stage .hero-airport__lead { color: var(--ink); }
.hero-airport__rows,
.hero-airport__rows li { margin: 0; padding: 0; list-style: none; }
.hero-airport__stage .hero-airport__rows a { color: var(--ink); text-decoration: none; }
.hero-airport__rows b { font-weight: inherit; }

.is-ready .hero-airport__lead,
.is-ready .hero-airport__rows li { position: absolute; }
.hero-airport__rows li[hidden] { display: none; }
.is-ready .hero-airport__rows a { display: block; height: 100%; }
.is-ready .hero-airport__stage .hero-airport__rows a:focus-visible { outline-color: var(--ink); outline-offset: 0; box-shadow: none; }
.is-ready .hero-airport__title,
.is-ready .hero-airport__rows a > * { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.hero-airport__lead { overflow: hidden; letter-spacing: .06em; text-overflow: ellipsis; }
.is-ready .hero-airport__lead { white-space: nowrap; }
.is-ready .hero-airport__lead.is-long { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; word-break: auto-phrase; }
/* 飛んでいる間は、尾の通った所までを次の色にする。はみ出しを測る都合で、字は板の左端から数える */
.is-turning .hero-airport__stage .hero-airport__lead {
  --from: var(--hero-airport-day-ink);
  --to: var(--hero-airport-night-ink);
  background: linear-gradient(90deg, var(--to) calc(var(--edge) - var(--left)), var(--from) 0);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.is-turning.is-night .hero-airport__stage .hero-airport__lead {
  --from: var(--hero-airport-night-ink);
  --to: var(--hero-airport-day-ink);
}

/* ===== 案内標識。板から2本の棒で吊るす。--drop: 棒の長さ ===== */
.hero-airport__turn {
  --drop: 12px;
  --sign: var(--hero-airport-day-sign);
  --sign-edge: var(--hero-airport-day-sign-edge);
  --sign-line: transparent;
  --rod: var(--hero-airport-day-bar);
  padding: 0;
  border: 0;
  background: none;
  color: var(--hero-airport-ink);
  font: inherit;
  cursor: pointer;
}
.hero-airport__turn.is-dark {
  --sign: var(--hero-airport-night-frame);
  --sign-edge: var(--hero-airport-night-edge);
  --sign-line: var(--hero-airport-night-ink);
  --rod: var(--hero-airport-night-bar);
  color: var(--hero-airport-night-ink);
}
.hero-airport__sign { position: absolute; inset: 0; perspective: 600px; transform-origin: 50% calc(var(--drop) * -1); transition: rotate 320ms cubic-bezier(.2, .8, .2, 1); }
.hero-airport__sign::before { position: absolute; right: 16%; bottom: 100%; left: 16%; height: var(--drop); border: solid var(--rod); border-width: 0 max(2px, .14em); content: ""; }
.hero-airport__plate {
  position: absolute;
  inset: 0;
  display: flex;
  gap: .5em;
  align-items: center;
  justify-content: center;
  border-radius: .28em;
  background: var(--sign);
  box-shadow: inset 0 0 0 2px var(--sign-line), 0 .2em 0 var(--sign-edge), 0 .4em .7em var(--hero-airport-shade);
  line-height: 1;
  letter-spacing: .06em;
  white-space: nowrap;
}
.hero-airport__plate svg { flex: none; width: 1.35em; height: 1.35em; fill: currentcolor; }
.is-flipped .hero-airport__plate { animation: hero-airport-flip 420ms cubic-bezier(.2, .8, .2, 1); }
.hero-airport__jet { position: absolute; }
.hero-airport__turn:hover .hero-airport__sign { rotate: -2deg; }
.is-turning .hero-airport__turn { pointer-events: none; }
@keyframes hero-airport-flip { from { transform: rotateX(-100deg); } }

/* ===== 搭乗券 ===== */
.hero-airport__pass {
  --pass: max(60px, calc(var(--u) * 112px));
  bottom: max(8px, calc(var(--u) * 20px));
  left: 4.2%;
  display: flex;
  filter: drop-shadow(0 calc(var(--u) * 7px) calc(var(--u) * 7px) var(--hero-airport-shade));
  rotate: -2deg;
  text-decoration: none;
  transform-origin: 20% 100%;
  transition: rotate 320ms cubic-bezier(.2, .8, .2, 1), translate 320ms cubic-bezier(.2, .8, .2, 1);
}
.hero-airport__stage .hero-airport__pass { color: var(--hero-airport-ink); }
.hero-airport__ticket,
.hero-airport__stub {
  --band: calc(var(--pass) * .14);
  min-height: var(--pass);
  border-radius: calc(var(--pass) * .08);
  background: linear-gradient(var(--hero-airport-red) var(--band), var(--hero-airport-paper) var(--band));
}
.hero-airport__ticket { display: flex; align-items: center; padding: calc(var(--band) + 3px) calc(var(--pass) * .2) 3px; }
.hero-airport__words {
  display: flex;
  flex: none;
  gap: 0 .65em;
  align-items: center;
  width: max-content;
  font-size: calc(max(12.5px, var(--pass) * .19) * var(--fit, 1));
  line-height: 1.2;
}
.hero-airport__words b { font-size: 2.35em; font-weight: 900; line-height: 1; white-space: nowrap; }
.hero-airport__words.is-stacked { flex-direction: column; gap: .1em; align-items: flex-start; }
.hero-airport__words.is-stacked b { font-size: 1.9em; white-space: normal; word-break: auto-phrase; }
.is-tall .hero-airport__words > * { width: max-content; font-size: calc(1em * var(--fit, 1)); }
.is-tall .hero-airport__words.is-stacked b { font-size: calc(1.9em * var(--fit, 1)); }
.hero-airport__stub { position: relative; flex: none; width: calc(var(--pass) * .62); transform-origin: 0 100%; transition: transform 320ms cubic-bezier(.2, .8, .2, 1); }
.hero-airport__stub::before { position: absolute; top: calc(var(--pass) * .1); bottom: calc(var(--pass) * .1); left: -1px; border-left: 2px dashed var(--hero-airport-dash); content: ""; }
.hero-airport__stub::after {
  position: absolute;
  inset: calc(var(--pass) * .28) calc(var(--pass) * .15) calc(var(--pass) * .14);
  background: repeating-linear-gradient(currentcolor 0 3px, transparent 3px 5px, currentcolor 5px 6px, transparent 6px 10px, currentcolor 10px 12px, transparent 12px 13px);
  content: "";
}
.hero-airport__pass:hover { rotate: -3.5deg; translate: 0 -4px; }
.hero-airport__pass:hover .hero-airport__stub { transform: translateX(5px) rotate(5deg); }

.is-tall .hero-airport__pass { --pass: max(76px, calc(var(--u) * 86px)); bottom: 14px; left: 14px; }

/* ===== 絵を出せないとき ===== */
.is-plain .hero-airport__stage { --ink: var(--hero-airport-fg); background: var(--hero-airport-plain-day); }
.is-plain.is-night .hero-airport__stage { --ink: var(--hero-airport-night-ink); background: var(--hero-airport-plain-night); }
.is-plain .hero-airport__board { top: 88px; padding: 0 5%; }
.is-plain .hero-airport__title { font-size: clamp(28px, 6vw, 84px); line-height: 1.2; }
.is-plain .hero-airport__lead { margin: .8em 0; font-size: 18px; }
.is-plain .hero-airport__rows a { display: flex; gap: 1em; padding: .6em 0; font-size: 17px; }
.is-plain .hero-airport__rows a > :not(b) { flex: none; }

@media (prefers-reduced-motion: reduce) {
  .hero-airport__stage * { transition: none; animation: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--airport { background-color: var(--hero-airport-day-sky-top); }
html.dark .section-hero.section-hero--airport { background-color: var(--hero-airport-night-sky-top); }

/* メニューは右寄せのまま、右端を案内板の端に合わせる */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--airport) #header.header-transparent:not(.is-scrolled) #header-desktop { padding-right: max(24px, 3.3%) !important; }
</style>
