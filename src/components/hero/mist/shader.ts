// ガラスの向こうの景色・曇り・拭いた跡・水滴・部屋の明かりを、1枚に描く式

import { NIGHTLY } from '../photo/night'

/** tokens.css の --hero-mist-* から渡す色。uniform の名前と、トークンの名前 */
export const TINTS = { dayFog: 'day-fog', nightFog: 'night-fog', lampTint: 'lamp', glint: 'glint' } as const

export const VERTEX = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

export const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D scene, soft, drop, wiped, touch, rough;
uniform vec2 size; uniform float fine, unit, narrow;
uniform float night, dusk, glow, keep, pale; // 夜の進み具合・夕焼けの濃さ・夜の色の種類・白っぽい写真か
uniform float write, wipe, puff, thick, touched; // 店名を書く・手で拭く・息が広がる・息の濃さ・なでた跡があるか
uniform vec2 mouth, menu; uniform float reach; uniform vec3 bead; // 口もと・メニューの左端と高さ・息の届く広さ・しずく
uniform vec3 dayFog, nightFog, lampTint, glint;
out vec4 o;
// 細かいざらつき。整数で計算する(小数だと、環境によって規則的な模様が出る)
float h1(vec2 p){ uvec2 k = uvec2(p) * uvec2(1597334673U, 3812015801U); uint n = (k.x ^ k.y) * 1597334673U; n ^= n >> 15; return float(n * 2246822519U >> 8) / 16777215.; }
float luma(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
${NIGHTLY}
vec3 sky(vec3 c){ // 昼→夕焼け→夜
  vec3 e = c * vec3(1.0, .70, .62) + vec3(.05, .01, .04);
  vec3 dark = mix(nightly(c), c * mix(vec3(.25, .31, .47), vec3(.52, .37, .36), glow), pale);
  return mix(mix(c, e, dusk), mix(dark, c, keep), night); }
float jag; // 拭いた先のふちを、まっすぐにしない
vec2 shown(vec2 q){ // いま見えている、拭いた所と店名
  vec3 t = texture(wiped, q).rgb; float f = max(0., t.b + jag);
  vec2 v = vec2(t.r * smoothstep(f, f + .035, wipe * 1.08), t.g * smoothstep(t.b, t.b + .03, write * 1.04));
  if (touched > 0.) v.r = max(v.r, texture(touch, q).r);
  return v; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine, uv = p / size;
  // 指で書いた線のゆらぎ
  vec3 rg = texture(rough, uv).rgb; float n = rg.b; jag = (rg.r + rg.g - 1.) * .035;
  vec2 q = (p + (rg.rg - .5) * 4.4 * unit) / size, e = 1.8 * unit / size;
  vec2 mm = shown(q); float m = max(mm.r, mm.g), ink = mm.g;
  vec2 hx = shown(q + vec2(e.x, 0.)) - shown(q - vec2(e.x, 0.)), hy = shown(q + vec2(0., e.y)) - shown(q - vec2(0., e.y));
  vec2 g = vec2(hx.g, hy.g) + vec2(hx.r, hy.r) * .35;
  // 息。口もとから広がる
  float far = length((p - mouth) / size.x) / reach;
  float b = puff <= 0. ? 0. : 1. - smoothstep(puff - .30, puff, far + (n - .5) * .22);
  m *= 1. - b; g *= 1. - b; ink *= 1. - b;
  float ridge = min(1., length(g) * 1.6);
  vec3 clear = sky(texture(scene, uv + g * .006).rgb), mist = sky(texture(soft, uv).rgb);
  // 店名の所は、どんな写真でも読めるように、曇りより沈んだ色にそろえる
  vec3 deep = mix(clear, mist, .45); float dl = luma(deep);
  deep = mix(vec3(dl), deep, 1.35) * min(1., mix(mix(.46, .42, dusk), .085, night) / max(dl, .02));
  deep = mix(deep, deep + vec3(-.05, .0, .035), 1. - night);
  clear = mix(clear, max(deep, 0.), ink);
  // 夜は、部屋の明かりが曇りを照らす。狭い画面では上の全体を照らし、店名とメニューの両方を濃い字で読めるようにする
  vec2 lp = narrow > .5
    ? (p - vec2(size.x * .60, size.y * .07)) / vec2(size.x * .95, size.y * .36)
    : (p - vec2(size.x * .18, size.y * .10)) / vec2(max(size.x * .36, size.y * .42), size.y * .62);
  float lamp = exp(-dot(lp, lp)) + .22 * exp(-dot(lp, lp) * 7.);
  // 広い画面の夜は、メニューの字が明るい。明かりの中まで伸びてきたら、その後ろの明かりだけ、なだらかに弱める
  if (narrow < .5) {
    float under = smoothstep(-.30, -.01, (p.x - menu.x) / size.x) * (1. - smoothstep(.7, 3.6, p.y / max(menu.y, 1.)));
    lamp = mix(lamp, min(lamp, .40), under * (1. - smoothstep(.42, .52, menu.x / size.x))); }
  float body = clamp(mix(.56, .60 + .16 * min(lamp, 1.), night) + .10 * (n - .5) + .30 * (b + thick) + .06 * uv.y, 0., .93);
  vec3 evening = mix(vec3(.79, .74, .83), vec3(.99, .82, .69), smoothstep(.05, .80, uv.y));
  vec3 white = mix(mix(dayFog, evening, dusk), nightFog + lampTint * lamp, night);
  vec3 fog = mix(mist, white, body);
  vec3 c = mix(fog, clear * mix(.97, 1., night) + lampTint * .078 * lamp * night, smoothstep(.04, .96, m));
  // 拭いたふちに寄った水
  c += ridge * (dot(normalize(g + 1e-5), vec2(-.55, -.83)) * mix(.10, .07, night) - .02);
  // 水滴。向こうの景色が逆さに映る
  vec3 d = texture(drop, uv).rgb;
  float on = d.b * mix(1., .30, m);
  vec2 k = d.rg * 2. - 1.;
  if (bead.z > 0.) { vec2 r = (p - bead.xy) / (bead.z * vec2(1., 1.18)); float a = 1. - smoothstep(.82, 1., length(r)); on = max(on, a); k = mix(k, r, step(.01, a)); }
  if (on > .01) {
    vec3 r = mix(mist, fog, .35);
    vec3 shine = mix(glint * .75, lampTint * .68 * (lamp + .12), night);
    r = r * (1. - .20 * smoothstep(.5, 1., length(k)) + .16 * k.y) + shine * (1. - smoothstep(.10, .42, length(k - vec2(-.36, -.46))));
    c = mix(c, r, on * .72); }
  o = vec4(c + (h1(p * fine) - .5) * .008, 1.);
}`
