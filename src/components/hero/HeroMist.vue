<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { OwnPhoto, PhotoSettings } from './photo/settings'
import { computed, onMounted, ref, watch } from 'vue'
import { wordsOf } from '../../words'
import { loadLetters } from './building/lettering'
import { layer } from './drawing'
import { buttonOf } from './heroButton'
import { arrange } from './mist/layout'
import { MistScene } from './mist/scene'
import { linesOf } from './photo/name'
import { photoOf } from './photo/settings'
import { usePhotoStage } from './photo/usePhotoStage'
import { isDark } from './useHeroScene'
import './scene.css'
import './shop/fonts.css'

const props = defineProps<{
  siteName?: string
  tagline?: string
  themeUri?: string
  button?: HeroButton | null
  photo?: PhotoSettings
  words?: Words
}>()

/** 指で書いた字に見えるよう、欧文も丸い書体にする */
const FONT = { family: 'Zen Maru Gothic', weight: '700', stack: '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif' }

const t = wordsOf(props.words)
const OWN: OwnPhoto = { file: 'photo-umbrella', alt: t('Two people seen from behind, walking along the beach after the rain under a yellow umbrella'), focus: [0.5, 0.5], night: 'moon' }
const cta = buttonOf(props.button)
const name = props.siteName || 'cielos'
const photo = photoOf(props.photo, OWN, props.themeUri)

const stageEl = ref<HTMLElement>()
const footEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
const shadeEl = ref<HTMLElement>()
/** 窓台の文字を明るい色にするか。狭い画面では、メニューの後ろの明るさ(isDim)と食い違う */
const isSillDim = ref(isDark())
let brush: CanvasRenderingContext2D | null = null
let scene: MistScene | null = null

function shade(night: number, isDim: boolean) {
  shadeEl.value!.style.opacity = `${night}`
  isSillDim.value = isDim
}

const { state, isNight, isTurning, place, picture, flip, wake } = usePhotoStage({
  kind: 'mist',
  photo,
  stage: stageEl,
  foot: footEl,
  canvas: canvasEl,
  loadFonts: () => Promise.all([
    loadLetters(name, FONT.weight, FONT.family),
    loadLetters(cta?.lead ?? '', '500', 'Jost'),
  ]),
  arrange: room => arrange(room, linesOf(name, FONT, brush ??= layer(1, 1))),
  open: (canvas, image) => scene = new MistScene(canvas, { image, photo, font: FONT, onShade: shade }),
})

// WebGL が使えないときは、窓台だけを昼か夜の色で止めておく
function shadeFlat() {
  if (state.value !== 'ready')
    shade(isNight.value ? 1 : 0, isNight.value)
}
onMounted(shadeFlat)
watch([state, isNight], shadeFlat)

// 縦長の画面で文が長いと、店名と写真の場所がなくなる。トップでは、そのぶん画面より長くする(photo.css)
watch(place, at => stageEl.value?.closest<HTMLElement>('.section-hero')?.style.setProperty('--hero-photo-least', `${at?.least ?? 0}px`))

const call = computed(() => isNight.value ? t('Breathe on the glass for day') : t('Breathe on the glass for night'))

/** マウスや指でなでると、曇りが拭ける */
let rubbed: [number, number] | null = null
function onRub({ pointerType, clientX, clientY }: PointerEvent) {
  const { left, top } = stageEl.value!.getBoundingClientRect()
  const at: [number, number] = [clientX - left, clientY - top]
  if (state.value !== 'ready' || !place.value || at[1] > place.value.height)
    return leave()
  if (rubbed && Math.hypot(at[0] - rubbed[0], at[1] - rubbed[1]) < 3)
    return
  if (rubbed && scene?.rub(rubbed, at, pointerType === 'mouse' ? 30 : 38))
    wake()
  rubbed = at
}
function leave() {
  rubbed = null
}
</script>

<template>
  <div
    class="hero-mist hero-photo hero-scene"
    :class="[`is-${state}`, `is-${photo.night}`, { 'is-night': isNight, 'is-dim': isSillDim, 'is-narrow': place?.isNarrow, 'is-short': place?.isShort }]"
  >
    <div
      ref="stageEl"
      class="hero-mist__stage"
      :style="{ ...place?.vars, '--name-font': FONT.stack, '--name-weight': FONT.weight }"
      @pointermove="onRub"
      @pointerleave="leave"
      @pointerup="leave"
      @pointercancel="leave"
    >
      <!-- 写真と店名は、ガラスの絵として canvas が描く。この要素は読み上げと検索のために置き、WebGL が使えないときはそのまま見せる -->
      <img v-if="picture" class="hero-mist__photo" :src="picture.image.src" :alt="photo.alt" :style="{ objectPosition: photo.focus.map(at => `${at * 100}%`).join(' ') }">
      <canvas ref="canvasEl" class="hero-mist__scene" aria-hidden="true" />
      <h1 class="hero-mist__name">
        <template v-for="(line, i) in place?.lines ?? [name]" :key="i">
          <br v-if="i">{{ line }}
        </template>
      </h1>
      <div class="hero-mist__sill">
        <i ref="shadeEl" class="hero-mist__shade" aria-hidden="true" />
        <div ref="footEl" class="hero-mist__foot">
          <p v-if="tagline" class="hero-mist__lead" :style="{ '--length': tagline.length }">
            {{ tagline }}
          </p>
          <a v-if="cta" class="hero-mist__get" v-bind="cta.link">
            <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
          </a>
          <button class="hero-mist__switch" type="button" :aria-disabled="isTurning" @click="flip">
            {{ call }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero-mist__stage {
  --fg: var(--hero-photo-ink);
  position: relative;
  height: 100%;
  overflow: hidden;
  overflow: clip;
  background: var(--hero-mist-day-fog);
  color: var(--fg);
  font-family: var(--font-sans, sans-serif);
  font-size: var(--hero-photo-fs);
  font-weight: var(--hero-photo-fw);
  line-height: var(--hero-photo-lh);
  text-align: left;
  text-shadow: none;
  touch-action: pan-y pinch-zoom; /* 横になでたら曇りを拭く。縦のスクロールと拡大は残す */
}
.is-dim .hero-mist__stage { --fg: var(--hero-photo-cream); }
.is-night .hero-mist__stage { background: var(--hero-mist-night-fog); }
.hero-mist__stage > * { position: absolute; margin: 0; }
.is-waiting .hero-mist__stage > * { visibility: hidden; }
.hero-mist__stage :focus-visible { outline: 2px solid var(--fg); outline-offset: 4px; border-radius: 2px; }

.hero-mist__scene { inset: 0 0 auto; width: 100%; height: calc(100% - var(--sill, 0px)); visibility: hidden; }
.is-ready .hero-mist__scene { visibility: visible; }
.hero-mist__photo { top: var(--photo-y); left: var(--photo-x); width: var(--photo-w); max-width: none; height: var(--photo-h); border-radius: 60px; object-fit: cover; filter: var(--hero-photo-night, none); }

/* 曇りに書いた字として描くので、ふだんは文字を隠しておく。global.css はダーク時に見出しと段落を白くするので、色も決める */
.hero-mist__stage .hero-mist__name {
  top: var(--name-y);
  left: var(--name-x);
  color: var(--fg);
  font: var(--name-weight) var(--name-size, 90px)/var(--name-lh) var(--name-font);
  letter-spacing: normal;
  white-space: nowrap;
  translate: 0 -50%;
}
.is-ready .hero-mist__stage .hero-mist__name { width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* 窓枠の下の台 */
.hero-mist__sill {
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  align-items: center;
  height: var(--sill);
  padding: 0 max(var(--edge, 32px), var(--hero-photo-aside, 0px)) 0 var(--left);
  background: linear-gradient(var(--hero-mist-day-sill-fall), transparent 9px), linear-gradient(var(--hero-mist-day-sill-1), var(--hero-mist-day-sill-2));
}
/* 夜の台。濃さだけを変える */
.hero-mist__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--hero-mist-night-sill-fall), transparent 10px),
    radial-gradient(90% 260% at 22% 0, var(--hero-mist-night-sill-glow), transparent 70%),
    linear-gradient(var(--hero-mist-night-sill-1), var(--hero-mist-night-sill-2));
  opacity: 0;
}
.hero-mist__foot { position: relative; display: flex; flex-wrap: wrap; gap: var(--hero-mist-foot-gap); align-items: center; }
/* 添え書きに、4行以上にならない幅を取る。取れなければ、ボタンと段を分ける */
.hero-mist__stage .hero-mist__lead { --room: var(--hero-mist-lead-room); flex: 1 1 max(var(--room), var(--length) * .36em); max-width: max-content; margin: 0; color: var(--fg); font-size: var(--lead-size, 16px); letter-spacing: var(--hero-photo-ls); }
.hero-mist__get {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  gap: var(--hero-mist-get-gap);
  align-items: baseline;
  max-width: 100%;
  padding: var(--hero-mist-get-pad);
  background: var(--hero-photo-ink);
  color: var(--hero-photo-paper);
  letter-spacing: var(--hero-photo-ls);
  text-decoration: none;
  transition: background-color .2s;
}
.hero-mist__get b { font: var(--hero-photo-figure-fw) var(--hero-mist-figure-fs)/1 var(--hero-photo-figure-font); letter-spacing: 0; }
.hero-mist__get:hover { background: var(--hero-photo-ink-hover); }
.is-dim .hero-mist__get { background: var(--hero-photo-cream); color: var(--hero-photo-ink); }
.is-dim .hero-mist__get:hover { background: var(--hero-photo-paper); }
.hero-mist__switch {
  flex: none;
  margin: 0 0 0 auto;
  padding: var(--hero-mist-switch-pad);
  border: 1.5px solid currentcolor;
  border-radius: 99px;
  background: none;
  color: var(--fg);
  font: inherit;
  letter-spacing: var(--hero-mist-switch-ls);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .2s, color .2s;
}
.hero-mist__switch:hover { background: var(--hero-photo-ink); color: var(--hero-photo-paper); }
.is-dim .hero-mist__switch:hover { background: var(--hero-photo-cream); color: var(--hero-photo-ink); }

.is-short .hero-mist__get { padding: var(--hero-mist-get-pad-short); }
.is-short .hero-mist__switch { padding: var(--hero-mist-switch-pad-short); }
.is-short .hero-mist__foot { gap: var(--hero-mist-foot-gap-short); }
.is-short .hero-mist__stage .hero-mist__lead { --room: var(--hero-mist-lead-room-short); } /* 段を増やすより、添え書きを折り返す */

.is-narrow .hero-mist__foot { gap: var(--hero-mist-foot-gap-narrow); }
.is-narrow .hero-mist__stage .hero-mist__lead { flex: none; width: calc(100% - var(--hero-mist-aside, 0px)); max-width: none; }
.is-narrow .hero-mist__get { max-width: calc(100% - var(--hero-mist-aside, 0px)); padding: var(--hero-mist-get-pad-narrow); }
.is-narrow .hero-mist__switch { padding: var(--hero-mist-switch-pad-narrow); }
@media (max-width: 379px) {
  .is-narrow .hero-mist__get { padding: var(--hero-mist-get-pad-mini); letter-spacing: var(--hero-mist-button-ls-mini); }
  .is-narrow .hero-mist__switch { padding: var(--hero-mist-switch-pad-mini); letter-spacing: var(--hero-mist-button-ls-mini); }
}
@media (max-width: 359px) {
  .is-narrow .hero-mist__get { gap: var(--hero-mist-get-gap-tiny); padding: var(--hero-mist-get-pad-tiny); font-size: var(--hero-mist-button-fs-tiny); }
  .is-narrow .hero-mist__get b { font-size: var(--hero-mist-figure-fs-tiny); }
  .is-narrow .hero-mist__switch { padding: var(--hero-mist-switch-pad-tiny); font-size: var(--hero-mist-button-fs-tiny); letter-spacing: var(--hero-mist-switch-ls-tiny); }
}

@media (prefers-reduced-motion: reduce) {
  .hero-mist__stage * { transition: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--mist { background: var(--hero-mist-day-fog); }
html.dark .section-hero.section-hero--mist { background: var(--hero-mist-night-fog); }

/* 縦向きのスマホでは、問い合わせボタン(ai-chat-proto)を、窓台のいちばん下の段の上、右端に置く */
@media (max-width: 599px) and (max-aspect-ratio: 6/5) {
  body:has(.aicp-widget) .hero-mist { --hero-mist-aside: 64px; }
  html body:has(.section-hero--mist) .aicp-widget:not(.is-open) { right: 14px; bottom: 78px; }
  html body:has(.aicp-widget):has(.section-hero--mist) .back-to-top-btn { right: 14px; bottom: 142px; }
}
</style>
