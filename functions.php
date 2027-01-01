<?php
/**
 * テーマの機能の読み込みと、head に出すもの。CSS と JavaScript の読み込みは library/vite.php
 *
 * @package Cielos
 */

/* -------------------------------------------------------------------------- */
/* Includes (元の構成を維持) */
/* -------------------------------------------------------------------------- */
require_once 'library/widget-areas.php';
require_once 'library/display-widgets.php';
require_once 'library/theme-support.php';

// カスタムウィジェット
require_once 'library/widgets/new-entries.php';
require_once 'library/widgets/popular-entries.php';
require_once 'library/widgets/cta-box.php';
require_once 'library/widgets/profile.php';
require_once 'library/navigation.php';
require_once 'library/class-cielos-top-bar-walker.php';
require_once 'library/class-cielos-mobile-walker.php';
require_once 'library/class-cielos-primary-menu-walker.php';
require_once 'library/class-cielos-comments.php';
require_once 'library/entry-meta.php';
require_once 'library/sticky-posts.php';
require_once 'library/responsive-images.php';
require_once 'library/ascii-permalinks.php';
require_once 'library/woocommerce-support.php';
require_once 'library/woocommerce-image-sizes.php';
require_once 'library/site-logo.php';
require_once 'library/words.php';
require_once 'library/vite.php';
require_once 'library/hero.php';
require_once 'library/posts-pager.php';
require_once 'library/customizer.php';
require_once 'library/cielos.php';
require_once 'library/class-related-posts-scoring.php';  // 関連記事（スコアリング方式）

/* -------------------------------------------------------------------------- */
/* Theme textdomain */
/* -------------------------------------------------------------------------- */
function cielos_setup() {
    load_theme_textdomain( 'cielos', get_template_directory() . '/languages' );
}
add_action( 'after_setup_theme', 'cielos_setup' );

/**
 * Add the active header pattern as a body class (header-pattern-{default|transparent|...}).
 * CSS uses it to decide whether the hero sits under an overlay header or below an in-flow one.
 */
function cielos_header_pattern_body_class( $classes ) {
    $pattern   = sanitize_html_class( get_theme_mod( 'cielos_header_pattern', 'default' ) );
    $classes[] = 'header-pattern-' . ( $pattern ? $pattern : 'default' );
    return $classes;
}
add_filter( 'body_class', 'cielos_header_pattern_body_class' );

/* -------------------------------------------------------------------------- */
/* Add featured image URL to page REST API responses */
/* -------------------------------------------------------------------------- */
function cielos_add_featured_image_to_pages_api($response, $post, $request) {
    if (has_post_thumbnail($post->ID)) {
        $response->data['featured_image_url'] = get_the_post_thumbnail_url($post->ID, 'full');
    }
    return $response;
}
add_filter('rest_prepare_page', 'cielos_add_featured_image_to_pages_api', 10, 3);

/* -------------------------------------------------------------------------- */
/* 画像の遅延読み込みとデコード最適化（フィルタで既定付与） */
/* -------------------------------------------------------------------------- */
add_filter('wp_get_attachment_image_attributes', function ($attr, $attachment, $size) {
  if (empty($attr['loading']))
    $attr['loading'] = 'lazy';
  if (empty($attr['decoding']))
    $attr['decoding'] = 'async';
  return $attr;
}, 10, 3);

/* -------------------------------------------------------------------------- */
/* ローカルフォントの preload（存在すれば） */
/* -------------------------------------------------------------------------- */
add_action('wp_head', function () {
  $theme_dir = get_template_directory();
  $theme_uri = get_template_directory_uri();
  $candidates = [
    [$theme_dir . '/dist/fonts', $theme_uri . '/dist/fonts'],
    [$theme_dir . '/public/fonts', $theme_uri . '/public/fonts'],
  ];
  foreach ($candidates as [$dir, $base]) {
    if (!is_dir($dir)) continue;
    $files = @scandir($dir);
    if (!$files) continue;
    foreach ($files as $f) {
      if ($f === '.' || $f === '..') continue;
      $path = "$dir/$f";
      if (!is_file($path)) continue;
      $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
      $type = '';
      if ($ext === 'woff2') $type = 'font/woff2';
      elseif ($ext === 'woff') $type = 'font/woff';
      elseif ($ext === 'ttf') $type = 'font/ttf';
      else continue;
      $href = $base . '/' . rawurlencode($f);
      echo '<link rel="preload" as="font" href="' . esc_url($href) . '" type="' . esc_attr($type) . '" crossorigin>' . "\n";
    }
    // 最初に見つかった場所のみで十分
    break;
  }
}, 9);

/* -------------------------------------------------------------------------- */
/* 外部リンクアイコンのドメインフィルタ（自サイトはアイコンを外す） */
/* -------------------------------------------------------------------------- */
add_action('wp_head', function () {
  $home = home_url('/');
  $host = parse_url($home, PHP_URL_HOST);
  if (!$host) return;
  $host_www = (stripos($host, 'www.') === 0) ? substr($host, 4) : ('www.' . $host);
  ?>
  <style>
  /* 自サイトへの絶対URL（https://example.com/... と https://www.example.com/...）には外部アイコンを付けない */
  :where(.entry-content, .page-content, .main-content)
    a[href^="https://"][href*="//<?php echo esc_js($host); ?>"]::after,
  :where(.entry-content, .page-content, .main-content)
    a[href^="https://"][href*="//<?php echo esc_js($host_www); ?>"]::after{
      content: none !important;
  }
  </style>
  <?php
}, 11);

/* -------------------------------------------------------------------------- */
/* Favicon bundle (theme-local files)                                         */
/* -------------------------------------------------------------------------- */
function cielos_output_favicons(): void {
  // Use WordPress Site Icon when configured in Customizer.
  if (function_exists('has_site_icon') && has_site_icon()) {
    return;
  }

  $base_uri = get_template_directory_uri() . '/public/favicons';
  $base_dir = trailingslashit(get_template_directory()) . 'public/favicons';
  $asset = static function (string $name) use ($base_uri, $base_dir): string {
    $path = $base_dir . '/' . $name;
    $ver = file_exists($path) ? (string)filemtime($path) : (string)time();
    return $base_uri . '/' . $name . '?v=' . rawurlencode($ver);
  };

  // Keep tab favicon deterministic: single URL only (avoid post-load swaps).
  echo '<link rel="icon" type="image/png" sizes="32x32" href="' . esc_url($asset('favicon-32x32.png')) . '">' . "\n";
  echo '<meta name="theme-color" content="#0b1220">' . "\n";
}
add_action('wp_head', 'cielos_output_favicons', 1);

/* -------------------------------------------------------------------------- */
/* アイキャッチ代わりの見出し用ヘルパー                                          */
/* -------------------------------------------------------------------------- */
/**
 * 記事の「技術名」を返す。.post-cover / .post-cover--sm の eyebrow に使う。
 *
 * 優先順位:
 *   1. カスタムフィールド _cielos_cover_eyebrow（明示指定）
 *   2. タグのうち英字で始まるもの（「CSS設計」より「UnoCSS」を出したい）
 *   3. タイトルに含まれる英数字の語
 *
 * @param int|null $post_id 対象の投稿ID。省略時は現在の投稿。
 * @return string 見つからなければ空文字。
 */
function cielos_cover_eyebrow( ?int $post_id = null ): string {
    if ( null === $post_id ) {
        $post_id = get_the_ID();
    }

    $eyebrow = (string) get_post_meta( $post_id, '_cielos_cover_eyebrow', true );
    if ( '' !== $eyebrow ) {
        return $eyebrow;
    }

    $tags = get_the_tags( $post_id );
    if ( $tags ) {
        foreach ( $tags as $t ) {
            if ( preg_match( '/\A[A-Za-z]/', $t->name ) ) {
                return $t->name;
            }
        }
        return $tags[0]->name;
    }

    if ( preg_match( '/[A-Za-z][A-Za-z0-9.+#-]{2,}/', get_the_title( $post_id ), $m ) ) {
        return $m[0];
    }

    return '';
}

/**
 * 技術名に対応する Iconify のロゴクラスを返す。
 *
 * 一覧カードや関連記事でアイキャッチの代わりに出す。
 * 収録が無い技術は空文字を返し、呼び出し側は文字だけで見せる。
 *
 * @param string $name 技術名（例: UnoCSS, Vue 3）
 * @return string 例: 'i-logos-unocss'。該当が無ければ空文字。
 */
function cielos_tech_logo_class( string $name ): string {
    $key = strtolower( preg_replace( '/[\s.]+/', '', $name ) );

    // 技術名は大文字・小文字を区別せずに引く。
    $map = array_change_key_case( array(
        'unocss'      => 'i-logos-unocss',
        'vue'         => 'i-logos-vue',
        'vue3'        => 'i-logos-vue',
        'vite'        => 'i-logos-vitejs',
        'vitejs'      => 'i-logos-vitejs',
        'WordPress'   => 'i-logos-wordpress-icon',
        'typescript'  => 'i-logos-typescript-icon',
        'javascript'  => 'i-logos-javascript',
        'php'         => 'i-logos-php',
        'react'       => 'i-logos-react',
        'nodejs'      => 'i-logos-nodejs',
        'node'        => 'i-logos-nodejs',
        'tailwindcss' => 'i-logos-tailwindcss',
        'tailwind'    => 'i-logos-tailwindcss',
    ) );

    return $map[ $key ] ?? '';
}
