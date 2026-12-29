<?php
/**
 * Template Name: Hero Showcase
 *
 * ヒーローの見本を並べるページ。見本を足すときは $heroes に1行加える。
 * sample に書いたものは、その見本だけ、このサイトの内容の代わりに使う(cielos_hero_mount() の2つ目の引数)。
 * ここに出していない種類も、カスタマイザーの「Hero Component」では選べる。
 *
 * @package Cielos
 * @since   Cielos 1.0.0
 */

// 調整中に古いアセット参照を掴まないよう、このページはキャッシュさせない
if (!defined('DONOTCACHEPAGE')) {
  define('DONOTCACHEPAGE', true);
}
nocache_headers();

get_header();

$heroes = [
  [
    'id'          => 'record',
    'label'       => __( 'Record Sleeve', 'cielos' ),
    'description' => __( 'Record Sleeve — flip it over to switch between the day side and the night side', 'cielos' ),
  ],
  [
    'id'          => 'sand',
    'label'       => __( 'Written in the Sand', 'cielos' ),
    'description' => __( 'Written in the Sand — a wave washes the title away and switches between noon and dusk', 'cielos' ),
  ],
  [
    'id'          => 'weather',
    'label'       => __( 'Summer Weather Map', 'cielos' ),
    'description' => __( 'Summer Weather Map — a passing front switches between noon and dusk', 'cielos' ),
  ],
  [
    'id'          => 'building',
    'label'       => __( 'Office Windows', 'cielos' ),
    'description' => __( 'Office Windows (for companies) — a window-cleaning gondola switches between day and night. The company name is fictional', 'cielos' ),
    'sample'      => ['site_name' => __( 'Sorano Industries', 'cielos' )],
  ],
  [
    'id'          => 'airport',
    'label'       => __( 'Departure Board', 'cielos' ),
    'description' => __( 'Departure Board (for companies) — a plane takes off and switches between day and night. The company name and the news are fictional', 'cielos' ),
    'sample'      => [
      'site_name' => __( 'Sorano Industries', 'cielos' ),
      'news'      => [
        ['title' => __( 'Closed for the New Year holidays', 'cielos' ), 'url' => '#hero-airport', 'date' => '2026-12-24', 'day' => '12/24', 'kind' => __( 'Notice', 'cielos' )],
        ['title' => __( 'Our new seaside factory is complete', 'cielos' ), 'url' => '#hero-airport', 'date' => '2026-12-18', 'day' => '12/18', 'kind' => __( 'News', 'cielos' )],
        ['title' => __( 'Meet us at the career fair', 'cielos' ), 'url' => '#hero-airport', 'date' => '2026-12-11', 'day' => '12/11', 'kind' => __( 'Careers', 'cielos' )],
      ],
    ],
  ],
  [
    'id'          => 'shop',
    'label'       => __( 'Shop Sign', 'cielos' ),
    'description' => __( 'Shop Sign (for shops) — turn on the lights to switch between day and night. The sign on the door follows the opening hours. The shop name and the hours are fictional', 'cielos' ),
    'sample'      => [
      'site_name' => __( 'Aozora Bakery', 'cielos' ),
      'tagline'   => __( 'Fresh bread in a town by the sea', 'cielos' ),
      'shop'      => ['trade' => 'bread', 'open' => '10:00', 'close' => '19:00', 'closed' => [3]],
    ],
  ],
  [
    'id'          => 'window',
    'label'       => __( 'Window Light', 'cielos' ),
    'description' => __( 'Window Light (photo) — press the wall switch and the sun goes down. One photo is enough; the theme makes the night colors', 'cielos' ),
    'sample'      => ['photo' => []],
  ],
  [
    'id'          => 'cloth',
    'label'       => __( 'Linen in the Wind', 'cielos' ),
    'description' => __( 'Linen in the Wind (photo) — pull the rope to bring in the night cloth. One photo is enough; the theme makes the night colors. The shop name is fictional', 'cielos' ),
    'sample'      => ['site_name' => __( 'Sora Flowers', 'cielos' ), 'tagline' => __( 'Seasonal flowers, gathered under the sky', 'cielos' ), 'photo' => []],
  ],
  [
    'id'          => 'mist',
    'label'       => __( 'Misted Glass', 'cielos' ),
    'description' => __( 'Misted Glass (photo) — the photo shows through the name written on a misted window. Breathe on it to turn it to night. One photo is enough; the theme makes the night colors. The shop name is fictional', 'cielos' ),
    'sample'      => ['site_name' => __( 'Cafe Amayadori', 'cielos' ), 'tagline' => __( 'Window seats and dark roast coffee', 'cielos' ), 'photo' => []],
  ],
];
?>

<style>
/* Hero Showcase では transparent header の absolute を無効化して重なりを防ぐ */
body[class*="page-template-page-hero-showcase"] #header.header-transparent {
  position: sticky !important;
  top: 0 !important;
  background: var(--header-bg) !important;
  background-color: var(--header-bg) !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
  backdrop-filter: blur(12px) !important;
}

/* 上で青地(--header-bg)を敷いているが、このページはヒーロー判定(.site-wrapper 直下の
   .hero-feature/.section-hero)に当たらないため、sections.ts の「ヒーローなし」ルールで
   文字色の変数が --c-fg(濃いグレー)に差し替わり、青地に濃い文字になる。
   背景を上書きしたここで文字色も青地用の白に戻す。ダークモードは紺地に明るい文字で読めるので触らない */
html:not(.dark) body[class*="page-template-page-hero-showcase"] #header.header-transparent:not(.is-scrolled) {
  --header-fg: #fff;
  --header-hover-fg: #fff;
  --header-active-fg: #fff;
  --header-hover-bg: rgba(255, 255, 255, 0.18);
  --header-active-bg: rgba(255, 255, 255, 0.28);
  color: #fff !important;
}

/* Utility 生成状況に依存せず、ショーケースナビを確実に sticky にする */
body[class*="page-template-page-hero-showcase"] nav.hero-showcase-nav {
  position: -webkit-sticky;
  position: sticky !important;
  top: var(--hero-showcase-nav-top, calc(var(--header-h, 64px) + var(--wp-admin-bar-h, 0px)));
  z-index: 40;
  width: 100%;
}

/* sticky が効かない環境向けフォールバック（JSで付与） */
body[class*="page-template-page-hero-showcase"] nav.hero-showcase-nav.is-fixed {
  position: fixed !important;
  top: var(--hero-showcase-nav-top, calc(var(--header-h, 64px) + var(--wp-admin-bar-h, 0px)));
  left: 0;
  right: 0;
  z-index: 45;
}

/* sticky を殺す overflow をテンプレート内で回避 */
body[class*="page-template-page-hero-showcase"] .site-wrapper,
body[class*="page-template-page-hero-showcase"] .site-wrapper > * {
  overflow: visible !important;
}

/* ナビで飛んだ先が、固定したナビのすぐ下に来るようにする。
   サイト共通の scroll-padding が加わると、1つ前の見本の端が残る */
html:has(body[class*="page-template-page-hero-showcase"]) {
  scroll-padding-top: 0;
}
body[class*="page-template-page-hero-showcase"] :is(#main, .hero-showcase-anchor) {
  scroll-margin-top: calc(var(--hero-showcase-nav-top, 64px) + 66px);
}

/* 夜もナビの地が白いままで、項目の字が沈むのを防ぐ */
html.dark body[class*="page-template-page-hero-showcase"] nav.hero-showcase-nav {
  background: color-mix(in srgb, var(--c-bg) 88%, transparent);
}

/* Showcase nav: 1行の横スクロール + タップしやすいサイズ */
body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-inner {
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

/* 続きのある側の端をぼかして、横に動かせることを伝える(幅は下の script が入れる) */
body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-inner {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--fade-left, 0px), #000 calc(100% - var(--fade-right, 0px)), transparent);
  mask-image: linear-gradient(90deg, transparent, #000 var(--fade-left, 0px), #000 calc(100% - var(--fade-right, 0px)), transparent);
}

/* いま見ている見本 */
body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-link[aria-current] {
  background: var(--c-fg);
  color: var(--c-bg);
}

body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-list {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.5rem;
  min-width: max-content;
}

body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0.5rem 0.8rem;
  line-height: 1.2;
  white-space: nowrap;
}

@media (max-width: 639.98px) {
  body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-inner {
    padding-top: 0.65rem;
    padding-bottom: 0.65rem;
  }

  body[class*="page-template-page-hero-showcase"] .hero-showcase-nav .hero-showcase-nav-link {
    min-height: 44px;
    padding: 0.58rem 0.85rem;
    font-size: 0.9rem;
  }
}
</style>

<?php if (count($heroes) > 1) : ?>
<!-- Showcase Navigation -->
<nav class="hero-showcase-nav sticky top-[var(--header-h)] z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
  <div class="hero-showcase-nav-inner max-w-7xl mx-auto px-4 py-3">
    <div class="hero-showcase-nav-list">
      <?php foreach ($heroes as $hero) : ?>
        <a
          href="#hero-<?php echo esc_attr($hero['id']); ?>"
          class="hero-showcase-nav-link inline-flex items-center px-3 py-1.5 rounded-full text-sm font-500 text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors whitespace-nowrap"
        >
          <?php echo esc_html($hero['label']); ?>
        </a>
      <?php endforeach; ?>
    </div>
  </div>
</nav>
<?php endif; ?>

<!-- Hero Section Showcase -->
<main id="main" tabindex="-1">
<?php
foreach ($heroes as $hero) : ?>

<!-- Section Label -->
<div id="hero-<?php echo esc_attr($hero['id']); ?>" class="hero-showcase-anchor scroll-mt-16">
  <div class="bg-gray-100 dark:bg-gray-800 py-3 px-6 text-center">
    <span class="text-sm font-600 text-gray-600 dark:text-gray-400">
      <?php echo esc_html($hero['description']); ?>
    </span>
  </div>

  <!-- Vue Mount Point -->
  <?php cielos_hero_mount($hero['id'], $hero['sample'] ?? []); ?>
</div>

<?php endforeach; ?>
</main>

<script>
(() => {
  const root = document.documentElement;
  const header = document.getElementById('header');
  const admin = document.getElementById('wpadminbar');
  const nav = document.querySelector('nav.hero-showcase-nav');
  if (!nav) return;

  const navSpacer = document.createElement('div');
  navSpacer.setAttribute('aria-hidden', 'true');
  navSpacer.style.display = 'none';
  nav.parentNode?.insertBefore(navSpacer, nav.nextSibling);

  let navDocumentTop = 0;

  const syncHeaderOffsets = () => {
    const adminH = admin ? admin.offsetHeight : 0;
    const headerH = header ? header.offsetHeight : 64;
    // ヘッダー高さに管理バー分を足して、showcase nav の top を確定
    root.style.setProperty('--hero-showcase-nav-top', `${headerH + adminH}px`);
  };

  const updateNavMetrics = () => {
    const navRect = nav.getBoundingClientRect();
    navDocumentTop = navRect.top + window.scrollY;
    navSpacer.style.height = `${nav.offsetHeight}px`;
  };

  const updateStickyFallback = () => {
    const stickyTop = parseFloat(getComputedStyle(root).getPropertyValue('--hero-showcase-nav-top')) || 0;
    const shouldFix = window.scrollY > navDocumentTop - stickyTop;
    nav.classList.toggle('is-fixed', shouldFix);
    navSpacer.style.display = shouldFix ? 'block' : 'none';
  };

  const syncAll = () => {
    syncHeaderOffsets();
    // fixed 状態だと位置取得がずれるので一旦解除して測定
    const wasFixed = nav.classList.contains('is-fixed');
    if (wasFixed) {
      nav.classList.remove('is-fixed');
      navSpacer.style.display = 'none';
    }
    updateNavMetrics();
    updateStickyFallback();
  };

  syncAll();
  window.addEventListener('load', syncAll, { once: true });
  window.addEventListener('resize', syncAll, { passive: true });
  window.addEventListener('scroll', updateStickyFallback, { passive: true });

  // 見本が増えて1行に入りきらないので、いま見ている見本のリンクを、帯の中央へ寄せる
  const strip = nav.querySelector('.hero-showcase-nav-inner');
  const links = [...nav.querySelectorAll('.hero-showcase-nav-link')];
  const anchors = [...document.querySelectorAll('.hero-showcase-anchor')];

  const updateFade = () => {
    const rest = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
    strip.style.setProperty('--fade-left', strip.scrollLeft > 4 ? '36px' : '0px');
    strip.style.setProperty('--fade-right', rest > 4 ? '36px' : '0px');
  };

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const centerLink = (link) => {
    const { left, width } = link.getBoundingClientRect();
    strip.scrollBy({ left: left + width / 2 - strip.getBoundingClientRect().left - strip.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  let current = -1;
  const updateCurrent = () => {
    const middle = window.innerHeight / 2;
    // 見本はあとから描かれ、それまでは高さが無い。ページの先頭では、数えずに1つ目とする
    const passed = window.scrollY > 0 ? anchors.filter((el) => el.getBoundingClientRect().top < middle).length : 1;
    const index = Math.max(0, passed - 1);
    if (index === current) return;
    current = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    centerLink(links[index]);
  };

  updateFade();
  updateCurrent();
  strip.addEventListener('scroll', updateFade, { passive: true });
  // キーボードで選んだリンクも中央へ寄せる。クリックのときは、押している途中に動かないよう、そのままにする
  strip.addEventListener('focusin', (e) => {
    if (e.target.matches('.hero-showcase-nav-link:focus-visible')) centerLink(e.target);
  });
  window.addEventListener('resize', updateFade, { passive: true });
  window.addEventListener('scroll', updateCurrent, { passive: true });
  // 見本が描かれてページの高さが変わったら、数え直す
  new ResizeObserver(updateCurrent).observe(document.body);
})();
</script>

<?php get_footer(); ?>
