// preflight/sections.ts
import type { Preflight } from 'unocss'

/**
 * Cielos Sections Preflight
 * FoundationPressNG inspired section layout system
 */
export const preflightSections: Preflight = {
  layer: 'preflights',
  getCSS: () => `
/* ===== Section System ===== */

/* Base Section */
.section {
  position: relative;
  width: 100%;
  --section-hero-fg: #fff;
}

.dark .section {
  --section-hero-fg: #e2e8f0;
}

/* Section with container */
.section-contained {
  max-width: var(--container-w, min(1280px, 92vw));
  margin-inline: auto;
  padding-inline: 1rem;
}

@media (min-width: 768px) {
  .section-contained {
    padding-inline: 1.5rem;
  }
}

/* ===== Hero Section ===== */
.section-hero {
  position: relative;
  z-index: 1;
  /* default/centered/split ヘッダーは sticky で通常フロー内にあるので、その分を引いた高さで
     画面ぴったりに収める。--header-h-actual は header-height.js が実測値をセットする */
  min-height: calc(100dvh - var(--header-h-actual, var(--header-h, 64px)));
  display: flex;
  flex-direction: column;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  background-color: var(--section-hero-bg-color, var(--c-primary));
  color: var(--section-hero-fg, #fff);
  text-align: var(--section-hero-align, left);
  overflow: hidden;
}

/* transparent ヘッダーはヒーローに重なる(absolute)ので、全画面高 + ヘッダー分の上パディング */
body.header-pattern-transparent .section-hero {
  min-height: 100dvh;
  padding-top: var(--header-h-actual, var(--header-h, 64px)) !important;
}

/* アドミンバーがある場合のさらなるオフセット(transparent ヘッダーのみ。sticky ヘッダーは admin bar の下に並ぶので不要) */
body.admin-bar.header-pattern-transparent .section-hero {
  padding-top: calc(var(--header-h-actual, var(--header-h, 60px)) + 46px) !important;
}

@media (min-width: 783px) {
  /* transparent ヘッダーは admin bar の分だけ下にずれるので、その分もヒーローの上パディングに足す */
  body.admin-bar.header-pattern-transparent .section-hero {
    padding-top: calc(var(--header-h-actual, var(--header-h, 60px)) + 32px) !important;
  }
}

/* transparent ヘッダーは absolute でフローに乗らないため、ヒーロー(.hero-feature / .section-hero)の
   ないページでは .site-wrapper にヘッダー高ぶんの上パディングを入れて、見出しやパンくずが隠れないようにする。
   (ヘッダー直後の兄弟は <script> のことがあるので隣接セレクタは使わない) */
body.header-pattern-transparent .site-wrapper {
  padding-top: var(--header-h-actual, var(--header-h, 64px));
}
body.header-pattern-transparent .site-wrapper:has(> .hero-feature, > .section-hero) {
  padding-top: 0;
}

/* transparent ヘッダーのスクロール前の文字色。
   テンプレートは text-white を直書きしているが、白で読めるのはヒーロー画像に重なる時だけ。
   ヒーローのないページでは背景がページ色(--c-bg)になるので、ライトモードだと白文字が消える。
   header.ts はリンク・hover・現在項目・テーマトグルをすべて --header-fg / --header-hover-* /
   --header-active-* の変数で塗っているので、要素の color ではなく変数ごと差し替える
   (color だけ変えても nav#menu a の !important に負ける)。
   スクロール後(.is-scrolled)は --header-bg(sky-600)が敷かれるので、トークンどおりの白に戻る */
body.header-pattern-transparent #header.header-transparent:not(.is-scrolled) {
  --header-fg: var(--c-fg);
  --header-hover-fg: var(--c-fg);
  --header-active-fg: var(--c-fg);
  --header-hover-bg: color-mix(in srgb, var(--c-fg) 8%, transparent);
  --header-active-bg: color-mix(in srgb, var(--c-primary) 18%, transparent);
  color: var(--c-fg) !important;
}
/* ただしサブメニューの背景は header-desktop-row.ts が --header-bg(sky-600)で塗るので、
   上の差し替えを受け継ぐと青地に濃い文字になり読めない。サブメニューの中だけ青地用の白に戻す。
   スマホのメニューも同じ青地なので、一緒に戻す。
   ダークモードは --c-fg が明るく紺地でも読めるので触らない */
html:not(.dark) body.header-pattern-transparent #header.header-transparent:not(.is-scrolled) :is(nav#menu ul ul, #mobile-menu) {
  --header-fg: #fff;
  --header-hover-fg: #fff;
  --header-active-fg: #fff;
  --header-hover-bg: rgba(255, 255, 255, 0.18);
  --header-active-bg: rgba(255, 255, 255, 0.28);
}
body.header-pattern-transparent .site-wrapper:has(> .hero-feature, > .section-hero) #header.header-transparent:not(.is-scrolled) {
  --header-fg: #fff;
  --header-hover-fg: #fff;
  --header-active-fg: #fff;
  --header-hover-bg: rgba(255, 255, 255, 0.18);
  --header-active-bg: rgba(255, 255, 255, 0.28);
  color: #fff !important;
}

/* Front のテンプレートはヒーローだけのページなので、フッターと「ページの先頭へ戻る」を出さない。
   .home は使わない。トップが記事の一覧のサイトでも付くので、一覧のフッターまで消える */
.page-template-front :is(footer, #cielos-back-to-top) {
  display: none !important;
}

.section-hero .hero-showcase-mount {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* ===== Intro Section ===== */
.section-intro {
  padding-block: var(--section-intro-py-sm, 3rem);
  background: var(--section-intro-bg, var(--c-bg));
}

@media (min-width: 768px) {
  .section-intro {
    padding-block: var(--section-intro-py, 4rem);
  }
}

.section-intro .fp-intro {
  max-width: var(--container-w, min(1280px, 92vw));
  margin-inline: auto;
  padding-inline: 1rem;
}

@media (min-width: 768px) {
  .section-intro .fp-intro {
    padding-inline: 1.5rem;
    max-width: 80%;
  }
}

.section-intro h2 {
  font-weight: 300;
  margin-bottom: 1.5rem;
}

.section-intro h4 {
  color: var(--c-muted, #777);
  font-size: 1.125rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

/* ===== Benefits Section ===== */
.section-benefits {
  padding-block: var(--section-benefits-py-sm, 3rem);
  background: var(--section-benefits-bg, var(--c-bg));
  text-align: center;
}

@media (min-width: 768px) {
  .section-benefits {
    padding-block: var(--section-benefits-py, 4rem);
  }
}

.section-benefits > header {
  max-width: var(--container-w, min(1280px, 92vw));
  margin-inline: auto;
  padding-inline: 1rem;
  margin-bottom: 3rem;
}

@media (min-width: 768px) {
  .section-benefits > header {
    padding-inline: 1.5rem;
  }
}

.section-benefits > header h2 {
  font-weight: 300;
  margin-bottom: 1rem;
}

.section-benefits > header h4 {
  color: var(--c-muted, #777);
  font-size: 1.125rem;
  line-height: 1.6;
}

/* ===== Section Divider ===== */
.section-divider {
  max-width: var(--container-w, min(1280px, 92vw));
  margin-inline: auto;
  padding-inline: 1rem;
  padding-block: 1rem;
}

@media (min-width: 768px) {
  .section-divider {
    padding-inline: 1.5rem;
  }
}

.section-divider hr {
  border: none;
  border-top: 1px dashed var(--c-border, #e2e8f0);
  margin: 0;
}

/* Solid variant */
.section-divider--solid hr {
  border-top-style: solid;
}

/* ===== Generic Page Section ===== */
.section-page {
  padding-block: var(--section-page-py-sm, 3rem);
  background: var(--section-page-bg, var(--c-bg));
}

@media (min-width: 768px) {
  .section-page {
    padding-block: var(--section-page-py, 4rem);
  }
}

.section-page + .section-page {
  border-top: 1px solid var(--c-border, #e2e8f0);
}

/* ===== Alternate Background ===== */
.section--alt {
  background: var(--section-alt-bg, var(--c-panel));
}

.dark .section--alt {
  background: var(--section-alt-bg-dark, var(--c-panel));
}

/* ===== CTA within sections ===== */
.section-cta {
  margin-top: 2rem;
}

.section-cta a,
.section-cta button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}
/* Feature icons */
.feature-item__icon {
  width: 4rem;
  height: 4rem;
  margin-inline: auto;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease, filter 0.3s ease;
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.1));
}

.feature-item:hover .feature-icon {
  transform: scale(1.1) translateY(-5px);
  filter: drop-shadow(0 8px 16px rgba(0,0,0,0.2));
}

.dark .feature-icon {
  filter: drop-shadow(0 4px 12px rgba(255,255,255,0.1));
}
`,
}
