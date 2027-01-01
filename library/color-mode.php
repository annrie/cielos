<?php
/**
 * ライトとダークのどちらで表示するかを、画面が描かれる前に決める
 *
 * @package Cielos
 */

/**
 * head の先頭で動かす。CSS の後や、読み込みの遅れる JavaScript では、別の色が一瞬見える。
 * 切り替えのボタンと、OS の設定が変わったときの処理は nav-control.js
 */
function cielos_color_mode_script() {
    $script = <<<'JS'
(() => {
  // localStorage throws when storage is blocked; fall back to the OS setting
  let theme = 'system';
  try { theme = localStorage.getItem('cielos:theme') || 'system'; } catch (e) {}
  const isDark = theme === 'system'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  // 'only' keeps Safari's Adaptive Dark Mode from repainting the page when the visitor has chosen light
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light only';
})();
JS;
    // data-noptimize は、本文中の JavaScript を後回しにする Autoptimize への印
    wp_print_inline_script_tag( $script, array( 'id' => 'cielos-color-mode-js', 'data-noptimize' => '1' ) );
}
add_action( 'wp_head', 'cielos_color_mode_script', 0 );
