import { createApp } from 'vue'
// CSS は、読み込んだ順に並び、後のものが勝つ。見出しの装飾 → 部品 → animate.css → index.css → UnoCSS の順を保つ
import './assets/css/heading-styles.css'
// eslint-disable-next-line perfectionist/sort-imports -- 上の CSS を部品より先に読むため、並べ替えない
import App from './App.vue'
import BackToTop from './components/BackToTop.vue'
import CommentPagination from './components/CommentPagination.vue'
import { readNews } from './components/hero/airport/board'
import { readMenu } from './components/hero/building/windows'
import HeroAirport from './components/hero/HeroAirport.vue'
import HeroBuilding from './components/hero/HeroBuilding.vue'
import { readButton } from './components/hero/heroButton'
import HeroCloth from './components/hero/HeroCloth.vue'
import HeroMist from './components/hero/HeroMist.vue'
import HeroRecord from './components/hero/HeroRecord.vue'
import HeroSand from './components/hero/HeroSand.vue'
import HeroShop from './components/hero/HeroShop.vue'
import HeroWeather from './components/hero/HeroWeather.vue'
import HeroWindow from './components/hero/HeroWindow.vue'
import { readPhoto } from './components/hero/photo/settings'
import { readShop } from './components/hero/shop/hours'
import { readWords } from './words'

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

// ヒーロー。種類は library/hero.php の cielos_hero_types() と揃える
const heroComponentMap: Record<string, any> = {
  record: HeroRecord,
  sand: HeroSand,
  weather: HeroWeather,
  building: HeroBuilding,
  airport: HeroAirport,
  shop: HeroShop,
  window: HeroWindow,
  cloth: HeroCloth,
  mist: HeroMist,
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
      ...(heroType === 'airport' && { news: readNews(el.dataset.news) }),
      ...(heroType === 'shop' && { shop: readShop(el.dataset.shop) }),
      ...(el.dataset.photo && { photo: readPhoto(el.dataset.photo) }),
      ...(el.dataset.words && { words: readWords(el.dataset.words) }),
    }).mount(el)
  }
})

// マウント
app.mount('#app')
