// 部品が画面に出す文。部品には英語を t('…') と書き、訳は library/words.php が渡す。訳が無ければ英語のまま出る

/** 英語 => 訳 */
export type Words = Record<string, string>
export type Translate = (text: string, ...values: (string | number)[]) => string

declare global {
  interface Window {
    /** ヒーローのほかの部品が出す文。functions.php が渡す */
    cielosWords?: Words
  }
}

export function readWords(json: string | undefined): Words {
  try {
    return JSON.parse(json || '{}') ?? {}
  }
  catch (error) {
    console.warn('[cielos] Could not read the translations:', error)
    return {}
  }
}

/** 差し込みは PHP の sprintf と同じく、%s か、順番を替えられる %1$s・%2$s */
export function wordsOf(words: Words = {}): Translate {
  return (text, ...values) => {
    let next = 0
    return (words[text] ?? text).replace(/%(?:(\d)\$)?s/g, (_, at) => String(values[at ? at - 1 : next++] ?? ''))
  }
}

/** 文字の大きさや枠を決めるときの、おおよその長さ。全角1字を1、半角1字を0.6と数える */
export function emsOf(text: string) {
  return [...text].reduce((sum, letter) => sum + (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFF60]/.test(letter) ? 1 : 0.6), 0)
}
