import type { NameFont } from '../photo/name'
import type { HeroPhoto } from '../photo/settings'
import type { PhotoScene } from '../photo/usePhotoStage'
import type { WindowPlace } from './layout'
import type { Light, Timeline } from './light'
import { layer, readTints, release } from '../drawing'
import { coverStage, fineness, link, movingFineness, openSlot, uniformsOf } from '../photo/gl'
import { baselineShift } from '../photo/name'
import { cropOf } from '../photo/settings'
import { LEADING } from './layout'
import { lightAt, readSchedule } from './light'
import { FRAGMENT, TINTS, VERTEX, WALL } from './shader'

const [PHOTO, NAME, PLASTER] = [0, 1, 2]
/** 動いている間に描く画素の数 */
const MOVING = 1.5e6
const CLOUD_SECONDS = 5.2
const ENTER_SECONDS = 1.8

export class WindowScene implements PhotoScene<WindowPlace> {
  isNight = false
  isDim = false
  readonly quiet = 7000

  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private wall: WebGLProgram
  private at: Record<string, WebGLUniformLocation | null>
  private place: WindowPlace | null = null
  private schedule = readSchedule()
  private light: Light = this.schedule.day
  private turning: { line: Timeline, seconds: number } | null = null
  /** 日差しの強さ。雲が通る間と、はじめて見えたときに弱まる */
  private sunshine = 1
  private cloud: { kind: 'pass' | 'enter', seconds: number } | null = null
  private fine = 0

  constructor(private canvas: HTMLCanvasElement, private image: HTMLImageElement, private photo: HeroPhoto, private font: NameFont) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl)
      throw new Error('WebGL is not available')
    this.gl = gl
    const tints = readTints('window', ['wall', ...Object.values(TINTS)])
    this.wall = link(gl, VERTEX, WALL)
    gl.useProgram(this.wall)
    gl.uniform3fv(uniformsOf(gl, this.wall).wall, tints.wall)
    this.program = link(gl, VERTEX, FRAGMENT)
    gl.useProgram(this.program)
    coverStage(gl)
    this.at = uniformsOf(gl, this.program)
    ;(['photo', 'name', 'plaster'] as const).forEach((name, slot) => {
      openSlot(gl, slot)
      gl.uniform1i(this.at[name], slot)
    })
    for (const [name, token] of Object.entries(TINTS))
      gl.uniform3fv(this.at[name], tints[token])
    gl.uniform1f(this.at.glow, photo.night === 'glow' ? 1 : 0)
  }

  get isTurning() {
    return !!this.turning
  }

  /** 止まっているときの光 */
  private get rest() {
    return this.isNight ? this.schedule.night : this.schedule.day
  }

  fit(place: WindowPlace) {
    this.place = place
    const { gl, at } = this
    this.paintWall(place)
    this.fine = 0
    this.uploadPhoto(place)
    this.uploadName(place)
    const { x, y, width, height } = place.photo
    gl.uniform2f(at.size, place.width, place.height)
    gl.uniform1f(at.unit, place.unit)
    gl.uniform4f(at.frame, x, y, width, height)
    gl.uniform2f(at.center, ...place.center)
    gl.uniform4fv(at.pane, new Float32Array(place.panes.flat()))
    this.draw(this.turning !== null)
  }

  settle(isNight: boolean) {
    this.isNight = isNight
    this.turning = this.cloud = null
    this.sunshine = 1
    this.light = this.rest
    this.draw(false)
  }

  turn(toNight: boolean) {
    this.isNight = toNight
    this.cloud = null
    this.turning = { line: toNight ? this.schedule.toNight : this.schedule.toDay, seconds: 0 }
  }

  enter() {
    if (!this.isNight)
      this.cloud = { kind: 'enter', seconds: 0 }
  }

  /** 昼は、ときどき雲が通って日差しが弱まる */
  stir() {
    if (this.isNight || this.turning)
      return false
    this.cloud = { kind: 'pass', seconds: 0 }
    return true
  }

  step(seconds: number) {
    const { turning, cloud } = this
    if (turning) {
      turning.seconds += seconds
      const t = turning.seconds * 1000 / turning.line.ms
      this.light = t < 1 ? lightAt(turning.line, t, this.rest) : this.rest
      this.sunshine += (1 - this.sunshine) * Math.min(1, seconds * 6) // 雲の途中で押されても、急に明るくしない
      if (t >= 1) {
        this.turning = null
        this.sunshine = 1
      }
    }
    else if (cloud) {
      cloud.seconds += seconds
      const t = Math.min(1, cloud.seconds / (cloud.kind === 'pass' ? CLOUD_SECONDS : ENTER_SECONDS))
      this.sunshine = cloud.kind === 'pass' ? 1 - 0.5 * Math.sin(Math.PI * t) ** 2 : 0.45 + 0.55 * t * t * (3 - 2 * t)
      if (t === 1)
        this.cloud = null
    }
    const isMoving = !!(this.turning || this.cloud)
    this.draw(isMoving)
    return isMoving
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  private draw(isMoving: boolean) {
    const { gl, at, light, place } = this
    // 文字の色は、壁の明るさが境目をまたいだときに替える。どちらの色でも同じくらい読める明るさが .5 前後
    this.isDim = light.amb[0] * 0.3 + light.amb[1] * 0.59 + light.amb[2] * 0.11 < 0.5
    if (!place)
      return
    this.sharpen(place, isMoving ? movingFineness(place.width, place.height, MOVING, 0.8) : fineness())
    gl.uniform3fv(at.amb, light.amb)
    gl.uniform3fv(at.sun, light.sun)
    gl.uniform2fv(at.sunAt, light.sunAt)
    gl.uniform2fv(at.sunSkew, light.sunSkew)
    gl.uniform1f(at.moon, light.moon)
    gl.uniform2fv(at.moonAt, light.moonAt)
    gl.uniform1f(at.lamp, light.lamp)
    gl.uniform1f(at.dusk, this.photo.night === 'keep' ? 0 : light.dusk)
    gl.uniform1f(at.cloud, this.sunshine)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /** 動いている間は画素の数を抑え、止まったら細かく描き直す */
  private sharpen({ width, height }: WindowPlace, fine: number) {
    if (fine === this.fine)
      return
    this.fine = fine
    this.resize(width * fine, height * fine)
    this.gl.uniform1f(this.at.fine, fine)
  }

  private resize(width: number, height: number) {
    this.canvas.width = Math.round(width)
    this.canvas.height = Math.round(height)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  private paintWall({ width, height }: WindowPlace) {
    const { gl, canvas } = this
    this.resize(width, height)
    gl.useProgram(this.wall)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.activeTexture(gl.TEXTURE0 + PLASTER)
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, canvas.width, canvas.height, 0)
    gl.useProgram(this.program)
  }

  private upload(slot: number, canvas: HTMLCanvasElement) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, canvas)
    release([canvas])
  }

  /** 写真は、映す大きさまで縮めてから渡す(縮小のちらつきを防ぐ) */
  private uploadPhoto({ photo }: WindowPlace) {
    const crop = cropOf(this.image, photo.width, photo.height, this.photo.focus)
    const width = Math.min(photo.width * fineness(), crop[2] * 1.5)
    const g = layer(width, width * photo.height / photo.width)
    g.imageSmoothingQuality = 'high'
    g.drawImage(this.image, ...crop, 0, 0, g.canvas.width, g.canvas.height)
    this.upload(PHOTO, g.canvas)
  }

  /** 店名の影のもと。輪郭のぼけを2とおり焼いておく(赤が細い方、緑が太い方) */
  private uploadName({ lines, size, textWidth, textHeight, unit }: WindowPlace) {
    const s = Math.min(2, 1400 / Math.max(textWidth, 1))
    const margin = 28
    const plain = layer(textWidth * s + margin * 2, textHeight * s + margin * 2)
    const out = layer(plain.canvas.width, plain.canvas.height)
    const { width, height } = out.canvas
    this.gl.uniform2f(this.at.nameBox, width / s, height / s)
    out.fillRect(0, 0, width, height)
    out.globalCompositeOperation = 'lighter'
    for (const [colour, blur] of [['#f00', 2.2], ['#0f0', 5.2]] as const) {
      plain.clearRect(0, 0, width, height)
      plain.fillStyle = colour
      plain.font = `${this.font.weight} ${size * s}px ${this.font.stack}`
      lines.forEach((line, i) => {
        const left = margin + (textWidth * s - plain.measureText(line).width) / 2
        plain.fillText(line, left, margin + size * s * LEADING * (i + 0.5) + baselineShift(plain, line))
      })
      // 少しずつずらして重ね、丸い明かりが落とす影のようにぼかす(古い Safari の canvas は filter を持たない)
      const count = 30
      out.globalAlpha = 1 / count
      for (let i = 0; i < count; i++) {
        const reach = Math.sqrt((i + 0.5) / count) * blur * unit * s
        out.drawImage(plain.canvas, Math.cos(i * 2.39996) * reach, Math.sin(i * 2.39996) * reach)
      }
    }
    release([plain.canvas])
    this.upload(NAME, out.canvas)
  }
}
