// preflight.single.ts
import type { Preflight } from 'unocss'

const cssSingle = String.raw`
/* ===== Single: structure & base spacing ===== */

/* Hide hero-page-title on single pages */
:where(body.single, .single, #single) .hero-page-title {
  display: none;
}

/* Force entry-title to wrap */
body.single .entry-title,
.single .entry-title,
#single .entry-title {
  white-space: normal;
  word-break: break-word;
  overflow-wrap: break-word;
  display: block;
  height: auto;
  min-height: 0;
  max-height: none;
  padding: 2rem 1rem;
  text-indent: 1rem;
  box-sizing: border-box;
  line-height: 1.25;
}

/* Footer background */
body.single article footer,
.single article footer,
#single article footer {
  background-color: #f8f9fa !important;
  padding-block: var(--footer-py) !important;
  font-size: var(--footer-fs);
  line-height: var(--footer-lh);
}

html.dark body.single article footer,
html.dark .single article footer,
html.dark #single article footer {
  background-color: #1a1d22 !important;
}

:where(body.single, .single, #single) .post-header {
  margin-block: 1.25rem 1.5rem;
}

:where(body.single, .single, #single) .post-title {
  margin: 0;
}

:where(body.single, .single, #single) .post-meta {
  margin-top: .5rem;
}

:where(body.single, .single, #single) .post-hero {
  margin-block: 1rem 1.25rem;
}

:where(body.single, .single, #single) .post-hero .featured-image,
:where(body.single, .single, #single) .post-hero img {
  display: block;
  inline-size: 100%;
  block-size: auto;
  border-radius: var(--radius-lg);
  background: var(--c-panel);
  border: 1px solid var(--c-border);
  box-shadow: var(--shadow-1);
}

:where(body.single, .single, #single) .post-content {
  /* “prose” 的な余白だけ preflight で固定 */
  line-height: var(--lh-relaxed);
}

:where(body.single, .single, #single) .post-content > * + * {
  margin-top: 1rem;
}

/* headings spacing */
:where(body.single, .single, #single) .post-content
  :where(h1,h2,h3,h4,h5,h6)
  :not([class*="heading"])
  :not(.latest-columns-title-style)
  :not(.machaki-group-title-style) {
  line-height: var(--lh-tight);
  letter-spacing: var(--track-tight);
  margin-top: 1.5rem;
  margin-bottom: .5rem;
}

/* paragraphs / lists */
:where(body.single, .single, #single) .post-content p { margin: .75rem 0; }
:where(body.single, .single, #single) .post-content ul { padding-left: 1.25rem; margin: .75rem 0; }
:where(body.single, .single, #single) .post-content ol { padding-left: 1.25rem; margin: .75rem 0; }
:where(body.single, .single, #single) .post-content li + li { margin-top: .25rem; }

/* blockquote */
:where(body.single, .single, #single) .post-content blockquote,
:where(body.single, .single, #single) .post-content .wp-block-quote{
  position: relative;
  margin: 1rem 0;
  padding: 1.5rem 2.5rem .75rem 2.5rem;
  border-left: 3px solid var(--c-border);
  background: color-mix(in srgb, var(--c-panel) 90%, transparent);
  border-radius: var(--radius-md);
  quotes: none !important;
}
/* 引用符リセット（WordPress/Gutenberg 対策） */
:where(body.single, .single, #single) .post-content blockquote p::before,
:where(body.single, .single, #single) .post-content blockquote p::after,
:where(body.single, .single, #single) .post-content .wp-block-quote p::before,
:where(body.single, .single, #single) .post-content .wp-block-quote p::after{
  content: none !important;
  display: none !important;
}
:where(body.single, .single, #single) .post-content blockquote::before{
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
:where(body.single, .single, #single) .post-content blockquote::after{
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
:where(body.single, .single, #single) .post-content blockquote p{ margin: 0; }
:where(body.single, .single, #single) .post-content blockquote cite,
:where(body.single, .single, #single) .post-content .wp-block-quote cite{
  display: block;
  margin-top: .75rem;
  padding-right: 1.5rem;
  font-size: .875rem;
  font-style: normal;
  color: var(--c-muted, #6b7280);
  text-align: right;
}
:where(body.single, .single, #single) .post-content blockquote cite::before,
:where(body.single, .single, #single) .post-content .wp-block-quote cite::before{
  content: '— ';
}

/* インライン引用 <q> */
:where(body.single, .single, #single) .post-content q{
  quotes: '「' '」' '『' '』';
  font-style: normal;
  color: var(--c-fg);
}
:where(body.single, .single, #single) .post-content q::before{
  content: open-quote;
  color: var(--c-accent, #3b82f6);
}
:where(body.single, .single, #single) .post-content q::after{
  content: close-quote;
  color: var(--c-accent, #3b82f6);
}

/* code / pre */
:where(body.single, .single, #single) .post-content code{
  background: color-mix(in srgb, var(--c-panel) 92%, transparent);
  border: 1px solid var(--c-border);
  padding: .1em .35em;
  border-radius: var(--radius-sm);
}
:where(body.single, .single, #single) .post-content pre{
  background: var(--c-panel);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: .75rem 1rem;
  overflow: auto;
  box-shadow: var(--shadow-1);
}
:where(body.single, .single, #single) .post-content pre code{
  background: transparent;
  border: 0;
  padding: 0;
}

/* hr / table */
:where(body.single, .single, #single) .post-content hr{
  border: 0;
  height: 1px;
  background: var(--c-border);
  margin: 1.25rem 0;
}
:where(body.single, .single, #single) .post-content table{
  width: 100%;
  border-collapse: collapse;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}
:where(body.single, .single, #single) .post-content th,
:where(body.single, .single, #single) .post-content td{
  border-bottom: 1px solid var(--c-border);
  padding: .5rem .75rem;
}
:where(body.single, .single, #single) .post-content thead th{
  background: color-mix(in srgb, var(--c-panel) 96%, transparent);
}

/* figure / figcaption */
:where(body.single, .single, #single) .post-content figure{ margin: 1rem 0; }
:where(body.single, .single, #single) .post-content figcaption{
  margin-top: .5rem;
  font-size: var(--fs-sm);
  color: var(--c-muted);
  text-align: center;
}

/* links */
:where(body.single, .single, #single) .post-content a{
  color: var(--c-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}
/* ===== single: structure ===== */
:where(body.single, .single, #single) .post-header{ margin: 0 0 1rem; }
:where(body.single, .single, #single) .post-title{ margin: 0; }
:where(body.single, .single, #single) .post-meta{
  display:flex; gap:.5rem .75rem; flex-wrap:wrap;
  font-size: var(--fs-sm); color: var(--single-meta-fg);
}
:where(body.single, .single, #single) .post-share{
  display:flex; gap:.5rem; flex-wrap:wrap; align-items:center;
}
:where(body.single, .single, #single) .post-hero{
  margin: 0 0 1rem; border-radius: var(--radius-lg); overflow:hidden;
}
:where(body.single, .single, #single) .post-content{ min-width:0; }

/* Post Navigation (the_post_navigation)
   固定ページ(page-full-width.php)も the_post_navigation() を出すので body.page にも当てる。
   body.single だけだと固定ページでは素の <div> のまま並ぶ */
:where(body.single, .single, #single, body.page) .post-navigation {
  margin: 2rem 0;
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-links {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}
@media (min-width:768px){
  :where(body.single, .single, #single, body.page) .post-navigation .nav-links {
    grid-template-columns: 1fr 1fr;
  }
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-previous,
:where(body.single, .single, #single, body.page) .post-navigation .nav-next {
  padding: 1rem;
  border-radius: var(--radius-md);
  background: var(--c-panel);
  border: 1px solid var(--c-border);
  transition: box-shadow 0.2s;
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-previous:hover,
:where(body.single, .single, #single, body.page) .post-navigation .nav-next:hover {
  box-shadow: var(--shadow-2);
  background: color-mix(in srgb, var(--c-panel) 96%, transparent);
  border-color: var(--c-border);
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-previous {
  text-align: left;
  justify-content: flex-start;
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-previous::before {
  content: "";
  display: inline-block;
  width: 0;
  height: 0;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-right: 8px solid var(--c-accent);
  margin-right: 0.75rem;
  flex-shrink: 0;
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-next {
  text-align: right;
  justify-content: flex-end;
}
:where(body.single, .single, #single, body.page) .post-navigation .nav-next::after {
  content: "";
  display: inline-block;
  width: 0;
  height: 0;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-left: 8px solid var(--c-accent);
  margin-left: 0.75rem;
  flex-shrink: 0;
}
:where(body.single, .single, #single, body.page) .post-navigation a {
  text-decoration: none;
  color: var(--c-fg);
  display: block;
  min-width: 0;
}
/* ボタン全体をクリック可能に（stretched-link） */
:where(body.single, .single, #single, body.page) .post-navigation .nav-previous,
:where(body.single, .single, #single, body.page) .post-navigation .nav-next{ position: relative; }
:where(body.single, .single, #single, body.page) .post-navigation a::after{
  content: '';
  position: absolute;
  inset: 0;
  /* 透明な当たり判定。テキストは anchor 自体に表示される */
}
/* hover 時に文字が消えないよう、明示的に色を固定 */
:where(body.single, .single, #single, body.page) .post-navigation a:hover{
  color: var(--c-fg);
}

/* ダークモード時の hover 効果（背景をわずかに明るく、縁にアクセントをブレンド） */
.dark :where(body.single, .single, #single, body.page) .post-navigation .nav-previous:hover,
.dark :where(body.single, .single, #single, body.page) .post-navigation .nav-next:hover{
  background: color-mix(in srgb, var(--c-panel) 88%, transparent);
  border-color: color-mix(in srgb, var(--c-accent) 35%, transparent);
}
.dark :where(body.single, .single, #single, body.page) .post-navigation a:hover{
  color: var(--c-fg);
}
:where(body.single, .single, #single, body.page) .post-navigation .post-title {
  font-weight: bold;
  margin-top: 0.5rem;
  color: var(--c-accent);
}

/* Legacy .post-nav support */
:where(body.single, .single, #single) .post-nav{
  display:grid; gap:.75rem; grid-template-columns:1fr;
}
@media (min-width:768px){
  :where(body.single, .single, #single) .post-nav{
    grid-template-columns:1fr 1fr;
  }
}
`

export const preflightSingle: Preflight = {
  getCSS: () => cssSingle,
}
