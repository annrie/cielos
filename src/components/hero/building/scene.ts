import type { Lettering } from './lettering'
import { compose } from './lettering'

/** ゴンドラが端から端まで動く秒数、いちばん遠い列が遅れる秒数、部屋ごとのばらつき、替わった瞬間に光る秒数 */
const RIDE = 2.7
const SPREAD = 1.15
const SCATTER = 0.26
const FLASH = 0.42
export const TURN_SECONDS = RIDE + SPREAD + SCATTER + FLASH
/** 看板や1階の窓など、画面全体の色を替える時刻 */
export const SWAP_AT = RIDE * 0.55

/** 部屋1つの、窓の数 */
const BAY = 3
const FLOOR = 4
/** 塗る点の数の上限。大きな画面では粗く描いて引き伸ばす */
const MAX_PIXELS = 9e6
/** 海の水平線の高さ。側面の線もここへ集まる */
const HORIZON = { wide: 0.855, tall: 0.82 }

/** 読めなかった絵は null。空は色だけで塗り、2人は出さない */
export interface Art {
  day: HTMLImageElement | null
  night: HTMLImageElement | null
  couple: HTMLImageElement | null
}

/** 部品の側で測った寸法。単位は CSS の px */
export interface Spec {
  width: number
  height: number
  tall: boolean // 縦長。屋上と空が見える
  scale: number // 1440×900 を 1 とした、文字とゴンドラの大きさ
  front: number // 建物の正面の幅
  lobby: number // 1階の看板の上端
  street: number // 歩道の上端
  clear: number // 上に重なるヘッダーの高さ
  menu: [number, number] | null // 正面に重なるメニューの左端と右端
  gondola: { left: number, width: number, height: number }
  name: string
}

interface Room {
  x: number
  y: number
  width: number
  height: number
  column: number
  floor: number
  isFree: boolean // 文字やメニューから離れていて、明かりを動かしてよい
  isWiped: boolean // 昼でも、ゴンドラがもうふいてあって夜が見えている
  down: number // 夜へ替わる秒
  up: number // 昼へ替わる秒
  glow: number
  want: number
}

interface Plan extends Spec {
  ratio: number
  roof: number
  paneWidth: number
  paneHeight: number
  columns: number
  rows: number
  bays: number
  side: number // 側面の幅
  horizon: number
  rest: number // 昼の、ゴンドラの床の下端
  foot: number // 夜の、同じ所
  crowd: number // 明かりのつく部屋の割合
  ink: Ink
  rooms: Room[]
}

/** 社名の濃さを、窓1枚ごとに並べたもの。画素を読めない環境では、窓1枚を1点にした絵で代える */
type Ink = { panes: Float32Array, stencil?: undefined } | { panes?: undefined, stencil: HTMLCanvasElement }

type Side = 'day' | 'night'
type Paint = Record<typeof COLOURS[number], string>
/** tokens.css の --hero-building-day-* / --hero-building-night-* の名前 */
const COLOURS = [
  'sky-top',
  'sky-bottom',
  'tint-top',
  'tint-bottom',
  'rim',
  'pane-1',
  'pane-2',
  'pane-3',
  'slat',
  'room',
  'resident',
  'flash',
  'frame',
  'side-near',
  'side-far',
  'side-line',
  'parapet',
  'rooftop',
  'beacon',
  'couple',
] as const

/** 0〜1 の、いつも同じ乱数 */
function chance(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const clamp = (v: number, low = 0, high = 1) => Math.max(low, Math.min(high, v))
function smooth(from: number, to: number, v: number) {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const ease = (p: number) => p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2
const unease = (v: number) => v < 0.5 ? Math.sqrt(v / 2) : 1 - Math.sqrt((1 - v) / 2)

function layer(width: number, height: number, willReadFrequently = false) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(width))
  canvas.height = Math.max(1, Math.ceil(height))
  return canvas.getContext('2d', { willReadFrequently })!
}

function readPaint(side: Side) {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(COLOURS.map(name => [name, style.getPropertyValue(`--hero-building-${side}-${name}`).trim()])) as Paint
}

/** 影絵を、昼と夜の色に塗る */
function tinted(image: HTMLImageElement, colour: string) {
  const g = layer(image.naturalWidth / 2, image.naturalHeight / 2)
  g.drawImage(image, 0, 0, g.canvas.width, g.canvas.height)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = colour
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  return g.canvas
}

export class BuildingScene {
  /** ゴンドラの床の下端 */
  gondola = 0
  private g: CanvasRenderingContext2D
  private paint: Record<Side, Paint>
  private rope: string
  private couple: Record<Side, HTMLCanvasElement> | null
  private plan: Plan | null = null
  private plates: Record<Side, HTMLCanvasElement> | null = null
  private isNight = false
  private seconds = Infinity // 替わり始めてからの秒数。止まっているときは Infinity
  private clock = 0

  constructor(private canvas: HTMLCanvasElement, private art: Art, private isCalm: () => boolean) {
    const g = canvas.getContext('2d')
    if (!g)
      throw new Error('canvas を使えません')
    this.g = g
    this.paint = { day: readPaint('day'), night: readPaint('night') }
    this.rope = getComputedStyle(document.documentElement).getPropertyValue('--hero-building-rope').trim()
    this.couple = art.couple && { day: tinted(art.couple, this.paint.day.couple), night: tinted(art.couple, this.paint.night.couple) }
  }

  /** 寸法から、窓の割り付けと社名の濃さを決め、昼と夜の正面を描いておく。実際に使った正面の幅を返す */
  arrange(spec: Spec) {
    const { width, height, tall, scale, lobby, clear, gondola } = spec
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (width * height)))
    const roof = tall ? Math.round(height * 0.135) : 0
    const rest = (tall ? roof + 8 : Math.max(clear * 0.95, 12)) + gondola.height
    const foot = lobby - 7 * scale
    const top = rest + 8 * scale
    const room = Math.max(40, foot - gondola.height - 2 * scale - top)

    // 窓1枚の大きさは、字の大きさから決める。漢字は1字に縦横26枚ほどあれば読める
    const pad = layer(1, 1)
    let lettering = compose(spec.name, pad, spec.front * (tall ? 0.93 : 0.915), room)
    let middle = [0.5, top + room / 2]
    if (!tall) {
      // 背の低い画面では、ゴンドラの右の空きに上から下まで使って組むほうが、ずっと大きくなる
      const left = gondola.left + gondola.width + 22 * scale
      const ceiling = Math.max(clear, 14 * scale)
      const beside = compose(spec.name, pad, spec.front - left - 22 * scale, lobby - ceiling - 14 * scale)
      if (beside.size > lettering.size * 1.35) {
        lettering = beside
        middle = [(left + spec.front - 22 * scale) / 2 / spec.front, (ceiling + lobby - 14 * scale) / 2]
      }
    }
    const pane = clamp(lettering.size / (lettering.isLatin ? 38 : 26), ratio > 1.5 ? 3.5 : 4, 13 * Math.max(1, scale))
    const paneWidth = Math.round(pane * ratio) / ratio
    const paneHeight = Math.round(pane * 1.15 * ratio) / ratio
    const bays = Math.max(1, Math.round(spec.front / paneWidth / BAY))
    const columns = bays * BAY
    const front = columns * paneWidth
    const rows = Math.ceil((lobby - roof) / paneHeight)

    const block = lettering.size * lettering.lead * lettering.lines.length
    const blockTop = middle[1] - block / 2
    const centre = front * middle[0]
    const { ink, wide } = this.trace(lettering, { columns, rows, paneWidth, paneHeight }, centre, blockTop - roof)
    const plan: Plan = {
      ...spec,
      ratio,
      roof,
      front,
      paneWidth,
      paneHeight,
      columns,
      rows,
      bays,
      side: Math.round(width * (tall ? 0.045 : 0.05)),
      horizon: height * (tall ? HORIZON.tall : HORIZON.wide),
      rest,
      foot,
      // 窓が細かい画面で、明かりがにぎやかになりすぎないようにする
      crowd: Math.min(0.15, 44 / (bays * Math.ceil(rows / FLOOR))),
      ink,
      rooms: [],
    }
    const quiet = [[centre - wide / 2 - paneWidth, blockTop - paneHeight, centre + wide / 2 + paneWidth, blockTop + block + paneHeight]]
    if (spec.menu)
      quiet.push([spec.menu[0], 0, spec.menu[1], clear])
    plan.rooms = this.furnish(plan, quiet)
    this.plan = plan
    this.canvas.width = Math.round(width * ratio)
    this.canvas.height = Math.round(height * ratio)
    this.releasePlates()
    this.plates = { day: this.drawPlate('day'), night: this.drawPlate('night') }
    return front
  }

  rest(isNight: boolean) {
    this.isNight = isNight
    this.seconds = Infinity
  }

  turn(seconds: number, toNight: boolean) {
    this.isNight = toNight
    this.seconds = seconds
  }

  /** 指した部屋が動く。昼はブラインドが下り、夜は明かりがつく */
  point(x: number, y: number) {
    const plan = this.plan
    if (!plan)
      return
    const column = Math.floor(x / (plan.paneWidth * BAY))
    const floor = Math.floor((y - plan.roof) / (plan.paneHeight * FLOOR))
    const room = column >= 0 && column < plan.bays && floor >= 0 ? plan.rooms[floor * plan.bays + column] : undefined
    if (room?.isFree)
      room.want = Math.max(room.want, 0.95)
  }

  dispose() {
    this.plan = null
    this.releasePlates()
    this.canvas.width = this.canvas.height = 0
  }

  /** Safari は使い終えた canvas の記憶域をすぐには返さないので、大きさを 0 にして手放す */
  private releasePlates() {
    for (const plate of Object.values(this.plates ?? {}))
      plate.width = plate.height = 0
    this.plates = null
  }

  // ===== 割り付け =====

  /** 社名を4倍の細かさで描いて、窓1枚ごとの濃さを取る */
  private trace({ lines, font, size, lead }: Lettering, grid: Pick<Plan, 'columns' | 'rows' | 'paneWidth' | 'paneHeight'>, centre: number, top: number): { ink: Ink, wide: number } {
    const { columns, rows, paneWidth, paneHeight } = grid
    const fine = 4
    const width = columns * fine
    const g = layer(width, rows * fine, true)
    // 指紋対策で、canvas の読み取りを無関係な値に差し替えるブラウザがある。何も描かずに読んで見分ける
    const isReadable = !g.getImageData(0, 0, 16, 16).data.some((v, i) => i % 4 === 3 && v > 7)

    g.scale(fine / paneWidth, fine / paneHeight)
    g.font = font.replace('100px', `${size}px`)
    g.textAlign = 'center'
    let wide = 0
    lines.forEach((line, i) => {
      const box = g.measureText(line)
      wide = Math.max(wide, box.width)
      g.fillText(line, centre, top + size * lead * (i + 0.5) + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
    })
    if (!isReadable) {
      const small = layer(columns, rows)
      small.imageSmoothingQuality = 'high'
      small.drawImage(g.canvas, 0, 0, columns, rows)
      return { ink: { stencil: small.canvas }, wide }
    }

    const { data } = g.getImageData(0, 0, width, rows * fine)
    const panes = new Float32Array(columns * rows).map((_, i) => {
      const x = i % columns * fine
      const y = Math.floor(i / columns) * fine
      let sum = 0
      for (let dy = 0; dy < fine; dy++) {
        for (let dx = 0; dx < fine; dx++)
          sum += data[((y + dy) * width + x + dx) * 4 + 3]
      }
      return smooth(0.16, 0.78, sum / (fine * fine * 255))
    })
    return { ink: { panes }, wide }
  }

  /** 部屋ごとに、ゴンドラが届いて入れ替わる時刻を決めておく。離れた列ほど遅れる */
  private furnish({ front, roof, lobby, paneWidth, paneHeight, bays, rows, rest, foot, gondola }: Plan, quiet: number[][]) {
    const width = paneWidth * BAY
    const height = paneHeight * FLOOR
    const middle = gondola.left + gondola.width / 2
    return Array.from({ length: bays * Math.ceil(rows / FLOOR) }, (_, i): Room => {
      const column = i % bays
      const floor = Math.floor(i / bays)
      const x = column * width
      const y = roof + floor * height
      const away = Math.abs(x + width / 2 - middle)
      const dice = chance(floor + 3, column + 7)
      const wait = away / front * SPREAD + dice * SCATTER
      const reach = (distance: number) => unease(clamp(distance / (foot - rest))) * RIDE + wait
      return {
        x,
        y,
        width,
        height: Math.min(height, lobby - y),
        column,
        floor,
        isFree: !quiet.some(([left, top, right, bottom]) => x + width > left && x < right && y + height > top && y < bottom),
        isWiped: y + height * 0.6 < rest && away < (rest - y - height * 0.5) * 1.5 + width * (1 + dice * 2),
        down: reach(y + height / 2 - rest),
        up: reach(foot - y - height / 2),
        glow: 0,
        want: 0,
      }
    })
  }

  // ===== 正面と側面 =====

  /** 窓・ブラインド・明かり・窓枠・側面を1枚に描く。ガラスの所は半透明で、下に空が映る */
  private drawPlate(side: Side) {
    const plan = this.plan!
    const { ratio, front, lobby, roof, paneWidth, paneHeight, columns, rows, rooms, crowd } = plan
    const paint = this.paint[side]
    const g = layer((front + plan.side + 2) * ratio, plan.height * ratio)
    g.scale(ratio, ratio)

    g.save()
    g.beginPath()
    g.rect(0, roof, front, lobby - roof)
    g.clip()
    const tint = g.createLinearGradient(0, roof, 0, lobby)
    tint.addColorStop(0, paint['tint-top'])
    tint.addColorStop(1, paint['tint-bottom'])
    g.fillStyle = tint
    g.fillRect(0, roof, front, lobby - roof)

    this.drawName(g, side)
    for (const room of rooms) {
      const dice = chance(room.floor + 21, room.column + 5)
      if (room.isFree && dice < crowd * (side === 'night' ? 1 : 0.85))
        this.drawRoom(g, room, side, side === 'night' ? 0.34 + chance(room.column, room.floor) * 0.3 : 0.42)
    }

    // 窓枠。部屋の境は太く、階の境はさらに太くする
    const gap = paneWidth * 0.13
    g.fillStyle = paint.frame
    for (let q = 0; q <= columns; q++) {
      const thick = gap * (q % BAY ? 1.3 : 2.2)
      g.fillRect(q * paneWidth - thick / 2, roof, thick, lobby - roof)
    }
    for (let r = 0; r <= rows; r++) {
      const thick = gap * (r % FLOOR ? 1.3 : 3.4)
      g.fillRect(0, roof + r * paneHeight - thick / 2, front, thick)
    }
    g.restore()

    this.drawFlank(g, side)
    if (plan.tall)
      this.drawRoof(g, side)
    return g.canvas
  }

  private drawName(g: CanvasRenderingContext2D, side: Side) {
    const { roof, paneWidth, paneHeight, columns, rows, ink } = this.plan!
    const paint = this.paint[side]
    if (ink.stencil) {
      const small = layer(columns, rows)
      small.drawImage(ink.stencil, 0, 0)
      small.globalCompositeOperation = 'source-in'
      small.fillStyle = paint['pane-1']
      small.fillRect(0, 0, columns, rows)
      g.imageSmoothingEnabled = false
      g.drawImage(small.canvas, 0, roof, columns * paneWidth, rows * paneHeight)
      g.imageSmoothingEnabled = true
      return
    }

    const { panes } = ink
    const shades = [paint['pane-1'], paint['pane-2'], paint['pane-3']]
    const gap = paneWidth * 0.13
    const width = paneWidth - gap * 2
    const height = paneHeight - gap * 2
    const near = (r: number, q: number) => {
      for (let y = Math.max(0, r - 1); y <= Math.min(rows - 1, r + 1); y++) {
        for (let x = Math.max(0, q - 1); x <= Math.min(columns - 1, q + 1); x++) {
          if (panes[y * columns + x] > 0.3)
            return true
        }
      }
      return false
    }
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < columns; q++) {
        const ink = panes[r * columns + q]
        const x = q * paneWidth + gap
        const y = roof + r * paneHeight + gap
        if (ink <= 0.04) {
          // 字のきわのガラスは少し暗くして、雲の前でも字の形を保つ
          if (near(r, q)) {
            g.fillStyle = paint.rim
            g.fillRect(x - gap, y - gap, paneWidth, paneHeight)
          }
          continue
        }
        g.fillStyle = shades[Math.floor(chance(r + 9, q) * 3)]
        if (side === 'night') {
          g.globalAlpha = 0.14 + 0.86 * ink
          g.fillRect(x, y, width, height)
          g.globalAlpha = 1
          continue
        }
        // ブラインドは上から、濃さの分だけ下りる
        const drop = Math.max(height * 0.2, height * ink)
        g.fillRect(x, y, width, drop)
        if (paneWidth > 6) {
          g.fillStyle = paint.slat
          for (let s = height * 0.3; s < drop - 1; s += height * 0.3)
            g.fillRect(x, y + s, width, 0.8)
        }
      }
    }
  }

  /** 人のいる部屋。夜は明かりと人影、昼は途中まで下ろしたブラインド */
  private drawRoom(g: CanvasRenderingContext2D, { x, y, width, height, column, floor }: Room, side: Side, alpha: number) {
    const { paneWidth, paneHeight } = this.plan!
    const paint = this.paint[side]
    g.globalAlpha = alpha
    g.fillStyle = paint.room
    if (side === 'day') {
      g.fillRect(x, y, width, Math.min(height, paneHeight * (1 + Math.floor(chance(column + 2, floor) * 3))))
    }
    else {
      g.fillRect(x, y, width, height)
      if (chance(floor, column + 40) > 0.45 && height > paneHeight * 3.9) {
        const headX = x + paneWidth * (0.9 + chance(column, floor + 9) * 1.2)
        const headY = y + paneHeight * 1.55
        g.globalAlpha = Math.min(1, alpha * 1.5)
        g.fillStyle = paint.resident
        g.beginPath()
        g.arc(headX, headY, paneWidth * 0.44, 0, 7)
        g.fill()
        // 肩から下。角丸の四角は、対応していないブラウザがあるので弧で描く
        const shoulder = paneWidth * 0.72
        const neck = headY + paneHeight * 0.55
        g.beginPath()
        g.arc(headX, neck + shoulder, shoulder, Math.PI, 0)
        g.lineTo(headX + shoulder, y + height)
        g.lineTo(headX - shoulder, y + height)
        g.fill()
      }
    }
    g.globalAlpha = 1
  }

  /** 側面。横の線は、水平線の高さへ集まる */
  private drawFlank(g: CanvasRenderingContext2D, side: Side) {
    const { front, lobby, roof, paneHeight, rows, side: depth, horizon, height, street, tall } = this.plan!
    const paint = this.paint[side]
    const far = (y: number) => horizon + (y - horizon) * 0.9
    const head = tall ? roof : -height * 0.2
    const back = front + depth

    const shade = g.createLinearGradient(front, 0, back, 0)
    shade.addColorStop(0, paint['side-near'])
    shade.addColorStop(1, paint['side-far'])
    g.fillStyle = shade
    g.beginPath()
    g.moveTo(front, head)
    g.lineTo(back, far(head))
    g.lineTo(back, far(street))
    g.lineTo(front, street + 2)
    g.fill()

    g.strokeStyle = paint['side-line']
    const line = (x1: number, y1: number, x2: number, y2: number, thick: number) => {
      g.lineWidth = thick
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
    }
    const first = tall ? 0 : -Math.ceil(height * 0.2 / paneHeight / FLOOR) * FLOOR
    for (let r = first; r <= rows && roof + r * paneHeight <= lobby; r++) {
      const y = roof + r * paneHeight
      line(front, y, back, far(y), r % FLOOR ? 0.5 : 1.3)
    }
    for (let i = 1; i < 6; i++) {
      const k = 1 - (1 - i / 6) ** 1.35
      const at = (y: number) => y + (far(y) - y) * k
      line(front + depth * k, at(head), front + depth * k, at(lobby), 0.7)
    }
  }

  /** 屋上の縁とアンテナ */
  private drawRoof(g: CanvasRenderingContext2D, side: Side) {
    const { front, roof, side: depth, horizon } = this.plan!
    const paint = this.paint[side]
    const far = (y: number) => horizon + (y - horizon) * 0.9
    g.fillStyle = paint.parapet
    g.beginPath()
    g.moveTo(0, roof - 7)
    g.lineTo(front, roof - 7)
    g.lineTo(front + depth, far(roof - 7))
    g.lineTo(front + depth, far(roof + 2))
    g.lineTo(front, roof + 2)
    g.lineTo(0, roof + 2)
    g.fill()

    const x = front * 0.8
    g.fillStyle = paint.rooftop
    g.fillRect(x - 17, roof - 27, 34, 20)
    g.fillRect(x - 1.5, roof - 62, 3, 40)
    g.fillRect(x - 9, roof - 53.5, 18, 3)
    g.fillRect(x - 6, roof - 45.5, 12, 3)
    g.fillStyle = paint.beacon
    g.beginPath()
    g.arc(x, roof - 64, 3.2, 0, 7)
    g.fill()
  }

  // ===== 1枚ずつの描画 =====

  private isRoomNight(room: Room) {
    return room.isWiped || (this.isNight ? this.seconds >= room.down : this.seconds < room.up)
  }

  /** 建物の外の空と海 */
  private drawOutside(side: Side) {
    const { width, height, front, side: depth, tall } = this.plan!
    const { g } = this
    const image = this.art[side]
    const left = tall ? 0 : front
    if (!image) {
      const sky = g.createLinearGradient(0, 0, 0, height)
      sky.addColorStop(0, this.paint[side]['sky-top'])
      sky.addColorStop(1, this.paint[side]['sky-bottom'])
      g.fillStyle = sky
      g.fillRect(left, 0, width - left, height)
      return
    }
    // 見せたいもの(昼は入道雲、夜は沈む日)を、建物に隠れない所へ合わせる
    const middle = (front + depth + width) / 2
    const [focus, at] = side === 'night'
      ? [0.527, tall ? width * 0.94 : middle + 6]
      : tall ? [0.752, width * 0.5] : [0.905, middle]
    const top = tall ? 0.12 : 0
    const tallness = tall ? 0.56 : 0.678
    const flat = tallness * image.naturalHeight / image.naturalWidth / height
    const wide = Math.min(1, (width - left) * flat)
    const from = clamp(focus - (at - left) * flat, 0, 1 - wide)
    g.drawImage(image, from * image.naturalWidth, top * image.naturalHeight, wide * image.naturalWidth, tallness * image.naturalHeight, left, 0, width - left, height)
  }

  /** ガラスに、向かいの空が左右逆に映る。絵の下半分には人がいるので使わない */
  private drawFacade(side: Side) {
    const { front, lobby, roof, ratio } = this.plan!
    const { g } = this
    const image = this.art[side]
    if (image) {
      const drift = this.isCalm() ? 0 : Math.sin(this.clock / 26) * 0.02
      const tallness = 0.44
      const wide = Math.min(0.5, front / (lobby - roof) * tallness * image.naturalHeight / image.naturalWidth)
      const from = (side === 'night' ? 0.7 : 0.73) - wide / 2 + drift
      g.save()
      g.translate(front, 0)
      g.scale(-1, 1)
      g.drawImage(image, from * image.naturalWidth, 0.04 * image.naturalHeight, wide * image.naturalWidth, tallness * image.naturalHeight, 0, roof, front, lobby - roof)
      g.restore()
    }
    const plate = this.plates![side]
    g.drawImage(plate, 0, 0, plate.width / ratio, plate.height / ratio)
  }

  private drawCouple(dusk: number) {
    if (!this.couple)
      return
    const { width, front, side, tall, scale, street } = this.plan!
    const { day, night } = this.couple
    const shore = front + side
    const tallness = tall ? 58 * Math.max(1, width / 400) : 92 * scale
    const wide = tallness * day.width / day.height
    // 横長では、右下の問い合わせボタンにかからない所に立たせる
    const x = (tall ? (shore + width) / 2 : Math.min(shore + (width - shore) * 0.43, width - 72 - wide / 2)) - wide / 2
    this.blend(dusk, side => this.g.drawImage(side === 'night' ? night : day, x, street - tallness, wide, tallness))
  }

  /** 昼の上に、夜を dusk の濃さで重ねる */
  private blend(dusk: number, draw: (side: Side) => void) {
    if (dusk < 1)
      draw('day')
    if (dusk > 0) {
      this.g.globalAlpha = dusk
      draw('night')
      this.g.globalAlpha = 1
    }
  }

  draw(elapsed: number) {
    const plan = this.plan
    if (!plan)
      return
    const { g } = this
    const { width, height, ratio, front, side, roof, tall, rooms, rest, foot } = plan
    this.clock += elapsed
    this.live(elapsed)

    const ride = ease(clamp(this.seconds / RIDE))
    this.gondola = this.isNight ? rest + (foot - rest) * ride : foot + (rest - foot) * ride
    const passed = smooth(0.12, 0.92, clamp(this.seconds / (RIDE + SPREAD + SCATTER)))
    const dusk = this.isNight ? passed : 1 - passed

    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.clearRect(0, 0, width, height)
    this.blend(dusk, side => this.drawOutside(side))
    this.drawCouple(dusk)

    const nights = rooms.filter(room => this.isRoomNight(room))
    if (nights.length === rooms.length && dusk === 1) {
      this.drawFacade('night')
    }
    else {
      this.drawFacade('day')
      g.save()
      g.beginPath()
      for (const room of nights)
        g.rect(room.x, room.y, room.width, room.height + 0.3)
      if (dusk > 0.5) {
        g.rect(front, 0, side + 2, height)
        if (tall)
          g.rect(0, 0, front, roof)
      }
      g.clip()
      this.drawFacade('night')
      g.restore()
    }

    for (const room of rooms) {
      this.drawFlash(room)
      if (room.glow > 0.01)
        this.drawGlow(room)
    }
    this.drawRopes(dusk)
  }

  /** 部屋が入れ替わった瞬間の光 */
  private drawFlash(room: Room) {
    const age = this.seconds - (this.isNight ? room.down : room.up)
    if (room.isWiped || age < 0 || age >= FLASH)
      return
    this.g.globalAlpha = 0.75 * (1 - age / FLASH) ** 2
    this.g.fillStyle = this.paint[this.isNight ? 'night' : 'day'].flash
    this.g.fillRect(room.x + 1, room.y + 1, room.width - 2, room.height - 2)
    this.g.globalAlpha = 1
  }

  private drawGlow(room: Room) {
    const { g } = this
    const { paneWidth, paneHeight } = this.plan!
    const gap = paneWidth * 0.14
    g.save()
    g.beginPath()
    for (let r = 0; r * paneHeight < room.height; r++) {
      for (let q = 0; q < BAY; q++)
        g.rect(room.x + q * paneWidth + gap, room.y + r * paneHeight + gap, paneWidth - gap * 2, Math.min(paneHeight, room.height - r * paneHeight) - gap * 2)
    }
    g.clip()
    this.drawRoom(g, room, this.isRoomNight(room) ? 'night' : 'day', room.glow * 0.8)
    g.restore()
  }

  /** ゴンドラを吊る綱。画面の外(縦長では屋上の腕)から下りる */
  private drawRopes(dusk: number) {
    const { g } = this
    const { tall, roof, scale, gondola: { left, width, height } } = this.plan!
    const ropes = [16, 234].map(x => left + width * x / 250)
    g.fillStyle = this.rope
    for (const x of ropes)
      g.fillRect(x - scale, tall ? roof - 14 : 0, scale * 2, this.gondola - height + 2 - (tall ? roof - 14 : 0))
    if (tall) {
      g.fillStyle = this.paint[dusk > 0.5 ? 'night' : 'day'].rooftop
      for (const x of ropes)
        g.fillRect(x - 4, roof - 18, 8, 16)
    }
  }

  /** ときどき、どこかの部屋の明かりやブラインドが動く */
  private live(elapsed: number) {
    const { rooms } = this.plan!
    if (Math.random() < elapsed / 0.9) {
      const room = rooms[Math.floor(Math.random() * rooms.length)]
      if (room.isFree)
        room.want = 2 + Math.random() * 2
    }
    for (const room of rooms) {
      if (room.want > 0) {
        room.glow = Math.min(1, room.glow + elapsed / 0.26)
        room.want -= elapsed
      }
      else if (room.glow > 0) {
        room.glow = Math.max(0, room.glow - elapsed / 0.9)
      }
    }
  }
}
