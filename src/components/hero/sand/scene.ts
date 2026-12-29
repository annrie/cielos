import { FRAGMENT, SHORE, VERTEX } from './shader'

/** 砂と海の状態。0〜1 で表す(sweep だけは、波が進んだ距離を絵の幅で数える) */
interface Pose {
  sweep: number // 波がどこまで寄せたか
  eveningSand: number
  eveningSea: number
  write: number // 題字をどこまで書いたか
  cast: number // 二人の影の濃さ
  wet: number // 波が引いたあとの湿り
}

/** 題字の置き場所。単位は CSS の px で、左上が原点。y は文字の並び線 */
export interface Lettering {
  text: string
  font: string
  size: number
  x: number
  y: number
  width: number
}

export interface SceneImages {
  day: HTMLImageElement
  evening: HTMLImageElement
  couple: HTMLImageElement
}

/** 寄せて引いて、字を書き直すまでの秒数 */
export const TURN_SECONDS = 6.2
/** 波が砂を覆い、下の砂が入れ替わる時刻 */
export const SWAP_AT = 1.88
/** 波が引いて、砂の上の文字を戻してよい時刻 */
export const CLEAR_AT = 3.6

const ease = (t: number) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t)
const part = (s: number, from: number, till: number) => ease((s - from) / (till - from))

function restPose(evening: boolean): Pose {
  const on = evening ? 1 : 0
  return { sweep: 0, eveningSand: on, eveningSea: on, write: 1, cast: on, wet: 0 }
}

/** 寄せる(字が消える) → 満ちている間に砂を入れ替える → 引く → 字をもう一度書く */
function turnPose(s: number, toEvening: boolean): Pose {
  const swapped = s > SWAP_AT
  const sea = part(s, 1.1, 2.4)
  return {
    sweep: 1.08 * (part(s, 0, 1.7) - part(s, 2.05, 4.3)),
    eveningSand: swapped === toEvening ? 1 : 0,
    eveningSea: toEvening ? sea : 1 - sea,
    write: swapped ? part(s, 3, 5.4) : 1,
    cast: toEvening ? part(s, 3.6, 6.1) : swapped ? 0 : 1,
    wet: swapped ? 1 - part(s, 3.6, 6.2) : 0,
  }
}

/** 絵の切り方。横長は波打ち際のある右を、縦長は帽子のある側を残す。HeroSand.vue の下敷きの絵と同じ */
export function cropOf(width: number, height: number) {
  const tall = height > width
  const scale = tall ? Math.max(height, width * 1.5) : Math.max(width, height * 1.5)
  return {
    tall,
    scale, // 絵の幅にあたる長さ
    x: tall ? (scale / 1.5 - width) * 0.98 : scale - width,
    y: tall ? scale - height : (scale / 1.5 - height) * 0.62,
  }
}

function newCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return [canvas, canvas.getContext('2d')!]
}

/** ぼかす。古い Safari の canvas は filter を持たないので、縮小と拡大で行う */
function soften(source: HTMLCanvasElement, px: number) {
  const k = Math.max(1, px / 1.5)
  const [small, sg] = newCanvas(source.width / k, source.height / k)
  sg.imageSmoothingQuality = 'high'
  sg.drawImage(source, 0, 0, small.width, small.height)

  const [mean, mg] = newCanvas(small.width, small.height)
  mg.fillRect(0, 0, mean.width, mean.height)
  mg.globalCompositeOperation = 'lighter'
  mg.globalAlpha = 1 / 9
  for (let x = -1; x < 2; x++) {
    for (let y = -1; y < 2; y++)
      mg.drawImage(small, x, y)
  }

  const [out, og] = newCanvas(source.width, source.height)
  og.imageSmoothingQuality = 'high'
  og.drawImage(mean, 0, 0, out.width, out.height)
  return out
}

/** 色を掛けて、1つの色の成分だけを残す */
function keepChannel(g: CanvasRenderingContext2D, colour: string) {
  g.globalCompositeOperation = 'multiply'
  g.fillStyle = colour
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
}

const SAMPLERS = ['uDay', 'uEve', 'uText', 'uMan', 'uShore', 'uNoise'] as const
type Sampler = typeof SAMPLERS[number]

/** WebGL が使えないときは例外を投げる。呼ぶ側で、絵と普通の文字の表示に切り替える */
export class SandScene {
  private gl: WebGLRenderingContext
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  private textures = {} as Record<Sampler, WebGLTexture | null>
  private pose = restPose(false)
  private clock = 0
  // 止まっている間に描き直す範囲(波打ち際から沖だけ)。[x, y, 幅, 高さ]
  private shoreBox: [number, number, number, number] = [0, 0, 0, 0]
  private wholeIsStale = true

  constructor(private canvas: HTMLCanvasElement, private images: SceneImages) {
    // 止まっている間は波打ち際から沖だけを描き直すので、残りの砂を保っておく
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true })
    if (!gl)
      throw new Error('WebGL is not available')
    this.gl = gl

    const program = this.link()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i)!
      this.uniforms[name] = gl.getUniformLocation(program, name)
    }
    SAMPLERS.forEach((name, i) => {
      gl.uniform1i(this.uniforms[name], i)
      this.textures[name] = gl.createTexture()
    })

    this.upload('uDay', images.day)
    this.upload('uEve', images.evening)
    this.uploadBytes('uShore', new Uint8Array(SHORE.flatMap(v => [Math.round((v - 0.6) / 0.25 * 255), 0, 0, 255])), SHORE.length, 1)
    // 砂の粒と波の揺らぎのもと。毎回同じ砂になるよう、種を決めて作る
    let seed = 7
    const grain = new Uint8Array(256 * 256 * 4).map(() => (seed = (seed * 1664525 + 1013904223) >>> 0) >>> 24)
    this.uploadBytes('uNoise', grain, 256, 256)
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.REPEAT)
  }

  /** 器の大きさ(CSS の px)と題字の場所に合わせて、題字と影の型を作り直す */
  layout(width: number, height: number, letters: Lettering) {
    const { gl, canvas, uniforms } = this
    // 絵の解像度を超えて描いても砂は細かくならず、波が重くなるだけなので、絵の幅に合わせて抑える
    const fine = Math.max(1, this.images.day.naturalWidth / cropOf(width, height).scale)
    const ratio = Math.min(devicePixelRatio || 1, 2, fine)
    const W = canvas.width = Math.round(width * ratio)
    const H = canvas.height = Math.round(height * ratio)
    gl.viewport(0, 0, W, H)

    const { tall, scale, x: offX, y: offY } = cropOf(W, H)
    gl.uniform2f(uniforms.uRes, W, H)
    gl.uniform1f(uniforms.uScale, scale)
    gl.uniform1f(uniforms.uTall, tall ? 1 : 0)
    gl.uniform2f(uniforms.uOff, offX, offY)

    const inland = Math.floor((Math.min(...SHORE) - 0.03) * scale - (tall ? offY : offX))
    this.shoreBox = tall ? [0, 0, W, H - inland] : [inland, 0, W - inland, H]

    const size = letters.size * ratio
    this.carve(W, H, letters, size, ratio)
    this.castCouple(W, H, tall)
    gl.uniform4f(uniforms.uBox, letters.x * ratio, letters.y * ratio, letters.width * ratio, size)
    this.wholeIsStale = true
  }

  rest(evening: boolean) {
    this.pose = restPose(evening)
    this.wholeIsStale = true
  }

  turn(seconds: number, toEvening: boolean) {
    this.pose = turnPose(seconds, toEvening)
    this.wholeIsStale = true
  }

  draw(elapsed: number) {
    const { gl, uniforms, pose } = this
    this.clock += elapsed
    gl.uniform1f(uniforms.uT, this.clock)
    gl.uniform1f(uniforms.uSweep, pose.sweep)
    gl.uniform1f(uniforms.uEveSand, pose.eveningSand)
    gl.uniform1f(uniforms.uEveSea, pose.eveningSea)
    gl.uniform1f(uniforms.uWrite, pose.write)
    gl.uniform1f(uniforms.uCast, pose.cast)
    gl.uniform1f(uniforms.uWet, pose.wet)

    if (this.wholeIsStale) {
      gl.disable(gl.SCISSOR_TEST)
      this.wholeIsStale = false
    }
    else {
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(...this.shoreBox)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  /** 題字の型。赤に溝、緑に掻き出した砂の盛り上がりを入れる */
  private carve(W: number, H: number, letters: Lettering, size: number, ratio: number) {
    const [plain, g] = newCanvas(W, H)
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#fff'
    g.font = `400 ${size}px ${letters.font}`
    g.translate(letters.x * ratio, letters.y * ratio)
    g.rotate(-0.045)
    g.fillText(letters.text, 0, 0)

    const [mould, mg] = newCanvas(W, H)
    mg.drawImage(soften(plain, size * 0.012), 0, 0)
    keepChannel(mg, '#f00')
    const heap = soften(plain, size * 0.075)
    keepChannel(heap.getContext('2d')!, '#0f0')
    mg.globalCompositeOperation = 'lighter'
    mg.drawImage(heap, 0, 0)
    this.upload('uText', mould)
  }

  /** 二人の影。寄せ合う頭と肩が砂の上に来る位置に置く。足もとは画面の外 */
  private castCouple(W: number, H: number, tall: boolean) {
    const [shade, g] = newCanvas(W, H)
    g.fillRect(0, 0, W, H)
    const long = tall ? H * 0.55 : H * 0.84
    // 縦長でも幅が広い画面では、二人が横に伸びないように抑える
    const broad = tall ? Math.min(W * 0.82, long * 0.72) : H * 0.5
    if (tall) {
      g.translate(W * 0.5, H * 1.12)
      g.rotate(-0.05)
    }
    else {
      g.translate(W * 0.615 + H * 0.585, H * 1.08)
      g.rotate(-Math.PI / 2 + 0.54)
    }
    g.drawImage(this.images.couple, -broad / 2, -long, broad, long)
    this.upload('uMan', soften(shade, Math.min(W, H) * (tall ? 0.006 : 0.004)))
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

  private bind(name: Sampler) {
    const { gl } = this
    gl.activeTexture(gl.TEXTURE0 + SAMPLERS.indexOf(name))
    gl.bindTexture(gl.TEXTURE_2D, this.textures[name])
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR)
  }

  private upload(name: Sampler, source: HTMLCanvasElement | HTMLImageElement) {
    this.bind(name)
    this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, source)
  }

  private uploadBytes(name: Sampler, bytes: Uint8Array, width: number, height: number) {
    this.bind(name)
    this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, width, height, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, bytes)
  }
}
