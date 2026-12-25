// 案内板のフラップ。1マスずつ、上半分が手前に倒れて次の字になる
import { clamp, layer, release, traceRounded } from '../drawing'
import { isPair } from './board'

export type Kind = 'name' | 'clock' | 'row' | 'mark'
export type Side = 'day' | 'night'
export type FlapPaint = Record<'frame' | 'edge' | 'flap-top' | 'flap-low' | 'ink' | 'mark' | 'slit', string>

export interface Flap {
  x: number
  y: number
  width: number
  height: number
  kind: Kind
  size: number // 字の大きさ
  text: string // いま見えている字
  side: Side
  home: string // 本来の字
  want: string // 落ち着く先の字。開くまでは空、題の続きを見せる間は次のページの字
  queue: [text: string, side: Side][]
  age: number // めくり始めてからの ms
  wait: number
  isPassed: boolean // 離陸する飛行機の尾が、もう通った
  isDirty: boolean
}

/** 途中でちらりと見せる字。どれも小さな書体の束に入っている */
const PASSING = [...'0123456789アイウエオカキクケコサシスセソ']
const pick = (letters: string[]) => letters[Math.floor(Math.random() * letters.length)]
const beat = ({ kind, queue }: Flap) => (kind === 'name' ? 135 : 82) * (queue.length === 1 ? 1.35 : 1)
const isWide = (text: string) => /[\u3000-\u9FFF\uFF00-\uFFEF]/.test(text)

export class FlapBoard {
  flaps: Flap[] = []
  private faces = new Map<string, HTMLCanvasElement>()
  private ratio = 1
  private weight = '700'
  private letters: string[] = []

  /** fold は、めくれる札にかかる影の色(「8 14 36」の形) */
  constructor(private paint: Record<Side, FlapPaint>, private fold: string, private family: string) {}

  /** 割り付け直す前に空にする。weight は社名の太さ */
  reset(ratio: number, name: string, weight: string) {
    this.flaps = []
    this.weight = weight
    this.forget()
    this.ratio = ratio
    this.letters = [...name.replace(/\s/g, '')]
  }

  /** 書体が届いたときは、代わりの書体で描いた字を捨てて描き直す */
  forget() {
    release(this.faces.values())
    this.faces.clear()
  }

  add(spec: Pick<Flap, 'x' | 'y' | 'width' | 'height' | 'kind' | 'size' | 'side' | 'home'>, isOpen: boolean) {
    const text = isOpen ? spec.home : ' '
    const flap: Flap = { ...spec, text, want: text, queue: [], age: 0, wait: 0, isPassed: false, isDirty: false }
    this.flaps.push(flap)
    return flap
  }

  /** 途中の字を何枚か見せながら、flap.want に替える */
  flip(flap: Flap, side: Side, wait = 0, turns = flap.kind === 'name' ? 3 : 4) {
    const { kind, want, queue } = flap
    // 空のマスを空のままめくるときは、1枚だけ動かす
    const count = want === ' ' && flap.text === ' ' && flap.side === side ? 1 : turns
    const passing = Array.from({ length: count - 1 }, (_, i): [string, Side] => {
      const isQuiet = want === ' ' && kind !== 'name' && Math.random() > 0.35
      return [isQuiet ? ' ' : pick(kind === 'name' && this.letters.length ? this.letters : PASSING), i ? side : flap.side]
    })
    // めくりかけの1枚は、最後まで倒す
    const falling = queue.length && flap.age ? [queue[0]] : []
    if (!falling.length) {
      flap.age = 0
      flap.wait = wait
    }
    flap.queue = [...falling, ...passing, [want, side]]
  }

  /** 途中の字を飛ばして、落ち着かせる */
  settle(side: Side) {
    for (const flap of this.flaps) {
      flap.text = flap.want
      flap.side = side
      flap.queue = []
      flap.age = flap.wait = 0
      flap.isPassed = false
    }
  }

  /** 時間を進める。まだ動いているものがあれば true */
  step(ms: number) {
    let isMoving = false
    for (const flap of this.flaps) {
      if (!flap.queue.length)
        continue
      isMoving = true
      if (flap.wait > 0) {
        flap.wait -= ms
        continue
      }
      flap.age += ms
      while (flap.queue.length && flap.age >= beat(flap)) {
        flap.age -= beat(flap);
        [flap.text, flap.side] = flap.queue.shift()!
      }
      if (!flap.queue.length)
        flap.age = 0
      flap.isDirty = true
    }
    return isMoving
  }

  get isMoving() {
    return this.flaps.some(({ queue }) => queue.length)
  }

  draw(g: CanvasRenderingContext2D, flap: Flap) {
    const { x, y, width, height, queue, wait, age } = flap
    flap.isDirty = false
    const now = this.face(flap, flap.text, flap.side)
    if (!queue.length || wait > 0) {
      g.drawImage(now, x, y, width, height)
      return
    }
    // 上半分が手前に倒れて、下半分の新しい字になる
    const next = this.face(flap, ...queue[0])
    const tilt = Math.cos(clamp(age / beat(flap)) * Math.PI)
    const half = height / 2
    const upper = (face: HTMLCanvasElement, tall: number) => g.drawImage(face, 0, 0, face.width, face.height / 2, x, y + half - tall, width, tall)
    const lower = (face: HTMLCanvasElement, tall: number) => g.drawImage(face, 0, face.height / 2, face.width, face.height / 2, x, y + half, width, tall)
    upper(next, half)
    lower(now, half)
    if (tilt > 0)
      upper(now, half * tilt)
    else
      lower(next, half * -tilt)
    g.fillStyle = `rgb(${this.fold} / ${((1 - Math.abs(tilt)) * 0.42).toFixed(3)})`
    g.fillRect(x, tilt > 0 ? y + half * (1 - tilt) : y + half, width, half * Math.abs(tilt))
  }

  /** フラップ1枚の表。字・大きさ・昼夜ごとに1度だけ描いて使い回す */
  private face(flap: Flap, text: string, side: Side) {
    const { kind, width, height } = flap
    const key = `${text}|${kind}|${width.toFixed(1)}x${height.toFixed(1)}|${side}`
    const known = this.faces.get(key)
    if (known)
      return known

    const paint = this.paint[side]
    const g = layer(width * this.ratio, height * this.ratio)
    g.scale(g.canvas.width / width, g.canvas.height / height)
    if (text === ' ' && kind !== 'name') {
      // 空のマスは、板の色に近づけて目立たせない
      g.fillStyle = paint.frame
      g.fillRect(0, 0, width, height)
      g.globalAlpha = side === 'night' ? 0.62 : 0.5
    }
    const [top, low] = [paint['flap-top'], paint['flap-low']]
    const shade = g.createLinearGradient(0, 0, 0, height)
    shade.addColorStop(0, top)
    shade.addColorStop(0.49, side === 'night' ? low : top)
    shade.addColorStop(0.51, side === 'night' ? top : low)
    shade.addColorStop(1, low)
    g.fillStyle = shade
    traceRounded(g, 0, 0, width, height, Math.max(1.5, width * 0.045))
    g.fill()
    if (text !== ' ') {
      g.fillStyle = kind === 'mark' ? paint.mark : paint.ink
      this.write(g, flap, text)
    }
    g.globalAlpha = 1

    // 上下の境と、左右の軸
    const slit = Math.max(1, height * 0.014)
    g.fillStyle = paint.slit
    g.fillRect(0, (height - slit) / 2, width, slit)
    if (kind === 'name') {
      const pin = width * 0.028
      for (const x of [0, width - pin]) {
        g.fillStyle = paint.frame
        g.fillRect(x, height * 0.43, pin, height * 0.14)
        g.fillStyle = paint.edge
        g.fillRect(x, height * 0.47, pin, height * 0.06)
      }
    }
    this.faces.set(key, g.canvas)
    return g.canvas
  }

  private write(g: CanvasRenderingContext2D, { kind, width, height, size }: Flap, text: string) {
    const fontOf = (px: number) => `${kind === 'name' ? this.weight : 700} ${px}px "${this.family}", sans-serif`
    g.font = fontOf(size)
    g.textAlign = 'center'
    // 漢字とかなは枠の中央、英数字は並べたときに底がそろう高さに置く
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = g.measureText(isWide(text) ? '空' : 'H')
    const base = height / 2 + (up - down) / 2

    if (kind !== 'name' && isPair(text)) {
      // 半角の2字は、となりのマスへ続けて読めるように等間隔に置く
      const pitch = width * 0.55;
      [...text].forEach((letter, i) => {
        g.save()
        g.translate(width / 2 + (i - 0.5) * pitch, base)
        g.scale(Math.min(1, pitch * 0.98 / g.measureText(letter).width), 1)
        g.fillText(letter, 0, 0)
        g.restore()
      })
      return
    }
    const wide = g.measureText(text).width
    if (wide > width * 0.94)
      g.font = fontOf(size * width * 0.94 / wide)
    g.fillText(text, width / 2, base)
  }
}
