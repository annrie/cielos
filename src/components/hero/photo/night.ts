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
