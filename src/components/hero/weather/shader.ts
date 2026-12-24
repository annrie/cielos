import { PRESSURE_GLSL } from './pressure'

export const VERTEX = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0, 1); }`

/** 等圧線の帯は 1020 から外へ 8 色。地の色と文字の色は tokens.css の --hero-weather-* と対 */
export const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uSize, uCoupleAt, uCoupleSize;
uniform vec3 uSunDay, uSunEvening, uMouse;
uniform float uUnit, uTime, uFront, uSide, uTall;
uniform sampler2D uField, uCouple;
const vec3 DAY[8] = vec3[8](
  vec3(1., .976, .906), vec3(.820, .945, .937), vec3(.596, .878, .890), vec3(.325, .769, .847),
  vec3(.129, .620, .796), vec3(.078, .475, .706), vec3(.078, .345, .608), vec3(.086, .239, .490));
const vec3 EVENING[8] = vec3[8](
  vec3(1., .937, .702), vec3(1., .808, .396), vec3(1., .639, .267), vec3(.965, .439, .231),
  vec3(.851, .278, .310), vec3(.659, .200, .416), vec3(.431, .161, .463), vec3(.239, .125, .420));
${PRESSURE_GLSL}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 p = (px - .5 * uSize) / uUnit;
  bool tall = uTall > .5;
  float gap = (tall ? p.y : p.x) - uFront - bend(tall ? p.x : -p.y);
  bool evening = (gap > 0. ? 1. - uSide : uSide) > .5; // 前線の向こうは、次の時間の空
  vec3 sun = evening ? uSunEvening : uSunDay;
  vec2 reach = texture(uField, px / uSize).rg;

  float v = pressure(p, reach.r, reach.g, sun, gap, uTime, uMouse);
  float soft = min(fwidth(v), 4. / uUnit / STEP); // 前線の切れ目では微分が跳ぶので抑える
  int band = int(clamp(floor(v), 0., 7.));
  vec3 c = evening ? EVENING[band] : DAY[band];

  // 等圧線。1020 と 1000 は太くする
  float n = floor(v + .5), bold = mod(n - 1., 5.) < .5 ? 1. : 0.;
  float line = 1. - smoothstep(mix(.55, 1.35, bold), mix(1.45, 2.4, bold), abs(v - n) / soft);
  if (n > .5 && n < 9.5)
    c = mix(c, evening ? vec3(.196, .071, .278) : vec3(.051, .169, .376), line * mix(.72, .9, bold));

  float disc = length(p - sun.xy) - sun.z, thin = 1. / uUnit;
  c = mix(c, evening ? vec3(.941, .271, .180) : vec3(1., .808, .227), smoothstep(thin, -thin, disc));
  float edge = min(fwidth(reach.r) * .75, .004);
  c = mix(c, evening ? vec3(.169, .094, .361) : vec3(.949, .298, .169), smoothstep(edge, -edge, reach.r));
  vec2 q = (p - uCoupleAt) / uCoupleSize + .5;
  if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.)
    c = mix(c, evening ? vec3(.137, .047, .216) : vec3(.078, .188, .369), texture(uCouple, q).a);
  color = vec4(c, 1.);
}`
