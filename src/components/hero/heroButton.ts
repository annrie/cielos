// ヒーローのボタン。文言とリンク先はカスタマイザーで決め、library/hero.php が data-button で渡す

export interface HeroButton {
  lead: string // 大きい文字
  label: string
  url: string
  newTab: boolean
}

/** 子テーマが古い front.php を持っていて、data-button が無いときに使う。library/hero.php の既定値と揃える */
const DEFAULT_BUTTON: HeroButton = {
  lead: 'Free',
  label: 'Download',
  url: 'https://github.com/annrie/cielos',
  newTab: true,
}

export function readButton(json: string | undefined): HeroButton | null {
  if (json === undefined)
    return DEFAULT_BUTTON
  try {
    return JSON.parse(json)
  }
  catch (error) {
    // ここで止まるとページのほかの部品も動かなくなる。よそのサイトに既定のリンクを出さないよう、ボタンは消す
    console.warn('[hero] Could not read the button settings:', error)
    return null
  }
}

/**
 * 押せるリンクか。設定の値は保存のときに調べてあるが、data-button と data-menu は投稿の本文にも書けるので、
 * javascript: などが混ざらないよう、ここでも種類を絞る
 */
export function isSafe(url: string) {
  try {
    return ['http:', 'https:', 'mailto:', 'tel:', 'sms:'].includes(new URL(url, location.href).protocol)
  }
  catch {
    return false
  }
}

/** 「definitive」のカードの行き先。library/hero.php の cielos_hero_guides() が data-guides で渡す */
export function readGuides(json: string | undefined): Record<string, string> {
  try {
    return Object.fromEntries(Object.entries<string>(JSON.parse(json || '{}') ?? {}).filter(([, url]) => url && isSafe(url)))
  }
  catch (error) {
    console.warn('[hero] Could not read the guide links:', error)
    return {}
  }
}

/** 部品が使う形にする。リンク先が使えないか、文言が空なら null(ボタンを出さない) */
export function buttonOf(button: HeroButton | null = DEFAULT_BUTTON) {
  if (!button)
    return null
  const { lead, label, url, newTab } = button
  const text = label || lead
  if (!url || !text || !isSafe(url))
    return null
  return {
    lead,
    label,
    link: { href: url, ...(newTab && { target: '_blank', rel: 'noopener' }) },
    // 大きい文字を置く場所が無い種類(record / sand / weather / building / airport / shop / window / cloth / mist 以外)が使う
    text,
    icon: /ダウンロード|download/i.test(text) ? 'i-carbon-download' : 'i-carbon-arrow-right',
  }
}
