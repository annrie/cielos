import type { NameFont } from '../photo/name'
import type { HeroPhoto } from '../photo/settings'
import type { PhotoScene } from '../photo/usePhotoStage'
import type { MistPlace } from './layout'
import type { Streak } from './wiping'
import { clamp, layer, readTints, release, smooth } from '../drawing'
import { coverStage, fineness, link, movingFineness, openSlot, uniformsOf } from '../photo/gl'
import { drawDrops, drawOutside, drawUneven, sequence, soften } from './outside'
import { FRAGMENT, TINTS, VERTEX } from './shader'
import { drawWiped, FADE_SECONDS } from './wiping'

const SLOTS = ['scene', 'soft', 'drop', 'wiped', 'touch', 'rough'] as const
type Slot = typeof SLOTS[number]

/** 息をかけて、曇って、書き直して、拭くまで */
const TURN_SECONDS = 3.9
/** 全体が曇ったところ。ここで前の字と拭いた跡を消す */
const FOGGED = 1.05
/** 広がりきった息が届く、口もとからの距離。画面の幅を 1 とする */
const PUFF_REACH = 1.09
/** 動いている間に描く画素の数。しずくやなでた跡だけのときは、写真が粗く見えない程度にとどめる */
const TURNING = 1.1e6
const TOUCHING = 2.6e6
/** なでた跡の数の上限 */
const STREAKS = 420

const part = (from: number, to: number, v: number) => clamp((v - from) / (to - from))

/** 切り替えの t 秒めの様子。null は止まっているとき */
function moment(t: number | null, isNight: boolean) {
  if (t === null)
    return { write: 1, wipe: 1, puff: 0, thick: 0, night: isNight ? 1 : 0, dusk: 0 }
  const isFogged = t >= FOGGED
  const over = smooth(0.95, 1.9, t)
  return {
    write: isFogged ? part(1.55, 2.75, t) : 1,
    wipe: isFogged ? smooth(2.25, 3.75, t) : 1,
    puff: isFogged ? 0 : 1.5 * part(0, 1, t) ** 1.25,
    thick: isFogged ? 1 - smooth(1.3, 2.9, t) : 0,
    night: isNight ? over : 1 - over,
    dusk: smooth(0.35, 1, t) * (1 - smooth(1.5, 2.4, t)),
  }
}

interface Drip { x: number, y: number, r: number, end: number, speed: number, age: number, sway: number }

export interface MistOptions {
  image: HTMLImageElement
  photo: HeroPhoto
  font: NameFont
  /** 夜の濃さ(0〜1)と、窓台に置く文字を明るい色にするか。窓台は HTML なので、絵に合わせて塗り替えてもらう */
  onShade: (night: number, isDim: boolean) => void
}

export class MistScene implements PhotoScene<MistPlace> {
  isNight = false
  readonly quiet = 5200

  private gl: WebGL2RenderingContext
  private at: Record<string, WebGLUniformLocation | null>
  private place: MistPlace | null = null
  private touch = layer(1, 1)
  private fine = 0
  private seconds: number | null = null // 切り替えの進み
  private isShaded = false
  private drip: Drip | null = null
  private streaks: Streak[] = []
  private isTouched = true // 跡の絵を描き直すか
  private random = sequence(7)

  constructor(private canvas: HTMLCanvasElement, private options: MistOptions) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl)
      throw new Error('WebGL2 is not available')
    this.gl = gl
    const program = link(gl, VERTEX, FRAGMENT)
    gl.useProgram(program)
    coverStage(gl)
    this.at = uniformsOf(gl, program)
    SLOTS.forEach((name, slot) => {
      openSlot(gl, slot)
      gl.uniform1i(this.at[name], slot)
    })
    const tints = readTints('mist', Object.values(TINTS))
    for (const [name, token] of Object.entries(TINTS))
      gl.uniform3fv(this.at[name], tints[token])
    gl.uniform1f(this.at.glow, options.photo.night === 'glow' ? 1 : 0)
    gl.uniform1f(this.at.keep, options.photo.night === 'keep' ? 1 : 0)
  }

  get isTurning() {
    return this.seconds !== null
  }

  /** 狭い画面では、夜も明かりがメニューの後ろを照らす */
  get isDim() {
    return this.isShaded && !this.place?.isNarrow
  }

  fit(place: MistPlace) {
    this.place = place
    const { gl, at, options } = this
    const { canvas, pale } = drawOutside(options.image, options.photo, place)
    this.upload('soft', soften(canvas, place))
    this.upload('scene', canvas)
    this.upload('drop', drawDrops(place))
    this.upload('rough', drawUneven(place))
    this.upload('wiped', drawWiped(place, options.font))
    this.touch.canvas.width = Math.ceil(place.width / 2)
    this.touch.canvas.height = Math.ceil(place.height / 2)
    gl.uniform2f(at.size, place.width, place.height)
    const mouth = [place.width * (place.isNarrow ? 0.5 : 0.62), place.height * 0.92] as const
    gl.uniform2f(at.mouth, ...mouth)
    // 息は、縦長の画面でもいちばん遠い上の隅まで届かせる
    gl.uniform1f(at.reach, Math.max(1, Math.hypot(...mouth) / place.width / PUFF_REACH))
    gl.uniform2f(at.menu, place.menu.left, place.menu.height)
    gl.uniform1f(at.unit, Math.max(0.62, place.unit))
    gl.uniform1f(at.narrow, place.isNarrow ? 1 : 0)
    gl.uniform1f(at.pale, pale)
    this.fine = 0
    this.streaks = []
    this.drip = null
    this.isTouched = true
    this.draw(this.isTurning)
  }

  settle(isNight: boolean) {
    this.isNight = isNight
    this.seconds = null
    this.dry()
    this.draw(false)
  }

  turn(toNight: boolean) {
    this.isNight = toNight
    this.seconds = 0
  }

  /** ときどき、しずくが1つ流れる。拭いた所と店名を避ける */
  stir() {
    if (!this.place || this.isTurning)
      return false
    const { width, height, unit, isNarrow, wiped, lines, size, nameY } = this.place
    const { random } = this
    const x = isNarrow ? random() * width : random() < 0.72 ? random() * (wiped.x - 20) : width - random() * 18
    this.drip = {
      x,
      y: height * (0.02 + random() * 0.05),
      r: (3.4 + random() * 1.6) * clamp(unit, 0.7, 1.4),
      end: Math.min(height * 0.3, nameY - size * lines.length * 0.58 - 14),
      speed: height * 0.16,
      age: 0,
      sway: random() * 6,
    }
    return true
  }

  /** ガラスをなでて、曇りを拭く。width は指の太さ */
  rub(from: [number, number], to: [number, number], width: number) {
    if (this.isTurning || !this.place)
      return false
    this.streaks.push({ from, to, width: width * clamp(this.place.unit, 0.8, 1.3), stay: 2.4, age: 0 })
    this.streaks.splice(0, this.streaks.length - STREAKS)
    return true
  }

  step(seconds: number) {
    if (this.seconds !== null) {
      this.seconds += seconds
      if (this.seconds >= FOGGED && (this.drip || this.streaks.length))
        this.dry()
      if (this.seconds >= TURN_SECONDS)
        this.seconds = null
    }
    if (this.streaks.length) {
      for (const streak of this.streaks)
        streak.age += seconds
      this.streaks = this.streaks.filter(({ age, stay }) => age < stay + FADE_SECONDS)
      this.isTouched = true
    }
    if (this.drip)
      this.slide(this.drip, seconds)
    const isMoving = this.isTurning || !!this.drip || this.streaks.length > 0
    this.draw(isMoving)
    return isMoving
  }

  dispose() {
    release([this.touch.canvas])
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  /** しずくを進める。止まったり、すべったりしながら、ほぼまっすぐ落ちる */
  private slide(drip: Drip, seconds: number) {
    drip.age += seconds
    const y = drip.y + drip.speed * (0.25 + Math.max(0, Math.sin(drip.age * 3.1 + drip.sway)) ** 2 * 1.5) * seconds
    const x = drip.x + Math.sin(y * 0.05 + drip.sway) * 0.045 * (y - drip.y)
    this.streaks.push({ from: [drip.x, drip.y], to: [x, y], width: drip.r * 1.35, stay: 1.6, age: 0 })
    drip.x = x
    drip.y = y
    if (y > drip.end)
      this.drip = null
    this.isTouched = true
  }

  /** なでた跡としずくを消す */
  private dry() {
    this.streaks = []
    this.drip = null
    this.isTouched = true
  }

  private draw(isMoving: boolean) {
    const { gl, at, place, drip } = this
    const now = moment(this.seconds, this.isNight)
    // 文字の色は、窓台の明るさが境目をまたいだときに替える
    this.isShaded = 0.84 * (1 - now.night) + 0.16 * now.night - 0.12 * now.dusk < 0.47
    this.options.onShade(now.night, this.isShaded)
    if (!place)
      return
    this.sharpen(place, isMoving)
    if (this.isTouched) {
      this.paintTouch(place)
      this.isTouched = false
    }
    for (const [name, value] of Object.entries(now))
      gl.uniform1f(at[name], value)
    gl.uniform3f(at.bead, drip?.x ?? 0, drip?.y ?? 0, drip?.r ?? 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /** 動いている間は画素の数を抑え、止まったら細かく描き直す */
  private sharpen({ width, height }: MistPlace, isMoving: boolean) {
    const full = fineness()
    const wanted = isMoving ? movingFineness(width, height, this.isTurning ? TURNING : TOUCHING, 0.8) : full
    const fine = wanted > full * 0.9 ? full : wanted
    if (fine === this.fine)
      return
    this.fine = fine
    this.canvas.width = Math.round(width * fine)
    this.canvas.height = Math.round(height * fine)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    this.gl.uniform1f(this.at.fine, fine)
  }

  /** なでた跡と、流れたしずくの跡。細かさはいらない */
  private paintTouch({ width, height }: MistPlace) {
    const { gl, touch: g, streaks } = this
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillRect(0, 0, g.canvas.width, g.canvas.height)
    g.setTransform(g.canvas.width / width, 0, 0, g.canvas.height / height, 0, 0)
    g.lineCap = 'round'
    g.strokeStyle = '#f00'
    for (const { from, to, width: thick, stay, age } of streaks) {
      const left = thick * (1 - smooth(stay, stay + FADE_SECONDS, age))
      if (left < 0.5)
        continue
      g.lineWidth = left
      g.beginPath()
      g.moveTo(...from)
      g.lineTo(to[0] + 0.01, to[1])
      g.stroke()
    }
    gl.activeTexture(gl.TEXTURE0 + SLOTS.indexOf('touch'))
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, g.canvas)
    gl.uniform1f(this.at.touched, streaks.length)
  }

  private upload(slot: Slot, canvas: HTMLCanvasElement) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE0 + SLOTS.indexOf(slot))
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, canvas)
    release([canvas])
  }
}
