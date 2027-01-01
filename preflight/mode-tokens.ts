import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

/** カスタマイザーで選ぶ色。library/customizer.php が <html> に出す値を、昼も夜も使う */
const CHOSEN = ['--c-primary', '--c-accent', '--c-accent-fg']
/** 記事のブロックの中には出ない部品（ヘッダー・フッター・目次など） */
const FRAME = /^--(?:header|nav|footer|hero|section|docs|crumb|sidebar|skip|title-grad)-/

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
