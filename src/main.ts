import { createApp } from 'vue'
// CSS は、読み込んだ順に並び、後のものが勝つ。見出しの装飾 → 部品 → animate.css → index.css → UnoCSS の順を保つ
import './assets/css/heading-styles.css'
// eslint-disable-next-line perfectionist/sort-imports -- 上の CSS を部品より先に読むため、並べ替えない
import App from './App.vue'
import BackToTop from './components/BackToTop.vue'
import CommentPagination from './components/CommentPagination.vue'
import { readNews } from './components/hero/airport/board'
import { readMenu } from './components/hero/building/windows'
// Hero Showcase Components
import HeroAirport from './components/hero/HeroAirport.vue'
import HeroAuroraWave from './components/hero/HeroAuroraWave.vue'
import HeroBuilding from './components/hero/HeroBuilding.vue'
import { isSafe, readButton, readGuides } from './components/hero/heroButton'
import HeroCinematic from './components/hero/HeroCinematic.vue'
import HeroCloth from './components/hero/HeroCloth.vue'
import HeroDefinitive from './components/hero/HeroDefinitive.vue'
import HeroGeometric from './components/hero/HeroGeometric.vue'
import HeroGlassmorphism from './components/hero/HeroGlassmorphism.vue'
import HeroGradientMesh from './components/hero/HeroGradientMesh.vue'
import HeroInteractiveCards from './components/hero/HeroInteractiveCards.vue'
import HeroMinimalZen from './components/hero/HeroMinimalZen.vue'
import HeroMist from './components/hero/HeroMist.vue'
import HeroParallaxLayers from './components/hero/HeroParallaxLayers.vue'
import HeroRecord from './components/hero/HeroRecord.vue'
import HeroSand from './components/hero/HeroSand.vue'
import HeroScrollReveal from './components/hero/HeroScrollReveal.vue'
import HeroShop from './components/hero/HeroShop.vue'
import HeroSplitDiagonal from './components/hero/HeroSplitDiagonal.vue'
import HeroTypography from './components/hero/HeroTypography.vue'
import HeroWeather from './components/hero/HeroWeather.vue'
import HeroWindow from './components/hero/HeroWindow.vue'
import { readPhoto } from './components/hero/photo/settings'
import { readShop } from './components/hero/shop/hours'
import Pagination from './components/Pagination.vue'
import PostList from './components/PostList.vue'
import SidebarBooks from './components/SidebarBooks.vue'
import SidebarFull from './components/SidebarFull.vue'
import SidebarTop from './components/SidebarTop.vue'

import 'animate.css'
import './assets/css/index.css'
import '~/uno-entry'
// Vanilla JS utilities (side-effect imports)
import './assets/js/lang-tabs.js'
import './assets/js/sidebar-icons.js'
import './assets/js/header-height.js'
// 開発時のみ UnoCSS DevTools を読み込む
if (import.meta.env.DEV) {
  // @ts-expect-error virtual module is provided by UnoCSS only in dev
  import('virtual:unocss-devtools')
}
// if (import.meta.env.DEV) {
//  // @ts-ignore
//  import('virtual:unocss-devtools')
// }

// Vueアプリを作成
const app = createApp(App)

// Mount CommentPagination component if data is available
const commentPaginationEl = document.getElementById('cielos-comment-pagination')
if (commentPaginationEl && typeof window.cielosCommentPagination !== 'undefined') {
  createApp(CommentPagination, {
    currentPage: window.cielosCommentPagination.currentPage,
    totalPages: window.cielosCommentPagination.totalPages,
    links: window.cielosCommentPagination.links,
  }).mount(commentPaginationEl)
}

// Mount BackToTop component
createApp(BackToTop).mount('#cielos-back-to-top')

// Mount PostList component
const postListElement = document.getElementById('post-list-app')
if (postListElement) {
  const page = Number.parseInt(window.cielosPagination?.currentPage || '1')
  const showTitle = postListElement.dataset.showTitle !== 'false' // デフォルト true
  const layout = (postListElement.dataset.layout as 'grid' | 'list') || 'grid' // デフォルト grid
  const termId = postListElement.dataset.termId || ''
  const termType = postListElement.dataset.termType || ''
  // data-categories が無ければ絞り込まない（投稿一覧は全記事を出す）
  const categories = postListElement.dataset.categories || ''

  createApp(PostList, {
    page,
    showTitle,
    layout,
    termId,
    termType,
    categories,
  }).mount(postListElement)
}

// Mount Pagination component
const paginationElement = document.getElementById('pagination-app')
if (paginationElement && typeof window.cielosPagination !== 'undefined') {
  createApp(Pagination, {
    currentPage: window.cielosPagination.currentPage,
    totalPages: window.cielosPagination.totalPages,
    base: window.cielosPagination.base,
  }).mount(paginationElement)
}

// Mount SidebarTop component if data is available
if (typeof window.sidebarTopData !== 'undefined') {
  createApp(SidebarTop, {
    sidebarData: window.sidebarTopData,
  }).mount('#sidebar-top-vue-app')
}

// Mount SidebarFull component
const sidebarFullAppElement = document.getElementById('sidebar-full-vue-app')
if (sidebarFullAppElement) {
  createApp(SidebarFull).mount(sidebarFullAppElement)
}

// Mount SidebarBooks component
const sidebarBooksAppElement = document.getElementById('sidebar-books-vue-app')
if (sidebarBooksAppElement) {
  createApp(SidebarBooks).mount(sidebarBooksAppElement)
}

// Mount SidebarGeneral component if data is available
// if (typeof window.sidebarGeneralData !== 'undefined') {
//  createApp(SidebarGeneral, {
//    sidebarData: window.sidebarGeneralData,
//  }).mount('#sidebar-general-vue-app');
// }

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle - nav-control.jsで処理されるため、ここでは不要

  // Handle external links
  document.querySelectorAll('a[rel="external"], a[rel="nofollow external"], a[rel="external nofollow"]').forEach((anchor) => {
    anchor.setAttribute('target', '_blank')
  })

  // Bibliography page: Fix counter-reset for ol[start]
  const biblioPages = ['post-3136', 'post-4279', 'post-3395', 'post-3467']
  const isBiblioPage = biblioPages.some(id => document.getElementById(id))
  if (isBiblioPage) {
    document.querySelectorAll<HTMLOListElement>('.entry-content ol[start]').forEach((ol) => {
      const startAttr = ol.getAttribute('start')
      if (startAttr) {
        const start = Number.parseInt(startAttr, 10)
        if (!Number.isNaN(start)) {
          ol.style.counterReset = `item ${start - 1}`
        }
      }
    })
  }
})

// removed legacy theme block

if ('serviceWorker' in navigator && import.meta.env.DEV) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach(reg => reg.unregister())
  })
}

// Mount Hero Showcase Components
const heroComponentMap: Record<string, any> = {
  'gradient-mesh': HeroGradientMesh,
  'split-diagonal': HeroSplitDiagonal,
  'glassmorphism': HeroGlassmorphism,
  'typography': HeroTypography,
  'parallax-layers': HeroParallaxLayers,
  'minimal-zen': HeroMinimalZen,
  'interactive-cards': HeroInteractiveCards,
  'cinematic': HeroCinematic,
  'geometric': HeroGeometric,
  'scroll-reveal': HeroScrollReveal,
  'aurora-wave': HeroAuroraWave,
  'definitive': HeroDefinitive,
  'record': HeroRecord,
  'sand': HeroSand,
  'weather': HeroWeather,
  'building': HeroBuilding,
  'airport': HeroAirport,
  'shop': HeroShop,
  'window': HeroWindow,
  'cloth': HeroCloth,
  'mist': HeroMist,
}

document.querySelectorAll<HTMLElement>('.hero-showcase-mount').forEach((el) => {
  const heroType = el.dataset.heroType || ''
  const component = heroComponentMap[heroType]
  if (component) {
    createApp(component, {
      siteName: el.dataset.siteName || '',
      tagline: el.dataset.tagline || '',
      themeUri: el.dataset.themeUri || '',
      button: readButton(el.dataset.button),
      // 使わない種類に渡すと、根の要素に属性として付いてしまう
      ...(['record', 'building', 'airport'].includes(heroType) && { menu: readMenu(el.dataset.menu) }),
      ...(el.dataset.demo && isSafe(el.dataset.demo) && { demoUrl: el.dataset.demo }),
      ...(heroType === 'definitive' && { guides: readGuides(el.dataset.guides) }),
      ...(heroType === 'airport' && { news: readNews(el.dataset.news) }),
      ...(heroType === 'shop' && { shop: readShop(el.dataset.shop) }),
      ...(el.dataset.photo && { photo: readPhoto(el.dataset.photo) }),
    }).mount(el)
  }
})

// マウント
app.mount('#app')
