// 店構えの割り付け。寸法はすべて CSS の px
import type { Trade } from './hours'
import { isLatinName, pieces, split } from '../building/lettering'
import { clamp } from '../drawing'
import { lampArt, roomArt, svgOf } from './goods'

export const FONT = 'Zen Maru Gothic'

export interface Box { left: number, top: number, width: number, height: number }
type Style = Record<string, string>

const px = (value: number) => `${value.toFixed(1)}px`
export function boxStyle({ left, top, width, height }: Box): Style {
  return { left: px(left), top: px(top), width: px(width), height: px(height) }
}

/** 空と海の絵(2000×880)の縦横の比と、水平線の高さ */
const [SKY, HORIZON] = [0.44, 0.879]

/** 店構えの大枠。clear は透明ヘッダーの高さ(無ければ 0) */
export function frameOf(width: number, height: number, clear: number) {
  const tall = height > width * 1.05
  const low = !tall && height < 520
  const unit = tall ? clamp(width / 390, 0.8, 1.8) : clamp(Math.min(width / 1440, height / 900), 0.42, 1.9)
  /** 立て看板の大きさ。小さい画面でも読めるように、unit ほどは縮めない */
  const board = Math.max(unit, Math.min(0.64, height / 620))

  const head = clear ? clear + (low ? 2 : 6 * unit) : (tall ? 22 : low ? 16 : 34) * unit
  const ground = height * (tall ? 0.8 : low ? 0.82 : 0.785)
  const glass = { left: tall ? 14 : width * 0.042, top: head, width: tall ? width - 28 : width * 0.655, height: 0 }
  glass.height = Math.max(80, ground - glass.top - (tall ? 34 * unit : low ? 18 : 48 * unit))
  const door = { left: 0, top: 0, width: tall ? width * 0.405 : Math.min(width * 0.212, (ground - glass.top) * 0.56), height: ground - glass.top }
  if (tall)
    door.height *= 0.55
  door.top = ground - door.height
  door.left = tall ? width - 14 - door.width : glass.left + glass.width + (width * 0.962 - glass.left - glass.width - door.width) * 0.5 + 8 * unit
  /** 扉のガラス。扉の左上から数える */
  const pane = { left: door.width * 0.135, top: door.width * (tall ? 0.135 : 0.15), width: door.width * 0.73, height: door.height * (tall ? 0.7 : 0.765) }

  return {
    width,
    height,
    tall,
    low,
    unit,
    board,
    ground,
    glass,
    door,
    pane,
    /** 一言の字の大きさと、使える幅 */
    lead: { size: clamp((tall ? 14 : 22) * unit, 12.5, 40), room: glass.width * 0.92 },
  }
}
export type Frame = ReturnType<typeof frameOf>

// ===== 店名 =====

export interface Letter { text: string, x: number, y: number, angle: number }

/** 絵文字や結合文字を、途中で切らない */
function lettersOf(line: string) {
  if (!('Segmenter' in Intl))
    return [...line]
  return [...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(line)].map(({ segment }) => segment)
}

/** 「喫茶あおぞら」のひらがなは送りがなではなく、次の言葉とみる */
const wordsOf = (name: string) => pieces(name).flatMap(word => word.match(/^(\p{Script=Han}{2,})(\p{Script=Hiragana}{3,}\s*)$/u)?.slice(1) ?? [word])

/** ガラスに弓なりに書く店名。最大 most 行に分け、収まる中でいちばん大きく組める分け方を選ぶ */
function letter(g: CanvasRenderingContext2D, name: string, width: number, height: number, most: number) {
  const isLatin = isLatinName(name)
  const gap = isLatin ? 1.05 : 1.12
  const track = isLatin ? 0 : 0.03
  g.font = isLatin ? '400 100px Lobster, sans-serif' : `900 100px "${FONT}", sans-serif`
  const known = new Map<string, number>()
  const wideOf = (text: string) => {
    if (!known.has(text))
      known.set(text, g.measureText(text).width / 100 + track)
    return known.get(text)!
  }
  const widthOf = (line: string) => lettersOf(line.trim()).reduce((sum, text) => sum + wideOf(text), 0)

  const words = wordsOf(name)
  // 1字だけの行は作らない(約物は数えない)
  const lineWidth = (line: string) => !isLatin && [...line.replace(/[^\p{L}\p{N}]/gu, '')].length < 2 ? Infinity : widthOf(line)
  let best = { size: 0, bend: 0, width: 1, lines: [name] }
  for (let count = 1; count <= Math.min(most, words.length); count++) {
    const parts = count === 1 ? { width: widthOf(name), lines: [name.trim()] } : split(words, count, lineWidth)
    if (!parts || !parts.width)
      continue
    const bend = count === 1 ? 0.4 : 0.26
    // 弓なりにすると、両端がこの分だけ下がる
    const size = Math.min(width / parts.width, height / (count * gap + parts.width * bend / 8), width * 0.42)
    if (size > best.size * 1.05)
      best = { ...parts, size, bend }
  }

  const { lines, size } = best
  const letters: Letter[] = []
  let deepest = 0
  lines.forEach((line, row) => {
    const full = widthOf(line) * size
    const bend = best.bend * full / (best.width * size)
    const radius = full / (bend || 1)
    let at = -full / 2
    for (const text of lettersOf(line)) {
      const wide = wideOf(text) * size
      const angle = (at + wide / 2) / radius
      at += wide
      const [x, y] = [Math.sin(angle) * radius, (1 - Math.cos(angle)) * radius + row * gap * size]
      deepest = Math.max(deepest, y + size)
      if (text.trim())
        letters.push({ text, x, y, angle })
    }
  })
  return { letters, size, isLatin, wide: best.width * size, /** 両端の下がりまで */ high: deepest, /** 中ほどの字の下まで */ middle: ((lines.length - 1) * gap + 1) * size }
}

/**
 * 高さ high の字の、歩道への落ち方。字の下がガラスぎわに、上が手前に来て、手前ほど広がる。
 * 奥行きのある変形(matrix3d)は WebKit で遠近が消えることがあるので、字ごとに普通の変形へ直す
 */
function fall(high: number, { near, far, from, to, start, end }: { near: number, far: number, from: number, to: number, start: number, end: number }) {
  const h = (near / far - 1) / high
  const at = 1 + h * high
  const [b, e] = [(to * at - from) / high, (end * at - start) / high]
  return (x: number, y: number) => {
    const v = high - y
    const depth = 1 + h * v
    const [left, top] = [(near * x + b * v + from) / depth, (e * v + start) / depth]
    return { left, top, matrix: `matrix(${[near / depth, 0, (h * left - b) / depth, (h * top - e) / depth, left, top].map(n => +n.toFixed(4)).join(',')})` }
  }
}

// ===== 全体 =====

export interface Spec {
  frame: Frame
  name: string
  trade: Trade
  hasEmblem: boolean
  /** 一言の帯の大きさ。無ければ 0 */
  band: { width: number, height: number }
  g: CanvasRenderingContext2D
}

export function arrange({ frame, name, trade, hasEmblem, band, g }: Spec) {
  const { width, height, tall, low, unit, board, ground, glass, door, pane, lead } = frame
  const middle = glass.left + glass.width / 2

  // 店名の上は、明かりの札とガラスの印のために空ける
  const clear = low ? 40 : (tall ? 58 : 88) * unit
  const zone = tall
    ? { width: glass.width - 34, height: Math.max(40, door.top - glass.top - clear - band.height - 19 * unit) }
    : { width: glass.width * 0.84, height: glass.height * (low ? 0.42 : 0.36) }
  const text = letter(g, name, zone.width, zone.height, tall ? 3 : low ? 1 : 2)
  const nameTop = glass.top + clear + Math.max(0, (zone.height - text.high) / 2)
  // 一言は、弓なりの下のくぼみに収まる長さなら、上げて置く
  const bandTop = (band.width < text.wide * 0.55 ? text.middle : text.high) + (tall ? 11 : 13) * unit
  const painted = band.height ? Math.max(text.high, bandTop + band.height) : text.high

  // 印は店名の上。縦長と狭い横長では、明かりの札をよけて右に置く
  const mark = tall ? 46 * unit : Math.min(clear * 0.72, 70 * unit)
  const emblem = hasEmblem
    ? { left: glass.left + glass.width * (tall ? 0.74 : width < 640 ? 0.76 : 0.5) - mark / 2, top: (tall ? glass.top + 32 * unit : nameTop - clear * 0.4) - mark / 2, width: mark, height: mark }
    : null

  // ガラスに映る景色。水平線は、大きなガラスと扉で同じ高さにそろえる
  const mirror = (horizon: number, high: number, least: number, left: (wide: number) => number): Style => {
    const wide = Math.max(least, horizon / HORIZON / SKY, (high - horizon) / (1 - HORIZON) / SKY)
    return { '--sky-w': px(wide), '--sky-x': px(left(wide)), '--sky-y': px(horizon - wide * SKY * HORIZON) }
  }
  const sea = glass.height * 0.9
  const own = glass.top + sea - door.top - pane.top
  const paneSky = mirror(own, pane.height, 0, wide => pane.width * 0.5 - wide * 0.527)

  // 扉の札。夕日を隠さない高さに掛ける
  const tag = Math.min(door.width * (tall ? 0.86 : 0.78), pane.height * 0.58)
  const tagTop = Math.min(pane.height * 0.26, own - Number.parseFloat(paneSky['--sky-w']) * SKY * 0.125 - tag * 0.66)

  // 2人は歩道に立ち、ガラスのほうを向いている。昼も夜も同じ場所にいる
  const deep = height - ground
  const feet = ground + deep * (tall ? 0.05 : 0.24)
  const stand = (from: number) => {
    let high = Math.max(60, feet - nameTop - from - (low ? 4 : 26 * unit))
    if (tall)
      high = Math.min(high, (door.left - glass.left) / 0.66)
    const wide = high * 566 / 900
    return { left: tall ? (door.left - wide) / 2 : Math.min(glass.left + glass.width * 0.82 - wide / 2, door.left - 126 * board - wide), top: feet - high * 0.99, width: wide, height: high }
  }
  let pair = stand(text.high)
  // 頭に一言がかかるなら、一言の下に収まる背丈にする
  if (tall || middle + band.width / 2 > pair.left + pair.width * 0.2)
    pair = stand(painted)

  // 店の中。店の人は、2人のほうへ手を挙げる
  const scale = tall ? unit * 0.86 : glass.height / 584
  const lamps = (tall ? [[0.95, 18]] : [[0.4, 10], [0.64, 20], [0.88, 10]]).map(([x, drop]) => ({ left: x * glass.width, drop }))
  const inside = roomArt(trade, { width: glass.width, height: glass.height, scale, shelves: [-0.02, 1.02], ...(!tall && { counter: low ? [0.03, 0.4] : [0.1, 0.5], keeper: low ? 0.14 : 0.28 }) })
  const behind = roomArt(trade, { width: pane.width, height: glass.height, scale, shelves: [-0.1, 1.1] })

  // 歩道の目地。奥の1点へ集まる
  const far = -deep * 2.1
  const joints = Array.from({ length: 5 }, (_, i) => `M0 ${(((i + 1) / 5) ** 1.5 * deep).toFixed(1)}H${width}`)
    .concat(Array.from({ length: 27 }, (_, i) => {
      const x = (i - 13) * width * 0.11
      return `M${(middle + x).toFixed(1)} 0L${(middle + x * (deep - far) / -far).toFixed(1)} ${deep.toFixed(1)}`
    }))

  // 歩道に落ちる店名の影。縦長では、立て看板の右に収める
  const cast = tall
    ? { near: glass.width * 0.52 / text.wide, far: glass.width * 0.62 / text.wide, from: width * 0.655, to: width * 0.7 }
    : { near: 0.76, far: 0.85, from: glass.left + glass.width * 0.425, to: glass.left + glass.width * 0.41 }
  const land = fall(painted, { ...cast, start: deep * 0.1, end: Math.min(deep * 0.92, deep * 0.1 + painted * 1.05) })
  const notch = lead.size * 0.55
  const ribbon = [[-1, 0], [1, 0], [1, 0.5, -notch], [1, 1], [-1, 1], [-1, 0.5, notch]].map(([side, down, pull = 0]) => land(side * band.width / 2 + pull, bandTop + down * band.height))
  const wider = glass.width * (tall ? 0.04 : 0.08)

  return {
    glass: { ...boxStyle(glass), ...mirror(sea, glass.height, glass.width * 1.1, wide => -(wide - glass.width) * (tall ? 0.8 : 0.3)) },
    door: boxStyle(door),
    pane: { ...boxStyle(pane), ...paneSky },
    goods: svgOf(glass.width, glass.height, inside + lamps.map(({ left, drop }, i) => lampArt(left, drop, scale, i)).join('')),
    glows: lamps.map(({ left, drop }, i) => ({ '--i': String(i), 'left': px(left), 'top': px((drop + 32) * scale), 'width': px(478 * scale), 'height': px(405 * scale) })),
    behind: { art: svgOf(pane.width, glass.height, behind), style: { top: px(glass.top + glass.height - door.top - pane.top - glass.height), height: px(glass.height) } },
    front: tall ? null : boxStyle({ left: glass.left - 36 * unit, top: ground + deep * 0.13 - 191 * unit, width: 225 * unit, height: 191 * unit }),
    pair: boxStyle(pair),
    joints: { viewBox: `0 0 ${width} ${deep.toFixed(1)}`, d: joints.join('') },
    light: { clipPath: `polygon(${px(glass.left)} 0,${px(glass.left + glass.width)} 0,${px(glass.left + glass.width + wider)} 100%,${px(glass.left - wider)} 100%)` },
    isLatin: text.isLatin,
    size: px(text.size),
    name: { left: px(middle), top: px(nameTop) },
    letters: text.letters.map(({ text: mark, x, y, angle }) => ({
      text: mark,
      style: { transform: `translate(-50%,0) translate(${px(x)},${px(y)}) rotate(${angle.toFixed(4)}rad)` },
      shadow: { transform: `${land(x - Math.sin(angle) * text.size / 2, y + Math.cos(angle) * text.size / 2).matrix} rotate(${angle.toFixed(4)}rad) translate(-50%,-50%)` },
    })),
    ribbon: band.height ? { clipPath: `polygon(${ribbon.map(({ left, top }) => `${px(left)} ${px(top)}`).join(',')})` } : null,
    lead: { left: px(middle), top: px(nameTop + bandTop) },
    emblem: emblem && boxStyle(emblem),
    tag: { left: px(door.left + (door.width - tag) / 2), top: px(door.top + pane.top + tagTop), width: px(tag), fontSize: px(tag / 100) },
    vars: { '--ground': px(ground), '--frame': px((tall ? 7 : 10) * unit), '--glass-top': px(glass.top), '--glass-left': px(glass.left), '--door-left': px(door.left) } as Style,
  }
}
export type Place = ReturnType<typeof arrange>
