// 布のまわり。空・電球・ロープ・洗濯ばさみ・札を、DOM で動かす。WebGL が使えないときも、ここは同じように見せる

import type { ClothPlace, Spot } from './layout'
import { clamp, layer, readPaint, release, smooth } from '../drawing'
import { fineness } from '../photo/gl'
import { ropeAt, TAG_CLEAR } from './layout'
import { MAX_BULBS } from './shader'

export interface Pose {
  /** 切り替えの進み。0 が押したとき、1 が終わり */
  k: number
  /** 切り替えのあとの側 */
  isNight: boolean
  offset: number // 布が流れた距離
  lag: number // 布のすその遅れ
  wind: number
  phase: number
}

export const still = (isNight: boolean): Pose => ({ k: 1, isNight, offset: 0, lag: 0, wind: 0, phase: 1.2 })

/** いつも同じ乱数の列。0〜1 */
function dice(seed: number) {
  let s = seed
  return () => (s = s * 16807 % 2147483647) / 2147483647
}

/** なめらかなむら */
function mottle() {
  const roll = dice(11)
  const grid = Array.from({ length: 4096 }, roll)
  const at = (x: number, y: number) => grid[(y & 63) * 64 + (x & 63)]
  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)]
    const [u, v] = [smooth(0, 1, x - i), smooth(0, 1, y - j)]
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  }
}

/** 0〜steps の点を結ぶ線の道筋 */
function trace(steps: number, at: (t: number) => [number, number]) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [x, y] = at(i / steps)
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(2)}`
  }).join('')
}

export class Yard {
  /** 電球の位置と明るさ。[x, y, 0〜1] の並び */
  readonly lamps = new Float32Array(MAX_BULBS * 3)

  private place: ClothPlace | null = null
  private bulbs: HTMLElement[] = []
  private pegs: HTMLElement[][] = []
  private skyKey = -1

  constructor(private stage: HTMLElement) {}

  private find<T extends Element = HTMLElement>(part: string) {
    return this.stage.querySelector<T>(`.hero-cloth__${part}`)
  }

  fit(place: ClothPlace) {
    this.place = place
    this.skyKey = -1
    this.paintClouds(place)
    this.paintStars(place)
    this.hangBulbs(place)
    this.hangRopes(place)
  }

  /** 空と札をこの姿にして、メニューの後ろが暗いかを返す */
  pose({ k, isNight, offset, lag, wind, phase }: Pose) {
    const { place } = this
    const isMoving = k < 1
    // 空。昼→夕焼け→夜。朝は逆に
    const night = isNight ? smooth(0.40, 0.74, k) : 1 - smooth(0.22, 0.58, k)
    const dusk = !isMoving ? 0 : isNight ? smooth(0.05, 0.36, k) * (1 - smooth(0.80, 1, k)) : smooth(0.04, 0.24, k) * (1 - smooth(0.52, 0.92, k))
    const isDim = (0.62 * (1 - dusk) + 0.345 * dusk) * (1 - night) + 0.05 * night < 0.47
    if (!place)
      return isDim
    if (this.skyKey !== night * 10 + dusk) {
      this.skyKey = night * 10 + dusk
      const shades = { night, dusk, stars: night ** 2, clouds: 0.85 - 0.74 * night - 0.34 * dusk * (1 - night) }
      for (const [part, opacity] of Object.entries(shades))
        this.find(part)!.style.opacity = `${opacity}`
    }

    // 電球は、夜の布が着くころに左から順にともる
    this.bulbs.forEach((bulb, i) => {
      const lit = isNight ? smooth(0, 0.035, k - 0.66 - i / this.bulbs.length * 0.28) : 1 - smooth(0, 0.05, k - 0.02)
      if (lit !== this.lamps[i * 3 + 2]) {
        this.lamps[i * 3 + 2] = lit
        bulb.style.setProperty('--lit', lit.toFixed(3))
      }
    })

    const span = place.w / (place.pegs - 1)
    this.pegs.forEach((set, sheet) => set.forEach((peg, i) => {
      const x = place.x + span * i + (i === 0 ? 5 : i === place.pegs - 1 ? -5 : 0) + offset - (sheet ? place.trip : 0)
      peg.style.transform = `translate(${x.toFixed(2)}px, ${ropeAt(place, x).toFixed(2)}px) rotate(${((i * 37 % 7) - 3) * 0.9}deg)`
      peg.style.visibility = x < -20 || x > place.width + 20 || (sheet && !isMoving) ? 'hidden' : ''
    }))

    const tilt = place.low ? 0 : -lag / place.h * 34
    const hang = (tag: HTMLElement | null, { x, drop }: Spot, rest: number, beat: number) => {
      if (!tag)
        return
      // 広い画面の札は、布と同じロープに留めてあるので一緒に流れ、反対側から戻ってくる
      const at = x + (place.low || !isMoving ? 0 : this.isGone(x, offset) ? offset - place.trip : offset)
      const y = place.low ? place.low + 3 * Math.sin(Math.PI * at / place.width) : ropeAt(place, at) + drop
      const turn = rest + tilt + wind * 3.2 * Math.sin(phase * 1.25 + beat)
      tag.style.transform = `translate(${at.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg)`
    }
    hang(this.find('get'), place.get, 0.8, 1.1)
    hang(this.find('flip'), place.flip, -1.1, 2.4)
    this.find<SVGPathElement>('twist')!.style.strokeDashoffset = `${-offset % 6.6}`
    return isDim
  }

  /** 切り替えの札の文字を替えてよいか。画面の外にいる間(狭い画面では途中)に替える */
  isPastFlip({ k, offset }: Pose) {
    return !this.place || k === 1 || (this.place.low ? k >= 0.5 : this.isGone(this.place.flip.x, offset))
  }

  /** x に留めた札が、右の端から出たか */
  private isGone(x: number, offset: number) {
    return offset >= this.place!.width - x + this.place!.tag / 2 + TAG_CLEAR
  }

  private paintClouds({ width, height }: ClothPlace) {
    const noise = mottle()
    const w = 260
    const small = layer(w, Math.round(w * Math.min(2, height / width)))
    const h = small.canvas.height
    const pixels = small.createImageData(w, h)
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const [x, y] = [i / 47, j / 17]
        const thick = noise(x, y) * 0.56 + noise(x * 2.1 + 9, y * 2.1) * 0.30 + noise(x * 4.3, y * 4.3 + 5) * 0.14
        pixels.data.set([255, 255, 255, smooth(0.50, 0.80, thick) * 205 * smooth(0, 0.25, j / h)], (j * w + i) * 4)
      }
    }
    small.putImageData(pixels, 0, 0)
    // 少しずつ広げて、なめらかにする
    const middle = layer(520, 520 * h / w)
    const clouds = this.find<HTMLCanvasElement>('clouds')!
    clouds.width = 1040
    clouds.height = Math.round(1040 * h / w)
    for (const [from, to] of [[small, middle], [middle, clouds.getContext('2d')!]]) {
      to.imageSmoothingQuality = 'high'
      to.globalAlpha = 0.34
      for (const [x, y] of [[-3, -1.5], [3, -1.5], [-3, 1.5], [3, 1.5]])
        to.drawImage(from.canvas, x - 5, y - 4, to.canvas.width + 10, to.canvas.height + 8)
    }
    release([small.canvas, middle.canvas])
    // 重ねた形に色を付ける
    const g = clouds.getContext('2d')!
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = readPaint('cloth', ['cloud']).cloud
    g.fillRect(0, 0, clouds.width, clouds.height)
  }

  private paintStars({ width, height, y: rope, isNarrow }: ClothPlace) {
    const canvas = this.find<HTMLCanvasElement>('stars')!
    const k = fineness()
    canvas.width = width * k
    canvas.height = height * k
    const g = canvas.getContext('2d')!
    g.scale(k, k)
    g.fillStyle = readPaint('cloth', ['star']).star
    const roll = dice(5)
    for (let i = 0; i < width * height / 8200; i++) {
      const v = roll()
      const x = roll() * width
      const y = roll() ** 1.5 * height * 0.86
      if (y < rope && x > width - (isNarrow ? 110 : 640))
        continue // メニューの文字のそばには置かない
      g.globalAlpha = (0.25 + v * 0.7) * (1 - v * 0.1)
      g.beginPath()
      g.arc(x, y, 0.45 + v ** 6 * 1.05, 0, 7)
      g.fill()
    }
  }

  private hangBulbs({ width: W, height: H, isNarrow, isShort }: ClothPlace) {
    const high = H * (isNarrow ? 0.70 : 0.47)
    const low = H - (isNarrow ? 40 : isShort ? 14 : 40)
    const line = (t: number) => high + (low - high) * (1 - Math.abs(t * 2 - 1) ** 2.4) - H * 0.05 * t
    const count = clamp(Math.round(W / 128), 5, MAX_BULBS)
    const spots = Array.from({ length: count }, (_, i) => (i + 0.5) / count)
    this.find('cord')!.setAttribute('d', trace(60, t => [t * W, line(t)]))
    this.find('caps')!.setAttribute('d', spots.map(t => `M${(t * W).toFixed(1)} ${line(t).toFixed(1)}v7`).join(''))
    this.lamps.fill(0)
    this.bulbs.forEach(bulb => bulb.remove())
    this.bulbs = spots.map((t, i) => {
      const [x, y] = [t * W, line(t) + 13]
      this.lamps.set([x, y, 0], i * 3)
      const bulb = document.createElement('i')
      bulb.className = 'hero-cloth__bulb'
      bulb.style.transform = `translate(${x}px, ${y}px)`
      return bulb
    })
    this.find('bulbs')!.append(...this.bulbs)
  }

  private hangRopes(place: ClothPlace) {
    const { width, y, sag, low, pegs } = place
    const rope = (sag: number) => trace(40, t => [t * width, 3 + sag * Math.sin(Math.PI * t)])
    for (const [part, top, d] of [['rope', y, rope(sag)], ['rope--low', low, low ? rope(3) : '']] as const) {
      const svg = this.find<SVGElement>(part)!
      svg.style.top = `${top - 3}px`
      svg.querySelectorAll('path').forEach(path => path.setAttribute('d', d))
    }
    this.pegs.flat().forEach(peg => peg.remove())
    this.pegs = [0, 1].map(() => Array.from({ length: pegs }, () => {
      const peg = document.createElement('i')
      peg.className = 'hero-cloth__peg'
      return peg
    }))
    this.find('pegs')!.append(...this.pegs.flat())
  }
}
