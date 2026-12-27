import { smooth } from '../drawing'

/**
 * 昼の写真を夜の色にする。明るさだけを取り出して、紺から月明かり(glow が 1 なら夕焼け)の色へ置き直し、元の色を少し残す。
 * 使う側のシェーダーで uniform float glow を宣言しておく
 */
export const NIGHTLY = `vec3 nightly(vec3 c){
  float l = dot(c, vec3(.3, .59, .11)), t = smoothstep(.05, .95, l);
  vec3 g = mix(vec3(.010, .017, .043), mix(vec3(.10, .185, .38), vec3(.13, .165, .35), glow), smoothstep(0., .5, t));
  g = mix(g, mix(vec3(.37, .47, .68), vec3(.80, .57, .49), glow), smoothstep(.45, 1., t));
  return mix(g, g * (c / max(l, .04)), .35);
}`

/** nightly と同じ式。小さな絵を canvas で塗るときに使う。色は 0〜1 */
export function nightlyOf(colour: [number, number, number], isGlow: boolean) {
  const light = colour[0] * 0.3 + colour[1] * 0.59 + colour[2] * 0.11
  const t = smooth(0.05, 0.95, light)
  const middle = isGlow ? [0.13, 0.165, 0.35] : [0.10, 0.185, 0.38]
  const bright = isGlow ? [0.80, 0.57, 0.49] : [0.37, 0.47, 0.68]
  return colour.map((v, i) => {
    let to = [0.010, 0.017, 0.043][i]
    to += (middle[i] - to) * smooth(0, 0.5, t)
    to += (bright[i] - to) * smooth(0.45, 1, t)
    return to + (to * v / Math.max(light, 0.04) - to) * 0.35
  })
}
