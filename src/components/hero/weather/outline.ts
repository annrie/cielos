/** 形の濃さ(0〜255)を並べた絵。縁までの距離を測るもと */
export interface Shapes {
  width: number
  height: number
  word: Uint8Array
  pair: Uint8Array
}

const FAR = 1e9

/** 各マスから、いちばん近い 0 のマスまでの距離の2乗を求める(Felzenszwalb の方法) */
function spread(cells: Float32Array, width: number, height: number) {
  const n = Math.max(width, height)
  const f = new Float32Array(n)
  const v = new Int32Array(n)
  const z = new Float32Array(n + 1)

  const sweep = (start: number, stride: number, count: number) => {
    let isFlat = true
    for (let q = 0; q < count; q++) {
      f[q] = cells[start + q * stride]
      if (f[q] > 0)
        isFlat = false
    }
    if (isFlat)
      return // どこも縁の上なら、計算しなくても 0
    let k = 0
    v[0] = 0
    z[0] = -FAR
    z[1] = FAR
    for (let q = 1; q < count; q++) {
      let s = 0
      do {
        const r = v[k]
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r)
      } while (s <= z[k] && --k > -1)
      k++
      v[k] = q
      z[k] = s
      z[k + 1] = FAR
    }
    k = 0
    for (let q = 0; q < count; q++) {
      while (z[k + 1] < q)
        k++
      cells[start + q * stride] = (q - v[k]) ** 2 + f[v[k]]
    }
  }

  for (let x = 0; x < width; x++)
    sweep(x, width, height)
  for (let y = 0; y < height; y++)
    sweep(y * width, 1, width)
}

/** 縁までの距離。外は正、内は負。field の offset から1つおきに書き込む */
function measure(alpha: Uint8Array, width: number, height: number, field: Float32Array, offset: number) {
  const outside = new Float32Array(alpha.length)
  const inside = new Float32Array(alpha.length)
  for (let i = 0; i < alpha.length; i++) {
    const a = alpha[i] / 255
    // 読み取り防止のためにわずかな揺れを混ぜるブラウザがあるので、両端は切り捨てる
    outside[i] = a > 0.97 ? 0 : a < 0.03 ? FAR : Math.max(0, 0.5 - a) ** 2
    inside[i] = a < 0.03 ? 0 : a > 0.97 ? FAR : Math.max(0, a - 0.5) ** 2
  }
  spread(outside, width, height)
  spread(inside, width, height)
  for (let i = 0; i < alpha.length; i++)
    field[i * 2 + offset] = Math.sqrt(outside[i]) - Math.sqrt(inside[i])
}

/** 題字までの距離と、2人までの距離を、マスごとに並べて返す。単位はマス */
export function outline({ width, height, word, pair }: Shapes) {
  const field = new Float32Array(width * height * 2)
  measure(word, width, height, field, 0)
  measure(pair, width, height, field, 1)
  return field
}
