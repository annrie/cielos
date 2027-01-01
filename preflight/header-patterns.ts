import type { Preflight } from 'unocss'

/** カスタマイザーの「ヘッダーの形」のうち、Transparent と Minimal だけで使う CSS */
export const preflightHeaderPatterns: Preflight = {
  layer: 'preflights',
  getCSS: () => String.raw`
/* ===== Transparent: ヒーローに重ねる。少しスクロールすると（is-scrolled。付けるのは nav-control.js）上に貼り付く =====
   重ねるのはヒーローのあるページだけ。ほかのページでは、初めから色（header.ts の --header-bg）を敷いて上に固定する。
   ロゴは画像なので、文字のように色を替えられず、地が透明だと、白い文字のロゴが明るいページで読めなくなる。
   sticky にしないのは、フッターが .site-wrapper の外にあり、ページの終わりで押し出されるため */
#header.header-transparent{
  position: fixed !important;
  top: 0; left: 0; right: 0;
  box-shadow: 0 1px 3px rgba(0,0,0,.1) !important;
}
.site-wrapper:has(> .hero-feature, > .section-hero) #header.header-transparent{
  position: absolute !important;
  background: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
.site-wrapper:has(> .hero-feature, > .section-hero) #header.header-transparent.is-scrolled{
  position: fixed !important;
  background: var(--header-bg) !important;
  box-shadow: 0 1px 3px rgba(0,0,0,.1) !important;
  backdrop-filter: blur(12px) !important;
}
/* 上に固定していると、ページを送っても、画面からはみ出したメニューの続きが出てこない。
   ヘッダーを画面の高さに収め、長いときは、開いたメニューの中を送れるようにする */
@media (max-width:1023.98px){
  #header.header-transparent:has(#mobile-menu[data-open]){
    display: flex; flex-direction: column;
    max-height: calc(100dvh - var(--wp-admin-bar-h, 0px));
  }
  #header.header-transparent #header-mobile{ flex: none; }
  #header.header-transparent #mobile-menu[data-open]{
    min-height: 0;
    overflow-y: auto !important;
    overscroll-behavior: contain;
  }
}

/* ===== Minimal: 画面いっぱいに開くメニュー（dialog） ===== */
.fullscreen-nav{
  position: fixed; inset: 0;
  box-sizing: border-box;
  width: 100%; height: 100%;
  max-width: none; max-height: none;
  margin: 0; padding: 4.5rem 1rem; border: 0;
  overflow-y: auto;
  background: var(--header-bg);
  opacity: 0; pointer-events: none;
  transition: opacity .3s ease, display .3s allow-discrete, overlay .3s allow-discrete;
}
.fullscreen-nav[open]{ display: flex; opacity: 1; pointer-events: auto; }
@starting-style{
  .fullscreen-nav[open]{ opacity: 0; }
}
.fullscreen-nav nav{ margin: auto; }
.fullscreen-nav .menu{
  display: flex; flex-direction: column; align-items: center; gap: 1.5rem;
  list-style: none; margin: 0; padding: 0; text-align: center;
}
.fullscreen-nav .menu .sub-menu{
  position: static;
  display: flex; flex-direction: column; align-items: center; gap: .75rem;
  min-width: 0; margin: .75rem 0 0; padding: 0; border: 0;
  background: none !important; box-shadow: none !important; color: inherit !important;
  list-style: none;
}
.fullscreen-nav .menu a{
  font-size: 1.5rem; font-weight: 300; letter-spacing: .05em;
  color: var(--header-fg); text-decoration: none;
  transition: opacity .2s;
}
.fullscreen-nav .menu .sub-menu a{ font-size: 1rem; font-weight: 400; letter-spacing: normal; }
.fullscreen-nav .menu a:hover{ opacity: .7; }
.fullscreen-nav__close{ position: fixed; top: 1rem; right: 1rem; }
`,
}
