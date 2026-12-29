import type { Preflight } from 'unocss'

export const preflightA11y: Preflight = {
  layer: 'preflights',
  getCSS: () => String.raw`
/* ===== Focus visible: 主要インタラクティブ要素を可視化 ===== */
/* 枠は outline で描き、内側にもう1本、逆の明るさの線を box-shadow で添える。地の色が明るくても暗くても、どちらかが見える。
   同じ指定を2つ重ねているのは、部品の影のクラス（.shadow-lg など）に負けて、内側の線が消えるのを防ぐため */
:focus-visible:focus-visible{
  outline: 2px solid var(--a11y-ring);
  outline-offset: var(--a11y-ring-offset);
  box-shadow: 0 0 0 var(--a11y-ring-offset) var(--a11y-ring-gap);
}

/* キーボード操作で見出し内アンカーが分かるよう補助 */
:where(h1,h2,h3,h4,h5,h6) a:focus-visible{
  text-decoration: underline;
  text-decoration-thickness: .12em;
  text-underline-offset: .18em;
}

/* :target（目次クリック後）をうっすら強調・印刷では無効。本文全体（#main）は塗らない。
   全体を :where() で包んで指定をいちばん弱くし、背景に色のある見出し（.heading09 など）は塗り替えない */
:where(:target:not(#main)){
  background: var(--a11y-ring-weak);
}
@media print{
  :target{ background: transparent !important; }
}

/* 選択色（ブラウザ既定より読みやすく） */
::selection{
  background: var(--selection-bg);
  color: var(--selection-fg);
}

/* 本文へ移動するリンク。キーボードで最初に選べる。選んだときだけ、画面の左上に出る */
.skip-link{
  position: fixed; left: 12px; top: calc(12px + var(--wp-admin-bar-h, 0px)); z-index: 9999;
  transform: translateY(calc(-100% - 5rem));
  transition: transform .15s ease;
  padding: .75rem 1.25rem; border-radius: .5rem;
  background: var(--skip-bg); color: var(--skip-fg) !important; /* 夜のリンク全体の色（.dark a）に負けないように */
  font-weight: 700; text-decoration: none; text-shadow: none;
}
.skip-link:focus{ transform: translateY(0); }
/* 移動した先の本文は、入れ物なので枠を付けない */
#main:focus{ outline: none; box-shadow: none; }

/* 低モーション環境の配慮：大きなアニメーションを抑制 */
@media (prefers-reduced-motion: reduce){
  *, *::before, *::after{
    animation-duration: .001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001ms !important;
    scroll-behavior: auto !important;
  }
}

/* SR-only（WPの .screen-reader-text 互換も一緒に） */
.sr-only, .screen-reader-text{
  position:absolute !important; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0;
}
.sr-only-focusable:focus, .screen-reader-text:focus{
  position: static !important; width:auto; height:auto; margin:0; overflow:visible; clip:auto; white-space:normal;
}

/* <kbd> 表示の統一 */
kbd{
  background: var(--kbd-bg);
  color: var(--kbd-fg);
  border: 1px solid var(--kbd-bc);
  border-radius: .25rem;
  padding: .1em .35em;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: .875em;
  box-shadow: inset 0 -1px 0 rgba(0,0,0,.08);
}
`,
}
