import type { Shapes } from './outline'
import type { Spot } from './pressure'
import { outline } from './outline'
import OutlineWorker from './outline.worker?worker&inline'
import { bend, pressure } from './pressure'
import { FRAGMENT, VERTEX } from './shader'

/** 前線が画面を横切る秒数と、次の前線が端に現れる秒数 */
const SWEEP = 3.3
const ENTER = 1.1
export const TURN_SECONDS = SWEEP + ENTER
/** 前線が半分ほど通り、キャッチフレーズなど画面全体の色を替える時刻 */
export const SWAP_AT = SWEEP * 0.55

/** 2人の影絵(sand-couple.webp)の縦横比 */
const COUPLE_RATIO = 566 / 900
/** 距離を測る絵の高さ。細かくしても見た目は変わらず、計算だけが延びる */
const FIELD_HEIGHT = 600
/** 塗る点の数の上限。2560×1440 までは等倍以上で描き、それより大きな画面では粗く描いて引き伸ばす */
const MAX_PIXELS = 3.7e6

/** 器の大きさから決まる置き場所。ことわりがなければ、長さの単位は unit、原点は器の中央、y は下向き */
export interface Place {
  width: number // CSS の px
  height: number
  tall: boolean // 縦長。前線は下から上へ通る
  unit: number // 1 にあたる CSS の px
  half: number // 前線が進む向きの、器の半分
  wide: number // 前線に沿った向きの、器の半分
  rest: number // ふだん前線がいる所
  shore: number // 縦長で、前線の左端が下から何 px にあるか
  coupleAt: [number, number]
  coupleSize: [number, number]
  sunDay: Spot
  sunEvening: Spot
}

export function placeOf(width: number, height: number): Place {
  const tall = height >= width
  const unit = tall ? Math.min(height, width * 1.35) : height
  const half = (tall ? height : width) / unit / 2
  const wide = (tall ? width : height) / unit / 2
  const rest = half - (tall ? 0.155 : 0.15)

  const couple = tall ? Math.min(height * 0.275, width * 0.66) : Math.min(height * 0.4, width * 0.28)
  const foot = tall ? height * 0.815 : height * 0.945
  // 横長では、前線がいちばん手前に来る足元で、2人にかからない所に立たせる
  const x = tall ? width * 0.765 : Math.min(width * 0.765, width - height * 0.262 - couple * COUPLE_RATIO / 2)
  const at = (px: number, py: number): [number, number] => [(px - width / 2) / unit, (py - height / 2) / unit]
  return {
    width,
    height,
    tall,
    unit,
    half,
    wide,
    rest,
    shore: (half - rest - bend(-wide)) * unit,
    coupleAt: at(x, foot - couple / 2),
    coupleSize: [couple * COUPLE_RATIO / unit, couple / unit],
    sunDay: [...at(tall ? width * 0.3 : x + height * 0.032, foot - couple * (tall ? 0.89 : 1.4)), couple * (tall ? 0.2 : 0.235) / unit],
    sunEvening: [...at(x, foot - couple * 0.66), couple * 0.46 / unit],
  }
}

/** 前線の形。通り過ぎるときも形は変わらないので、中央にいるときの姿を1度だけ作り、ずらして使う */
export function frontOf({ width, height, tall, unit, wide }: Place) {
  const points: [number, number][] = []
  for (let a = -wide - 0.1; a <= wide + 0.1; a += 0.01) {
    points.push(tall
      ? [a * unit + width / 2, bend(a) * unit + height / 2]
      : [bend(a) * unit + width / 2, -a * unit + height / 2])
  }
  const line = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

  // 停滞前線の描き方: 三角と半円を、線の両側に互い違いに付ける
  const every = 10
  const base = 6
  const side = tall ? 0.8 : -0.8
  let signs = ''
  for (let i = 5, isRound = false; i + base < points.length; i += every, isRound = !isRound) {
    const [ax, ay] = points[i]
    const [bx, by] = points[i + base]
    const [dx, dy] = [bx - ax, by - ay]
    const r = Math.hypot(dx, dy) / 2
    signs += isRound
      ? `M${ax} ${ay}A${r} ${r} 0 0 ${tall ? 0 : 1} ${bx} ${by}Z`
      : `M${ax} ${ay}L${(ax + bx) / 2 + dy * side} ${(ay + by) / 2 - dx * side}L${bx} ${by}Z`
  }

  // 前線の向こう側。WebGL が使えないとき、次の時間の空の色を塗る
  const far = Math.max(width, height) * 2
  const beyond = `${line}${tall ? `V${far}H${-far}Z` : `H${far}V${far}Z`}`
  return { line, signs, beyond, thick: Math.max(4, unit * 0.0075) }
}

/** 題字の置き場所(CSS の px、左上が原点)。y は文字の並び線 */
export interface Lettering {
  text: string
  font: string
  size: number
  x: number
  y: number
}

/** 気圧の数字。x・y は CSS の px、turn は度 */
export interface Reading {
  x: number
  y: number
  turn: number
  hpa: number
}

/** 数字を置かない範囲。[左, 上, 右, 下](CSS の px) */
export type Area = [number, number, number, number]

/** 1つの大きさに合わせて作った、距離の地図 */
export interface Chart {
  place: Place
  columns: number
  rows: number
  field: Float32Array
}

/** 計算は 0.1〜0.4 秒かかるので、画面を止めないよう裏で行う。裏が使えない環境ではその場で行う */
async function measure(shapes: Shapes) {
  let worker: Worker | null = null
  try {
    worker = new OutlineWorker()
    return await new Promise<Float32Array>((done, fail) => {
      worker!.onmessage = ({ data }: MessageEvent<Float32Array>) => done(data)
      worker!.onerror = event => fail(new Error(event.message || 'The worker failed'))
      worker!.postMessage(shapes)
    })
  }
  catch (error) {
    console.warn('[HeroWeather] Drawing the isobars on the main thread:', error)
    return outline(shapes)
  }
  finally {
    worker?.terminate()
  }
}

/** 題字と2人の形から、縁までの距離の地図を作る */
export async function survey(place: Place, letters: Lettering, couple: HTMLImageElement): Promise<Chart> {
  const { width: W, height: H, unit } = place
  const scale = FIELD_HEIGHT / Math.max(H, W * 0.62)
  const width = Math.round(W * scale)
  const height = Math.round(H * scale)
  const pad = document.createElement('canvas')
  pad.width = width
  pad.height = height
  const g = pad.getContext('2d', { willReadFrequently: true })!
  const read = () => {
    const { data } = g.getImageData(0, 0, width, height)
    return new Uint8Array(width * height).map((_, i) => data[i * 4 + 3])
  }

  // 指紋対策で、canvas の読み取りを無関係な値に差し替えるブラウザがある。何も描かずに読んで見分ける
  if (read().some(a => a > 7))
    throw new Error('Could not read the canvas pixels')

  g.font = `400 ${letters.size * scale}px ${letters.font}`
  g.fillText(letters.text, letters.x * scale, letters.y * scale)
  const word = read()

  g.clearRect(0, 0, width, height)
  const [w, h] = place.coupleSize.map(v => v * unit * scale)
  g.drawImage(couple, (place.coupleAt[0] * unit + W / 2) * scale - w / 2, (place.coupleAt[1] * unit + H / 2) * scale - h / 2, w, h)
  const pair = read()

  const field = await measure({ width, height, word, pair })
  for (let i = 0; i < field.length; i++)
    field[i] /= scale * unit
  return { place, columns: width, rows: height, field }
}

// 数字を探す道すじ。題字の外へ向かう線で、画面に対する割合 [始め x, y, 終わり x, y]
const PATHS = [[0.3, 0.36, 0.02, 0.22], [0.44, 0.5, 0.5, 0.99], [0.2, 0.5, 0.13, 0.99], [0.6, 0.42, 0.7, 0.16], [0.62, 0.45, 0.66, 0.99]]
const TALL_PATHS = [[0.5, 0.3, 0.03, 0.58], [0.3, 0.3, 0.34, 0.8], [0.5, 0.2, 0.97, 0.42]]

const NOWHERE = 9

/** シェーダーの uDay・uEvening に渡す順。tokens.css の --hero-weather-day-* / --hero-weather-evening-* の名前 */
const COLOURS = [...Array.from({ length: 8 }, (_, i) => `band-${i + 1}`), 'line', 'sun', 'title', 'couple']

/** 色の書き方(#・rgb・oklch など)を問わないよう、1点ずつ塗って読み取る */
function coloursOf(el: HTMLElement, side: 'day' | 'evening') {
  const style = getComputedStyle(el)
  const pad = document.createElement('canvas')
  pad.width = COLOURS.length
  pad.height = 1
  const g = pad.getContext('2d', { willReadFrequently: true })!
  COLOURS.forEach((name, i) => {
    g.fillStyle = style.getPropertyValue(`--hero-weather-${side}-${name}`).trim()
    g.fillRect(i, 0, 1, 1)
  })
  const { data } = g.getImageData(0, 0, COLOURS.length, 1)
  return COLOURS.flatMap((_, i) => [...data.subarray(i * 4, i * 4 + 3)].map(v => v / 255))
}

/** WebGL2 が使えないときは例外を投げる。呼ぶ側で、地の色と普通の文字の表示に切り替える */
export class WeatherScene {
  /** 前線がいる所。単位は Place.unit */
  front = 0
  private gl: WebGL2RenderingContext
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  private fieldTexture: WebGLTexture | null
  private chart: Chart | null = null
  private ratio = 1
  private clock = 20
  private side = 0 // 前線の手前が夕方なら 1
  private mouse: Spot = [NOWHERE, NOWHERE, 0]
  private isPointed = false

  constructor(private canvas: HTMLCanvasElement, couple: HTMLImageElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
    if (!gl)
      throw new Error('WebGL2 is not available')
    this.gl = gl

    const program = this.link()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i)!
      this.uniforms[name] = gl.getUniformLocation(program, name)
    }
    gl.uniform1i(this.uniforms.uField, 0)
    gl.uniform1i(this.uniforms.uCouple, 1)

    this.texture(1, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, couple)
    gl.generateMipmap(gl.TEXTURE_2D)
    this.fieldTexture = this.texture(0, gl.LINEAR)
  }

  /** 新しい大きさの地図に差し替える */
  show(chart: Chart) {
    const { gl, canvas, uniforms } = this
    const { place } = chart
    this.chart = chart
    this.ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (place.width * place.height)))
    canvas.width = Math.round(place.width * this.ratio)
    canvas.height = Math.round(place.height * this.ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, chart.columns, chart.rows, 0, gl.RG, gl.FLOAT, chart.field)

    gl.uniform2f(uniforms.uSize, canvas.width, canvas.height)
    gl.uniform1f(uniforms.uUnit, place.unit * this.ratio)
    gl.uniform1f(uniforms.uTall, place.tall ? 1 : 0)
    gl.uniform2f(uniforms.uCoupleAt, ...place.coupleAt)
    gl.uniform2f(uniforms.uCoupleSize, ...place.coupleSize)
    gl.uniform3f(uniforms.uSunDay, ...place.sunDay)
    gl.uniform3f(uniforms.uSunEvening, ...place.sunEvening)
    gl.uniform3fv(uniforms['uDay[0]'], coloursOf(canvas, 'day'))
    gl.uniform3fv(uniforms['uEvening[0]'], coloursOf(canvas, 'evening'))
  }

  rest(evening: boolean) {
    this.side = evening ? 1 : 0
    this.front = this.chart?.place.rest ?? 0
  }

  /** 横切る(通った所から替わる) → 替わった空の端に、次の前線が現れる */
  turn(seconds: number, toEvening: boolean) {
    if (!this.chart)
      return
    const { rest, half } = this.chart.place
    const isCrossing = seconds < SWEEP
    this.side = toEvening === isCrossing ? 0 : 1
    if (isCrossing) {
      const k = seconds / SWEEP
      this.front = rest - (half * 2 + 0.12) * (k * k * (3 - 2 * k))
    }
    else {
      this.front = rest + 0.42 * (1 - Math.min(1, (seconds - SWEEP) / ENTER)) ** 3
    }
  }

  /** マウスのまわりは気圧が上がり、等圧線がふくらむ。x・y は CSS の px */
  point(x: number, y: number) {
    if (!this.chart)
      return
    const { width, height, unit } = this.chart.place
    const [px, py] = [(x - width / 2) / unit, (y - height / 2) / unit]
    const { mouse } = this
    // 離れていた間に動いた分は、追いかけずにその場から始める
    const follow = mouse[2] < 0.05 ? 1 : 0.35
    mouse[0] += (px - mouse[0]) * follow
    mouse[1] += (py - mouse[1]) * follow
    this.isPointed = true
  }

  leave() {
    this.isPointed = false
  }

  /** マウスに応えて線が動いている最中か */
  get isStirred() {
    return Math.abs((this.isPointed ? 1 : 0) - this.mouse[2]) > 0.01
  }

  draw(elapsed: number) {
    if (!this.chart)
      return
    const { gl, uniforms, mouse } = this
    this.clock += elapsed
    mouse[2] += ((this.isPointed ? 1 : 0) - mouse[2]) * Math.min(1, elapsed * 5)
    gl.uniform1f(uniforms.uTime, this.clock)
    gl.uniform1f(uniforms.uFront, this.front)
    gl.uniform1f(uniforms.uSide, this.side)
    gl.uniform3f(uniforms.uMouse, ...mouse)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /** その場所(CSS の px)が、内側から何本めの等圧線の外にあるか。前線の手前側の空で測る */
  depth(x: number, y: number) {
    if (!this.chart)
      return 0
    const { place, columns, rows, field } = this.chart
    const column = Math.min(columns - 1, Math.max(0, Math.round(x / place.width * columns)))
    const row = Math.min(rows - 1, Math.max(0, Math.round(y / place.height * rows)))
    const i = (row * columns + column) * 2
    const [px, py] = [(x - place.width / 2) / place.unit, (y - place.height / 2) / place.unit]
    return pressure(px, py, field[i], field[i + 1], this.side ? place.sunEvening : place.sunDay, this.gapAt(px, py), this.clock, this.mouse)
  }

  /** 気圧の数字を、いま線が通っている所に置く。1本おきに、重ならない分だけ */
  readings(busy: Area[]): Reading[] {
    if (!this.chart)
      return []
    const { width, height, tall, unit } = this.chart.place
    const found: Reading[] = []
    const isFree = (x: number, y: number) =>
      x > 24 && x < width - 24 && y > 14 && y < height - 14
      && !busy.some(([left, top, right, bottom]) => x > left && x < right && y > top && y < bottom)
      && !found.some(other => Math.hypot(other.x - x, other.y - y) < 90)

    for (const [x0, y0, x1, y1] of tall ? TALL_PATHS : PATHS) {
      const [dx, dy] = [(x1 - x0) * width / 90, (y1 - y0) * height / 90]
      let last = Number.POSITIVE_INFINITY
      for (let i = 0; i <= 90; i++) {
        const [x, y] = [x0 * width + dx * i, y0 * height + dy * i]
        if (this.gapAt((x - width / 2) / unit, (y - height / 2) / unit) > 0)
          break // 前線の向こう
        const depth = this.depth(x, y)
        const line = Math.floor(depth)
        if (line > Math.floor(last) && line >= 1 && line <= 6 && line % 2) {
          // 刻みの間で、線をまたいだ所を割り出す
          const back = (depth - line) / (depth - last)
          const [cx, cy] = [x - back * dx, y - back * dy]
          if (isFree(cx, cy))
            found.push({ x: cx, y: cy, turn: this.slope(cx, cy), hpa: 1024 - 4 * line })
        }
        last = depth
      }
    }
    return found
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  /** 前線までの距離。手前が負 */
  private gapAt(px: number, py: number) {
    return this.chart!.place.tall ? py - this.front - bend(px) : px - this.front - bend(-py)
  }

  /** 線に沿った向き。数字が逆さにならない側を返す */
  private slope(x: number, y: number) {
    const step = 0.012 * this.chart!.place.unit
    const turn = Math.atan2(
      this.depth(x, y + step) - this.depth(x, y - step),
      this.depth(x + step, y) - this.depth(x - step, y),
    ) * 180 / Math.PI + 90
    return turn > 90 ? turn - 180 : turn
  }

  private texture(slot: number, shrink: number) {
    const { gl } = this
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, shrink)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return texture
  }

  private link() {
    const { gl } = this
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) || 'Could not compile a shader')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || 'Could not link a shader program')
    return program
  }
}
