// ヒーローのボタン。文言とリンク先はカスタマイザーで決め、library/hero.php が data-button で渡す

export interface HeroButton {
  lead: string // 大きい文字
  label: string
  url: string
  newTab: boolean
}

export function readButton(json: string | undefined): HeroButton | null {
  try {
    return JSON.parse(json || 'null')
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

/** 部品が使う形にする。リンク先が使えないか、文言が空なら null(ボタンを出さない) */
export function buttonOf(button: HeroButton | null = null) {
  if (!button)
    return null
  const { lead, label, url, newTab } = button
  if (!url || !(label || lead) || !isSafe(url))
    return null
  return {
    lead,
    label,
    link: { href: url, ...(newTab && { target: '_blank', rel: 'noopener' }) },
  }
}
