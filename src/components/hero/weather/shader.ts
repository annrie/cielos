import { PRESSURE_GLSL } from './pressure'

export const VERTEX = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0, 1); }`

/** uDay・uEvening は、等圧線の帯 8 色(1020 の内側から外へ)と、線・太陽・題字・2人の色。scene.ts が tokens.css から読んで渡す */
export const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uSize, uCoupleAt, uCoupleSize;
uniform vec3 uSunDay, uSunEvening, uMouse, uDay[12], uEvening[12];
uniform float uUnit, uTime, uFront, uSide, uTall;
uniform sampler2D uField, uCouple;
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
  vec3 c = evening ? uEvening[band] : uDay[band];

  // 等圧線。1020 と 1000 は太くする
  float n = floor(v + .5), bold = mod(n - 1., 5.) < .5 ? 1. : 0.;
  float line = 1. - smoothstep(mix(.55, 1.35, bold), mix(1.45, 2.4, bold), abs(v - n) / soft);
  if (n > .5 && n < 9.5)
    c = mix(c, evening ? uEvening[8] : uDay[8], line * mix(.72, .9, bold));

  float disc = length(p - sun.xy) - sun.z, thin = 1. / uUnit;
  c = mix(c, evening ? uEvening[9] : uDay[9], smoothstep(thin, -thin, disc));
  float edge = min(fwidth(reach.r) * .75, .004);
  c = mix(c, evening ? uEvening[10] : uDay[10], smoothstep(edge, -edge, reach.r));
  vec2 q = (p - uCoupleAt) / uCoupleSize + .5;
  if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.)
    c = mix(c, evening ? uEvening[11] : uDay[11], texture(uCouple, q).a);
  color = vec4(c, 1.);
}`
