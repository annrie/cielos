import type { Departure } from './board'
import type { Flap, Kind, Side } from './flaps'
import type { CommonPaint, Paint, View } from './scenery'
import { coreName } from '../building/lettering'
import { clamp, readPaint, release, smooth, tinted, traceRounded } from '../drawing'
import { clip, lettersOf, pagesOf, spell } from './board'
import { FlapBoard } from './flaps'
import { COLOURS, COMMON, drawJet, drawView, JET, SKY } from './scenery'

export const FAMILY = 'Zen Kaku Gothic New'
/** 社名の太さ。英字だけの名前は、細く見えるので太くする */
export const weightOf = (name: string) => /^[\x20-\x7E\xA0-\xFF]+$/.test(name) ? '900' : '700'
/** 走り出して飛び去るまで、次の飛行機が入ってくるまでの間、入ってきて止まるまで(ms) */
const ROLL = 3100
const HOLD = 250
const ARRIVE = 1500
/** 塗る点の数の上限。大きな画面では粗く描いて引き伸ばす */
const MAX_PIXELS = 7e6
/** キャッチフレーズの字間(em)。HeroAirport.vue の指定と揃える */
const LEAD_SPACING = 0.06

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
  tall: boolean // 縦長
  low: boolean // 背の低い横長
  scale: number // 1440×900 を 1 とした大きさ
  clear: number // 上に重なるヘッダーの高さ
  name: string
  tagline: string
  callEms: number // 案内標識の文言の長さ。昼と夜の長いほう(emsOf)
  departures: Departure[]
}

interface Box { left: number, top: number, width: number, height: number }
/** 絵の上に重ねる、読み上げとリンクと文字の場所 */
export interface Place {
  lead: Box & { size: number, lines: number }
  rows: Box[]
  jet: Box
  sign: Box & { size: number, drop: number }
}

interface Row {
  title: Flap[]
  pages: string[][]
}

interface Plan extends View {
  low: boolean
  name: string
  margin: number
  head: number // 板の上端
  foot: number // 板の下端
  jet: number // 飛行機の幅
  rest: number // 止まっている飛行機の左端
  wheel: number // 車輪の下端
  bars: number[]
}

/** 2つの枠の重なりの広さ */
function overlap(a: Box, b: Box) {
  const wide = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)
  const high = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top)
  return Math.max(0, wide) * Math.max(0, high)
}

export class AirportScene {
  /** 昼と夜の境目の位置。飛行機の尾について動き、ここより左は、もう次の時間 */
  edge = Infinity
  private g: CanvasRenderingContext2D
  private paint: Record<Side, Paint>
  private common: CommonPaint
  private couple: Record<Side, HTMLCanvasElement> | null
  private board: FlapBoard
  private plan: Plan | null = null
  private views: Record<Side, HTMLCanvasElement> | null = null
  private jets: Record<Side, HTMLCanvasElement> | null = null
  private rows: Row[] = []
  private side: Side = 'day' // 飛んでいる間は、行き先の側
  private flight: number | null = null // 走り出してからの ms
  private opened = new Set<Kind>()
  private clock = '     '

  constructor(private canvas: HTMLCanvasElement, private art: Art, private isCalm: () => boolean) {
    const g = canvas.getContext('2d')
    if (!g)
      throw new Error('Could not get a 2D canvas context')
    this.g = g
    this.paint = { day: readPaint('airport-day', COLOURS), night: readPaint('airport-night', COLOURS) }
    this.common = readPaint('airport', COMMON)
    this.couple = art.couple && { day: tinted(art.couple, this.paint.day.people), night: tinted(art.couple, this.paint.night.people) }
    this.board = new FlapBoard(this.paint, this.common.fold, FAMILY)
  }

  get isFlying() {
    return this.flight !== null
  }

  // ===== 割り付け =====

  /** 寸法から、板のマスと景色の置き場所を決め、昼と夜の景色を描いておく */
  arrange(spec: Spec): Place {
    const { width: W, height: H, tall, low, scale: u, clear, name, departures } = spec
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (W * H)))
    const margin = tall ? 10 : Math.max(24, W * 0.033)
    const head = Math.max(clear, tall ? 12 : 22 * u)
    const pad = tall ? 9 : 22 * u
    const left = margin + pad
    const room = W - left * 2
    const side = this.side
    this.board.reset(ratio, name, weightOf(name))
    this.rows = []

    // 社名
    const nameGap = tall ? 4 : Math.max(3, 7 * u)
    const grid = spell(name, { room, height: H * (low ? 0.24 : tall ? 0.235 : 0.165), gap: nameGap, maxLines: low ? 1 : tall ? 4 : 2 })
    let y = head + pad
    for (const line of grid.lines) {
      for (let i = 0; i < grid.columns; i++) {
        this.board.add({
          x: left + i * (grid.width + nameGap),
          y,
          width: grid.width,
          height: grid.height,
          kind: 'name',
          size: grid.size,
          side,
          home: line[i] ?? ' ',
        }, this.opened.has('name'))
      }
      y += grid.height + nameGap
    }
    y += (tall ? 9 : 13 * u) - nameGap

    // 小さなマス。社名の幅にぴったり収まる大きさにする
    const gap = tall ? 2 : Math.max(2, 3 * u)
    const columns = tall
      ? Math.max(14, Math.floor((room + gap) / (19.4 * Math.max(1, u * 0.92))))
      : Math.floor((room + gap) / (29 * u + gap))
    const tile = (room - gap * (columns - 1)) / columns
    const high = tall ? tile * 1.32 : Math.max(24, 36 * u)
    const size = Math.min(tile * 0.84, high * 0.7)
    const add = (column: number, top: number, kind: Kind, home: string, height = high) => this.board.add({
      x: left + column * (tile + gap),
      y: top,
      width: tile,
      height,
      kind,
      size,
      side,
      home,
    }, this.opened.has(kind))

    // キャッチフレーズと時計。長いときは時計を出さずに、2行まで使う
    const clockHigh = tall ? high : high * 0.92
    const clockWide = 5 * (tile + gap) + gap * 3
    const least = tall ? 12 : 14
    const wanted = Math.max(least, tall ? 13.5 * u : 21 * u)
    this.g.font = `700 100px "${FAMILY}", sans-serif`
    const ems = this.g.measureText(spec.tagline).width / 100 + LEAD_SPACING * spec.tagline.length + 0.2
    const beside = Math.min(wanted, (room - clockWide) / ems)
    const isLong = beside < least
    const lines = isLong && ems * least > room ? 2 : 1
    const leadHigh = Math.max(clockHigh, lines * least * 1.35)
    if (!isLong)
      lettersOf(this.clock).forEach((letter, i) => add(columns - 5 + i, y, 'clock', letter, clockHigh))
    const lead = {
      left,
      top: y,
      width: isLong ? room : room - clockWide,
      height: leadHigh,
      size: isLong ? least : beside,
      lines,
    }
    y += leadHigh + (tall ? 7 : 9 * u)

    // お知らせ。背の低い画面では行を減らす
    const rowHigh = tall ? high * 2 + 5 : high
    const step = Math.max(rowHigh + (tall ? 8 : 6 * u), tall ? 44 : low ? 32 : 0)
    const most = Math.max(1, Math.floor((H * (low ? 0.6 : 0.56) - y - pad) / step))
    const shown = departures.slice(0, most)
    // 分類の欄は4マス。長い名前があるときだけ、横長で7マス、縦長で8マスまで広げる
    const longest = Math.max(0, ...shown.map(({ kind }) => lettersOf(kind).length))
    const kinds = longest ? clamp(longest, 4, tall ? 8 : 7) : 0
    const rows = shown.map((departure, i): Box => {
      const top = y + i * step
      const [from, to] = tall ? [0, columns] : [6, kinds ? columns - kinds - 1 : columns]
      const slot = lettersOf(departure.slot)
      for (let c = 0; c < 5; c++)
        add(c, top, 'row', slot[c] ?? ' ')
      const kind = clip(departure.kind, kinds)
      for (let c = 0; c < kinds; c++)
        add((tall ? 6 : columns - kinds) + c, top, 'mark', kind[c] ?? ' ')
      const pages = pagesOf(departure.title, to - from)
      const title = Array.from({ length: to - from }, (_, c) => add(from + c, tall ? top + high + 3 : top, 'row', pages[0][c] ?? ' '))
      this.rows.push({ title, pages })
      return { left: left - 4, top: top - (step - rowHigh) / 2, width: room + 8, height: step }
    })
    const foot = (shown.length ? y + shown.length * step - (step - rowHigh) : y - (tall ? 7 : 9 * u)) + pad

    // 景色。水平線は板の下に置き、絵は建物が隠れない所へ寄せる
    const horizon = Math.max(foot + (low ? 30 : 60), H * (low ? 0.69 : tall ? 0.715 : 0.705))
    const sill = Math.max(H * (tall ? 0.878 : low ? 0.85 : 0.868), horizon + 40)
    const depth = sill - horizon
    const zoom = Math.max(W / SKY.width, horizon / (SKY.horizon * SKY.height), (horizon + depth * 0.3) / SKY.height)
    const sky = { width: SKY.width * zoom, height: SKY.height * zoom }
    const jet = tall ? Math.min(W * 0.84, 420) : Math.max(230, Math.min(W * 0.4, depth * 4.4, 760 * u))
    const rest = W * (tall ? 0.03 : 0.04)
    const wheel = horizon + depth * 0.74
    // 沈む日を、縦長では左寄りに、横長では飛行機の右に見せる
    const sunAt = tall ? W * 0.27 : rest + jet + 90 * u
    const x = Math.max(W - sky.width, Math.min(0, sunAt - SKY.sun * sky.width))

    const jetHigh = jet * JET.wheels / JET.width
    const posts = tall ? 2 : 5
    const bars = Array.from({ length: posts - 1 }, (_, i) => (i + 1) * W / posts)

    const plan: Plan = {
      width: W,
      height: H,
      ratio,
      scale: u,
      tall,
      low,
      name,
      margin,
      head,
      foot,
      horizon,
      sill,
      posts,
      sky: { ...sky, x, y: horizon - SKY.horizon * sky.height },
      jet,
      rest,
      wheel,
      bars,
    }
    this.plan = plan
    this.canvas.width = Math.round(W * ratio)
    this.canvas.height = Math.round(H * ratio)
    this.releasePlates()
    this.paintPlates(plan)
    const place = { left: rest, top: wheel - jetHigh, width: jet, height: jetHigh }
    return { lead, rows, jet: place, sign: this.hangSign(plan, place, spec.callEms) }
  }

  /** 案内標識を板から吊るす所。飛行機と2人になるべくかからない窓を選ぶ */
  private hangSign({ width: W, scale: u, tall, low, foot, posts }: Plan, jet: Box, ems: number) {
    const size = tall ? clamp(16 * u, 15, 22) : clamp(21 * u, 15, 34)
    const drop = low ? 8 : tall ? 12 : Math.max(12, 24 * u)
    const width = (ems * 1.06 + 3.9) * size
    const height = Math.max(44, size * 2.5)
    const people = this.people()
    const nose = jet.left + jet.width
    // 尾翼は機体より高いので、分けて避ける
    const obstacles: Box[] = [
      { ...jet, width: jet.width * 0.23 },
      { ...jet, top: jet.top + jet.height * 0.45, height: jet.height * 0.55 },
      ...people ? [people] : [],
    ]
    const centres = [
      ...tall ? [W / 4, jet.left + jet.width * 0.25 + width / 2] : [W * 1.5 / posts],
      (nose + (people?.left ?? W)) / 2,
    ]
    const spots = centres.map((centre): Box => ({ left: clamp(centre - width / 2, 12, W - width - 12), top: foot + drop, width, height }))
    const costs = spots.map(spot => obstacles.reduce((sum, box) => sum + overlap(spot, box), 0))
    return { ...spots[costs.indexOf(Math.min(...costs))], size, drop }
  }

  /** 窓辺の2人の場所。右下の問い合わせボタンの分を空けて立つ */
  private people(): Box | null {
    if (!this.couple)
      return null
    const { width: W, height: H, scale, tall, low } = this.plan!
    const image = this.couple.day
    const height = tall ? 180 * scale : low ? H * 0.56 : Math.min(500 * scale, H * 0.56)
    const width = height * image.width / image.height
    return {
      left: tall ? W - width - 70 : Math.min(W * 0.7, W - width - 96 * height / 560 - 80),
      top: H - height * (tall ? 0.72 : 0.7),
      width,
      height,
    }
  }

  /** 昼と夜の景色と飛行機を描いておく。景色は、少し粗くても見分けがつかない */
  private paintPlates(plan: Plan) {
    const { paint, common, art } = this
    const view = { ...plan, ratio: Math.min(plan.ratio, 1.6) }
    const initial = lettersOf(coreName(plan.name))[0]
    const jet = (side: Side) => drawJet(plan.jet, plan.ratio, initial, FAMILY, paint[side], common)
    this.views = {
      day: drawView(view, 'day', paint.day, common, art.day),
      night: drawView(view, 'night', paint.night, common, art.night),
    }
    this.jets = { day: jet('day'), night: jet('night') }
  }

  private releasePlates() {
    release([...Object.values(this.views ?? {}), ...Object.values(this.jets ?? {})])
    this.views = this.jets = null
  }

  dispose() {
    this.plan = null
    this.releasePlates()
    this.board.forget()
    this.canvas.width = this.canvas.height = 0
  }

  // ===== 進める =====

  /** 動きの途中を飛ばして、昼か夜に落ち着かせる */
  rest(isNight: boolean) {
    this.side = isNight ? 'night' : 'day'
    this.flight = null
    this.edge = Infinity
    this.board.settle(this.side)
  }

  depart(toNight: boolean) {
    this.board.settle(this.side)
    this.side = toNight ? 'night' : 'day'
    this.flight = 0
  }

  /** 時間を進める。まだ動いているものがあれば true */
  step(ms: number) {
    const isFlipping = this.board.step(ms)
    if (this.flight === null || !this.plan)
      return isFlipping
    this.flight += ms
    const { flaps } = this.board
    const tail = this.flight < ROLL ? this.course().x + this.plan.jet * 0.03 : Infinity
    for (const flap of flaps) {
      if (!flap.isPassed && tail > flap.x + flap.width / 2) {
        flap.isPassed = true
        this.board.flip(flap, this.side, this.flight < ROLL ? Math.random() * 90 : 0)
      }
    }
    if (this.flight >= ROLL + HOLD + ARRIVE && !this.board.isMoving)
      this.rest(this.side === 'night')
    return true
  }

  /** 字の落ち着く先を替えて、めくる。尾がまだ通っていない所は、通ったときに一緒にめくれる */
  private show(flap: Flap, want: string, wait = 0, turns?: number) {
    if (flap.want === want)
      return
    flap.want = want
    if (this.isFlying && !flap.isPassed)
      return
    if (this.isCalm()) {
      flap.text = want
      flap.isDirty = true
    }
    else {
      this.board.flip(flap, this.side, wait, turns)
    }
  }

  /** 書体の届いた字から、左からそろえて出す */
  open(...kinds: Kind[]) {
    const { width } = this.plan!
    this.board.forget()
    for (const kind of kinds)
      this.opened.add(kind)
    for (const flap of this.board.flaps) {
      if (kinds.includes(flap.kind))
        this.show(flap, flap.home, 200 + flap.x / width * 500 + Math.random() * 120)
    }
  }

  /** 題の長いお知らせを、page ページめまでめくる */
  leaf(index: number, page: number) {
    const row = this.rows[index]
    if (!row || !this.opened.has('row'))
      return
    const tiles = row.pages[page % row.pages.length]
    row.title.forEach((flap, i) => this.show(flap, tiles[i] ?? ' ', i * 14, 2))
  }

  hasMore(index: number) {
    return (this.rows[index]?.pages.length ?? 0) > 1
  }

  setClock(time: string) {
    if (time === this.clock)
      return false
    this.clock = time
    const letters = lettersOf(time)
    this.board.flaps.filter(({ kind }) => kind === 'clock').forEach((flap, i) => {
      flap.home = letters[i]
      if (this.opened.has('clock'))
        this.show(flap, letters[i])
    })
    return true
  }

  /** 走り出してからの、機体の位置・高さ・傾き */
  private course() {
    const { width, jet, rest, horizon, wheel, foot } = this.plan!
    const p = (this.flight ?? 0) / ROLL
    const climb = clamp((p - 0.52) / 0.48)
    return {
      x: rest + (width + jet * 0.35 - rest) * p ** 2.3,
      lift: climb ** 1.7 * (wheel - (foot + horizon) / 2 + jet * 0.1),
      nose: -smooth(0.46, 0.66, p) * 0.2,
    }
  }

  // ===== 描く =====

  /** isWhole が false なら、めくれているマスだけを描き直す */
  draw(isWhole = true) {
    const { plan, views, g, flight, side } = this
    if (!plan || !views)
      return
    const { width: W, height: H, ratio, scale, jet, rest } = plan
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    if (!isWhole && flight === null) {
      g.fillStyle = this.paint[side].frame
      for (const flap of this.board.flaps) {
        if (!flap.isDirty)
          continue
        // マスの縁は画素の途中にかかるので、1px 広く消す(となりのマスとは 2px 以上離れている)
        g.fillRect(flap.x - 1, flap.y - 1, flap.width + 2, flap.height + 2)
        this.board.draw(g, flap)
        g.fillStyle = this.paint[side].frame
      }
      return
    }

    const old: Side = flight === null ? side : side === 'night' ? 'day' : 'night'
    const isLeaving = flight !== null && flight < ROLL
    let edge = Infinity
    // 背景は、見えるところだけを写す。大きな画面で2枚とも全面に描くと、毎コマの描画が間に合わない
    const drawView = (from: Side, start: number, end: number) => {
      const view = views[from]
      // 背景の絵は、画面より粗い画素で用意してあることがある
      const fine = view.width / W
      const x = clamp(Math.floor(start * fine), 0, view.width)
      const wide = clamp(Math.ceil(end * fine), 0, view.width) - x
      if (wide > 0)
        g.drawImage(view, x, 0, wide, view.height, x / fine, 0, wide / fine, H)
    }
    if (!isLeaving) {
      drawView(side, 0, W)
    }
    else {
      // 尾より右は、まだ前の時間。境目は、速くなるほど後ろへ傾く
      const p = flight / ROLL
      const course = this.course()
      edge = course.x + jet * 0.03 - (1 - smooth(0, 0.22, p)) * jet * 0.2
      const lean = smooth(0.1, 0.7, p) * W * 0.16
      const [top, low] = [edge - lean, edge + lean * 0.22]
      drawView(side, 0, low + 2)
      g.save()
      g.beginPath()
      g.moveTo(top, 0)
      g.lineTo(W + 1, 0)
      g.lineTo(W + 1, H)
      g.lineTo(low, H)
      g.clip()
      drawView(old, top - 2, W)
      g.restore()
      g.strokeStyle = this.common.seam
      g.lineWidth = Math.max(2, 3 * scale)
      g.beginPath()
      g.moveTo(top, 0)
      g.lineTo(low, H)
      g.stroke()
      this.drawPlane(old, course)
    }
    if (flight === null) {
      this.drawPlane(side, { x: rest, lift: 0, nose: 0 })
    }
    else if (flight > ROLL + HOLD) {
      const slow = 1 - (1 - clamp((flight - ROLL - HOLD) / ARRIVE)) ** 3
      const from = -jet * 1.05
      this.drawPlane(side, { x: from + (rest - from) * slow, lift: 0, nose: 0 })
    }
    this.edge = edge
    this.drawBars(edge, old)
    this.drawPeople(isLeaving && edge < W * 0.85 ? old : side)
    this.drawBoard(edge, old)
  }

  private drawPlane(side: Side, { x, lift, nose }: { x: number, lift: number, nose: number }) {
    const { g } = this
    const { jet, wheel } = this.plan!
    const high = jet * JET.height / JET.width
    // 滑走路に落ちる影は、離れるほど薄くなる
    g.fillStyle = `rgb(${this.common.under} / ${(0.26 * clamp(1 - lift / 90)).toFixed(3)})`
    g.beginPath()
    g.ellipse(x + jet * 0.5, wheel + 1, jet * 0.42, Math.max(2, jet * 0.012), 0, 0, 7)
    g.fill()
    g.save()
    g.translate(x + jet * 0.46, wheel - jet * JET.wheels / JET.width - lift + high * 0.85)
    g.rotate(nose)
    g.drawImage(this.jets![side], -jet * 0.46, -high * 0.85, jet, high)
    g.restore()
  }

  /** 窓の桟。飛行機の手前に来る */
  private drawBars(edge: number, old: Side) {
    const { g, paint, side } = this
    const { width, scale, sill, bars } = this.plan!
    const bar = Math.max(3, 7 * scale)
    for (const x of bars) {
      g.fillStyle = paint[x > edge ? old : side].bar
      g.fillRect(x - bar / 2, 0, bar, sill)
    }
    g.fillStyle = paint[side].bar
    g.fillRect(0, sill - bar, width, bar * 1.5)
    if (edge < width) {
      g.fillStyle = paint[old].bar
      g.fillRect(Math.max(0, edge), sill - bar, width, bar * 1.5)
    }
  }

  /** 窓辺の2人と旅行かばん。縦長では、かばんは描かない */
  private drawPeople(side: Side) {
    const { g, couple } = this
    const place = this.people()
    if (!couple || !place)
      return
    const { left: x, top: y, width: wide, height: high } = place
    const k = high / 560
    g.drawImage(couple[side], x, y, wide, high)
    if (this.plan!.tall)
      return
    const [bag, top] = [x + wide + 14 * k, y + high * 0.515]
    g.fillStyle = this.paint[side].people
    g.fillRect(bag + 14 * k, top, 5 * k, 74 * k)
    g.fillRect(bag + 57 * k, top, 5 * k, 74 * k)
    traceRounded(g, bag + 10 * k, top - 6 * k, 56 * k, 13 * k, 6 * k)
    g.fill()
    traceRounded(g, bag - 6 * k, top + 62 * k, 88 * k, 170 * k, 12 * k)
    g.fill()
  }

  private drawBoard(edge: number, old: Side) {
    const { g, side } = this
    const { width, margin, head, foot, scale, tall } = this.plan!
    const radius = tall ? 6 : 10 * scale
    const wide = width - margin * 2
    const high = foot - head
    g.fillStyle = this.common.hang
    traceRounded(g, margin + 4 * scale, head + 10 * scale, wide - 8 * scale, high, radius)
    g.fill()
    const panel = (paint: Paint) => {
      g.fillStyle = paint.edge
      traceRounded(g, margin, head, wide, high, radius)
      g.fill()
      g.fillStyle = paint.frame
      traceRounded(g, margin, head, wide, high - 4 * scale, radius)
      g.fill()
    }
    panel(this.paint[side])
    if (edge < width - margin) {
      g.save()
      g.beginPath()
      g.rect(edge, head - 1, width, high + 2)
      g.clip()
      panel(this.paint[old])
      g.restore()
    }
    for (const flap of this.board.flaps)
      this.board.draw(g, flap)
  }
}
