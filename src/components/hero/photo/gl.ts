// 写真が主役のヒーロー(window / cloth / mist)の描画に共通する、WebGL の下ごしらえ

type Gl = WebGLRenderingContext | WebGL2RenderingContext

export function link(gl: Gl, vertex: string, fragment: string, attribute = 'a') {
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) || 'Could not compile a shader')
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, attribute)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) || 'Could not link a shader program')
  return program
}

/** 値の置き場所を名前で引く。配列は「名前[0]」ではなく名前だけで引ける */
export function uniformsOf(gl: Gl, program: WebGLProgram) {
  const places: Record<string, WebGLUniformLocation | null> = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(program, i)!
    places[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, name)
  }
  return places
}

/** 画面いっぱいの三角形。頂点の番号は link() で 0 にそろえてある */
export function coverStage(gl: Gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
}

/** 絵の受け口を1つ作る。寸法が2の累乗でなくても使える形にしておく */
export function openSlot(gl: Gl, slot: number) {
  gl.activeTexture(gl.TEXTURE0 + slot)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR)
}

/** 止まっているときの細かさ。CSS の 1px を何画素で描くか */
export const fineness = () => Math.min(devicePixelRatio || 1, 2)

/** 動いている間の細かさ。画素の数を budget までに抑える */
export function movingFineness(width: number, height: number, budget: number, low: number) {
  return Math.min(fineness(), Math.max(low, Math.sqrt(budget / (width * height))))
}
