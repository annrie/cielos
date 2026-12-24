// 気圧の式。塗り分け(GLSL)と、数字を線の上に置く計算(TS)が同じ値になるよう、並べて置く。
// 長さの単位は Place.unit(横長では器の高さ)、原点は器の中央、y は下向き

/** 等圧線の間隔。1本で 4hPa、いちばん内側が 1020 */
const STEP = 0.052
/** 題字のすぐ外を広めに取る分 */
const EDGE = 0.016

export const PRESSURE_GLSL = `
const float STEP = ${STEP}, EDGE = ${EDGE};
float breeze(vec2 p, float t) {
  return .5 * sin(p.x * 3.1 + 1.2 * sin(p.y * 2.3 + t * .11) + t * .16)
    + .5 * sin(p.y * 4.3 - 1.1 * sin(p.x * 1.7 - t * .09) + 2. + t * .05);
}
float meet(float a, float b, float k) {
  float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
  return mix(b, a, h) - k * h * (1. - h);
}
float bend(float along) { return .045 * sin(along * 5.) + .10 * along; }
float pressure(vec2 p, float word, float pair, vec3 sun, float gap, float t, vec3 mouse) {
  float d = meet(meet(word, length(p - sun.xy) - sun.z, .10), pair + .006, .05);
  float f = d + .075 * breeze(p, t) * smoothstep(.02, .35, d);
  f += .05 * exp(-abs(gap) * 8.) * smoothstep(0., .12, d);
  vec2 m = p - mouse.xy;
  f -= mouse.z * .06 * exp(-dot(m, m) * 26.) * smoothstep(0., .10, d);
  return (f - EDGE) / STEP;
}`

/** 空気の揺らぎ。等圧線がゆっくり動く */
function breeze(x: number, y: number, t: number) {
  return 0.5 * Math.sin(x * 3.1 + 1.2 * Math.sin(y * 2.3 + t * 0.11) + t * 0.16)
    + 0.5 * Math.sin(y * 4.3 - 1.1 * Math.sin(x * 1.7 - t * 0.09) + 2 + t * 0.05)
}

/** 近い2つの形を、なめらかにつなぐ */
function meet(a: number, b: number, k: number) {
  const h = Math.min(1, Math.max(0, 0.5 + 0.5 * (b - a) / k))
  return b + (a - b) * h - k * h * (1 - h)
}

function smoothstep(from: number, till: number, x: number) {
  const k = Math.min(1, Math.max(0, (x - from) / (till - from)))
  return k * k * (3 - 2 * k)
}

/** 前線の曲がり。along は前線に沿った位置 */
export const bend = (along: number) => 0.045 * Math.sin(along * 5) + 0.1 * along

/** [横, 縦, 半径] または [横, 縦, 強さ] */
export type Spot = [number, number, number]

/**
 * 何本めの等圧線の外にいるか。0 より小さければ 1020 の内側。
 * word・pair は題字と2人の縁までの距離、gap は前線までの距離
 */
export function pressure(x: number, y: number, word: number, pair: number, sun: Spot, gap: number, t: number, mouse: Spot) {
  const d = meet(meet(word, Math.hypot(x - sun[0], y - sun[1]) - sun[2], 0.1), pair + 0.006, 0.05)
  let f = d + 0.075 * breeze(x, y, t) * smoothstep(0.02, 0.35, d)
  f += 0.05 * Math.exp(-Math.abs(gap) * 8) * smoothstep(0, 0.12, d) // 前線のそばで等圧線が折れる
  f -= mouse[2] * 0.06 * Math.exp(-((x - mouse[0]) ** 2 + (y - mouse[1]) ** 2) * 26) * smoothstep(0, 0.1, d)
  return (f - EDGE) / STEP
}
