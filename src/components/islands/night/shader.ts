// Painted starry-night sky (from the approved v5 mockup). Uniforms: R res, T time, M parallax [-1,1], P pointer (sky space), A pointer activity [0,1].
export const FRAG = `
precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform vec2 P; uniform float A;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
vec2 rot(vec2 d, float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c)*d; }
// one Van Gogh whirl: twist space around c
vec2 whirl(vec2 p, vec2 c, float r, float k){ vec2 d=p-c; float l=length(d); return c + rot(d, k*exp(-l*l/(r*r))); }
vec3 pal(float x){
  vec3 a=vec3(.008,.015,.05), b=vec3(.03,.07,.2), c=vec3(.1,.2,.45), d=vec3(.35,.48,.7);
  x=clamp(x,0.,1.);
  return x<.33 ? mix(a,b,x/.33) : x<.66 ? mix(b,c,(x-.33)/.33) : mix(c,d,(x-.66)/.34);
}
// star with painted concentric halo rings
vec3 halo(vec2 p, vec2 c, float r, float t, vec3 core){
  float near = A*exp(-dot(c-P,c-P)/.02);   // cursor proximity
  r *= 1. + .6*near; t *= 1. + 2.*near;
  float d = length(p-c);
  float rings = .5+.5*cos(d*140. - t*1.5 + n(p*30.)*3.);
  float body = 1.-smoothstep(r*.25, r*.35, d);
  float glow = (1.-smoothstep(r*.3, r, d)) * (.35 + .65*rings);
  return core*body*1.2 + mix(vec3(.95,.85,.4), vec3(.6,.75,1.), smoothstep(r*.3,r,d))*glow*(.32 + .5*near);
}
void main(){
  vec2 uv = gl_FragCoord.xy/R; float asp = R.x/R.y;
  vec2 p = vec2(uv.x*asp, uv.y) + M*.01;
  float t = T;
  // the big double whirl across the middle of the sky + a smaller one by the moon
  vec2 w = whirl(p, vec2(.52*asp,.55), .16, 3.2 + .3*sin(t*.2));
  w = whirl(w, vec2(.7*asp,.47), .11, -2.8 + .3*cos(t*.17));
  w = whirl(w, vec2(.3*asp,.62), .1, 2.2);
  w = whirl(w, P, .12, 2.4*A);            // the brushwork curls around the cursor
  vec2 orbit = vec2(.52*asp,.55);
  vec2 sp = orbit + rot(p - orbit, t*.006);  // stars slowly wheel around the big whirl
  // flowing field; its isolines become the brush strokes
  vec2 q = vec2(fbm(w*1.8 + vec2(t*.02,0.)), fbm(w*1.8 + vec2(5.2,1.3) - t*.015));
  float f = fbm(w*2. + 1.6*q);
  float strokes = .5+.5*sin(f*70. + n(w*12.)*4.);
  float dash = smoothstep(.25,.75, n(vec2(f*40., dot(w, vec2(.7,.7))*14.)));
  float band = exp(-pow((uv.y - (.25 + .5*uv.x) + .06*sin(uv.x*7.+t*.1))*2.6, 2.));
  float lvl = floor((.25 + .55*uv.y*0. + f*.75 + band*.35) * 7.)/7.;   // posterised like paint dabs
  vec3 col = pal(lvl*.85 - .12 - uv.y*.18);  // darker toward the top, like a real night sky
  col *= .75 + .3*strokes*dash;                                        // visible stroke ridges
  col = mix(col, vec3(.45,.58,.8), smoothstep(.75,.95,f)*band*.4);     // pale cloud ribbons
  col = mix(col, vec3(.55,.7,.35), smoothstep(.82,.9,strokes*f*band)*.12); // touch of green, as in the original
  // small stars
  vec2 dm = sp - P; float fall = A*exp(-dot(dm,dm)/.015);
  vec2 rp = sp - normalize(dm+1e-4)*.035*fall;           // stars scatter away from the cursor
  for (int L = 0; L < 2; L++) {
    float sc = L == 0 ? 38. : 22.;
    vec2 g = (rp + M*(L == 0 ? .008 : .02))*sc, id = floor(g), fr = fract(g)-.5;
    if (h(id+float(L)*9.) < .16) { float d = length(fr - (vec2(h(id+3.1),h(id+7.7))-.5)*.6);
      float tw = .55+.45*sin(t*(2.+3.*fall)+h(id)*50.);
      col += vec3(1.,.95,.75) * (1.-smoothstep(.0,.08+.05*fall,d)) * tw * (.7+1.3*fall); }
  }
  // big painted stars with rings
  col += halo(p, vec2(.62*asp,.86), .06, t, vec3(1.,.97,.8));
  col += halo(p, vec2(.85*asp,.78), .05, t+1., vec3(1.,.97,.8));
  col += halo(p, vec2(.45*asp,.92), .04, t+2., vec3(1.,.97,.8));
  col += halo(p, vec2(.95*asp,.55), .045, t+3., vec3(1.,.97,.8));
  col += halo(p, vec2(.4*asp,.72), .035, t+4., vec3(1.,.97,.8));
  // crescent moon (upper left) with big orange-yellow halo
  vec2 mc = vec2(.2*asp, .8);
  float d1 = length(p-mc), d2 = length(p-mc-vec2(-.03,.025));
  float moon = (1.-smoothstep(.058,.062,d1)) * smoothstep(.054,.06,d2);
  float mr = .5+.5*cos(d1*110. - t + n(p*25.)*3.);
  col = mix(col, vec3(.98,.75,.25), (1.-smoothstep(.06,.15,d1))*(.12+.2*mr));
  col = mix(col, vec3(1.,.86,.35), moon);
  // canvas grain
  col *= .9 + .1*n(gl_FragCoord.xy*.7);
  gl_FragColor = vec4(col, 1.);
}`;


export const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
