// 布の揺れと、布に当たる光の式。布は網目に分け、頂点を動かして揺らす

import { NIGHTLY } from '../photo/night'

export const MAX_BULBS = 14

export const VERTEX = `#version 300 es
precision highp float;
in vec2 a;
uniform vec4 sheet; // 布の左・上・幅・高さ
uniform vec2 size, rope; // 部品の大きさ / ロープの高さ・たるみ
uniform float off, phase, wind, lag, seed, spans, wide, ripple; // wide と ripple は、しわと風の波の細かさ
out vec2 q; out vec2 at; out float fold;
float swell(vec2 p){
  float v = p.y, x = p.x * wide, r = p.x * ripple, k = .20 + .95 * v;
  float h = k * (.42 * sin(x * 9. + .7 * sin(v * 2.2) + 2.6 + seed) + .15 * sin(x * 21. - v * 1.6 + 2. + seed * 2.)) + .30 * v * sin(x * 3.6 - v * 1.6 + .4 + seed);
  // 風。波が左上から右下へ走る
  return h + wind * pow(v, 1.15) * (.95 * sin(r * 5.2 + v * 2.6 - phase) + .42 * sin(r * 10.5 + v * 4.2 - phase * 1.7 + 1.3) + .6 * v * sin(phase * .62 - v * 1.9)); }
void main(){
  q = a; float v = a.y, e = .004, h = swell(a);
  fold = (swell(a + vec2(e, 0.)) - swell(a - vec2(e, 0.))) / (2. * e) + .5 * (swell(a + vec2(0., e)) - swell(a - vec2(0., e))) / (2. * e);
  vec2 p = sheet.xy + a * sheet.zw + vec2(off, 0.);
  p.y += rope.y * sin(3.14159 * clamp(p.x / size.x, 0., 1.));
  p.y += sheet.w * .013 * abs(sin(3.14159 * spans * a.x)) * pow(1. - v, 5.); // ばさみの間は少し落ちる。ばさみの所は動かない
  p.x += lag * pow(v, 1.4);
  p.y -= (lag * lag / sheet.w * .5 + wind * sheet.w * .022 * (1. + .5 * sin(phase * .62))) * v * v;
  p.y += h * sheet.w * .0065 * v;
  vec2 o = sheet.xy + vec2(off + sheet.z * .5, sheet.w * .5);
  p = o + (p - o) * (1. + h * .014 * v); // 手前にふくらむと大きく見える
  at = p;
  gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); }`

export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 q; in vec2 at; in float fold; out vec4 o;
uniform sampler2D print; uniform vec4 photo; uniform vec3 lamps[${MAX_BULBS}]; uniform float night, keep, glow, reach, dip;
uniform vec3 lamp;
${NIGHTLY}
void main(){
  vec2 f = fwidth(q) * 1.1, d = min(q, 1. - q) / f; float m = clamp(min(d.x, d.y), 0., 1.);
  vec3 t = texture(print, q).rgb;
  vec2 i = step(photo.xy, q) * step(q, photo.zw); float on = i.x * i.y;
  if (night > .5 && keep < .5) t = mix(t, nightly(t), on);
  // 白い布は、明るいしわが白のまま飛ぶ。風の間だけ地を少し暗くして、しわの明るい側も見せる
  float li = clamp(1. + .030 * fold - dip * (1. - night) * pow(q.y, 1.15), .62, 1.26);
  vec3 c = mix(t * li + vec3(.045, .04, .03) * max(0., li - 1.) * 3., t * mix(1., li, .85), night);
  if (night > .5) { // 後ろの電球が布を透かして明るくする
    float g = 0.; for (int k = 0; k < ${MAX_BULBS}; k++) { vec2 r = (at - lamps[k].xy) / reach; g += lamps[k].z * exp(-dot(r, r)); }
    g = 1. - exp(-g); c = c * mix(1., .94, on) + (c * .9 + vec3(.05, .03, .01)) * lamp * g * mix(1., .38, on); }
  o = vec4(c, 1.) * m; }`
