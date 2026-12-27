// 「曇りガラス」の、ガラスの向こうの景色と、曇りの粒。大きさが変わったときだけ作り、シェーダーに絵として渡す

import type { HeroPhoto } from '../photo/settings'
import type { MistPlace } from './layout'
import { clamp, layer, release, smooth } from '../drawing'
import { fineness } from '../photo/gl'
import { cropOf } from '../photo/settings'

/** いつも同じ並びの、0〜1 の乱数 */
export function sequence(seed: number) {
  let s = seed
  return () => (s = s * 16807 % 2147483647) / 2147483647
}

/** 絵の1辺の上限。WebGL2 が使える端末なら、ほぼ受け取れる大きさ */
const FINEST = 4096

/**
 * 外の景色。拭く所に写真をちょうど合わせ、足りない外側は端の色を伸ばす。
 * 鏡写しにすると、店名の向こうに人の服が映って読めなくなる
 */
export function drawOutside(image: HTMLImageElement, { focus }: HeroPhoto, { width: W, height: H, wiped }: MistPlace) {
  const { naturalWidth: nw, naturalHeight: nh } = image
  const [cropX, cropY, cropW] = cropOf(image, wiped.width, wiped.height, focus)
  const k = wiped.width / cropW
  const [x, y, w, h] = [wiped.x - cropX * k, wiped.y - cropY * k, nw * k, nh * k]
  // 元の写真より細かくしても、きれいにはならない
  const s = Math.min(fineness(), Math.max(1, 1 / k), FINEST / Math.max(W, H))
  const g = layer(W * s, H * s)
  g.imageSmoothingQuality = 'high'
  g.scale(s, s)

  // 上と下は、写真の四隅の色をつなぐ(中央には人が写っていることが多い)
  const probe = layer(24, 24, true)
  probe.drawImage(image, 0, 0, 24, 24)
  const { data } = probe.getImageData(0, 0, 24, 24)
  const tone = (column: number, row: number) => {
    const i = (row * 24 + column) * 4
    return `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]})`
  }
  for (const [from, to, row] of [[0, y + 2, 0], [y + h - 2, H, 23]]) {
    if (to <= from)
      continue
    const fill = g.createLinearGradient(x, 0, x + w, 0)
    fill.addColorStop(0, tone(0, row))
    fill.addColorStop(1, tone(23, row))
    g.fillStyle = fill
    g.fillRect(0, from, W, to - from)
  }
  // 左右は、端の細い帯を横に伸ばす
  const strip = nw * 0.012
  if (x > 0)
    g.drawImage(image, 0, 0, strip, nh, 0, y, x + 2, h)
  if (x + w < W)
    g.drawImage(image, nw - strip, 0, strip, nh, x + w - 2, y, W - x - w + 2, h)
  g.drawImage(image, x, y, w, h)

  let light = 0
  for (let i = 0; i < data.length; i += 4)
    light += (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255 / 576
  release([probe.canvas])
  // 白っぽい写真に夜の色をかけると、明るいまま残って、白い花なども壁に溶ける。シェーダーで濃淡の比を保ったまま暗くする
  return { canvas: g.canvas, pale: smooth(0.62, 0.80, light) }
}

/** 曇りの向こうの、ぼけた景色(古い Safari の canvas は filter を持たないので、自分でぼかす) */
export function soften(from: HTMLCanvasElement, { width: W, height: H, unit, isNarrow }: MistPlace) {
  let shrunk = from
  while (shrunk.width > 400) {
    const half = layer(shrunk.width >> 1, shrunk.height >> 1)
    half.drawImage(shrunk, 0, 0, half.canvas.width, half.canvas.height)
    if (shrunk !== from)
      release([shrunk])
    shrunk = half.canvas
  }
  const w = 288
  const h = Math.max(8, Math.round(w * H / W))
  const g = layer(w, h, true)
  g.drawImage(shrunk, 0, 0, w, h)
  if (shrunk !== from)
    release([shrunk])
  const pixels = g.getImageData(0, 0, w, h)
  const reach = Math.max(1, Math.round(isNarrow ? 7 : 3.9 * unit * 1440 / W))
  let now = Float32Array.from(pixels.data)
  // 縦と横に3回ずつならすと、丸いぼけに近づく
  for (let pass = 0; pass < 6; pass++) {
    const next = new Float32Array(now.length).fill(255)
    const [dx, dy] = pass % 2 ? [0, 1] : [1, 0]
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        for (let channel = 0; channel < 3; channel++) {
          let sum = 0
          for (let o = -reach; o <= reach; o++)
            sum += now[(clamp(j + o * dy, 0, h - 1) * w + clamp(i + o * dx, 0, w - 1)) * 4 + channel]
          next[(j * w + i) * 4 + channel] = sum / (reach * 2 + 1)
        }
      }
    }
    now = next
  }
  pixels.data.set(now)
  g.putImageData(pixels, 0, 0)
  return g.canvas
}

/** むらの絵。赤と緑に線のゆらぎ、青に息の濃さのむら */
export function drawUneven({ width: W, height: H, unit }: MistPlace) {
  const w = Math.round(Math.min(640, W / 2.4))
  const h = Math.max(1, Math.round(w * H / W))
  const g = layer(w, h)
  const pixels = g.createImageData(w, h)
  const table = Float32Array.from({ length: 4096 }, sequence(5))
  const k = W / w / Math.max(0.62, unit)
  // 画素ごとに計算し直すと、画面の大きさを変えるたびに引っかかる。縦と横の升目は先に求めておく
  const cells = (count: number, scale: number, offset: number) => Array.from({ length: count }, (_, n) => {
    const at = n * k * scale + offset
    const from = Math.floor(at)
    return [from & 63, (from + 1) & 63, smooth(0, 1, at - from)]
  })
  const noise = (scale: number, offsetX: number, offsetY: number) => {
    const values = new Float32Array(w * h)
    const columns = cells(w, scale, offsetX)
    cells(h, scale, offsetY).forEach(([top, bottom, v], j) => {
      columns.forEach(([left, right, u], i) => {
        values[j * w + i] = (table[left * 64 + top] * (1 - u) + table[right * 64 + top] * u) * (1 - v)
          + (table[left * 64 + bottom] * (1 - u) + table[right * 64 + bottom] * u) * v
      })
    })
    return values
  }
  // どれも、大きなむらと細かいむらの重ね合わせ
  const mixes = [
    [noise(0.035, 0, 0), noise(0.16, 0, 0), 0.92],
    [noise(0.035, 29, 29), noise(0.16, 29, 0), 0.92],
    [noise(0.008, 7, 0), noise(0.024, 0, 11), 0.6],
  ] as const
  pixels.data.fill(255)
  mixes.forEach(([broad, fine, share], channel) => {
    for (let i = 0; i < w * h; i++)
      pixels.data[i * 4 + channel] = 255 * (broad[i] * share + fine[i] * (1 - share))
  })
  g.putImageData(pixels, 0, 0)
  return g.canvas
}

/** 細かい水滴。赤と緑に表面の向き、青に濃さを入れる */
export function drawDrops({ width: W, height: H, unit }: MistPlace) {
  const size = 40
  const dot = layer(size, size)
  const pixels = dot.createImageData(size, size)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const [x, y] = [(i + 0.5) / size * 2 - 1, (j + 0.5) / size * 2 - 1]
      pixels.data.set([127 + 127 * x, 127 + 127 * y, 255, 255 * (1 - smooth(0.8, 1, Math.hypot(x, y)))], (j * size + i) * 4)
    }
  }
  dot.putImageData(pixels, 0, 0)

  const s = Math.min(1.5, 2048 / W)
  const g = layer(W * s, H * s)
  const { width, height } = g.canvas
  g.fillStyle = 'rgb(127 127 0)' // 水滴の無い所
  g.fillRect(0, 0, width, height)
  const random = sequence(23)
  for (let i = 0; i < W * H / 1500; i++) {
    const big = random()
    const r = (0.7 + big ** 9 * 2.6 + random() * 0.5) * s * clamp(unit * 1.2, 0.8, 1.3)
    const x = random() * width
    const y = random() ** 0.8 * height
    g.drawImage(dot.canvas, x - r, y - r * 1.1, r * 2, r * 2.2)
  }
  release([dot.canvas])
  return g.canvas
}
