// 待合室の窓から見える景色と、飛行機
import type { Side } from './flaps'
import { chance, layer, traceRounded } from '../drawing'

/** tokens.css の --hero-airport-day-* / --hero-airport-night-* の名前 */
export const COLOURS = [
  'sky-top',
  'sky-bottom',
  'sea',
  'land',
  'wall',
  'strip-top',
  'strip-bottom',
  'line',
  'terminal',
  'tower',
  'window-1',
  'window-2',
  'floor-top',
  'floor-bottom',
  'light',
  'bar',
  'people',
  'body',
  'belly',
  'livery',
  'livery-shade',
  'wing',
  'wing-light',
  'engine',
  'door',
  'initial',
  'cabin-top',
  'cabin-bottom',
  'frame',
  'edge',
  'flap-top',
  'flap-low',
  'ink',
  'mark',
  'slit',
] as const
export type Paint = Record<typeof COLOURS[number], string>
/**
 * 昼夜で変わらない色。灯りと影は、濃さを変えて使うので「255 236 196」の形で持つ。
 * fold: めくれる札にかかる影 / under: 機体の下の影 / hang: 板の影 / seam: 昼と夜の境目の線
 */
export const COMMON = ['sun', 'lamp', 'taxi-lamp', 'beacon', 'cockpit', 'gear', 'tyre', 'fold', 'under', 'hang', 'seam'] as const
export type CommonPaint = Record<typeof COMMON[number], string>

/** 空の絵の縦横と、その中の水平線の高さ・太陽の位置。「record」の絵から、砂浜と2人を除いたもの */
export const SKY = { width: 2000, height: 880, horizon: 0.879, sun: 0.527 }

export interface View {
  width: number
  height: number
  ratio: number
  scale: number // 1440×900 を 1 とした大きさ
  tall: boolean
  horizon: number
  sill: number // 窓の下の端。ここから下は待合室の床
  posts: number // 窓の枚数
  sky: { x: number, y: number, width: number, height: number }
}

type Point = [x: number, y: number]
function polygon(g: CanvasRenderingContext2D, points: Point[]) {
  g.beginPath()
  points.forEach(([x, y]) => g.lineTo(x, y))
  g.fill()
}

/** 窓の外と待合室の床を1枚に描く。板・飛行機・桟・2人は、上から重ねる */
export function drawView(view: View, side: Side, paint: Paint, common: CommonPaint, image: HTMLImageElement | null) {
  const { width: W, height: H, ratio, scale: u, tall, horizon, sill, posts, sky } = view
  const isNight = side === 'night'
  const g = layer(W * ratio, H * ratio)
  g.scale(ratio, ratio)

  const fade = (top: number, bottom: number, from: string, to: string) => {
    const shade = g.createLinearGradient(0, top, 0, bottom)
    shade.addColorStop(0, from)
    shade.addColorStop(1, to)
    return shade
  }
  if (image) {
    g.drawImage(image, sky.x, sky.y, sky.width, sky.height)
  }
  else {
    g.fillStyle = fade(0, horizon, paint['sky-top'], paint['sky-bottom'])
    g.fillRect(0, 0, W, horizon)
    g.fillStyle = paint.sea
    g.fillRect(0, horizon, W, H - horizon)
  }

  // 海に張り出した島に、空港の建物と管制塔が建つ
  const k = sky.height / 726
  const at = (v: number) => sky.x + v * sky.width
  const [left, right] = [at(0.625), at(0.862)]
  const span = right - left
  const tower = left - 34 * k
  const roof = horizon - 34 * k
  const depth = sill - horizon
  const shore = horizon + depth * 0.25
  const y = (v: number) => horizon + v * k

  g.fillStyle = paint.land
  g.beginPath()
  g.moveTo(tower - 150 * k, shore)
  g.quadraticCurveTo(tower - 90 * k, y(5), tower - 30 * k, y(4))
  g.lineTo(right + 30 * k, y(4))
  g.quadraticCurveTo(right + 100 * k, y(6), right + 170 * k, shore)
  g.fill()

  g.fillStyle = paint.terminal
  polygon(g, [[tower - 7 * k, y(6)], [tower - 4.5 * k, y(-92)], [tower + 10.5 * k, y(-92)], [tower + 13 * k, y(6)]])
  polygon(g, [[tower - 12 * k, y(-112)], [tower + 18 * k, y(-112)], [tower + 11.5 * k, y(-91)], [tower - 5.5 * k, y(-91)]])
  g.fillRect(tower - 8 * k, y(-118), 22 * k, 6 * k)
  g.fillRect(tower + 2.2 * k, y(-134), 1.6 * k, 18 * k)
  g.fillStyle = paint.tower
  polygon(g, [[tower - 10 * k, y(-109)], [tower + 16 * k, y(-109)], [tower + 12.5 * k, y(-97)], [tower - 6.5 * k, y(-97)]])

  g.fillStyle = paint.terminal
  g.beginPath()
  g.moveTo(left - 14 * k, y(-12))
  g.bezierCurveTo(left + span * 0.2, roof - 6 * k, left + span * 0.42, roof - 10 * k, left + span * 0.6, roof + 4 * k)
  g.bezierCurveTo(left + span * 0.74, roof + 13 * k, left + span * 0.88, roof + 6 * k, right + 16 * k, roof - 2 * k)
  g.lineTo(right + 14 * k, roof + 4 * k)
  g.lineTo(right, roof + 9 * k)
  g.lineTo(right, y(8))
  g.lineTo(left, y(8))
  g.lineTo(left, y(-10))
  g.fill()
  const bays = 34
  const bay = (span - 10 * k) / bays
  for (let i = 0; i < bays; i++) {
    g.fillStyle = i % 3 ? paint['window-1'] : paint['window-2']
    g.globalAlpha = isNight ? 0.4 + chance(i + 50) * 0.55 : 1
    g.fillRect(left + 5 * k + i * bay, y(-13), bay - 1.8 * k, 17 * k)
  }
  g.globalAlpha = 1

  // 護岸・草地・滑走路
  const far = horizon + depth * 0.4
  const near = horizon + depth * 0.86
  g.fillStyle = paint.wall
  g.fillRect(0, shore - 3 * u, W, 4 * u + 1)
  g.fillStyle = paint.land
  g.fillRect(0, shore, W, sill - shore)
  g.fillStyle = fade(far, near, paint['strip-top'], paint['strip-bottom'])
  g.fillRect(0, far, W, near - far)
  const glow = (x: number, y: number, radius: number, rgb: string, stops: [number, number][]) => {
    const light = g.createRadialGradient(x, y, 0, x, y, radius)
    stops.forEach(([offset, alpha]) => light.addColorStop(offset, `rgb(${rgb} / ${alpha})`))
    g.fillStyle = light
  }
  if (isNight) {
    // 沈む日が、滑走路に映る
    glow(at(SKY.sun), far, W * 0.34, common.sun, [[0, 0.55], [1, 0]])
    g.fillRect(0, far, W, near - far)
  }
  const line = Math.max(1.5, 2.4 * u)
  const dash = tall ? 0.62 : u
  g.fillStyle = paint.line
  g.fillRect(0, far + 5 * u, W, line)
  g.fillRect(0, near - 7 * u, W, line * 1.2)
  for (let x = W * 0.02; x < W; x += 118 * dash)
    g.fillRect(x, far + (near - far) * 0.47, 62 * dash, line * 1.5)

  if (isNight) {
    const s = tall ? 0.8 : u
    const lamp = (x: number, y: number, r: number, rgb: string) => {
      glow(x, y, r * 5, rgb, [[0, 1], [0.2, 0.5], [1, 0]])
      g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10)
    }
    for (let x = 12 * s; x < W; x += 74 * s) {
      lamp(x + 30 * s, far + 1, 2.1 * s, common.lamp)
      lamp(x, near + 1, 3.2 * s, common.lamp)
    }
    for (let x = 0; x < W; x += 96 * s)
      lamp(x + 20 * s, near + (sill - near) * 0.62, 2.8 * s, common['taxi-lamp'])
    lamp(tower + 3 * k, y(-135), 2 * k, common.beacon)
  }

  // 待合室の床。窓の外がうっすら映り、窓の形の光が落ちる
  g.fillStyle = fade(sill, H, paint['floor-top'], paint['floor-bottom'])
  g.fillRect(0, sill, W, H - sill)
  g.save()
  g.beginPath()
  g.rect(0, sill, W, H - sill)
  g.clip()
  g.globalAlpha = isNight ? 0.5 : 0.34
  g.translate(0, sill * 2)
  g.scale(1, -1)
  g.drawImage(g.canvas, 0, 0, W, H)
  g.restore()
  const pane = W / posts
  const lean = (H - sill) * (isNight ? -0.5 : 0.9)
  g.fillStyle = paint.light
  for (let i = -1; i <= posts; i++) {
    const [from, to] = [i * pane + 12 * u, (i + 1) * pane - 12 * u]
    polygon(g, [[from, sill], [to, sill], [to + lean, H], [from + lean, H]])
  }
  return g.canvas
}

/** 飛行機の絵の縦横。車輪の下の端は WHEELS */
export const JET = { width: 640, height: 200, wheels: 178 }

const BODY = 'M20 97C60 88 112 84 172 83H520C566 83 604 95 625 113 631 119 630 126 622 129 598 137 566 139 530 139H190C140 139 80 122 24 105 15 102 14 99 20 97Z'
const TAILPLANE = 'M88 103 34 122H10Q6 122 9 119L46 99Z'

/** 飛行機。機内の窓には、これから連れてくる時間の空の色が灯る。cabin は、客室の窓を並べる右の端 */
export function drawJet(width: number, ratio: number, cabin: number, initial: string, family: string, paint: Paint, common: CommonPaint) {
  const g = layer(width * ratio, width * ratio * JET.height / JET.width)
  g.scale(g.canvas.width / JET.width, g.canvas.width / JET.width)
  const fill = (path: string, colour: string) => {
    g.fillStyle = colour
    g.fill(new Path2D(path))
  }
  fill('M60 93 40 80H12L30 98Z', paint['livery-shade']) // 奥の水平尾翼
  fill('M40 94 22 10Q21 5 27 5H64Q69 5 72 9L148 85 150 92Z', paint.livery)
  fill(BODY, paint.body)
  g.save()
  g.clip(new Path2D(BODY))
  fill('M0 118C120 128 300 127 640 121V160H0Z', paint.belly)
  fill('M0 80H128C104 96 92 118 86 160H0Z', paint.livery)
  g.restore()
  g.font = `700 40px "${family}", sans-serif`
  g.textAlign = 'center'
  g.fillStyle = paint.initial
  g.fillText(initial, 62, 62)

  // 操縦席と客室の窓、扉
  fill('M566 91C584 95 598 101 608 109L582 109Q572 109 570 104Z', common.cockpit)
  const light = g.createLinearGradient(0, 94, 0, 110)
  light.addColorStop(0, paint['cabin-top'])
  light.addColorStop(1, paint['cabin-bottom'])
  g.fillStyle = light
  for (let x = 176; x < cabin; x += 15) {
    traceRounded(g, x, 95, 8, 13, 3.6)
    g.fill()
  }
  g.strokeStyle = paint.door
  g.lineWidth = 1.6
  for (const x of [148, 548]) {
    traceRounded(g, x, 91, 13, 34, 3)
    g.stroke()
  }

  // 脚・翼・エンジン
  g.strokeStyle = common.gear
  g.lineWidth = 5
  g.stroke(new Path2D('M536 138V166M300 138V166'))
  g.fillStyle = common.tyre
  for (const [x, r] of [[530, 8], [543, 8], [289, 10.5], [312, 10.5]]) {
    g.beginPath()
    g.arc(x, JET.wheels - r, r, 0, 7)
    g.fill()
  }
  fill('M330 131H386Q399 134 399 147T386 163H340Q318 156 322 140 323 131 330 131Z', paint.engine)
  fill('M374 131H386Q399 134 399 147T386 163H374Z', paint.livery)
  g.fillStyle = common.cockpit
  g.beginPath()
  g.ellipse(393, 147, 5, 13, 0, 0, 7)
  g.fill()
  fill('M378 124H262L148 163 128 134Q126 130 131 130H140L166 158H198Z', paint.wing)
  fill('M378 124H262L250 128 366 131Z', paint['wing-light'])
  fill(TAILPLANE, paint.wing)
  return g.canvas
}
