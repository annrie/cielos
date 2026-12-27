// 壁・写真・窓の光・店名の影・写真の明かりを、1枚に描く式

import { NIGHTLY } from '../photo/night'

export const VERTEX = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'

/** tokens.css の --hero-window-* から渡す色。uniform の名前と、トークンの名前 */
export const TINTS = { moonTint: 'moon', lampTint: 'lamp', lampPhoto: 'lamp-photo', photoEdge: 'photo-edge' } as const

/** むらのある塗り壁。大きさが変わったときだけ描いて、下の式に絵として渡す */
export const WALL = `precision highp float;
uniform vec3 wall;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 p = gl_FragCoord.xy, t = mat2(.8, .6, -.6, .8) * p;
  float n = vn(t * .006) * .34 + vn(t.yx * .021 + 7.) * .26 + vn(t * .11) * .14 + vn(p * .7) * .26;
  gl_FragColor = vec4(wall * (.978 + .044 * n), 1.); }`

export const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float fine, unit, cloud, lamp, moon, dusk, glow;
uniform vec4 frame; // 写真の左・上・幅・高さ
uniform vec4 pane[4];
uniform vec2 center, nameBox, sunAt, sunSkew, moonAt;
uniform vec3 amb, sun, moonTint, lampTint, lampPhoto, photoEdge;
uniform sampler2D photo, name, plaster;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float box(vec2 p, vec4 b, float r){ vec2 a = smoothstep(-r, r, p - b.xy) * smoothstep(-r, r, b.zw - p); return a.x * a.y; }
// 影の輪郭は、近い所ほど細く、遠い所ほど太くぼける。先に焼いた2とおり(赤が細い方、緑が太い方)を混ぜる
float word(vec2 w, float k){
  vec2 q = w / nameBox + .5; if (min(q.x, q.y) < 0. || max(q.x, q.y) > 1.) return 0.;
  vec2 t = texture2D(name, q).rg; return min(1., mix(t.r, t.g, k) * 1.06); }
${NIGHTLY}
float ink = 0.; // 店名の影の濃さ。まわりの明かりも少しさえぎる
// 斜めに落ちた窓の光。skew は横と縦の傾き
float window(vec2 p, vec2 shift, vec2 skew, float r){
  vec2 d = p - center - shift; float k = 1. - skew.x * skew.y; vec2 w = vec2(d.x - skew.x * d.y, d.y - skew.y * d.x) / k;
  float far = clamp(-w.y / size.y * 2., 0., 1.), soft = r * (1. + 1.1 * far);
  float g = 0.; for (int i = 0; i < 4; i++) if (pane[i].z > pane[i].x) g += box(w, pane[i], soft * 1.25);
  g = min(g, 1.); float k2 = word(w, clamp(far + r / unit * .5 - 1.05, 0., 1.)); ink = max(ink, g * k2); return g * (1. - k2); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * fine - gl_FragCoord.y) / fine;
  vec4 R = vec4(frame.xy, frame.xy + frame.zw);
  float on = box(p, R, .6 / fine);
  vec3 wall = texture2D(plaster, gl_FragCoord.xy / (size * fine)).rgb;
  // 写真は壁より少し手前にあるので、光は縁でわずかにずれる
  vec2 lift = on * vec2(6., -4.) * unit;
  vec3 day = vec3(0.), night = vec3(0.);
  float sunOn = max(sun.r, max(sun.g, sun.b));
  if (sunOn > .002) {
    float g = window(p + lift, sunAt * size, sunSkew, 2.1 * unit);
    float fall = (1. - on) * box(p - vec2(13., 17.) * unit, R, 6. * unit);
    day = sun * cloud * g * (1. - .92 * fall); ink *= min(1., sunOn * 3.);
  }
  if (moon > .002) {
    float g = window(p + lift, moonAt * size, vec2(.25, -.09), 2.7 * unit);
    night += moonTint * moon * g * mix(1., .55, on); ink *= moon;
  }
  if (lamp > .002) { // 写真の上の明かり。壁には山形の光、写真には上から下へ弱まる光
    vec2 half_ = frame.zw * .5, o = R.xy + half_, out_ = max(abs(p - o) - half_, 0.);
    float v = clamp((p.y - R.y) / frame.w, 0., 1.);
    if (p.y < R.y) out_.y *= 1.9; // 上には広げない(メニューがある)
    float halo = exp(-length(out_) / (74. * unit)) * mix(1., .10, v);
    float fall = (1. - on) * box(p - vec2(0., 20.) * unit, R + vec4(6., 0., -6., 0.) * unit, 13. * unit);
    float inside = mix(1.06, .52, v) * mix(.62, 1., smoothstep(1.1, .15, abs(p.x - o.x) / half_.x));
    night += lamp * mix(lampTint * halo * .52 * (1. - .85 * fall), lampPhoto * inside * .98, on);
  }
  // 写真の縁にたまる、うすい陰
  float ao = (1. - on) * box(p - vec2(0., 5.) * unit, R + vec4(-2., -2., 2., 2.) * unit, 20. * unit);
  vec3 lit = amb * (1. - .24 * ao) * (1. - .20 * ink) + day + night;
  vec3 pic = texture2D(photo, (p - R.xy) / frame.zw).rgb;
  vec2 e = min(p - R.xy, R.zw - p);
  pic = mix(pic, photoEdge, .55 * (1. - smoothstep(.6, 1.6, min(e.x, e.y))));
  pic = mix(pic, nightly(pic), dusk);
  vec3 c = mix(wall, pic, on) * lit;
  c += (h1(gl_FragCoord.xy) - .5) / 200.;
  gl_FragColor = vec4(c, 1.);
}`
