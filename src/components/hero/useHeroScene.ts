// 画面いっぱいの絵を見せるヒーロー(record / sand / weather)が共に使う処理。見た目の側は scene.css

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

/** 画面に入ったか、出たかを知らせる。続けて動くと記録がまとめて届くので、いちばん新しいものを見る */
export function watchSight(el: Element, onChange: (isSeen: boolean) => void, rootMargin = '0px') {
  const observer = new IntersectionObserver(entries => onChange(entries[entries.length - 1].isIntersecting), { rootMargin })
  observer.observe(el)
  return observer
}
