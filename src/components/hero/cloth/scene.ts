import type { PhotoScene } from '../photo/usePhotoStage'
import type { ClothPlace } from './layout'
import type { PrintStyle } from './print'
import type { Pose, Yard } from './yard'
import { clamp, readTints, release } from '../drawing'
import { fineness, link, movingFineness, openSlot, uniformsOf } from '../photo/gl'
import { printPreview, printSheet } from './print'
import { FRAGMENT, VERTEX } from './shader'
import { still } from './yard'

const [COLUMNS, ROWS] = [120, 72]
/** 動いている間に描く画素の数 */
const MOVING = 2.2e6
const TURN_SECONDS = 2.8
const GUST_SECONDS = 4.6
/** 風でふくらんだ布が、横へはみ出す長さ */
const SWELL = 20
/** 風の波の細かさの下限。幅の狭い布でも波の数を保ち、しわの影が動いて見えるようにする */
const LEAST_RIPPLE = 0.58
/** 昼の白い布を、風の間だけ暗くする割合 */
const DIP = 0.15

/** ロープをたぐる速さ。ゆっくり始まり、ゆっくり止まる */
const pull = (k: number) => k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2

interface Parts extends PrintStyle {
  yard: Yard
  previews: () => HTMLCanvasElement[] // 札に刷る、昼の布と夜の布
  /** 切り替えの札の文字を替えるとき。isNight は、いま札がある側 */
  onFlip: (isNight: boolean) => void
}

export class ClothScene implements PhotoScene<ClothPlace> {
  isDim = false
  readonly quiet = 6000

  private gl: WebGL2RenderingContext
  private at: Record<string, WebGLUniformLocation | null>
  private sheets: (WebGLTexture | null)[]
  private place: ClothPlace | null = null
  private pose: Pose = still(false)
  private spin = 0 // すその遅れの、変わる速さ
  private speed = 0 // 布が流れる速さ
  private gust = 0 // 風が吹き始めてからの秒数。0 は風なし
  private push = 0 // マウスや指で起こした風
  private fine = 0

  constructor(private canvas: HTMLCanvasElement, private parts: Parts) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
    if (!gl)
      throw new Error('WebGL2 is not available')
    this.gl = gl
    const program = link(gl, VERTEX, FRAGMENT)
    gl.useProgram(program)
    this.at = uniformsOf(gl, program)
    this.spreadNet()
    this.sheets = [0, 1].map(() => {
      openSlot(gl, 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      return gl.getParameter(gl.TEXTURE_BINDING_2D)
    })
    gl.uniform1i(this.at.print, 0)
    gl.uniform3fv(this.at.lamp, readTints('cloth', ['lamp']).lamp)
    gl.uniform1f(this.at.keep, parts.photo.night === 'keep' ? 1 : 0)
    gl.uniform1f(this.at.glow, parts.photo.night === 'glow' ? 1 : 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
  }

  get isNight() {
    return this.pose.isNight
  }

  get isTurning() {
    return this.pose.k < 1
  }

  fit(place: ClothPlace) {
    this.place = place
    this.fine = 0
    this.parts.yard.fit(place)
    this.print(place)
    const { gl, at } = this
    const { width, height, x, y, w, h, sag, pegs, photo, isNarrow } = place
    const wide = clamp(w / 960, 0.42, 1.3)
    // 縁のにじみまで夜の色にするため、写真の枠を少し広げる
    gl.uniform4f(at.photo, (photo.x - 1.2) / w, (photo.y - 1.2) / h, (photo.x + photo.width + 1.2) / w, (photo.y + photo.height + 1.2) / h)
    gl.uniform4f(at.sheet, x, y, w, h)
    gl.uniform2f(at.size, width, height)
    gl.uniform2f(at.rope, y, sag)
    gl.uniform1f(at.spans, pegs - 1)
    gl.uniform1f(at.wide, wide)
    gl.uniform1f(at.ripple, place.isSmall ? Math.max(wide, LEAST_RIPPLE) : wide)
    gl.uniform1f(at.reach, isNarrow ? 60 : 96 * clamp(width / 1440, 0.7, 1.4))
    if (this.isTurning)
      this.pose.offset = pull(this.pose.k) * place.trip
    this.draw(this.isTurning)
  }

  settle(isNight: boolean) {
    this.pose = still(isNight)
    this.spin = this.speed = this.gust = this.push = 0
    this.draw(false)
  }

  turn(toNight: boolean) {
    this.pose = { ...this.pose, k: 0, isNight: toNight }
  }

  enter() {
    this.gust = 0.9
  }

  /** 風は、止んでしばらくするとまた吹く */
  stir() {
    this.gust ||= 0.001
    return true
  }

  /** マウスか指が布の上を distance だけ動いた。風が起きたら true */
  brush(distance: number) {
    this.push = Math.min(0.55, this.push + distance * 0.0009 * (this.place?.stroke ?? 1))
    return this.push > 0.04
  }

  step(seconds: number) {
    const { pose, place } = this
    if (!place)
      return false
    if (pose.k < 1) {
      const before = pose.offset
      pose.k = Math.min(1, pose.k + seconds / TURN_SECONDS)
      const offset = pull(pose.k) * place.trip
      this.speed = pose.k < 1 && seconds ? (offset - before) / seconds : 0
      pose.offset = pose.k < 1 ? offset : 0
      // 小さい画面では、替えた布が止まったあとも風を続ける。間が空くと、動かない布に見える
      if (pose.k === 1 && place.isSmall)
        this.gust = 0.9
    }
    // 布のすそは、ロープに少し遅れてついてきて、止まると行き過ぎて戻る
    const want = clamp(-this.speed * 0.055, -place.h * 0.16, place.h * 0.16)
    this.spin += ((want - pose.lag) * 30 - this.spin * 3.4) * seconds
    pose.lag += this.spin * seconds
    if (this.gust)
      this.gust = this.gust + seconds > GUST_SECONDS ? 0 : this.gust + seconds
    this.push *= Math.exp(-seconds * 1.3)
    const blow = Math.min(1, (this.gust && Math.sin(Math.PI * this.gust / GUST_SECONDS) ** 2 * 0.62) + this.push + Math.abs(this.speed) / place.width * 0.16)
    pose.wind += (blow - pose.wind) * Math.min(1, seconds * 3.2)
    pose.phase += seconds * (2.1 + 2.4 * pose.wind)
    const isMoving = pose.k < 1 || !!this.gust || this.push > 0.02 || pose.wind >= 0.006 || Math.abs(pose.lag) >= 0.25 || Math.abs(this.spin) >= 1
    if (!isMoving)
      this.pose = { ...still(pose.isNight), phase: pose.phase }
    this.draw(isMoving)
    return isMoving
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  private draw(isMoving: boolean) {
    const { gl, at, pose, place, parts: { yard, onFlip } } = this
    this.isDim = yard.pose(pose)
    if (!place)
      return
    onFlip(yard.isPastFlip(pose) ? pose.isNight : !pose.isNight)
    this.sharpen(place, isMoving ? movingFineness(place.width, place.height, MOVING, 1) : fineness())
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(at.phase, pose.phase)
    gl.uniform1f(at.wind, pose.wind * place.sway)
    gl.uniform1f(at.dip, place.isSmall ? pose.wind * place.sway * DIP : 0)
    gl.uniform1f(at.lag, pose.lag)
    gl.uniform3fv(at.lamps, yard.lamps)
    if (this.isTurning) {
      this.drawSheet(!pose.isNight, pose.offset)
      this.drawSheet(pose.isNight, pose.offset - place.trip)
    }
    else {
      this.drawSheet(pose.isNight, 0)
    }
  }

  private drawSheet(isNight: boolean, offset: number) {
    const { gl, at, pose: { lag } } = this
    const { x, w, width } = this.place!
    // すそは、上の端より lag だけ遅れて出入りする
    if (x + offset + Math.min(0, lag) > width + SWELL || x + w + offset + Math.max(0, lag) < -SWELL)
      return
    gl.bindTexture(gl.TEXTURE_2D, this.sheets[Number(isNight)])
    gl.uniform1f(at.night, Number(isNight))
    gl.uniform1f(at.seed, isNight ? 1.9 : 0)
    gl.uniform1f(at.off, offset)
    gl.drawElements(gl.TRIANGLES, COLUMNS * ROWS * 6, gl.UNSIGNED_SHORT, 0)
  }

  /** 動いている間は画素の数を抑え、止まったら細かく描き直す */
  private sharpen({ width, height }: ClothPlace, fine: number) {
    if (fine === this.fine)
      return
    this.fine = fine
    this.canvas.width = Math.round(width * fine)
    this.canvas.height = Math.round(height * fine)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  private print(place: ClothPlace) {
    const { gl, parts, sheets } = this
    const previews = parts.previews()
    for (const isNight of [false, true]) {
      const canvas = printSheet(place, parts, isNight)
      printPreview(previews[Number(isNight)], canvas, place, parts.photo.night, isNight)
      gl.bindTexture(gl.TEXTURE_2D, sheets[Number(isNight)])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
      gl.generateMipmap(gl.TEXTURE_2D)
      release([canvas])
    }
  }

  /** 布の網目 */
  private spreadNet() {
    const { gl } = this
    const points: number[] = []
    const corners: number[] = []
    for (let j = 0; j <= ROWS; j++) {
      for (let i = 0; i <= COLUMNS; i++) {
        points.push(i / COLUMNS, j / ROWS)
        if (i < COLUMNS && j < ROWS) {
          const k = j * (COLUMNS + 1) + i
          corners.push(k, k + 1, k + COLUMNS + 1, k + 1, k + COLUMNS + 2, k + COLUMNS + 1)
        }
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(corners), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
}
