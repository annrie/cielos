// 布に刷る絵。昼と夜の2枚を先に作っておき、動きの途中では作らない

import type { NameFont } from '../photo/name'
import type { HeroPhoto } from '../photo/settings'
import type { ClothPlace } from './layout'
import { layer, readPaint, release } from '../drawing'
import { fineness } from '../photo/gl'
import { baselineShift, lettersOf } from '../photo/name'
import { nightlyOf } from '../photo/night'
import { cropOf } from '../photo/settings'
import { LEAD_LEADING, LEAD_SPACE, LEADING } from './layout'

export interface PrintStyle {
  image: HTMLImageElement
  photo: HeroPhoto
  font: NameFont
  leadFamily: string
}

const PAINTS = ['sheet', 'ink', 'thread', 'stitch'] as const

/** 織り目。4px 四方の繰り返し */
function weave(colour: string) {
  const g = layer(4, 4)
  g.fillStyle = colour
  g.fillRect(0, 0, 4, 1)
  g.fillRect(0, 2, 1, 2)
  g.fillRect(2, 0, 1, 2)
  return g.canvas
}

/** 続けて書く文字と、右から左へ書く文字(ヘブライ・アラビア・インド系) */
const JOINED = /[\u0590-\u08FF\u0900-\u0DFF\uFB1D-\uFDFF\uFE70-\uFEFF]/

const CAN_SPACE = 'letterSpacing' in CanvasRenderingContext2D.prototype

/** 字の間を空けて書く。letterSpacing の無いブラウザでは1字ずつ置き、続けて書く文字はそのまま書く */
function writeSpaced(g: CanvasRenderingContext2D, line: string, left: number, y: number, space: number) {
  if (CAN_SPACE) {
    g.letterSpacing = `${space}px`
    g.fillText(line, left, y)
    g.letterSpacing = '0px'
    return
  }
  let x = left
  for (const letter of JOINED.test(line) ? [line] : lettersOf(line)) {
    g.fillText(letter, x, y)
    x += g.measureText(letter).width + space
  }
}

export function printSheet({ w, h, margin, photo: at, name, lead }: ClothPlace, { image, photo, font, leadFamily }: PrintStyle, isNight: boolean) {
  const paint = readPaint(`cloth-${isNight ? 'night' : 'day'}`, PAINTS)
  const s = Math.min(Math.max(1.5, fineness()), 2600 / w)
  const g = layer(w * s, h * s)
  g.scale(s, s)
  g.fillStyle = paint.sheet
  g.fillRect(0, 0, w + 1, h + 1)
  g.imageSmoothingQuality = 'high'
  g.drawImage(image, ...cropOf(image, at.width, at.height, photo.focus), at.x, at.y, at.width, at.height)

  const threads = weave(paint.thread)
  g.save()
  g.scale(1 / s, 1 / s)
  g.fillStyle = g.createPattern(threads, 'repeat')!
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  g.restore()
  release([threads])

  // 端の縫い目
  g.strokeStyle = paint.stitch
  g.lineWidth = 0.9
  g.setLineDash([4.5, 3])
  const hem = Math.min(5, margin * 0.45)
  g.strokeRect(hem, hem, w - hem * 2, h - hem * 2)

  g.fillStyle = paint.ink
  g.font = `${font.weight} ${name.size}px ${font.stack}`
  name.lines.forEach((line, i) => {
    g.fillText(line, name.x, name.y + name.size * LEADING * (i + 0.5 - name.lines.length / 2) + baselineShift(g, line, 'd'))
  })
  g.font = `${lead.size}px ${leadFamily}`
  lead.lines.forEach((line, i) => writeSpaced(g, line, lead.x, lead.y + lead.size * (LEAD_LEADING * i + 0.36), lead.size * LEAD_SPACE))
  return g.canvas
}

/** 札に、次に来る布を小さく刷る。写真の夜の色は、大きい布ではシェーダーが塗るので、ここだけ自分で塗る */
export function printPreview(target: HTMLCanvasElement, sheet: HTMLCanvasElement, { w, h, photo: at }: ClothPlace, tone: HeroPhoto['night'], isNight: boolean) {
  target.width = 260
  target.height = Math.round(260 * h / w)
  const g = target.getContext('2d', { willReadFrequently: true })!
  g.imageSmoothingQuality = 'high'
  g.drawImage(sheet, 0, 0, target.width, target.height)
  if (!isNight || tone === 'keep')
    return
  const k = target.width / w
  const [left, top, width, height] = [at.x, at.y, at.width, at.height].map(v => Math.max(1, Math.round(v * k)))
  const pixels = g.getImageData(left, top, width, height)
  const { data } = pixels
  for (let i = 0; i < data.length; i += 4)
    data.set(nightlyOf([data[i] / 255, data[i + 1] / 255, data[i + 2] / 255], tone === 'glow').map(v => v * 255), i)
  g.putImageData(pixels, left, top)
}
