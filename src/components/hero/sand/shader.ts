// 砂に彫った題字・波・二人の影を1枚に描く式。
// a は絵の座標(絵の幅を 1 とする)。縦長の画面では絵を 90 度回し、海を下に置く

export const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

export const FRAGMENT = `precision highp float;
uniform sampler2D uDay,uEve,uText,uMan,uShore,uNoise;
uniform vec2 uRes; uniform float uScale,uTall,uT,uSweep,uEveSand,uEveSea,uWrite,uCast,uWet; uniform vec4 uBox; uniform vec2 uOff;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f+.5)/256.).r;}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15;}
vec3 pic(sampler2D s,vec2 a){return texture2D(s,vec2(a.x,a.y*1.5)).rgb;}
float shore(float y){return texture2D(uShore,vec2(y*1.5*.96875+.015625,.5)).r*.25+.6;}
// 字の凹み。縁を砂らしく崩し、外側に掻き出した砂の盛り上がりを付ける
vec2 rough(vec2 p){float k=uBox.w;return p+(vec2(fbm(p/k*26.),fbm(p/k*26.+31.))-.5)*k*.022+(vec2(noise(p/k*70.),noise(p/k*70.+9.))-.5)*k*.004;}
float relief(vec2 p){
  vec4 m=texture2D(uText,rough(p)/uRes);
  float x=(p.x-uBox.x)/uBox.z+(fbm(p/uBox.w*9.)-.5)*.10;
  float on=smoothstep(x-.02,x+.05,uWrite*1.2-.06);
  float groove=smoothstep(.22,.78,m.r);
  return on*(-groove*(.92+.16*fbm(p/uBox.w*40.))+m.g*(1.-groove)*1.1);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 a=uTall>.5?vec2(p.y+uOff.y,(uRes.x-p.x)+uOff.x)/uScale:(p+uOff)/uScale;
  float s=shore(a.y);
  float lap=.008*(1.+sin(uT*.75))+.004*sin(uT*.5+a.y*14.);
  float front=s-lap-uSweep*(1.+.09*sin(a.y*8.+1.5)+.045*sin(a.y*21.+uT*.8)+.05*(fbm(vec2(a.y*7.,uT*.25))-.5));
  float d=a.x-front;
  vec3 col;
  // 砂
  vec3 sand=mix(pic(uDay,a),pic(uEve,a),uEveSand);
  float e=max(1.,uBox.w*.010);
  float h0=relief(p),hx=relief(p+vec2(e,0.))-h0,hy=relief(p+vec2(0.,e))-h0;
  vec2 L=mix(vec2(-.62,-.78),uTall>.5?vec2(.2,.98):vec2(.93,.37),uEveSand);
  float sh=hx*L.x+hy*L.y;
  float deep=clamp(-h0,0.,1.),heap=clamp(h0,0.,1.);
  vec3 dark=mix(vec3(.60,.41,.25),vec3(.50,.20,.24),uEveSand),lite=mix(vec3(1.10,1.08,1.04),vec3(1.22,1.12,.98),uEveSand);
  sand*=mix(vec3(1.),mix(vec3(.88,.78,.66),vec3(.80,.68,.74),uEveSand),deep);
  sand=mix(sand,sand*dark,clamp(sh*1.5,0.,.9));
  sand=mix(sand,min(sand*lite+.02,vec3(1.)),clamp(-sh*1.7*(1.-deep*.5)+heap*.42,0.,1.));
  // 光の来る側の壁が、溝の底に落とす影
  float shade=deep*(1.-smoothstep(.1,.75,texture2D(uText,(rough(p)+L*uBox.w*.045)/uRes).r));
  sand*=mix(vec3(1.),mix(vec3(.74,.62,.52),vec3(.66,.52,.66),uEveSand),shade);
  float rim=smoothstep(.30,.48,deep)*smoothstep(.80,.55,deep);
  sand=mix(sand,sand*dark*.86,rim*.42*(1.-clamp(sh*2.,0.,1.)));
  // 波の引いたあとの湿り
  float wet=uWet*smoothstep(.0,.05,-d+.05)*smoothstep(1.1,.2,-d+(1.-uWet)*.9);
  sand*=mix(vec3(1.),vec3(.88,.82,.80),wet);
  // 岸に立つ二人の影
  float man=texture2D(uMan,p/uRes).r*uCast;
  sand=mix(sand,sand*vec3(.47,.43,.80)+vec3(.02,0.,.07),man*.92);
  // 海。絵の海をそのまま岸へずらし、沖は引き伸ばして足す
  float g=d<.13?d:.13+(d-.13)*(uSweep>.001?mix(1.,.2,smoothstep(0.,.35,uSweep)):1.);
  float sx=s+g; sx=sx>.997?1.994-sx:sx;
  vec2 q=vec2(sx,a.y)+(vec2(fbm(a*16.+uT*.22),fbm(a*16.+40.-uT*.2))-.5)*.010*smoothstep(0.,.05,d);
  vec3 sea=mix(pic(uDay,q),pic(uEve,q),uEveSea);
  float big=smoothstep(.02,.3,uSweep);
  float n=abs(fbm(vec2(a.x+uSweep,a.y)*vec2(13.,17.)+vec2(uT*.3,0.))-.5)*2.;
  float lace=smoothstep(.13,.02,n)*big*(.5*exp(-d*3.2)+.08);
  float lip=big*smoothstep(.034+.03*noise(vec2(a.y*60.,uT)),.0,d);
  vec3 foam=mix(vec3(1.,1.,.985),vec3(1.,.90,.80),uEveSea);
  sea=mix(sea,foam,clamp(max(lace,lip),0.,.95));
  sea*=mix(vec3(1.),vec3(.62,.55,.72),man*.7);
  sand*=1.-.28*smoothstep(-.012,0.,d)*big;
  col=mix(sand,sea,smoothstep(-.0012,.0022,d));
  gl_FragColor=vec4(col,1.);
}`

/** 絵の上端から下端まで、等間隔に拾った波打ち際の位置(絵の幅を 1 とする)。絵を替えたら拾い直す */
export const SHORE = [0.648, 0.659, 0.661, 0.661, 0.675, 0.694, 0.698, 0.695, 0.686, 0.69, 0.699, 0.723, 0.728, 0.733, 0.74, 0.738, 0.734, 0.735, 0.723, 0.722, 0.724, 0.739, 0.76, 0.772, 0.782, 0.787, 0.782, 0.775, 0.782, 0.796, 0.796, 0.807]
