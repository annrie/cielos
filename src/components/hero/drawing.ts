// canvas に描くヒーロー(building / airport)が共に使う道具

export const clamp = (v: number, low = 0, high = 1) => Math.max(low, Math.min(high, v))

export function smooth(from: number, to: number, v: number) {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** 0〜1 の、いつも同じ乱数 */
export function chance(a: number, b = 0) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export function layer(width: number, height: number, willReadFrequently = false) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(width))
  canvas.height = Math.max(1, Math.ceil(height))
  return canvas.getContext('2d', { willReadFrequently })!
}

/** Safari は使い終えた canvas の記憶域をすぐには返さないので、大きさを 0 にして手放す */
export function release(canvases: Iterable<HTMLCanvasElement>) {
  for (const canvas of canvases)
    canvas.width = canvas.height = 0
}

/** tokens.css の --hero-<種類>-<昼か夜>-<名前> を読む */
export function readPaint<Name extends string>(prefix: string, names: readonly Name[]) {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(names.map(name => [name, style.getPropertyValue(`--hero-${prefix}-${name}`).trim()])) as Record<Name, string>
}

/** readPaint と同じ色を、シェーダーに渡す 0〜1 の赤・緑・青で返す。色の書き方(#・rgb・oklch など)を問わないよう、塗って読み取る */
export function readTints<Name extends string>(prefix: string, names: readonly Name[]) {
  const paint = readPaint(prefix, names)
  const g = layer(names.length, 1, true)
  names.forEach((name, i) => {
    g.fillStyle = paint[name]
    g.fillRect(i, 0, 1, 1)
  })
  const { data } = g.getImageData(0, 0, names.length, 1)
  return Object.fromEntries(names.map((name, i) => [name, [...data.subarray(i * 4, i * 4 + 3)].map(v => v / 255)])) as Record<Name, number[]>
}

/** 影絵を、昼と夜の色に塗る */
export function tinted(image: HTMLImageElement, colour: string) {
  const g = layer(image.naturalWidth / 2, image.naturalHeight / 2)
  g.drawImage(image, 0, 0, g.canvas.width, g.canvas.height)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = colour
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  return g.canvas
}

/** 角丸の四角の道筋。roundRect は対応していないブラウザがあるので、弧で描く */
export function traceRounded(g: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2)
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + width, y, x + width, y + height, r)
  g.arcTo(x + width, y + height, x, y + height, r)
  g.arcTo(x, y + height, x, y, r)
  g.arcTo(x, y, x + width, y, r)
  g.closePath()
}
