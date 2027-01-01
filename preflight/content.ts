// preflight.content.ts
import type { Preflight } from 'unocss'
import { modeTokens } from './mode-tokens'

const css = String.raw`
/* ===== Content: structure & base spacing (page-agnostic) ===== */

/* Container classes for stable mobile display */
.panel {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

:where(.entry-content, .page-content, .main-content) {
  line-height: var(--lh-relaxed);
}
:where(.entry-content, .page-content, .main-content) > * + * {
  margin-top: 1rem;
}

/* Headings */
:where(.entry-content, .page-content, .main-content)
  :where(h1,h2,h3,h4,h5,h6)
  :not([class*="heading"])
  :not(.latest-columns-title-style) {
  line-height: var(--lh-tight);
  letter-spacing: var(--track-tight);
  margin-top: 1.5rem;
  margin-bottom: .5rem;
}

:where(.entry-content) h2{
  border-left-color: var(--c-primary);
}

/* Lists */
:where(.entry-content, .page-content, .main-content) ul,
:where(.entry-content, .page-content, .main-content) ol{
  padding-left: 1.25rem;
  margin: .75rem 0;
}
:where(.entry-content, .page-content, .main-content) li + li{
  margin-top: .25rem;
}

/* Blockquote */
:where(.entry-content, .page-content, .main-content) blockquote,
:where(.entry-content, .page-content, .main-content) .wp-block-quote{
  position: relative;
  margin: 1rem 0;
  padding: 1.5rem 2.5rem .75rem 2.5rem;
  border-left: 3px solid var(--c-border);
  background: var(--content-quote-bg);
  border-radius: var(--radius-md);
  quotes: none !important;
}
/* 引用符リセット（WordPress/Gutenberg 対策） */
:where(.entry-content, .page-content, .main-content) blockquote p::before,
:where(.entry-content, .page-content, .main-content) blockquote p::after,
:where(.entry-content, .page-content, .main-content) .wp-block-quote p::before,
:where(.entry-content, .page-content, .main-content) .wp-block-quote p::after{
  content: none !important;
  display: none !important;
}
:where(.entry-content, .page-content, .main-content) blockquote::before{
  content: ''; /* 引用符アイコン (Carbon quotes, SVG マスク。Font Awesome は同梱していない) */
  position: absolute;
  top: .5rem;
  left: .75rem;
  width: 1.25rem;
  height: 1.25rem;
  background-color: var(--c-accent, #3b82f6);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  opacity: 0.6;
}
:where(.entry-content, .page-content, .main-content) blockquote::after{
  content: ''; /* 引用符アイコン (Carbon quotes, SVG マスク。Font Awesome は同梱していない) */
  position: absolute;
  bottom: .5rem;
  right: .75rem;
  width: 1.25rem;
  height: 1.25rem;
  background-color: var(--c-accent, #3b82f6);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  transform: rotate(180deg);
  opacity: 0.6;
}
:where(.entry-content, .page-content, .main-content) blockquote p{ margin: 0; }
:where(.entry-content, .page-content, .main-content) blockquote cite,
:where(.entry-content, .page-content, .main-content) .wp-block-quote cite{
  display: block;
  margin-top: .75rem;
  padding-right: 1.5rem;
  font-size: .875rem;
  font-style: normal;
  color: var(--c-muted, #6b7280);
  text-align: right;
}
:where(.entry-content, .page-content, .main-content) blockquote cite::before,
:where(.entry-content, .page-content, .main-content) .wp-block-quote cite::before{
  content: '— ';
}

/* インライン引用 <q> */
:where(.entry-content, .page-content, .main-content) q{
  quotes: '「' '」' '『' '』';
  font-style: normal;
  color: var(--c-fg);
}
:where(.entry-content, .page-content, .main-content) q::before{
  content: open-quote;
  color: var(--c-accent, #3b82f6);
}
:where(.entry-content, .page-content, .main-content) q::after{
  content: close-quote;
  color: var(--c-accent, #3b82f6);
}

/* Code / Pre */
:where(.entry-content, .page-content, .main-content) code{
  background: color-mix(in srgb, var(--content-code-bg) 92%, transparent);
  border: 1px solid var(--c-border);
  padding: .1em .35em;
  border-radius: var(--radius-sm);
}
:where(.entry-content, .page-content, .main-content) pre{
  background: var(--content-code-bg);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: .75rem 1rem;
  overflow: auto;
  box-shadow: var(--shadow-1);
}
:where(.entry-content, .page-content, .main-content) pre code{
  background: transparent; border:0; padding:0;
}

/* HR / Table */
:where(.entry-content, .page-content, .main-content) hr{
  border:0; height:1px; background:var(--c-border); margin:1.25rem 0;
}
:where(.entry-content, .page-content, .main-content) table{
  width:100%; border-collapse: collapse; border:1px solid var(--c-border);
  border-radius: var(--radius-md); overflow:hidden;
}
:where(.entry-content, .page-content, .main-content) th,
:where(.entry-content, .page-content, .main-content) td{
  border-bottom:1px solid var(--c-border); padding:.5rem .75rem;
}
:where(.entry-content, .page-content, .main-content) thead th{
  background: color-mix(in srgb, var(--c-panel) 96%, transparent);
}

/* 外部リンクアイコン（文章中の https:// で始まるリンクに付与） */
:where(.entry-content, .page-content, .main-content) a[href^="https://"]::after{
  content: '';
  display: inline-block;
  width: .9em; height: .9em;
  margin-left: .3em;
  vertical-align: text-bottom;
  background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='currentColor' d='M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3z'/%3E%3Cpath fill='currentColor' d='M5 5h6v2H7v10h10v-4h2v6H5z'/%3E%3C/svg%3E") no-repeat center / contain;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='currentColor' d='M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3z'/%3E%3Cpath fill='currentColor' d='M5 5h6v2H7v10h10v-4h2v6H5z'/%3E%3C/svg%3E") no-repeat center / contain;
  opacity: .85;
}

/* Figure / Img */
:where(.entry-content, .page-content, .main-content) figure{ margin: 1rem 0; }
:where(.entry-content, .page-content, .main-content) img{
  max-width: 100%; height: auto; display: block;
  border-radius: var(--radius-md);
}

/* Footnotes (一般的なクラス名に対応) */
.footnotes{ font-size: var(--fs-sm); color: var(--c-muted); }
.footnotes hr{ display:none; }

/* ===== prose baseline ===== */
:where(.entry-content, .page-content, .main-content){
  color: var(--prose-fg);
  line-height: var(--prose-lh);
}

/* 最後に回り込みの画像があっても、本文の枠の中に収める */
:where(.entry-content, .page-content, .main-content)::after{
  content: "";
  display: block;
  clear: both;
}

/* 段落とベース要素の間隔 */
:where(.entry-content, .page-content, .main-content)
  :where(p, ul, ol, pre, blockquote, table, figure){
  margin: 0 0 var(--prose-gap);
}

/* 見出し指定は "別パッチ"に任せる：ここでは触らない */
:where(.entry-content, .page-content, .main-content)
  :where(h1,h2,h3,h4,h5,h6)
  :not([class*="heading"])
  :not(.latest-columns-title-style){
  /* 余白だけ（色やサイズは触らない） */
  margin: 1.25rem 0 .5rem;
}

/* page.php の h2 に heading04-3 スタイル */
.page-template-default :where(.entry-content) h2:not([class*="heading"]) {
  position: relative;
  padding-top: 1.25rem;
  padding-right: 0.313rem;
  padding-bottom: 1.25rem;
  padding-left: 0.625rem;
  margin-top: 1.875rem;
  margin-right: -0.625rem;
  margin-left: -0.625rem;
  margin-bottom: 0.625rem;
  font-size: var(--latest-title-fs);
  line-height: 1.2;
  color: var(--latest-fg);
  background-image: var(--latest-bg-stack);
  border: 2px solid var(--latest-border);
  border-radius: 3px;
  box-shadow: var(--latest-inset), var(--shadow-1);
  word-break: break-word;
}

/* h2 内側の擬似要素（heading04-3 のスタイル） */
.page-template-default :where(.entry-content) h2:not([class*="heading"])::before {
  position: absolute;
  top: 100%;
  left: 1.875rem;
  width: 0;
  height: 0;
  content: '';
  border: 14px solid transparent;
  border-top: 14px solid var(--h043-bdr, var(--latest-border));
}

.page-template-default :where(.entry-content) h2:not([class*="heading"])::after {
  position: absolute;
  top: 100%;
  left: 2.063rem;
  width: 0;
  height: 0;
  content: '';
  border: 11px solid transparent;
  border-top: 11px solid var(--h043-bg, var(--latest-bg-color, #fff));
}

/* page.php の h3 に heading10 スタイル */
.page-template-default :where(.entry-content) h3:not([class*="heading"]) {
  position: relative;
  display: block;
  padding: 14px 5px 10px 50px;
  margin: 30px 20px 10px -10px;
  font-weight: 700;
  font-size: var(--hd10-fs, 1.125rem);
  line-height: 1;
  color: var(--hd10-fg);
  background: var(--hd10-bg);
  border: none;
  border-radius: 22px 0 0 22px;
}
.page-template-default :where(.entry-content) h3:not([class*="heading"])::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 14px;
  width: 20px;
  height: 20px;
  margin-top: -10px;
  background: var(--hd10-before-bg);
  border-radius: 50%;
  box-shadow: inset 1px 1px 1px #777;
}

/* リンク */
:where(.entry-content, .page-content, .main-content) a{
  color: var(--prose-link);
  text-decoration: underline;
  text-underline-offset: .15em;
}
:where(.entry-content, .page-content, .main-content) a:hover{
  color: var(--prose-link-hover);
}

/* ボタンの形のリンク（ボタンブロック、ファイルブロックのダウンロード）。本文のリンクの色と下線（prose、.entry-content a、.dark a）に負けない強さにする。
   色を選んだボタンは、WordPress の色のクラス（!important）か style 属性が勝つ */
:is(.entry-content, .page-content, .main-content) :is(.wp-block-button__link, a.wp-element-button){
  color: var(--btn-fg);
  text-decoration: none;
}
:is(.entry-content, .page-content, .main-content) .is-style-outline > .wp-block-button__link{
  color: var(--btn-outline-fg);
}

/* ===== 夜の表示: 背景の色を選んだブロック =====
   選んだ色は夜も変わらない。地が明るければ昼の色一式、暗ければ夜の色一式を、そのまま使う。
   cielos-on-dark・cielos-on-mid・cielos-night-text は、選んだ色の明るさを見て library/color-mode.php が付ける。
   パレットの4色は、印の付かない所（WordPress 6.1 以前など）のために、ここにも並べる */
.dark :where(.has-background, .wp-block-cover.is-light){
  color-scheme: light;
  ${modeTokens('day')}
  /* 文章の書式（presetTypography）の、昼の色 */
  --un-prose-body: oklch(37.3% .034 259.733);
  --un-prose-lead: oklch(44.6% .03 256.802);
  --un-prose-links: oklch(21% .034 264.665);
  --un-prose-bold: oklch(21% .034 264.665);
  --un-prose-counters: oklch(55.1% .027 264.364);
  --un-prose-bullets: oklch(87.2% .01 258.338);
  --un-prose-headings: oklch(21% .034 264.665);
  --un-prose-hr: oklch(92.8% .006 264.531);
  --un-prose-quotes: oklch(21% .034 264.665);
  --un-prose-quote-borders: oklch(92.8% .006 264.531);
  --un-prose-kbd: oklch(21% .034 264.665);
  --un-prose-kbd-shadows: oklch(21% .034 264.665);
  --un-prose-code: oklch(21% .034 264.665);
  --un-prose-pre-code: oklch(92.8% .006 264.531);
  --un-prose-pre-bg: oklch(27.8% .033 256.848);
  --un-prose-th-borders: oklch(87.2% .01 258.338);
  --un-prose-td-borders: oklch(92.8% .006 264.531);
  --un-prose-captions: oklch(55.1% .027 264.364);
}
/* 中くらいの明るさの地では、昼の文字の色でも足りないので、黒に近づける */
.dark :where(.has-primary-dark-background-color, .has-danger-background-color, .cielos-on-mid){
  --c-fg: #020617;
  --c-muted: #020617;
  --un-prose-lead: #020617;
  --un-prose-bold: #020617;
  --un-prose-counters: #020617;
  --un-prose-bullets: #020617;
  --un-prose-headings: #020617;
  --un-prose-captions: #020617;
}
.dark :where(.has-foreground-background-color, .has-muted-background-color, .wp-block-cover:not(.is-light), .cielos-on-dark){
  color-scheme: dark;
  ${modeTokens('night')}
  --c-fg: #fff;
  --c-muted: #fff;
  --un-prose-body: #fff;
  --un-prose-lead: #fff;
  --un-prose-links: #fff;
  --un-prose-bold: #fff;
  --un-prose-counters: #fff;
  --un-prose-bullets: #fff;
  --un-prose-headings: #fff;
  --un-prose-quotes: #fff;
  --un-prose-kbd: #fff;
  --un-prose-kbd-shadows: #fff;
  --un-prose-code: #fff;
  --un-prose-captions: #fff;
  --un-prose-hr: oklch(70.7% .022 261.325);
  --un-prose-quote-borders: oklch(70.7% .022 261.325);
  --un-prose-th-borders: oklch(70.7% .022 261.325);
  --un-prose-td-borders: oklch(70.7% .022 261.325);
  --un-prose-pre-code: oklch(87.2% .01 258.338);
  --un-prose-pre-bg: rgb(0 0 0 / 50%);
}
.dark .has-background:not(.has-text-color, .wp-element-button, .wp-block-button__link){
  color: var(--c-fg);
}
.dark :is(.has-primary-dark-background-color, .has-danger-background-color, .cielos-on-mid) .callout__title{
  color: inherit;
}
/* リンクは下線で見分ける。リンクの色を選んだブロックでは、WordPress があとから出す指定が勝つ */
.dark :where(.has-background, .wp-block-cover.is-light) a:where(:not(.wp-element-button, .wp-block-button__link)){
  color: inherit;
}
/* 文字の色だけを選んだブロック。地が夜の色になるので、同じ色みのまま明るくした色を使う。自分の地を持つボタンと、色の付いた地の中は除く */
.dark .cielos-night-text:not(:where(.has-background, .wp-block-cover) *, :is(.wp-element-button, .wp-block-button__link):not(.is-style-outline > *)){
  color: var(--cielos-night-text) !important;
}

/* 明るい文字を選んだブロックの中では、昼も、プルダウンの一覧を暗い地で開く */
.cielos-on-dark.has-text-color{
  color-scheme: dark;
}

/* 輪郭のボタン（昼も夜も）。青が読みにくい地の上では、黒か白にする。文字の色も選んだブロックの中では、まわりの文字と同じ色にする。
   上の「色一式」と同じ強さなので、その後ろに置く */
:where(.has-background, .wp-block-cover.is-light){
  --btn-outline-fg: var(--c-primary-solid);
  --btn-outline-border: var(--c-primary-solid);
}
:is(.has-primary-dark-background-color, .has-danger-background-color, .cielos-on-mid){
  --btn-outline-fg: #020617;
  --btn-outline-border: #020617;
}
:is(.has-foreground-background-color, .has-muted-background-color, .wp-block-cover:not(.is-light), .cielos-on-dark){
  --btn-outline-fg: #fff;
  --btn-outline-border: #fff;
}
.has-background.has-text-color{
  --btn-outline-fg: currentColor;
  --btn-outline-border: currentColor;
}

/* リスト */
:where(.entry-content, .page-content, .main-content) ul,
:where(.entry-content, .page-content, .main-content) ol{
  padding-left: 1.25em;
}
:where(.entry-content, .page-content, .main-content) li{
  margin: 0 0 var(--prose-list-gap);
}

/* 引用 */
:where(.entry-content, .page-content, .main-content) blockquote{
  position: relative;
  border-left: 3px solid var(--prose-quote-bc);
  background: var(--prose-quote-bg);
  padding: 1.5rem 2.5rem .75rem 2.5rem;
  margin-left: 0; margin-right: 0;
  quotes: none !important;
}
:where(.entry-content, .page-content, .main-content) blockquote::before{
  content: ''; /* 引用符アイコン (Carbon quotes, SVG マスク。Font Awesome は同梱していない) */
  position: absolute;
  top: .5rem;
  left: .75rem;
  width: 1.25rem;
  height: 1.25rem;
  background-color: var(--c-accent, #3b82f6);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  opacity: 0.6;
}
:where(.entry-content, .page-content, .main-content) blockquote::after{
  content: ''; /* 引用符アイコン (Carbon quotes, SVG マスク。Font Awesome は同梱していない) */
  position: absolute;
  bottom: .5rem;
  right: .75rem;
  width: 1.25rem;
  height: 1.25rem;
  background-color: var(--c-accent, #3b82f6);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 15H6.11A9 9 0 0 1 10 8.86l1.79-1.2L10.69 6 8.9 7.2A11 11 0 0 0 4 16.35V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m14 0h-5.89A9 9 0 0 1 24 8.86l1.79-1.2L24.7 6l-1.8 1.2a11 11 0 0 0-4.9 9.15V23a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2'/%3E%3C/svg%3E") center / contain no-repeat;
  transform: rotate(180deg);
  opacity: 0.6;
}

/* インラインコード */
:where(.entry-content, .page-content, .main-content) :where(code):not(pre code){
  color: var(--prose-code-fg);
  background: var(--prose-code-bg);
  border: 1px solid var(--prose-code-bc);
  border-radius: .25rem;
  padding: var(--prose-code-py) var(--prose-code-px);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: .95em;
}

/* コードブロック */
:where(.entry-content, .page-content, .main-content) pre{
  background: var(--prose-code-bg);
  border: 1px solid var(--prose-code-bc);
  border-radius: .5rem;
  padding: .75rem 1rem;
  overflow: auto;
  box-shadow: var(--prose-pre-shadow);
}
:where(.entry-content, .page-content, .main-content) pre code{
  background: transparent; border: 0; padding: 0; font-size: .95em;
}

/* 区切り線 */
:where(.entry-content, .page-content, .main-content) hr{
  border: 0; border-top: 1px solid var(--prose-hr);
  margin: var(--prose-gap) 0;
}

/* テーブル（ベース） */
:where(.entry-content, .page-content, .main-content) table{
  width: 100%;
  border-collapse: collapse;
  overflow: hidden;
  border: 1px solid var(--table-bc);
  border-radius: .5rem;
  background: var(--table-bg);
}
:where(.entry-content, .page-content, .main-content) thead th{
  background: var(--table-th-bg);
}
:where(.entry-content, .page-content, .main-content) th,
:where(.entry-content, .page-content, .main-content) td{
  padding: var(--table-cell-py) var(--table-cell-px);
  border-bottom: 1px solid var(--table-bc);
}
:where(.entry-content, .page-content, .main-content) tbody tr:nth-child(odd){
  background: var(--table-stripe-bg);
}
:where(.entry-content, .page-content, .main-content) caption{
  caption-side: bottom; padding-top: .5rem;
  color: var(--table-caption-fg); font-size: .875em;
}

/* ブロックの表（figure の中）は WordPress の CSS が横スクロールにする。それ以外の表は、狭い画面でだけここで同じにする */
@media (max-width: 640px){
  :where(.entry-content, .page-content, .main-content) > table{
    display: block;
    overflow-x: auto;
  }
}

/* レスポンシブテーブル用のラッパ */
:where(.entry-content, .page-content, .main-content) .table-responsive{
  overflow: auto; -webkit-overflow-scrolling: touch;
}
:where(.entry-content, .page-content, .main-content) .table-responsive > table{
  min-width: 720px; /* 内容に合わせて調整可 */
}

/* 画像・figure */
:where(.entry-content, .page-content, .main-content) img{
  max-width: 100%; height: auto; display: block;
}
:where(.entry-content, .page-content, .main-content) figure{
  margin: 0 0 var(--figure-gap);
}
:where(.entry-content, .page-content, .main-content) figcaption{
  color: var(--caption-fg);
  font-size: .875em; margin-top: .35rem;
}

/* 説明文つきの画像。WordPress が画像の幅を style 属性に書くので、上限を付ける */
.wp-caption{ max-width: 100%; }

/* WP 互換：画像アライン */
:where(.entry-content, .page-content, .main-content) .alignleft{ float:left;  margin: .25rem 1rem .5rem 0; }
:where(.entry-content, .page-content, .main-content) .alignright{float:right; margin: .25rem 0 .5rem 1rem; }
@media (max-width: 640px){
  :where(.entry-content, .page-content, .main-content) .alignleft,
  :where(.entry-content, .page-content, .main-content) .alignright{ float:none; margin: 0 0 var(--figure-gap); }
}
`

export const preflightContent: Preflight = { getCSS: () => css }
