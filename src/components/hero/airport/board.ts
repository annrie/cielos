// 案内板に出す言葉。社名の行の分け方と、お知らせの題のマスへの割り付け
import type { Translate } from '../../../words'
import type { MenuItem } from '../building/windows'
import { coreName, isLatinName, pieces, split } from '../building/lettering'
import { isSafe } from '../heroButton'

/** library/hero.php が data-news で渡すお知らせ */
export interface NewsItem {
  title: string
  url: string
  date: string // 2026-12-24
  day: string // 板に出す日付。12/24
  kind: string
}

export function readNews(json: string | undefined): NewsItem[] {
  if (!json)
    return []
  try {
    const items: NewsItem[] = JSON.parse(json)
    return items.filter(({ title, url }) => title && url && isSafe(url)).slice(0, 3)
  }
  catch (error) {
    console.warn('[hero] Could not read the news settings:', error)
    return []
  }
}

/** 板の1行 */
export interface Departure {
  slot: string // 左の欄。日付か、メニューの番号
  date?: string
  title: string
  kind: string
  link: { href: string, target?: string, rel?: string }
}

/** お知らせがあればお知らせ、無ければメニューを「1番 事業内容」の形で並べる */
export function departuresOf(news: NewsItem[], menu: MenuItem[], t: Translate): Departure[] {
  if (news.length)
    return news.map(({ title, url, date, day, kind }) => ({ slot: day ?? '', date, title, kind: kind ?? '', link: { href: url } }))
  return menu.map(({ label, url, newTab }, i) => ({
    slot: t('No.%s', i + 1),
    title: label,
    kind: '',
    link: { href: url, ...(newTab && { target: '_blank', rel: 'noopener' }) },
  }))
}

const graphemes = 'Segmenter' in Intl ? new Intl.Segmenter('ja', { granularity: 'grapheme' }) : null
/** 1字ずつに分ける。絵文字や濁点が2つに割れないようにする */
export const lettersOf = (text: string) => graphemes ? Array.from(graphemes.segment(text), ({ segment }) => segment) : [...text]

/** 半角(空白を含む)の続きと、それ以外の続き */
const RUNS = /[\x20-\x7E\xA1-\xFF]+|[^\x20-\x7E\xA1-\xFF]+/g
const IS_HALF = /^[\x20-\x7E\xA1-\xFF]/
const IS_PAIR = /^[\x20-\x7E\xA1-\xFF]{2}$/
/** 1マスに半角が2字入っているか */
export const isPair = (tile: string) => IS_PAIR.test(tile)

/** 題をマスに分ける。半角は1マスに2字入れ、和文と英字の間の空白は詰める */
export function tilesOf(title: string) {
  const runs = title
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/([\u3000-\u9FFF\uFF00-\uFFEF]) | (?=[\u3000-\u9FFF\uFF00-\uFFEF])/g, '$1')
    .match(RUNS) ?? []
  return runs.flatMap((run) => {
    if (!IS_HALF.test(run))
      return lettersOf(run)
    const pairs = run.match(/.{1,2}/g)!
    // 奇数で余った字は、前のマスから続けて読めるように左へ寄せる
    return pairs.map((pair, i) => i && pair.length === 1 ? `${pair} ` : pair)
  })
}

/** マスに入りきらない題は「…」で切り、続きを次のページにする */
export function pagesOf(title: string, size: number) {
  const tiles = tilesOf(title)
  if (tiles.length <= size)
    return [tiles]
  const pages: string[][] = []
  for (let i = 0; i < tiles.length; i += size - 1) {
    const page = tiles.slice(i, i + size - 1)
    pages.push(i + size - 1 < tiles.length ? [...page, '…'] : page)
  }
  return pages
}

/** 分類の名前は、欄に入りきらなければ「…」で切る */
export function clip(text: string, size: number) {
  const letters = lettersOf(text)
  return letters.length > size ? [...letters.slice(0, size - 1), '…'] : letters
}

export interface NameGrid {
  lines: string[][]
  columns: number
  width: number
  height: number
  size: number // 字の大きさ
}

/** 社名を1〜maxLines 行に分け、いちばん大きく組める分け方を選ぶ */
export function spell(name: string, { room, height, gap, maxLines }: { room: number, height: number, gap: number, maxLines: number }): NameGrid {
  const isLatin = isLatinName(name)
  // 会社の種類は、名前とは別の言葉として切る(株式会社|空野|工業)
  const core = coreName(name)
  const at = name.indexOf(core)
  const bits = [name.slice(0, at), ...pieces(core), name.slice(at + core.length)].filter(bit => bit.trim())
  const lengthOf = (line: string) => {
    // 1字だけの行は作らない(約物は数えない)
    if (!isLatin && bits.length > 1 && lettersOf(line.replace(/[^\p{L}\p{N}]/gu, '')).length < 2)
      return Infinity
    return lettersOf(line.trim()).length
  }

  let best: NameGrid | null = null
  for (let count = 1; count <= Math.min(maxLines, bits.length); count++) {
    const lines = (count === 1 ? [name] : split(bits, count, lengthOf)?.lines)?.map(line => lettersOf(line.trim()))
    if (!lines)
      continue
    const columns = Math.max(...lines.map(({ length }) => length))
    const tall = (height - gap * (count - 1)) / count
    const width = Math.min((room - gap * (columns - 1)) / columns, tall * (isLatin ? 1.2 : 1.12))
    const high = Math.min(tall, width * (isLatin ? 1.62 : 1.16))
    const size = Math.min(width * (isLatin ? 1.42 : 0.95), high * 0.86)
    if (best && size <= best.size * 1.06)
      continue
    // 短い名前は、フラップを広げるか空のフラップを足して、板の幅いっぱいに並べる
    const canStretch = (room - gap * (columns - 1)) / columns <= high * 1.6
    const all = canStretch ? columns : Math.max(columns, Math.round((room + gap) / (width + gap)))
    best = { lines, columns: all, width: (room - gap * (all - 1)) / all, height: high, size }
  }
  return best!
}
