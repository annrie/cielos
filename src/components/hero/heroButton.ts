// ヒーローのボタン。文言とリンク先はカスタマイザーで決め、library/hero.php が data-button で渡す

export interface HeroButton {
  lead: string // 大きい文字
  label: string
  url: string
  newTab: boolean
}

/** 子テーマが古い front.php を持っていて、data-button が無いときに使う。library/hero.php の既定値と揃える */
const DEFAULT_BUTTON: HeroButton = {
  lead: '0円',
  label: 'ダウンロード',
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
    console.warn('[hero] ボタンの設定を読めません:', error)
    return null
  }
}

/** 部品が使う形にする。リンク先か文言が空なら null(ボタンを出さない) */
export function buttonOf(button: HeroButton | null = DEFAULT_BUTTON) {
  if (!button)
    return null
  const { lead, label, url, newTab } = button
  const text = label || lead
  if (!url || !text)
    return null
  return {
    lead,
    label,
    link: { href: url, ...(newTab && { target: '_blank', rel: 'noopener' }) },
    // 大きい文字を置く場所が無い種類(record / sand / weather 以外)が使う
    text,
    icon: /ダウンロード|download/i.test(text) ? 'i-carbon-download' : 'i-carbon-arrow-right',
  }
}
