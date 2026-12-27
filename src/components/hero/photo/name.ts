// 店名の組み方。書体と行の分け方は、写真が主役のヒーロー(window / cloth / mist)に共通

import { isLatinName, pieces, split } from '../building/lettering'

export interface NameFont {
  family: string // 読み込む書体の名前
  weight: string
  stack: string // font-family に書く値
}

/** 欧文は Jost、日本語が混ざる名前は Zen Kaku Gothic New */
export function fontOf(name: string): NameFont {
  return isLatinName(name)
    ? { family: 'Jost', weight: '500', stack: 'Jost, "Zen Kaku Gothic New", sans-serif' }
    : { family: 'Zen Kaku Gothic New', weight: '700', stack: '"Zen Kaku Gothic New", sans-serif' }
}

export interface NameLines {
  lines: string[]
  em: number // いちばん長い行の幅。字の大きさに対する比
}

/** 1行で組んだ形と、言葉の切れ目で長さのそろう2行に分けた形。分けられない名前では、2つめも1行 */
export function linesOf(name: string, { weight, stack }: Pick<NameFont, 'weight' | 'stack'>, g: CanvasRenderingContext2D): { one: NameLines, two: NameLines } {
  g.font = `${weight} 100px ${stack}`
  const widthOf = (line: string) => g.measureText(line.trim()).width / 100
  const one = { lines: [name], em: widthOf(name) }
  const bits = pieces(name)
  // 1字だけの行は作らない(約物は数えない)
  const parts = split(bits, 2, line => [...line.replace(/[^\p{L}\p{N}]/gu, '')].length < 2 ? Infinity : widthOf(line))
  return { one, two: parts ? { lines: parts.lines, em: parts.width } : one }
}

/** 見た目の1字ずつに分ける。つなげた絵文字や、濁点が別の符号の字を割らない */
export function lettersOf(text: string) {
  return 'Segmenter' in Intl
    ? [...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)].map(({ segment }) => segment)
    : [...text]
}

/** 続けて書く文字と、右から左へ書く文字(ヘブライ・アラビア・インド系) */
const JOINED = /[\u0590-\u08FF\u0900-\u0DFF\uFB1D-\uFDFF\uFE70-\uFEFF]/

/** 1字ずつ離して描くと崩れる文か */
export const isJoined = (text: string) => JOINED.test(text)

/** 文を、幅 limit に収まる行に分ける。1つの言葉が収まらないときは、字の間でも切る */
export function wrapText(text: string, widthOf: (line: string) => number, limit: number) {
  const lines: string[] = []
  let line = ''
  const isOver = () => widthOf(line.trimEnd()) > limit
  for (const bit of pieces(text)) {
    const before = line
    line += bit
    if (before && isOver()) {
      lines.push(before.trimEnd())
      line = bit
    }
    while (isOver() && lettersOf(line.trimEnd()).length > 1) {
      const letters = lettersOf(line)
      let count = letters.length - 1
      while (count > 1 && widthOf(letters.slice(0, count).join('')) > limit)
        count--
      lines.push(letters.slice(0, count).join(''))
      line = letters.slice(count).join('')
    }
  }
  return line.trim() ? [...lines, line.trimEnd()] : lines
}

/** 字の上下の中心を、行の中心に合わせるための、並び線のずれ。欧文は letter の高さで量る。g.font は先に決めておく */
export function baselineShift(g: CanvasRenderingContext2D, line: string, letter = 'x') {
  const { actualBoundingBoxAscent, actualBoundingBoxDescent } = g.measureText(isLatinName(line) ? letter : '国')
  return (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2
}
