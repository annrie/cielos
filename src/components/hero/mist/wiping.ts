// 「曇りガラス」の、曇りを拭いた跡。手で拭いた所と指で書いた店名は1回だけ描き、動いている間は進み具合の数字だけをシェーダーに送る

import type { NameFont } from '../photo/name'
import type { MistPlace } from './layout'
import { clamp, layer, release } from '../drawing'
import { baselineShift, isJoined, lettersOf } from '../photo/name'
import { LEADING } from './layout'
import { sequence } from './outside'

type Point = [x: number, y: number]

/** 指で書いた字らしく、1字ごとに変える傾きと高さ */
const TILT = [-0.03, 0.025, -0.012, 0.034, -0.022, 0.014]
const SHIFT = [0, -0.018, 0.014, -0.01, 0.02, -0.012]

function trace(g: CanvasRenderingContext2D, points: Point[]) {
  g.beginPath()
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))
  g.stroke()
}

/** 手で拭く道すじ。上から下へ、左右に往復する */
function pathOf({ x, y, width: w, height: h }: MistPlace['wiped'], thick: number, random: () => number) {
  const rows = Math.max(4, Math.round((h - thick) / (thick * 0.33)))
  const turns: Point[] = []
  for (let i = 0; i <= rows; i++) {
    const isLeft = i % 2 === 0
    const inset = thick / 2 + random() * w * 0.045
    turns.push(
      [isLeft ? x + inset : x + w - inset, y + thick / 2 + (h - thick) * i / rows + (random() - 0.5) * 6],
      [isLeft ? x + w - inset - w * 0.06 : x + inset + w * 0.06, y + thick / 2 + (h - thick) * Math.min(1, (i + 0.28) / rows)],
    )
  }
  const line: Point[] = []
  for (let i = 1; i < turns.length; i++) {
    const [[ax, ay], [bx, by]] = [turns[i - 1], turns[i]]
    const count = Math.ceil(Math.hypot(bx - ax, by - ay) / 9)
    for (let j = 0; j < count; j++) {
      const t = j / count
      line.push([ax + (bx - ax) * t, ay + (by - ay) * t + Math.sin(line.length * 0.05) * 3])
    }
  }
  line.push(turns[turns.length - 1])
  return line
}

/** 粗く描いて広げる。ふちがやわらかくなり、軽い */
function broad({ width, height }: MistPlace, cell: number, paint: (g: CanvasRenderingContext2D) => void) {
  const g = layer(width / cell, height / cell)
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  g.scale(g.canvas.width / width, g.canvas.height / height)
  g.lineCap = g.lineJoin = 'round'
  paint(g)
  return g.canvas
}

/** 赤=手で拭いた所、緑=店名、青=そこが現れる順番(0〜1) */
export function drawWiped(place: MistPlace, { weight, stack }: NameFont) {
  const { width: W, height: H, unit, wiped, lines, size, nameX, nameY } = place
  const s = clamp(1500 / W, 0.8, 2)

  // 店名
  const word = layer(W * s, H * s)
  const { width, height } = word.canvas
  word.scale(s, s)
  word.font = `${weight} ${size}px ${stack}`
  word.fillStyle = word.strokeStyle = '#0f0'
  word.lineJoin = 'round'
  word.lineWidth = size * 0.022
  const step = size * (lines.length > 1 ? LEADING : 1)
  const boxes = lines.map((line, i) => {
    const base = nameY + step * (i + 0.5 - lines.length / 2) + baselineShift(word, line)
    let x = nameX
    ;(isJoined(line) ? [line] : lettersOf(line)).forEach((letter, n) => {
      const advance = word.measureText(letter).width
      word.save()
      word.translate(x + advance / 2, base + size * SHIFT[n % SHIFT.length])
      word.rotate(TILT[n % TILT.length] - 0.035)
      word.fillText(letter, -advance / 2, 0)
      word.strokeText(letter, -advance / 2, 0)
      word.restore()
      x += advance
    })
    return [nameX - size * 0.05, base - size * 0.98, x - nameX + size * 0.1, size * 1.4]
  })

  const random = sequence(41)
  const thick = clamp(wiped.height / 3.5, Math.min(70, wiped.height * 0.6), 250)
  const line = pathOf(wiped, thick, random)

  // 現れる順番
  const order = layer(width, height)
  order.imageSmoothingQuality = 'high'
  const passed = broad(place, 3, (g) => {
    // 後ろから順に描くと、いちばん早く手が通ったときの順番が残る
    for (const wide of [1.5, 1]) {
      g.lineWidth = thick * wide
      for (let i = line.length - 1; i > 0; i -= 2) {
        g.strokeStyle = `rgb(0 0 ${Math.round(i / line.length * 255)})`
        trace(g, [line[i], line[Math.max(0, i - 2)]])
      }
    }
  })
  order.drawImage(passed, 0, 0, width, height)
  order.scale(s, s)
  boxes.forEach(([x, y, w, h], i) => { // 店名は、左上から右下へなぞる順
    const fill = order.createLinearGradient(x, y, x + w, y + h * 0.22)
    fill.addColorStop(0, `rgb(0 0 ${255 * i / boxes.length})`)
    fill.addColorStop(1, `rgb(0 0 ${255 * (i + 1) / boxes.length})`)
    order.fillStyle = fill
    order.fillRect(x, y, w, h)
  })

  const g = layer(width, height)
  g.imageSmoothingQuality = 'high'
  const wipe = broad(place, 9, (b) => {
    b.strokeStyle = '#f00'
    b.lineWidth = thick
    trace(b, line)
  })
  g.drawImage(wipe, 0, 0, width, height)
  g.save()
  g.scale(s, s)
  for (let i = 0; i < 5; i++) { // 指の間に残った、うすい筋
    const off = (random() - 0.5) * thick * 0.82
    g.lineWidth = (1 + random() * 2.6) * unit
    g.strokeStyle = `rgb(0 0 0 / ${0.07 + random() * 0.08})`
    trace(g, line.map(([x, y]) => [x, y + off]))
  }
  g.restore()
  g.globalCompositeOperation = 'lighter'
  g.drawImage(word.canvas, 0, 0)
  g.drawImage(order.canvas, 0, 0)
  release([word.canvas, order.canvas, passed, wipe])
  return g.canvas
}

/** なでた跡や、流れたしずくの跡。しばらくすると、ふちからまた曇る */
export interface Streak {
  from: Point
  to: Point
  width: number
  stay: number // 曇りはじめるまでの秒数
  age: number
}

/** 曇りはじめてから、消えるまでの秒数 */
export const FADE_SECONDS = 2.6
