<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { OwnPhoto, PhotoSettings } from './photo/settings'
import { computed, onMounted, ref, watch } from 'vue'
import { wordsOf } from '../../words'
import { loadLetters } from './building/lettering'
import { arrange, LEAD_SPACE } from './cloth/layout'
import { ClothScene } from './cloth/scene'
import { still, Yard } from './cloth/yard'
import { layer } from './drawing'
import { buttonOf } from './heroButton'
import { fontOf, lettersOf, linesOf } from './photo/name'
import { photoOf } from './photo/settings'
import { usePhotoStage } from './photo/usePhotoStage'
import { isDark } from './useHeroScene'
import './scene.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  photo?: PhotoSettings
  words?: Words
}>()

const t = wordsOf(props.words)
const OWN: OwnPhoto = { file: 'photo-flowers', alt: t('White flowers in a glass bottle by a window overlooking the sea'), focus: [0.5, 0.5], night: 'glow' }
const cta = buttonOf(props.button)
const name = props.siteName || 'cielos'
const photo = photoOf(props.photo, OWN, props.themeUri)
const font = fontOf(name)

const stageEl = ref<HTMLElement>()
const getEl = ref<HTMLElement>()
const flipEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const previewEls = ref<HTMLCanvasElement[]>([])
/** 切り替えの札に書いてある側。布と一緒に画面の外へ出ている間に替わる */
const isNightTag = ref(isDark())
let brush: CanvasRenderingContext2D | null = null
let yard: Yard | null = null
let scene: ClothScene | null = null

const leadFamily = () => getComputedStyle(stageEl.value!).fontFamily

const { state, isNight, isDim, isTurning, place, picture, flip, wake } = usePhotoStage({
  kind: 'cloth',
  photo,
  stage: stageEl,
  foot: cta ? getEl : flipEl,
  canvas: canvasEl,
  loadFonts: () => Promise.all([
    loadLetters(name, font.weight, font.family),
    loadLetters(cta?.lead ?? '', '500', 'Jost'),
  ]),
  arrange: (room) => {
    const g = brush ??= layer(1, 1)
    const names = linesOf(name, font, g)
    g.font = `100px ${leadFamily()}`
    return arrange(room, {
      names,
      tagline: props.tagline ?? '',
      leadEm: line => g.measureText(line).width / 100 + lettersOf(line).length * LEAD_SPACE,
      hasGet: !!cta,
      aside: Number.parseFloat(getComputedStyle(stageEl.value!).getPropertyValue('--hero-photo-aside')) || 0,
    })
  },
  open: (canvas, image) => scene = new ClothScene(canvas, {
    image,
    photo,
    font,
    leadFamily: leadFamily(),
    yard: yard!,
    previews: () => previewEls.value,
    onFlip: (isNight) => { isNightTag.value = isNight },
  }),
})

onMounted(() => {
  yard = new Yard(stageEl.value!)
})

// WebGL が使えないときは、空・ロープ・札だけを昼か夜の姿で止めておく
watch([state, place, isNight], () => {
  if (state.value !== 'flat' || !place.value || !yard)
    return
  yard.fit(place.value)
  yard.pose(still(isNight.value))
  isNightTag.value = isNight.value
}, { flush: 'post' })

const call = computed(() => isNightTag.value ? t('Hang the day cloth') : t('Hang the night cloth'))

/** マウスか指で布をなでると、風が起きる */
let brushedAt: { x: number, y: number } | null = null
function brushTo({ clientX: x, clientY: y }: { clientX: number, clientY: number }, distanceFrom: (at: { x: number, y: number }) => number) {
  if (state.value !== 'ready' || !place.value)
    return
  const { left, top } = stageEl.value!.getBoundingClientRect()
  const { x: from, y: rope, w, h } = place.value
  const isOnCloth = x - left > from && x - left < from + w && y - top > rope && y - top < rope + h
  if (isOnCloth && brushedAt && scene?.brush(distanceFrom(brushedAt)))
    wake()
  brushedAt = isOnCloth ? { x, y } : null
}
function onBrush(event: PointerEvent) {
  if (event.pointerType === 'mouse')
    brushTo(event, at => Math.abs(event.clientX - at.x))
}
// 指は pointermove だと、ページが送られ始めた所で途切れる。touchmove なら、送っている間も届く
function onTouch({ touches: [touch] }: TouchEvent) {
  brushTo(touch, at => Math.hypot(touch.clientX - at.x, touch.clientY - at.y))
}
function onTouchEnd() {
  brushedAt = null
}
</script>

<template>
  <div
    class="hero-cloth hero-photo hero-scene"
    :class="[`is-${state}`, `is-${photo.night}`, { 'is-night': isNight, 'is-dim': isDim, 'is-narrow': place?.isNarrow, 'is-short': place?.isShort }]"
  >
    <div ref="stageEl" class="hero-cloth__stage" :style="{ ...place?.vars, '--name-font': font.stack, '--name-weight': font.weight }" @pointermove="onBrush" @touchstart.passive="onTouch" @touchmove.passive="onTouch" @touchend.passive="onTouchEnd" @touchcancel.passive="onTouchEnd">
      <div class="hero-cloth__sky" aria-hidden="true">
        <i class="hero-cloth__day" /><i class="hero-cloth__dusk" /><i class="hero-cloth__night" />
        <canvas class="hero-cloth__stars" /><canvas class="hero-cloth__clouds" />
      </div>
      <div class="hero-cloth__bulbs" aria-hidden="true">
        <svg><path class="hero-cloth__cord" /><path class="hero-cloth__caps" /></svg>
      </div>
      <svg class="hero-cloth__rope" aria-hidden="true"><path /><path class="hero-cloth__twist" /></svg>
      <svg class="hero-cloth__rope hero-cloth__rope--low" aria-hidden="true"><path /><path /></svg>
      <!-- 写真と店名は、布に刷って canvas が描く。この要素は読み上げと検索のために置き、WebGL が使えないときはそのまま見せる -->
      <div class="hero-cloth__sheet">
        <img v-if="picture" class="hero-cloth__photo" :src="picture.image.src" :alt="photo.alt" :style="{ objectPosition: photo.focus.map(at => `${at * 100}%`).join(' ') }">
        <h1 class="hero-cloth__name">
          <template v-for="(line, i) in place?.name.lines ?? [name]" :key="i">
            <br v-if="i">{{ line }}
          </template>
        </h1>
        <p v-if="tagline" class="hero-cloth__lead">
          <template v-for="(line, i) in place?.lead.lines ?? [tagline]" :key="i">
            <br v-if="i">{{ line }}
          </template>
        </p>
      </div>
      <canvas ref="canvasEl" class="hero-cloth__scene" aria-hidden="true" />
      <div class="hero-cloth__pegs" aria-hidden="true" />
      <a v-if="cta" ref="getEl" class="hero-cloth__tag hero-cloth__get" v-bind="cta.link">
        <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
      </a>
      <button ref="flipEl" class="hero-cloth__tag hero-cloth__flip" type="button" :aria-disabled="isTurning" @click="flip">
        <!-- 次に来る布の見本。0 が昼、1 が夜 -->
        <canvas v-for="side in 2" v-show="state === 'ready' && place?.hasPreview && (side === 1) === isNightTag" :key="side" ref="previewEls" class="hero-cloth__next" aria-hidden="true" />
        <span class="hero-cloth__call">{{ call }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.hero-cloth__stage {
  position: relative;
  height: 100%;
  overflow: hidden;
  overflow: clip; /* hidden だと、画面の外へ流れる札に合わせて Safari が中身をずらす */
  background: linear-gradient(var(--hero-cloth-day-sky-1), var(--hero-cloth-day-sky-2) 48%, var(--hero-cloth-day-sky-3));
  color: var(--hero-cloth-day-ink);
  font-family: var(--font-sans, sans-serif);
  font-size: var(--hero-photo-fs);
  font-weight: var(--hero-photo-fw);
  line-height: var(--hero-photo-lh);
  text-align: left;
  text-shadow: none;
}
.is-night .hero-cloth__stage { background: linear-gradient(var(--hero-cloth-night-sky-1), var(--hero-cloth-night-sky-2) 52%, var(--hero-cloth-night-sky-3)); }
.hero-cloth__stage > * { position: absolute; margin: 0; }
.is-waiting .hero-cloth__stage > * { visibility: hidden; }
.hero-cloth__stage :focus-visible { outline: 2px solid var(--hero-cloth-day-ink); outline-offset: 4px; border-radius: 2px; }
.is-dim .hero-cloth__stage :focus-visible { outline-color: var(--hero-cloth-night-ink); }

.hero-cloth__sky, .hero-cloth__sky > *, .hero-cloth__scene, .hero-cloth__bulbs, .hero-cloth__bulbs svg, .hero-cloth__pegs { inset: 0; width: 100%; height: 100%; }
.hero-cloth__sky > *, .hero-cloth__bulbs svg { position: absolute; }
.hero-cloth__bulbs, .hero-cloth__pegs, .hero-cloth__rope, .hero-cloth__scene { pointer-events: none; }
.hero-cloth__scene { visibility: hidden; }
.is-ready .hero-cloth__scene { visibility: visible; }

/* 空。濃さだけを変える */
.hero-cloth__sky > * { will-change: opacity; }
.hero-cloth__day { background: linear-gradient(var(--hero-cloth-day-sky-1), var(--hero-cloth-day-sky-2) 48%, var(--hero-cloth-day-sky-3)); }
.hero-cloth__dusk { background: linear-gradient(var(--hero-cloth-dusk-sky-1), var(--hero-cloth-dusk-sky-2) 46%, var(--hero-cloth-dusk-sky-3) 84%, var(--hero-cloth-dusk-sky-4)); opacity: 0; }
.hero-cloth__night { background: linear-gradient(var(--hero-cloth-night-sky-1), var(--hero-cloth-night-sky-2) 52%, var(--hero-cloth-night-sky-3)); opacity: 0; }
.hero-cloth__stars { opacity: 0; }

/* 電球。昼は消えている。ひもは布の後ろを通る */
.hero-cloth__cord { fill: none; stroke: var(--hero-cloth-cord); stroke-width: 1.3; }
.hero-cloth__caps { stroke: var(--hero-cloth-cap); stroke-width: 7; }
.hero-cloth__bulbs :deep(i) {
  position: absolute;
  top: -8.5px;
  left: -8.5px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 38%, var(--hero-cloth-bulb-1) 0, var(--hero-cloth-bulb-2) 42%, var(--hero-cloth-bulb-3) 100%);
}
.hero-cloth__bulbs :deep(i)::before,
.hero-cloth__bulbs :deep(i)::after { content: ""; position: absolute; border-radius: 50%; opacity: var(--lit, 0); }
.hero-cloth__bulbs :deep(i)::before { inset: 5px 0 0; background: var(--hero-cloth-bulb-lit); }
.hero-cloth__bulbs :deep(i)::after {
  top: 50%;
  left: 50%;
  width: 190px;
  height: 190px;
  background: radial-gradient(var(--hero-cloth-glow-1) 0, var(--hero-cloth-glow-2) 9%, var(--hero-cloth-glow-3) 30%, var(--hero-cloth-glow-4) 68%);
  translate: -50% -50%;
}

.hero-cloth__rope { left: 0; width: 100%; height: 16px; overflow: hidden; }
.hero-cloth__rope path { fill: none; stroke: var(--hero-cloth-rope); stroke-width: 2.6; }
.hero-cloth__rope path + path { stroke: var(--hero-cloth-rope-lay); stroke-dasharray: 1.6 5; }

/* 洗濯ばさみ */
.hero-cloth__pegs :deep(i),
.hero-cloth__tag::before {
  position: absolute;
  top: -15px;
  left: -4.5px;
  width: 9px;
  height: 33px;
  border-radius: 2px;
  background:
    linear-gradient(transparent 14px, var(--hero-cloth-day-peg-wire) 14px 17px, transparent 17px),
    linear-gradient(90deg, var(--hero-cloth-day-peg-1), var(--hero-cloth-day-peg-2) 55%, var(--hero-cloth-day-peg-3));
  box-shadow: 1px 1px 2px var(--hero-cloth-peg-fall);
}
.hero-cloth__pegs :deep(i) { will-change: transform; }
.hero-cloth__tag::before { content: ""; top: -14px; left: calc(50% - 4.5px); }
.is-dim .hero-cloth__pegs :deep(i),
.is-dim .hero-cloth__tag::before {
  background:
    linear-gradient(transparent 14px, var(--hero-cloth-night-peg-wire) 14px 17px, transparent 17px),
    linear-gradient(90deg, var(--hero-cloth-night-peg-1), var(--hero-cloth-night-peg-2) 55%, var(--hero-cloth-night-peg-3));
}

.hero-cloth__sheet { --fg: var(--hero-cloth-day-ink); top: var(--sheet-y); left: var(--sheet-x); width: var(--sheet-w); height: var(--sheet-h); background: var(--hero-cloth-day-sheet); }
.is-night .hero-cloth__sheet { --fg: var(--hero-cloth-night-ink); background: var(--hero-cloth-night-sheet); }
.is-ready .hero-cloth__sheet { clip-path: inset(50%); }
.hero-cloth__sheet > * { position: absolute; margin: 0; }
.hero-cloth__photo { top: var(--photo-y); left: var(--photo-x); width: var(--photo-w); max-width: none; height: var(--photo-h); object-fit: cover; filter: var(--hero-photo-night, none); }
/* global.css はダーク時に見出しと段落を白くするので、色も決める */
.hero-cloth__stage .hero-cloth__name {
  top: var(--name-y);
  left: var(--name-x);
  color: var(--fg);
  font: var(--name-weight) var(--name-size, 90px)/1.12 var(--name-font);
  letter-spacing: normal;
  white-space: nowrap;
  translate: 0 -50%;
}
.hero-cloth__stage .hero-cloth__lead { top: var(--lead-y); left: var(--lead-x); margin: 0; color: var(--fg); font-size: var(--lead-size, 16px); line-height: 1.5; letter-spacing: var(--hero-photo-ls); white-space: nowrap; }

/* 札。洗濯ばさみでロープに留めてある */
.hero-cloth__stage .hero-cloth__tag {
  top: 0;
  left: 0;
  width: var(--tag, 150px);
  margin-left: calc(var(--tag, 150px) / -2);
  border: 0;
  border-radius: 0;
  box-shadow: 0 8px 16px -8px var(--hero-cloth-tag-fall);
  font: inherit;
  font-size: 14px;
  letter-spacing: .05em;
  line-height: 1.5;
  text-align: center;
  text-decoration: none;
  transform-origin: 50% 0;
  will-change: transform;
}
.hero-cloth__stage .hero-cloth__get { padding: 26px 12px 18px; background: var(--hero-cloth-day-ink); color: var(--hero-photo-paper); overflow-wrap: anywhere; transition: background-color .2s; }
.hero-cloth__get > * { text-wrap: balance; }
.hero-cloth__get b { display: block; font: var(--hero-photo-figure-fw) 34px/1.15 var(--hero-photo-figure-font); letter-spacing: 0; }
.hero-cloth__stage .hero-cloth__get:hover { background: var(--hero-photo-ink-hover); }
.is-dim .hero-cloth__stage .hero-cloth__get { background: var(--hero-cloth-night-ink); color: var(--hero-photo-ink); }
.is-dim .hero-cloth__stage .hero-cloth__get:hover { background: var(--hero-photo-paper); }
.hero-cloth__stage .hero-cloth__flip { padding: 26px 10px 14px; background: var(--hero-cloth-day-tag); color: var(--hero-cloth-day-ink); cursor: pointer; }
.is-dim .hero-cloth__stage .hero-cloth__flip { background: var(--hero-cloth-night-tag); }
.hero-cloth__next { display: block; width: 100%; max-width: none; aspect-ratio: var(--next, 1.4); margin-bottom: 10px; }
.hero-cloth__call { display: block; text-wrap: balance; }
.hero-cloth__flip:hover .hero-cloth__call { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }

.is-short .hero-cloth__stage .hero-cloth__tag { padding-right: 6px; padding-left: 6px; }
.is-short .hero-cloth__get b { font-size: 31px; }

/* 狭い画面では、札を下のロープに並べる。写真に重ねない */
.is-narrow .hero-cloth__stage .hero-cloth__tag { display: flex; flex-wrap: wrap; gap: 0 8px; align-items: center; justify-content: center; min-height: 74px; padding: 21px 8px 13px; font-size: 13px; }
.is-narrow .hero-cloth__get b { font-size: 25px; }
.is-narrow .hero-cloth__stage .hero-cloth__flip { flex-wrap: nowrap; }
/* 見本は札の余白まで使って見せる */
.is-narrow .hero-cloth__next { flex: none; width: 46px; max-height: 68px; margin: -14px 0; object-fit: cover; }
.is-narrow .hero-cloth__call { line-height: 1.4; text-align: left; }
@media (max-width: 359px) {
  .is-narrow .hero-cloth__stage .hero-cloth__tag { padding: 21px 6px 13px; font-size: 12px; letter-spacing: .02em; }
  .is-narrow .hero-cloth__get b { font-size: 22px; }
  .is-narrow .hero-cloth__next { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-cloth__stage * { transition: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--cloth { background: linear-gradient(var(--hero-cloth-day-sky-1), var(--hero-cloth-day-sky-2) 48%, var(--hero-cloth-day-sky-3)); }
html.dark .section-hero.section-hero--cloth { background: linear-gradient(var(--hero-cloth-night-sky-1), var(--hero-cloth-night-sky-2) 52%, var(--hero-cloth-night-sky-3)); }

/* 札は下のロープの低い所に並ぶ。縦向きの画面では、問い合わせボタン(ai-chat-proto)をその右に置く */
@media (max-aspect-ratio: 6/5) {
  body:has(.aicp-widget) .hero-cloth.hero-photo { --hero-photo-aside: 72px; }
}
@media (max-width: 599px) and (max-aspect-ratio: 6/5) {
  html body:has(.section-hero--cloth) .aicp-widget:not(.is-open) { right: 14px; bottom: 50px; }
  html body:has(.aicp-widget):has(.section-hero--cloth) .back-to-top-btn { right: 14px; bottom: 128px; }
}
</style>
