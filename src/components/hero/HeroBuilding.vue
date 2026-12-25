<script setup lang="ts">
import type { Art } from './building/scene'
import type { MenuItem } from './building/windows'
import type { HeroButton } from './heroButton'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { coreName, loadLettering } from './building/lettering'
import { BuildingScene, SWAP_AT, TURN_SECONDS } from './building/scene'
import { scenesFor } from './building/windows'
import { buttonOf } from './heroButton'
import { fitButton, fitLine, fitSceneMenu, isDark, setTheme, watchSight } from './useHeroScene'
import './scene.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  menu?: MenuItem[]
}>()

const cta = buttonOf(props.button)

const root = document.documentElement
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
// 見本のページでは、上に別のものがあるのでメニューに手を出さず、絵も近づくまで読まない
const onTop = !!document.querySelector('.section-hero--building')

// 窓に出ている側。サイトの明暗(html.dark)が変わるとゴンドラが動き、半分ほど過ぎた所で追いつく。
// ヘッダーの切り替え・OS の設定変更・ゴンドラのどれでも、同じ道筋で替わる
const isNight = ref(isDark())
const isTurning = ref(false)
const isReady = ref(false)

const stageEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const turnEl = ref<HTMLElement>()
const groundEl = ref<HTMLElement>()
const signEl = ref<HTMLElement>()
const titleEl = ref<HTMLElement>()
const leadEl = ref<HTMLElement>()
const doorEl = ref<HTMLElement>()
const wordsEl = ref<HTMLElement>()
const streetEl = ref<HTMLElement>()

const name = computed(() => props.siteName || 'cielos')
const core = computed(() => coreName(name.value))
const shops = computed(() => {
  const items = props.menu ?? []
  const scenes = scenesFor(items.map(({ label }) => label))
  return items.map(({ label, url, newTab }, i) => ({
    label,
    scene: scenes[i],
    link: { href: url, ...(newTab && { target: '_blank', rel: 'noopener' }) },
  }))
})
/** メニューが無いときに見せる、人影だけの窓 */
const emptyShops = scenesFor(['', '', '', ''])
const alt = computed(() => isNight.value
  ? `夜の海辺のオフィスビル。灯った部屋の窓が「${core.value}」の文字になっていて、隣の海に日が沈んでいく`
  : `昼の海辺のオフィスビル。下ろしたブラインドが「${core.value}」の文字になっていて、ガラスに夏の空が映っている`)

let scene: BuildingScene | null = null
let turning: { seconds: number, toNight: boolean, done: () => void } | null = null
let isSeen = onTop
let isGone = false
let frame = 0
let last = 0

// ===== ゴンドラと窓 =====

/** 止まっている間は、映る雲と部屋の明かりがゆっくり動くだけなので、描く回数を減らす */
const IDLE_GAP = 45
let gondola = Number.NaN

function paint(elapsed: number) {
  if (!scene)
    return
  scene.draw(elapsed)
  if (scene.gondola !== gondola) {
    gondola = scene.gondola
    stageEl.value?.style.setProperty('--gondola', `${gondola}px`)
  }
}

function tick(now: number) {
  frame = 0
  if (!scene)
    return
  if (!turning && now - last < IDLE_GAP)
    return run()

  const elapsed = Math.min(turning ? 0.05 : 0.1, (now - last) / 1000)
  last = now
  if (turning) {
    turning.seconds += elapsed
    if (turning.seconds > SWAP_AT)
      isNight.value = turning.toNight
    if (turning.seconds >= TURN_SECONDS)
      finishTurn()
    else
      scene.turn(turning.seconds, turning.toNight)
  }
  paint(elapsed)
  run()
}

function run() {
  // ゴンドラが動く途中で「動きを減らす」に変わったら、途中で止めずに終わらせる
  if (calm.matches)
    return finishTurn()
  if (!frame && scene && isSeen && !document.hidden)
    frame = requestAnimationFrame(tick)
}

function wake() {
  last = performance.now()
  run()
}

function settle(toNight: boolean) {
  isNight.value = toNight
  scene?.rest(toNight)
  paint(0)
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
  // 見えていないときと、動きを減らす設定のときは、ゴンドラを動かさずに替える
  if (!scene || !isSeen || document.hidden || calm.matches) {
    settle(toNight)
    return
  }
  return new Promise<void>((done) => {
    turning = { seconds: 0, toNight, done }
    isTurning.value = true
    scene!.turn(0, toNight)
    wake()
  })
}

// ゴンドラが動く途中で明暗がまた変わることがあるので、動き終えるたびに照らし合わせる
let isSyncing = false
async function syncSide() {
  if (isSyncing)
    return
  isSyncing = true
  while (isNight.value !== isDark())
    await turn(isDark())
  isSyncing = false
}

function callGondola() {
  if (!isTurning.value)
    setTheme(isNight.value ? 'light' : 'dark')
}

function onPoint(event: PointerEvent) {
  scene?.point(event.offsetX, event.offsetY)
  if (calm.matches)
    paint(0)
}

// ===== 置き場所 =====

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

function innerWidth(el: HTMLElement) {
  const { paddingLeft, paddingRight } = getComputedStyle(el)
  return el.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight)
}

/** 縦長の扉は幅が狭く、文言をいつも2段に積むので、大きい文字と小さい文字を別々に縮める */
function fitDoor(tall: boolean) {
  const words = wordsEl.value
  if (!words)
    return
  const room = innerWidth(doorEl.value!)
  words.classList.remove('is-stacked')
  for (const el of [words, ...words.children] as HTMLElement[]) {
    el.style.setProperty('--fit', '1')
    el.style.setProperty('max-width', 'none')
  }
  if (!tall)
    return fitButton(words, room)
  for (const el of words.children as HTMLCollectionOf<HTMLElement>)
    fitLine(el, room, el.localName === 'b' ? 16 : 12)
}

/** 看板は、社名とキャッチフレーズを横に並べて入らなければ2段に積み、それでも長いときは縮める */
function fitSign(tall: boolean) {
  const [sign, title, lead] = [signEl.value!, titleEl.value!, leadEl.value]
  for (const el of [title, lead]) {
    el?.style.setProperty('--fit', '1')
    el?.style.setProperty('max-width', 'none')
  }
  sign.classList.remove('is-stacked')
  if (tall || sign.scrollWidth > sign.clientWidth)
    sign.classList.add('is-stacked')
  const room = innerWidth(sign)
  fitLine(title, room, 15)
  if (lead)
    fitLine(lead, room, 13)
}

/** 上に重なるヘッダーの高さと、正面にかかるメニューの左右の端 */
function measureHeader(stageLeft: number) {
  const header = onTop && document.querySelector<HTMLElement>('#header.header-transparent')
  if (!header)
    return { clear: 0, menu: null }
  const items = header.querySelectorAll('nav#menu > ul > li, nav#menu > button')
  const edges = [...items].map(el => el.getBoundingClientRect()).filter(({ width }) => width)
  return {
    clear: header.offsetHeight,
    menu: edges.length
      ? [Math.min(...edges.map(({ left }) => left)) - stageLeft, Math.max(...edges.map(({ right }) => right)) - stageLeft] as [number, number]
      : null,
  }
}

function setFront(px: number) {
  stageEl.value!.style.setProperty('--front', `${px}px`)
  // ヘッダーは部品の外にあるので、メニューの右端を建物に合わせるために根へ伝える
  if (onTop)
    root.style.setProperty('--hero-building-front', `${px}px`)
}

function fit() {
  const stage = stageEl.value
  const width = stage?.clientWidth
  const height = stage?.clientHeight
  if (!stage || !width || !height)
    return
  const tall = height > width * 1.05
  const scale = tall ? clamp(width / 560, 0.62, 1.35) : clamp(Math.min(width / 1280, height / 860), 0.6, 1.7)
  const front = Math.round(width * (tall ? 0.83 : 0.79))
  stage.classList.toggle('is-tall', tall)
  stage.style.setProperty('--u', String(scale))
  stage.style.setProperty('--k', String(tall ? clamp(width / 390, 0.8, 1.7) : 1))
  setFront(front)
  fitSign(tall)
  fitDoor(tall)
  if (onTop)
    fitSceneMenu()
  if (!scene)
    return

  const gondolaEl = turnEl.value!
  try {
    setFront(scene.arrange({
      width,
      height,
      tall,
      scale,
      front,
      lobby: groundEl.value!.offsetTop,
      street: streetEl.value!.offsetTop,
      ...measureHeader(stage.getBoundingClientRect().left),
      gondola: { left: gondolaEl.offsetLeft, width: gondolaEl.offsetWidth, height: gondolaEl.offsetHeight },
      name: core.value,
    }))
    paint(0)
  }
  catch (error) {
    goPlain(error)
  }
}

/** 窓の絵を出せないとき(canvas の記憶域が足りないなど)は、壁の色だけにする。社名は看板で読める */
function goPlain(error: unknown) {
  console.warn('[HeroBuilding] 窓の絵を出せません:', error)
  scene?.dispose()
  scene = null
  isReady.value = false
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

/** 読めなかった絵は、無いまま続ける(空は色だけで塗る) */
async function loadImage(file: string) {
  const image = new Image()
  image.src = `${props.themeUri || ''}/src/assets/images/hero/${file}.webp`
  try {
    await image.decode()
    return image
  }
  catch (error) {
    console.warn(`[HeroBuilding] ${file} を読めません:`, error)
    return null
  }
}

/** 窓の字は書体の形から起こすので、読み終えてから組む。読めなければ代わりの書体で組む */
async function loadFont() {
  try {
    await loadLettering(core.value)
  }
  catch (error) {
    console.warn('[HeroBuilding] 書体を読めません:', error)
  }
}

let isPrepared = false
async function prepare() {
  if (isPrepared)
    return
  isPrepared = true
  const [day, night, couple] = await Promise.all([loadImage('record-day'), loadImage('record-night'), loadImage('sand-couple'), loadFont()])
  if (isGone || !canvasEl.value)
    return
  build({ day, night, couple })
}

function build(art: Art) {
  try {
    scene = new BuildingScene(canvasEl.value!, art, () => calm.matches)
  }
  catch (error) {
    return goPlain(error)
  }
  scene.rest(isNight.value)
  fit()
  isReady.value = !!scene
  wake()
}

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

  document.addEventListener('visibilitychange', wake)
  calm.addEventListener('change', wake)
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
  root.classList.remove('hero-scene-compact')
  root.style.removeProperty('--hero-building-front')
})
</script>

<template>
  <div class="hero-building hero-scene" :class="{ 'is-ready': isReady, 'is-night': isNight, 'is-turning': isTurning }">
    <div ref="stageEl" class="hero-building__stage">
      <canvas
        ref="canvasEl"
        class="hero-building__scene"
        role="img"
        :aria-label="alt"
        @pointermove="onPoint"
        @pointerdown="onPoint"
      />

      <button ref="turnEl" class="hero-building__turn" type="button" :aria-disabled="isTurning" @click="callGondola">
        <svg viewBox="0 0 250 96" aria-hidden="true">
          <path class="hero-building__rope" d="M16 0V60M234 0V60" />
          <g class="hero-building__cleaner">
            <path d="M60 66V46q0-14 14-14t14 14v20z" />
            <circle cx="74" cy="21" r="9.5" />
            <path class="hero-building__helmet" d="M63 19a11 11 0 0 1 22 0l4 2H63z" />
            <g class="hero-building__arm">
              <path d="M82 34l19-15 5 6-19 17z" />
              <path class="hero-building__tool" d="M103 22l9-7M104 7l15 17" />
            </g>
          </g>
          <g class="hero-building__cleaner is-second">
            <path d="M158 66V48q0-14 14-14t14 14v18z" />
            <circle cx="172" cy="22" r="9.5" />
            <path class="hero-building__helmet" d="M183 20a11 11 0 0 0-22 0l-4 2h26z" />
            <g class="hero-building__arm">
              <path d="M164 36l-17-13-5 6 17 15z" />
              <path class="hero-building__tool" d="M145 26l-9-6M144 11l-15 18" />
            </g>
          </g>
          <path class="hero-building__pail" d="M204 40h20l-3 18h-14z" />
          <path class="hero-building__deck" d="M6 56h238v36H6z" />
          <path class="hero-building__rail" d="M6 56h238M6 66h238" />
        </svg>
        <span>窓をふいて{{ isNight ? '昼へ' : '夜へ' }}</span>
      </button>

      <div ref="groundEl" class="hero-building__ground">
        <div ref="signEl" class="hero-building__sign">
          <h1 ref="titleEl" class="hero-building__title">
            {{ name }}
          </h1>
          <p v-if="tagline" ref="leadEl" class="hero-building__lead">
            {{ tagline }}
          </p>
        </div>
        <div class="hero-building__floor">
          <a v-if="cta" class="hero-building__get" v-bind="cta.link">
            <span ref="doorEl" class="hero-building__door">
              <span ref="wordsEl" class="hero-building__words">
                <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
              </span>
            </span>
          </a>
          <ul v-if="shops.length" class="hero-building__shops">
            <li v-for="shop in shops" :key="shop.label + shop.link.href">
              <a class="hero-building__shop" v-bind="shop.link">
                <span>{{ shop.label }}</span>
                <svg viewBox="0 0 120 84" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path :d="shop.scene" /></svg>
              </a>
            </li>
          </ul>
          <div v-else class="hero-building__shops" aria-hidden="true">
            <span v-for="path in emptyShops" :key="path" class="hero-building__shop">
              <svg viewBox="0 0 120 84" preserveAspectRatio="xMaxYMax meet"><path :d="path" /></svg>
            </span>
          </div>
        </div>
      </div>
      <div ref="streetEl" class="hero-building__street" />
    </div>
  </div>
</template>

<style scoped>
/* 寸法の元は、部品の側で測って渡す。--u: 1280×860 を 1 とした大きさ / --k: 縦長で、幅 390 を 1 とした大きさ /
   --front: 建物の正面の幅 / --gondola: ゴンドラの床の下端 */
.hero-building {
  position: relative;
  width: 100%;
  height: max(600px, calc(100svh - var(--hero-showcase-nav-top, 64px) - 118px));
}

/* トップでは .section-hero いっぱいに敷き、透明ヘッダーの下にも空を通す */
.section-hero .hero-building {
  position: absolute;
  inset: 0;
  height: auto;
}

.hero-building__stage {
  --u: 1;
  --k: 1;
  --front: 79%;
  --gondola: 0px;
  --wall: var(--hero-building-day-wall);
  --glass: var(--hero-building-day-glass);
  --glass-hover: var(--hero-building-day-glass-hover);
  --people: var(--hero-building-day-people);
  --on-glass: var(--hero-building-day-on-glass);
  --sign: var(--hero-building-day-sign);
  --on-sign: var(--hero-building-day-on-sign);
  --street: var(--hero-building-day-street);
  --curb: var(--hero-building-day-curb);
  --deck: var(--hero-building-day-deck);
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--wall);
  color: var(--hero-building-fg);
  font-family: "Zen Kaku Gothic New", var(--font-sans, sans-serif);
  font-weight: 700;
  font-synthesis: none;
  text-align: left;
  text-shadow: none;
}
.is-night .hero-building__stage {
  --wall: var(--hero-building-night-wall);
  --glass: var(--hero-building-night-glass);
  --glass-hover: var(--hero-building-night-glass-hover);
  --people: var(--hero-building-night-people);
  --on-glass: var(--hero-building-night-on-glass);
  --sign: var(--hero-building-night-sign);
  --on-sign: var(--hero-building-night-on-sign);
  --street: var(--hero-building-night-street);
  --curb: var(--hero-building-night-curb);
  --deck: var(--hero-building-night-deck);
}
.hero-building__stage > * { position: absolute; }
.hero-building__stage :focus-visible { outline: 3px solid var(--hero-building-fg); outline-offset: -5px; border-radius: 3px; box-shadow: inset 0 0 0 7px var(--hero-building-ink); }

.hero-building__scene { inset: 0; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 400ms; }
.is-ready .hero-building__scene { opacity: 1; }

/* ===== 窓ふきのゴンドラ。押すと動き出す ===== */
.hero-building__turn {
  top: 0;
  left: calc(var(--u) * 46px);
  z-index: 1;
  width: calc(var(--u) * 290px);
  padding: 0;
  border: 0;
  background: none;
  color: var(--hero-building-fg);
  font: inherit;
  cursor: pointer;
  translate: 0 calc(var(--gondola) - 100%);
}
.hero-building:not(.is-ready) .hero-building__turn { visibility: hidden; }
.hero-building__stage .hero-building__turn:focus-visible { outline-offset: 2px; box-shadow: 0 0 0 7px var(--hero-building-ink); }
.hero-building__turn svg { display: block; width: 100%; height: auto; overflow: visible; }
.hero-building__turn > span {
  position: absolute;
  right: 0;
  bottom: calc(var(--u) * 9px);
  left: 0;
  font-size: max(12.5px, calc(var(--u) * 17px));
  line-height: 1;
  letter-spacing: .05em;
  text-align: center;
  white-space: nowrap;
  transition: opacity 200ms;
}
.is-turning .hero-building__turn { pointer-events: none; }
.is-turning .hero-building__turn > span { opacity: 0; }

.hero-building__rope { fill: none; stroke: var(--hero-building-rope); stroke-width: 1.8; }
.hero-building__cleaner path { fill: var(--hero-building-overall-1); }
.hero-building__cleaner.is-second path { fill: var(--hero-building-overall-2); }
.hero-building__cleaner circle { fill: var(--hero-building-skin); }
.hero-building__cleaner .hero-building__helmet { fill: var(--hero-building-door); }
.hero-building__cleaner .hero-building__tool { fill: none; stroke: var(--hero-building-fg); stroke-width: 3.4; stroke-linecap: round; }
.hero-building__pail { fill: var(--hero-building-pail); }
.hero-building__deck { fill: var(--deck); transition: fill 900ms; }
.hero-building__rail { fill: none; stroke: var(--hero-building-fg); stroke-width: 2.2; }

.hero-building__arm { transform-box: view-box; transform-origin: 84px 40px; transition: transform 260ms; }
.is-second .hero-building__arm { transform-origin: 162px 42px; }
.hero-building__turn:hover .hero-building__arm { transform: rotate(-12deg); }
.hero-building__turn:hover .is-second .hero-building__arm { transform: rotate(12deg); }
.is-turning .hero-building__arm { animation: hero-building-wipe 420ms ease-in-out infinite alternate; }
.is-turning .is-second .hero-building__arm { animation-delay: -210ms; }
@keyframes hero-building-wipe {
  from { transform: rotate(-16deg); }
  to { transform: rotate(24deg); }
}

/* ===== 1階: 看板・赤い扉・メニューの窓 ===== */
.hero-building__ground { bottom: calc(var(--u) * 18px); left: 0; width: var(--front); background: var(--wall); transition: background 900ms; }
.hero-building__sign {
  display: flex;
  gap: calc(var(--u) * 26px);
  align-items: baseline;
  padding: calc(var(--u) * 7px) calc(var(--u) * 46px);
  background: var(--sign);
  line-height: 1.25;
  transition: background 900ms;
}
.hero-building__sign.is-stacked { display: block; }
.hero-building__sign > * { flex: none; width: max-content; margin: 0; letter-spacing: .04em; line-height: inherit; word-break: auto-phrase; }
.hero-building__title { font-family: inherit; font-size: calc(max(20px, var(--u) * 27px) * var(--fit, 1)); font-weight: 700; }
.hero-building__lead { font-size: calc(max(14px, var(--u) * 19px) * var(--fit, 1)); }
/* global.css はダーク時に、見本の中の見出しと段落を白くする */
.hero-building__stage .hero-building__title,
.hero-building__stage .hero-building__lead { color: var(--on-sign); transition: color 900ms; }

.hero-building__floor { display: flex; gap: calc(var(--u) * 7px); height: max(64px, calc(var(--u) * 112px)); padding: 0 calc(var(--u) * 14px) 0 calc(var(--u) * 46px); }

.hero-building__get { flex: none; width: max(184px, calc(var(--u) * 262px)); background: var(--hero-building-door-inside); perspective: 700px; text-decoration: none; }
.hero-building__door {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 calc(var(--u) * 26px) 0 calc(var(--u) * 6px);
  border: solid var(--hero-building-fg);
  border-width: calc(var(--u) * 4px) calc(var(--u) * 4px) 0;
  background: var(--hero-building-door);
  transform-origin: 0 50%;
  transition: transform 360ms cubic-bezier(.2, .8, .2, 1);
}
.hero-building__get:hover .hero-building__door { transform: rotateY(-24deg); }
.hero-building__door::after {
  position: absolute;
  top: 32%;
  right: calc(var(--u) * 11px);
  bottom: 24%;
  width: calc(var(--u) * 6px);
  border-radius: 9px;
  background: var(--hero-building-fg);
  content: "";
}
.hero-building__words {
  display: flex;
  flex: none;
  gap: 0 .5em;
  align-items: center;
  justify-content: center;
  width: max-content;
  --get-size: max(14px, calc(var(--u) * 19px));
  font-size: calc(var(--get-size) * var(--fit, 1));
  line-height: 1.25;
  text-align: center;
}
.hero-building__stage .hero-building__get { color: var(--hero-building-fg); }
.hero-building__words b { font-size: 2.15em; font-weight: 900; line-height: 1.1; }
.hero-building__words.is-stacked { flex-direction: column; }
.hero-building__words.is-stacked b { font-size: 1.7em; }

.hero-building__shops { display: flex; flex: 1; gap: calc(var(--u) * 7px); min-width: 0; margin: 0; padding: 0; list-style: none; }
.hero-building__shops > * { flex: 1; min-width: 0; margin: 0; padding: 0; }
/* 人影は、項目名が折り返した残りの高さに収める */
.hero-building__shop {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  padding: calc(var(--u) * 11px) calc(var(--u) * 4px) 0 calc(var(--u) * 13px);
  background: var(--glass);
  font-size: max(13px, calc(var(--u) * 18px));
  line-height: 1.2;
  text-decoration: none;
  overflow-wrap: anywhere;
  word-break: auto-phrase;
  transition: background 900ms, color 900ms;
}
.hero-building__stage .hero-building__shop { color: var(--on-glass); }
.hero-building__shop span { display: -webkit-box; flex: none; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.hero-building__shop svg { flex: 1; width: 100%; min-height: 0; max-height: 86%; margin-top: auto; fill: var(--people); transition: fill 900ms, translate 260ms; }
a.hero-building__shop:hover { background: var(--glass-hover); transition-duration: 160ms; }
a.hero-building__shop:hover svg { translate: calc(var(--u) * -8px) 0; }

.hero-building__street { right: 0; bottom: 0; left: 0; height: calc(var(--u) * 18px); border-top: calc(var(--u) * 4px) solid var(--curb); background: var(--street); transition: background 900ms, border-color 900ms; }

/* ===== 縦長: 屋上と空が見える。1階は、扉と2×2の窓にする ===== */
.is-tall .hero-building__turn { left: 4.4%; width: min(52%, 260px); }
.is-tall .hero-building__turn > span { bottom: 8%; font-size: clamp(12.5px, 3.3vw, 15px); }
.is-tall .hero-building__ground { bottom: 20px; }
.is-tall .hero-building__street { height: 20px; }
.is-tall .hero-building__sign { padding: 8px 16px 9px; }
.is-tall .hero-building__title { font-size: calc(23px * var(--k) * var(--fit, 1)); }
.is-tall .hero-building__lead { font-size: calc(max(13.5px, var(--k) * 14.5px) * var(--fit, 1)); }
.is-tall .hero-building__floor { gap: 6px; height: calc(142px * var(--k)); padding: 0 8px 0 12px; }
.is-tall .hero-building__get { width: max(33%, 96px); }
.is-tall .hero-building__door { align-items: flex-start; padding: 26% 3px 0; }
.is-tall .hero-building__door::after { top: auto; right: 9px; bottom: 12%; width: 5px; height: 20%; }
.is-tall .hero-building__words { flex-direction: column; gap: .5em; --get-size: max(12px, calc(var(--k) * 14px)); }
.is-tall .hero-building__words > * { width: max-content; font-size: calc(1em * var(--fit, 1)); }
.is-tall .hero-building__words > b { font-size: calc(2.6em * var(--fit, 1)); line-height: 1; }
.is-tall .hero-building__shops { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: minmax(0, 1fr); gap: 6px; }
.is-tall .hero-building__shops > :last-child:nth-child(odd) { grid-column: span 2; }
.is-tall .hero-building__shop { padding: 8px 2px 0 7px; font-size: max(12.4px, calc(var(--k) * 13.5px)); letter-spacing: -.02em; }

@media (prefers-reduced-motion: reduce) {
  .hero-building__stage * { transition: none; animation: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--building { background-color: var(--hero-building-day-wall); }
html.dark .section-hero.section-hero--building { background-color: var(--hero-building-night-wall); }

/* スマホのアドレスバーが縮むたびに窓を割り付け直さないよう、高さを小さい側で固定する */
.section-hero.section-hero--building {
  min-height: max(360px, calc(100svh - var(--header-h-actual, var(--header-h, 64px)) - var(--wp-admin--admin-bar--height, 0px)));
}
body.header-pattern-transparent .section-hero.section-hero--building { min-height: max(360px, calc(100svh - var(--wp-admin--admin-bar--height, 0px))); }

/* ===== 透明ヘッダーを、最上階の窓に重ねる(トップだけ) =====
   窓は文字の後ろで替わるので、替わる間もメニューは消さない */
html:is(.dark, :not(.dark)) body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) {
  --header-fg: var(--hero-building-fg);
  --header-hover-fg: var(--hero-building-fg);
  --header-active-fg: var(--hero-building-fg);
  --header-hover-bg: var(--hero-building-menu-hover);
  --header-active-bg: var(--hero-building-menu-active);
  color: var(--hero-building-fg) !important;
  pointer-events: none; /* 窓とゴンドラの上まで広がっているので、押せるのはメニューの中身だけにする */
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) :is(nav#menu li, a, button, #mobile-menu) { pointer-events: auto; }

/* メニューは右寄せのまま、右端を建物の角に合わせる */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) #header-desktop { padding-right: calc(100% - var(--hero-building-front, 79%) + 20px) !important; }
/* 縮んで折り返さず、入りきらないことが fitSceneMenu に伝わるようにする */
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) nav#menu :is(> ul, > ul > li, > button) { flex: none; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) nav#menu > ul { gap: .25rem !important; }
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) nav#menu > ul > li > a {
  color: var(--hero-building-fg) !important;
  font-weight: 700;
  text-shadow: 0 0 6px var(--hero-building-menu-shade);
}
body.header-pattern-transparent .site-wrapper:has(> .section-hero--building) #header.header-transparent:not(.is-scrolled) :is([data-theme-toggle], [data-toggle="mobile-menu"]) {
  background: var(--hero-building-menu-shade) !important;
  color: var(--hero-building-fg) !important;
}

/* 問い合わせボタン(ai-chat-proto)は、海辺の2人にかからないよう、いつも丸いアイコンだけにする。縦長では2人の頭の上へ上げる */
body:has(.section-hero--building) .aicp-widget:not(.is-open) .aicp-widget__toggle { padding: .75rem; }
body:has(.section-hero--building) .aicp-widget:not(.is-open) .aicp-widget__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
body:has(.section-hero--building .is-tall) .aicp-widget:not(.is-open) { bottom: calc(max(58px, 14.5vw) + 34px); }
</style>
