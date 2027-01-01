import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

/** カスタマイザーで選ぶ色。library/customizer.php が <html> に出す値を、昼も夜も使う */
const CHOSEN = ['--c-primary', '--c-accent', '--c-accent-fg']
/** 記事のブロックの中には出ない部品（ヘッダー・フッター・目次など） */
const FRAME = /^--(?:header|nav|footer|hero|section|docs|crumb|sidebar|skip|title-grad)-/

/** 文章の書式（presetTypography）の、昼の色。夜は dark:prose-invert が別の値にする */
export const PROSE_DAY = [
  '--un-prose-body: oklch(37.3% .034 259.733)',
  '--un-prose-lead: oklch(44.6% .03 256.802)',
  '--un-prose-links: oklch(21% .034 264.665)',
  '--un-prose-bold: oklch(21% .034 264.665)',
  '--un-prose-counters: oklch(55.1% .027 264.364)',
  '--un-prose-bullets: oklch(87.2% .01 258.338)',
  '--un-prose-headings: oklch(21% .034 264.665)',
  '--un-prose-hr: oklch(92.8% .006 264.531)',
  '--un-prose-quotes: oklch(21% .034 264.665)',
  '--un-prose-quote-borders: oklch(92.8% .006 264.531)',
  '--un-prose-kbd: oklch(21% .034 264.665)',
  '--un-prose-kbd-shadows: oklch(21% .034 264.665)',
  '--un-prose-code: oklch(21% .034 264.665)',
  '--un-prose-pre-code: oklch(92.8% .006 264.531)',
  '--un-prose-pre-bg: oklch(27.8% .033 256.848)',
  '--un-prose-th-borders: oklch(87.2% .01 258.338)',
  '--un-prose-td-borders: oklch(92.8% .006 264.531)',
  '--un-prose-captions: oklch(55.1% .027 264.364)',
].map(declaration => `${declaration};`).join('')

/**
 * tokens.css の変数のうち、昼と夜で値が変わるものを全部、昼の値または夜の値で宣言する CSS を返す。
 * <html> で計算が済んだ値が子孫に届くので、ほかの変数から作る変数も、ここで作り直す。
 * 片方にだけ値がある変数は、もう片方では値なし（initial）にする
 */
export function modeTokens(mode: 'day' | 'night'): string {
  const css = fs.readFileSync(path.resolve(process.cwd(), 'src/assets/css/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const values = { day: new Map<string, string>(), night: new Map<string, string>() }
  // :root と .dark は強さが同じなので、夜の値は、どちらであっても後に書いたほうになる
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:([^;]+)/g)) {
      values.night.set(name, value.trim())
      if (selector.trim() !== '.dark')
        values.day.set(name, value.trim())
    }
  }
  const varies = new Set([...values.night.keys()].filter(name => values.day.get(name) !== values.night.get(name) && !CHOSEN.includes(name)))
  for (let size = -1; size !== varies.size;) {
    size = varies.size
    for (const [name, value] of values.night) {
      if ([...value.matchAll(/var\((--[\w-]+)/g)].some(([, used]) => varies.has(used)) && !CHOSEN.includes(name))
        varies.add(name)
    }
  }
  return [...varies].filter(name => !FRAME.test(name)).map(name => `${name}:${values[mode].get(name) ?? 'initial'};`).join('')
}
