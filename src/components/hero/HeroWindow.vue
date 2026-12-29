<script setup lang="ts">
import type { Words } from '../../words'
import type { HeroButton } from './heroButton'
import type { OwnPhoto, PhotoSettings } from './photo/settings'
import { computed, ref } from 'vue'
import { wordsOf } from '../../words'
import { loadLetters } from './building/lettering'
import { layer } from './drawing'
import { buttonOf } from './heroButton'
import { fontOf, linesOf } from './photo/name'
import { photoOf } from './photo/settings'
import { usePhotoStage } from './photo/usePhotoStage'
import { arrange } from './window/layout'
import { WindowScene } from './window/scene'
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
const OWN: OwnPhoto = { file: 'photo-couple', alt: t('Two people seen from behind, looking at the sea. The woman is holding a straw hat'), focus: [0.8, 0.5], night: 'moon' }
const cta = buttonOf(props.button)
const name = props.siteName || 'cielos'
const photo = photoOf(props.photo, OWN, props.themeUri)
const font = fontOf(name)

const stageEl = ref<HTMLElement>()
const footEl = ref<HTMLElement>()
const canvasEl = ref<HTMLCanvasElement>()
let brush: CanvasRenderingContext2D | null = null

const { state, isNight, isDim, isTurning, place, picture, flip } = usePhotoStage({
  kind: 'window',
  photo,
  stage: stageEl,
  foot: footEl,
  canvas: canvasEl,
  loadFonts: () => Promise.all([
    loadLetters(name, font.weight, font.family),
    loadLetters(cta?.lead ?? '', '500', 'Jost'),
  ]),
  arrange: room => arrange(room, linesOf(name, font, brush ??= layer(1, 1))),
  open: (canvas, image) => new WindowScene(canvas, image, photo, font),
})

const call = computed(() => isNight.value ? t('Make it morning') : t('Make it night'))
</script>

<template>
  <div
    class="hero-window hero-photo hero-scene"
    :class="[`is-${state}`, `is-${photo.night}`, { 'is-night': isNight, 'is-dim': isDim, 'is-narrow': place?.isNarrow, 'is-short': place?.isShort }]"
  >
    <div ref="stageEl" class="hero-window__stage" :style="{ ...place?.vars, '--name-font': font.stack, '--name-weight': font.weight }">
      <!-- 写真・壁・光・店名の影は canvas が描く。写真と店名の要素は、読み上げと検索のために置き、WebGL が使えないときはそのまま見せる -->
      <img v-if="picture" class="hero-window__photo" :src="picture.image.src" :alt="photo.alt" :style="{ objectPosition: photo.focus.map(at => `${at * 100}%`).join(' ') }">
      <canvas ref="canvasEl" class="hero-window__scene" aria-hidden="true" />
      <h1 class="hero-window__name">
        <template v-for="(line, i) in place?.lines ?? [name]" :key="i">
          <br v-if="i">{{ line }}
        </template>
      </h1>
      <div ref="footEl" class="hero-window__foot">
        <p v-if="tagline" class="hero-window__lead">
          {{ tagline }}
        </p>
        <a v-if="cta" class="hero-window__get" v-bind="cta.link">
          <b v-if="cta.lead">{{ cta.lead }}</b><span v-if="cta.label">{{ cta.label }}</span>
        </a>
      </div>
      <button class="hero-window__switch" type="button" :aria-disabled="isTurning" @click="flip">
        <span class="hero-window__call">{{ call }}</span>
        <span class="hero-window__plate" aria-hidden="true"><i /></span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.hero-window__stage {
  --fg: var(--hero-photo-ink);
  --switch-right: max(var(--edge), var(--hero-photo-aside, 0px));
  position: relative;
  height: 100%;
  overflow: hidden;
  overflow: clip;
  background: linear-gradient(var(--hero-window-wall), var(--hero-window-wall)) var(--hero-window-day-room);
  background-blend-mode: multiply;
  color: var(--fg);
  font-family: var(--font-sans, sans-serif);
  font-size: var(--hero-photo-fs);
  font-weight: var(--hero-photo-fw);
  line-height: var(--hero-photo-lh);
  text-align: left;
  text-shadow: none;
}
.is-dim .hero-window__stage { --fg: var(--hero-photo-cream); }
.is-night .hero-window__stage { background-color: var(--hero-window-night-room); }
.hero-window__stage > * { position: absolute; margin: 0; }
.is-waiting .hero-window__stage > * { visibility: hidden; }
.hero-window__stage :focus-visible { outline: 2px solid var(--fg); outline-offset: 5px; border-radius: 2px; }

.hero-window__scene { inset: 0; width: 100%; height: 100%; visibility: hidden; }
.is-ready .hero-window__scene { visibility: visible; }
.hero-window__photo { top: var(--photo-y); left: var(--photo-x); width: var(--photo-w); max-width: none; height: var(--photo-h); object-fit: cover; filter: var(--hero-photo-night, none); }

/* 影として描くので、ふだんは文字を隠しておく。global.css はダーク時に見出しと段落を白くするので、色も決める */
.hero-window__stage .hero-window__name {
  top: var(--name-y);
  left: var(--left);
  color: var(--fg);
  font: var(--name-weight) calc(var(--name-size, 90px) * .86)/1.12 var(--name-font);
  letter-spacing: normal;
  white-space: nowrap;
  translate: 0 -50%;
}
.is-ready .hero-window__stage .hero-window__name { width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* 右下のスイッチの分を空けて並べる */
.hero-window__foot {
  bottom: var(--base);
  left: var(--left);
  display: flex;
  flex-direction: column;
  gap: 17px;
  align-items: flex-start;
  width: calc(100% - var(--left) - var(--switch-right) - 136px);
}
.hero-window__stage .hero-window__lead { max-width: var(--lead-room); margin: 0; color: var(--fg); font-size: var(--lead-size, 16px); letter-spacing: var(--hero-photo-ls); }

.hero-window__get {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: baseline;
  padding: 13px 26px 14px;
  background: var(--hero-photo-ink);
  color: var(--hero-photo-paper);
  letter-spacing: var(--hero-photo-ls);
  line-height: var(--hero-photo-lh);
  text-decoration: none;
  transition: background-color .25s, color .25s;
}
.hero-window__get b { font: var(--hero-photo-figure-fw) 25px/1 var(--hero-photo-figure-font); letter-spacing: 0; }
.hero-window__get:hover { background: var(--hero-photo-ink-hover); }
.is-dim .hero-window__get { background: var(--hero-photo-cream); color: var(--hero-photo-ink); }
.is-dim .hero-window__get:hover { background: var(--hero-photo-paper); }

/* 壁のスイッチ */
.hero-window__switch {
  right: var(--switch-right);
  bottom: var(--base);
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: var(--fg);
  font: inherit;
  letter-spacing: .06em;
  white-space: nowrap;
  cursor: pointer;
}
.hero-window__plate {
  display: grid;
  place-items: center;
  width: 46px;
  height: 64px;
  border-radius: 4px;
  background: linear-gradient(160deg, var(--hero-window-day-plate-1), var(--hero-window-day-plate-2));
  box-shadow: 0 0 0 1px var(--hero-window-day-rim), 0 2px 5px var(--hero-window-day-fall);
}
.hero-window__plate i {
  width: 24px;
  height: 40px;
  border-radius: 2px;
  background: linear-gradient(var(--hero-window-key) 0 47%, var(--hero-window-key-shade) 53% 100%);
  box-shadow: 0 0 0 1px var(--hero-window-key-rim);
}
.hero-window__switch:hover .hero-window__call { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 7px; }
.hero-window__switch:active .hero-window__plate i,
.is-night .hero-window__plate i { background: linear-gradient(var(--hero-window-key-shade) 0 47%, var(--hero-window-key) 53% 100%); }
.is-night .hero-window__switch:active .hero-window__plate i { background: linear-gradient(var(--hero-window-key) 0 47%, var(--hero-window-key-shade) 53% 100%); }
.is-dim .hero-window__plate { background: linear-gradient(160deg, var(--hero-window-night-plate-1), var(--hero-window-night-plate-2)); box-shadow: 0 0 0 1px var(--hero-window-night-rim), 0 2px 6px var(--hero-window-night-fall); }

.is-narrow .hero-window__get { padding: 13px 20px 14px; font-size: 14px; letter-spacing: .02em; }
.is-narrow .hero-window__switch { gap: 12px; }
/* 左のボタンや添え書きに重ならないよう、長い文は折り返す */
:is(.is-narrow, .is-short) .hero-window__call { max-width: 76px; line-height: 1.35; text-align: right; text-wrap: balance; white-space: normal; }
/* 添え書きの行にはスイッチが無いので、右の AI ボタンの手前まで使う */
.is-narrow .hero-window__stage .hero-window__lead { width: calc(100% + 76px); max-width: none; }
.is-short .hero-window__foot { flex-direction: row-reverse; gap: 16px; align-items: center; justify-content: flex-end; }
.is-short .hero-window__stage .hero-window__lead { max-width: none; }
.is-short .hero-window__get { flex: none; }
.is-short .hero-window__plate { width: 38px; height: 52px; }
.is-short .hero-window__plate i { width: 20px; height: 33px; }

@media (prefers-reduced-motion: reduce) {
  .hero-window__stage * { transition: none; }
}
</style>

<style>
/* 部品が動き出すまでの地 */
.section-hero.section-hero--window { background: linear-gradient(var(--hero-window-wall), var(--hero-window-wall)) var(--hero-window-day-room); background-blend-mode: multiply; }
html.dark .section-hero.section-hero--window { background-color: var(--hero-window-night-room); }
</style>
