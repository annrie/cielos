import type { Preflight } from 'unocss'

export const preflightFooter: Preflight = {
  layer: 'preflights',
  getCSS: () => String.raw`
/* ===== Footer structure ===== */
:where(footer.site-footer, .site-footer, #site-footer){
  background: var(--footer-bg);
  border-top: 1px solid var(--footer-bc);
  color: var(--footer-fg);
}
:where(footer.site-footer, .site-footer, #site-footer) .inner{
  width: var(--container-w); margin-inline:auto;
  padding: var(--footer-gap-y) 1rem;
  display:grid; gap: 1rem;
}
.footer-meta{ font-size: var(--fs-sm); opacity:.9; }
.footer-nav { display:flex; flex-wrap:wrap; gap:.5rem .75rem; }
.footer-nav ul{ list-style:none; margin:0; padding:0; display:flex; flex-wrap:wrap; gap:.5rem .75rem; }

/* 対象はサイトのフッター（body の直下）だけ。記事やカードの中の <footer> には当てない。
   :where(body) と書くのは、footer だけのときと指定の強さを変えないため */
:where(body) > footer, .site-footer, #site-footer{
  display:block !important;
  position:relative !important;
  z-index:1 !important;
  clear:both;
  background: var(--footer-bg) !important;
  color: var(--footer-fg) !important;
  padding-block: var(--footer-py) !important;
  font-size: var(--footer-fs);
  line-height: var(--footer-lh);
  border-top: 1px solid var(--footer-border);
}
/* AI で問い合わせるボタンは幅が広く、狭い画面では最後の文に重なるので、その分だけ下を空ける
   （「ページの先頭へ戻る」ボタンは、著作権の行の左右の余白でよけている） */
@media (max-width: 1023.9px){
  body:has(.aicp-widget) > footer > :last-child{ padding-bottom: var(--footer-aside-clear); }
}
:where(body) > footer a{ color:inherit; opacity:.9; text-decoration:none; }
:where(body) > footer a:hover{ color:var(--footer-link-hover); opacity:1; text-decoration:underline; }

/* ===== Footer widgets styling ===== */
/* Reset widget backgrounds to transparent in footer */
:where(body) > footer .widget,
:where(body) > footer .widget-title,
:where(body) > footer .widgettitle,
:where(body) > footer .textwidget,
:where(body) > footer .footer-widget-area{
  background: transparent !important;
  border-color: var(--footer-border, rgba(255,255,255,0.15)) !important;
}

/* カレンダーの曜日の行とマスは、サイドバー用の白い地色だと、フッターの明るい文字が読めない */
:where(body) > footer .widget_calendar{
  --cal-bc: var(--footer-border);
  --cal-th-bg: transparent;
  --cal-td-bg-hover: transparent;
}

/* Ensure all widget text inherits footer foreground color */
:where(body) > footer .widget,
:where(body) > footer .widget-title,
:where(body) > footer .widgettitle,
:where(body) > footer .textwidget,
:where(body) > footer .widget ul,
:where(body) > footer .widget li,
:where(body) > footer .widget p,
:where(body) > footer .widget span,
:where(body) > footer .footer-widget-area,
:where(body) > footer .footer-widget-area *:not(a, button, input, select, option, textarea){
  color: var(--footer-fg) !important;
}

/* Widget links in footer */
:where(body) > footer .widget a,
:where(body) > footer .footer-widget-area a{
  color: var(--footer-fg) !important;
  opacity: .85;
}
:where(body) > footer .widget a:hover,
:where(body) > footer .footer-widget-area a:hover{
  color: var(--footer-link-hover, #fff) !important;
  opacity: 1;
}

`,
}
