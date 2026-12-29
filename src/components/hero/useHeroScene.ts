// 画面いっぱいの絵を見せるヒーロー(record / sand / weather / building / airport / shop / window / cloth / mist)が共に使う処理。見た目の側は scene.css

const root = document.documentElement

export const isDark = () => root.classList.contains('dark')

/** サイト全体の明暗を切り替える。保存とアイコンの同期は nav-control.js が受け持つ */
export function setTheme(mode: 'light' | 'dark') {
  document.dispatchEvent(new CustomEvent('cielos:set-theme', { detail: mode }))
}

/** サイト名とキャッチフレーズは利用者が決めるので、長いときは文字を縮めて収める */
export function shrinkToFit(el: HTMLElement | null | undefined, size: 'offsetWidth' | 'offsetHeight', room: number, min = 0.2) {
  if (!el)
    return
  el.style.setProperty('--fit', '1')
  const ratio = room / el[size]
  if (ratio < 1)
    el.style.setProperty('--fit', String(Math.max(ratio, min)))
}

/** 1行で収まるまで、字の大きさ minPx までを限度に縮める。入らなければ折り返し、false を返す(CSS で width: max-content にしておく) */
export function fitLine(el: HTMLElement, room: number, minPx: number) {
  el.style.maxWidth = 'none'
  el.style.setProperty('--fit', '1')
  const size = Number.parseFloat(getComputedStyle(el).fontSize)
  // 枠線は縮まず、測った幅は整数に丸められる。その分だけ余らせる
  if (el.offsetWidth > room)
    shrinkToFit(el, 'offsetWidth', room - 4, Math.min(1, minPx / size))
  const isIn = el.offsetWidth <= room
  el.style.maxWidth = `${room}px`
  return isIn
}

/** ボタンの文言は利用者が決める。横に並べて読める大きさで収まらなければ、is-stacked で大小の文字を2段に積む */
export function fitButton(el: HTMLElement | undefined, room: number) {
  if (!el)
    return
  el.classList.remove('is-stacked')
  if (fitLine(el, room, 14))
    return
  el.classList.add('is-stacked')
  fitLine(el, room, 12)
}

/** トップの透明ヘッダーで、メニューが横一列に入りきらないときは「メニュー」ボタンに替える */
export function fitSceneMenu() {
  root.classList.remove('hero-scene-compact')
  if (!document.querySelector('.site-wrapper > .section-hero--scene'))
    return
  const nav = document.querySelector<HTMLElement>('#header.header-transparent nav#menu')
  const items = nav?.querySelectorAll<HTMLElement>(':scope > ul > li, :scope > button')
  if (!nav || !items?.length)
    return
  // 右寄せなら左へ、左寄せなら右へはみ出す
  const box = nav.getBoundingClientRect()
  if (items[0].getBoundingClientRect().left < box.left - 1 || items[items.length - 1].getBoundingClientRect().right > box.right + 1)
    root.classList.add('hero-scene-compact')
}

/** 絵の上に重なる透明ヘッダーの高さ。無ければ 0。スマホ用の一覧は #header の中で開くので、その分は数えない */
export function sceneHeaderHeight() {
  const header = document.querySelector<HTMLElement>('#header.header-transparent')
  return header ? header.offsetHeight - (header.querySelector<HTMLElement>('#mobile-menu')?.offsetHeight ?? 0) : 0
}

/** 透明ヘッダーのメニューの左端(画面の左から)。横一列のメニューが出ていなければ、画面の右端 */
export function sceneMenuLeft() {
  const first = document.querySelector<HTMLElement>('#header.header-transparent nav#menu > ul > li')
  return first?.offsetWidth ? first.getBoundingClientRect().left : root.clientWidth
}

/** 余白を除いた内側の幅 */
export function innerWidth(el: HTMLElement) {
  const { paddingLeft, paddingRight } = getComputedStyle(el)
  return el.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight)
}

/**
 * src/assets/images/hero の絵を読む。読めなければ null を返し、絵の無いまま続ける。
 * CSS の mask は CORS で読むので、そこで使う絵は isMask にする(しないと、読み直す間だけ絵が消える)
 */
export async function loadHeroImage(themeUri: string | undefined, file: string, isMask = false) {
  const image = new Image()
  if (isMask)
    image.crossOrigin = 'anonymous'
  image.src = `${themeUri || ''}/src/assets/images/hero/${file}.webp`
  try {
    await image.decode()
    return image
  }
  catch (error) {
    console.warn(`[hero] Could not load ${file}:`, error)
    return null
  }
}

/** 画面に入ったか、出たかを知らせる。続けて動くと記録がまとめて届くので、いちばん新しいものを見る */
export function watchSight(el: Element, onChange: (isSeen: boolean) => void, rootMargin = '0px') {
  const observer = new IntersectionObserver(entries => onChange(entries[entries.length - 1].isIntersecting), { rootMargin })
  observer.observe(el)
  return observer
}
