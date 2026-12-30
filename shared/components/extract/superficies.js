// Primer pase: cada punto de la planta dice su pigmento, su rayado, su luz y su savia. No pinta todavía.
// El rayado se guarda como «distancia a la línea» (delta): el segundo pase la compara con la sombra y así
// la línea engorda donde hay sombra y se acaba donde hay luz, como en una plancha de cobre.
import { DEFINE } from './tipos.js';

export const RUIDO = /* glsl */`
float h1(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n + 7.1)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h1(i), h1(i + vec2(1,0)), f.x), mix(h1(i + vec2(0,1)), h1(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p)*.5 + vn(p*2.03 + 11.7)*.27 + vn(p*4.1 + 3.1)*.15 + vn(p*8.3 + 5.3)*.08; }
`;

// Crecer: cada vértice sale de su brote cuando le toca, y la planta entera es más chica mientras es joven.
export const CRECE = /* glsl */`
in vec4 aC; uniform float uCrece, uTalla;
vec3 crece(vec3 p){ vec3 o = aC.xyz*8.5; float x = clamp((uCrece - aC.w*2.)/.09, 0., 1.), k = 1. - (1. - x)*(1. - x)*(1. - x); p = o + (p - o)*k; return vec3(0., -.8, 0.) + (p - vec3(0., -.8, 0.))*uTalla; }
`;
export const VERT = CRECE + /* glsl */`
in vec2 aUv, aQ, aS; in vec4 aM;
out vec3 vN, vP; out vec2 vUv, vQ, vS; flat out int vT; flat out vec3 vM;
void main(){ vec3 p = crece(position); vN = normal; vP = p; vUv = aUv; vQ = aQ; vS = aS; vT = int(aM.x + .5); vM = aM.yzw; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }
`;
export const VERT_SOMBRA = CRECE + /* glsl */`void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(crece(position), 1.); }`;
export const FRAG_SOMBRA = /* glsl */`void main(){}`;

const FRAG = /* glsl */`
precision highp float; precision highp int;
layout(location = 0) out vec4 oPig;   // pigmento (color sobre blanco) y densidad de la aguada
layout(location = 1) out vec4 oTin;   // delta del rayado, tinta de detalle, luz, id
layout(location = 2) out vec4 oSav;   // savia, vena, resplandor, parte + cuerpo (témpera)
in vec3 vN, vP; in vec2 vUv, vQ, vS; flat in int vT; flat in vec3 vM;
uniform vec3 uLuz, uOjo; uniform float uEsp; uniform mat4 uMSombra; uniform sampler2D uSombra; uniform vec2 uTexel;
${DEFINE}
#define PI 3.14159265
${RUIDO}
float an(float x){ return max(length(vec2(dFdx(x), dFdy(x))), 1e-6); }
// Rayado de separación constante en pantalla: al acercarse nacen líneas entre las líneas.
float raya(float x, float esp){
  float f = an(x), l = log2(f*esp), l0 = floor(l), k = 1. - (l - l0), Pp = exp2(l0 + 1.), px = Pp/f;
  float d1 = abs(fract(x/Pp + .5) - .5)*px, d2 = abs(fract(x/Pp) - .5)*px;
  return min(d1, d2/max(k, .02))*2.*(1. + k)/px;
}
float trazo(float d, float w, float f){ return smoothstep(w + f, w - f, abs(d)); }   // línea de medio ancho w; f = un pixel
float linea(float x, float w){ return trazo(fract(x + .5) - .5, w, an(x)*.75); }
// Motas alargadas al azar: haces del taro, lenticelas, semillas.
float motas(vec2 p, float hay, float largo, float tam, float gira, out float quien){
  vec2 c = floor(p); float m = 0.; quien = 0.; float px = length(fwidth(p))*.5;
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 g = c + vec2(i, j), r = h2(g); if(h1(g + 3.7) > hay) continue; vec2 d = p - g - .15 - r*.7; float a = (r.x - .5)*gira; d = mat2(cos(a), -sin(a), sin(a), cos(a))*d; float s = tam*(.6 + .8*r.y), e = length(d*vec2(1., 1./largo)); float v = smoothstep(s + px, s - px, e); if(v > m){ m = v; quien = r.y; } }
  return m;
}
float sombra(vec3 p, vec3 n){
  vec4 q = uMSombra*vec4(p + n*.02, 1.); vec3 s = q.xyz*.5 + .5; float t = 0.; if(s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++) t += step(s.z - .0016, textureLod(uSombra, s.xy + (vec2(i, j) + .5*vec2(h1(gl_FragCoord.xy), h1(gl_FragCoord.yx)) - .25)*uTexel*1.5, 0.).r);
  return t/9.;
}
void main(){
  vec3 N = normalize(vN); vec3 Vv = normalize(uOjo - vP); bool fr = gl_FrontFacing; if(!fr) N = -N;
  float parte = vM.x, sem = vM.y, s = vS.x, e = vS.y, NV = clamp(dot(N, Vv), 0., 1.);
  vec3 c = vec3(.8); float den = 1., h = vUv.y, hx = vUv.x, det = 0., ve = 0., re = .2, op = 0., gan = 1., cruz = .42, res = 0., q0 = 0.; vec2 q = vQ;

  if(vT == CORMO){ float f = fract(q.y), a = q.x, fib = vn(vec2(a*46., q.y*1.4 + sem)), man = fbm(vec2(a*2.4, q.y*.7 + sem));
    c = mix(vec3(.60,.43,.50), vec3(.40,.27,.36), man); c = mix(c, vec3(.85,.72,.84), smoothstep(.30,.02,f)*.85); c = mix(c, vec3(.72,.56,.72), smoothstep(.62,.95,fib)*.5); c = mix(c, vec3(.34,.21,.30), smoothstep(.84,1.,f)*.8);
    det = max(trazo(f - .985, .02, an(q.y)), smoothstep(.70,.86,vn(vec2(a*70., q.y*2.2)))*.5*smoothstep(.1,.5,f)); h = q.y*.1 + .008*vn(vec2(a*6., q.y)); hx = a*.6; gan = 1.15; ve = smoothstep(.12,.0,f)*.8 + smoothstep(.80,.93,fib)*.5; re = .22; }
  else if(vT == CORMO_CORTE){ float v = q.y, w, w2; vec2 p = vUv; float cen = smoothstep(.95,.1,v), nub = smoothstep(.25,.75,fbm(p*3.1 + 4.)), m = motas(p*23. + 1.5*vec2(vn(p*5.), vn(p*5. + 9.)), (.12 + .62*nub)*(.45 + .55*cen), 2.4, .13, 6.3, w), m2 = motas(p*47. + 9., (.10 + .55*nub)*(.4 + .6*cen), 1.7, .15, 6.3, w2);
    c = mix(vec3(.93,.87,.95), vec3(.82,.72,.91), fbm(p*4.)*.9 + .25*cen); c = mix(c, vec3(.55,.32,.72), m2*.65); c = mix(c, vec3(.40,.17,.57), m); float aro = trazo(v - .915 - .008*vn(vec2(q.x*8., 1.)), .012, an(v));
    c = mix(c, vec3(.78,.50,.74), aro); c = mix(c, vec3(.42,.26,.34), smoothstep(.962,.975,v)); den = .85; det = max(m*.55, aro*.35); h = v*.6 + .02*vn(p*9.); gan = .35; ve = max(m, m2*.6) + aro*.8; re = .62; op = .35; }
  else if(vT == RAICILLA){ c = mix(vec3(.86,.77,.83), vec3(.66,.48,.78), clamp(e*1.1, 0., 1.)); c = mix(c, vec3(.58,.42,.50), vn(vec2(vUv.y*30., sem*9.))*.45); h = vUv.y; gan = .75; ve = .35 + .65*smoothstep(.3,1.,e); re = .55; }
  else if(vT == YEMA){ float f = fract(q.y); c = mix(vec3(.96,.80,.88), vec3(.74,.38,.66), smoothstep(0.,1.,f)); if(parte > .5) c = mix(vec3(.97,.72,.70), vec3(.88,.20,.38), f); det = trazo(f - .98, .03, an(q.y)); h = vUv.x; hx = vUv.y; gan = .8; ve = det + linea(q.x*14., .06)*.5; re = .5; }
  else if(vT == TALLO){ float cr = cos(q.x*2.*PI*11.), vet = vn(vec2(q.x*62., q.y*1.8 + sem*7.)), pec = smoothstep(.62,.8,vn(vec2(q.x*110., q.y*9. + sem*3.)));
    vec3 lomo = mix(vec3(.90,.13,.33), vec3(.98,.42,.50), vet*.75), surco = mix(vec3(.99,.80,.78), vec3(.84,.88,.62), smoothstep(.35,.8,vn(vec2(q.x*9., q.y*.8 + sem))));
    c = mix(surco, lomo, smoothstep(-.75,.15,cr)); c = mix(c, vec3(.74,.05,.24), pec*.55*smoothstep(-.2,.6,cr)); c = mix(vec3(.99,.88,.86), c, smoothstep(-.1,.55,q.y));
    vec3 t = sem < .5 ? vec3(.52,.62,.42) : sem < 1.5 ? vec3(.58,.40,.30) : sem < 2.5 ? vec3(.62,.70,.42) : sem < 3.5 ? vec3(.50,.27,.23) : vec3(.38,.62,.54); t *= .88 + .3*vet; c = mix(c, t, e); if(sem > .5 && sem < 3.6 && abs(sem - 2.) > .5){ float w; det = motas(vec2(q.x*13., q.y*11.), .5, .32, .13, .3, w)*e*.8; }
    det = max(det, trazo(cr + 1., .10, an(cr))*.55*(1. - e)); h = vUv.x; hx = vUv.y; gan = .95; ve = smoothstep(-.55,-.95,cr)*mix(1., .55, e); re = .34; }
  else if(vT == TALLO_CORTE){ float v = q.y, w, d = motas(vUv*44., .62, 1., .15, 0., w)*smoothstep(.9,.8,v), aro = trazo(v - .82, .03, an(v))*smoothstep(.3,.6,vn(vec2(q.x*16., 2.)));
    c = mix(vec3(.96,.93,.80), vec3(.88,.92,.72), vn(vUv*18.)); c = mix(c, vec3(.74,.62,.42), max(d, aro)*.75); c = mix(c, vec3(.93,.24,.42), smoothstep(.84,.98,v)); den = .8; det = max(d, aro)*.55; gan = .3; h = v*.3; ve = max(d, aro) + smoothstep(.93,.99,v); re = .6; op = .4; }
  else if(vT == VAINA){ float n = linea(q.x*17. + .4*vn(vec2(q.x*9., q.y*3.)), .07); c = mix(vec3(.86,.66,.58), vec3(.66,.42,.36), vn(vec2(q.x*30., q.y*3. + sem))); c = mix(c, vec3(.93,.80,.68), smoothstep(.6,1.,q.y)); den = .7; det = n*.45; h = vUv.x; hx = vUv.y; ve = n*.5; re = .25; }
  else if(vT == CORTEZA){ float w; vec2 p = vUv; if(e > 0.){ float man = fbm(p*vec2(2.2,1.5) + sem*7.), gri = smoothstep(.62,.74,fbm(p*vec2(3.6,2.6) + 31. + sem)), len = motas(p*vec2(8.,24.), .42, .34, .30, .5, w), gr = smoothstep(.026,.0,abs(fbm(vec2(p.x*8. + .8*vn(p*5.), p.y*1.5 + sem*3.)) - .5) - .002);
      c = mix(vec3(.66,.39,.23), vec3(.44,.25,.16), man); c = mix(c, vec3(.82,.60,.40), smoothstep(.55,.95,vn(p*vec2(28.,5.)))*.45); c = mix(c, vec3(.74,.75,.63), gri*.8); det = max(len*.65, gr*.8); den = 1.05; h = p.y + .012*vn(p*vec2(9.,3.)); hx = p.x; gan = 1.2; ve = gr*1.1; re = .06; }
    else { float fb = vn(vec2(p.x*60., p.y*2.6)); c = mix(vec3(.88,.52,.24), vec3(.70,.33,.12), fb*.8 + .2*vn(p*5.)); c = mix(c, vec3(.95,.70,.42), smoothstep(.7,.95,vn(vec2(p.x*34. + 5., p.y*1.7)))*.6); det = smoothstep(.76,.9,vn(vec2(p.x*85., p.y*4.)))*.4; h = p.x; hx = p.y; gan = 1.05; ve = smoothstep(.62,.9,fb)*.8; re = .85; }
    c = mix(c, vec3(.52,.27,.13), smoothstep(.9,.3,abs(e))); }
  else if(vT == CLADODIO){ float w = abs(q.x), bor = smoothstep(.80,.95,e), fi = abs(fract(q.y) - .5)*2., v2 = vn(vec2(q.x*5., q.y*2.) + 3.); c = mix(vec3(.36,.52,.42), vec3(.56,.68,.50), v2); c = mix(c, vec3(.62,.40,.50), smoothstep(.40,.85,fbm(vec2(q.x*3., q.y*.9)) + .3*e - .12)*.75); c = mix(c, vec3(.76,.07,.42), bor); c = mix(c, mix(vec3(.88,.34,.50), c, .35), sem);
    float ner = linea(q.y + w*.55, .03)*smoothstep(.95,.7,w)*smoothstep(.12,.3,w); det = max(trazo(e - .80, .012, an(e))*.6, ner*.3); h = vUv.y + w*.12; hx = q.x*.3; gan = 1.05; ve = bor*.9 + ner*.5 + smoothstep(.93,1.,w)*.6; re = .26 + .3*sem; }
  else if(vT == AREOLA){ c = vec3(.86,.78,.66); gan = .5; ve = 1.2; re = 1.; op = .4; }
  else if(vT == ESPINA){ c = vec3(.46,.32,.27); det = .5; ve = .5; re = .5; }
  else if(vT == PITAYA){ c = mix(vec3(.86,.08,.44), vec3(.70,.03,.36), fbm(vec2(q.x*2., q.y*7.) + sem)); c = mix(c, vec3(.95,.34,.58), smoothstep(.55,.9,vn(vec2(q.x*9., q.y*24.)))*.45); den = 1.12; h = q.y*.9 + .05*sin(q.x*2.); hx = q.x*.4; gan = .9; ve = linea(q.x*3.2 + q.y*2., .05)*.7; re = .55; }
  else if(vT == ESCAMA){ float w = abs(q.x), ver = smoothstep(.34,.96,q.y + .26*w*w); c = mix(vec3(.87,.08,.44), vec3(.94,.42,.52), smoothstep(.2,.7,q.y)*.5); c = mix(c, vec3(.60,.72,.36), ver); c = mix(c, vec3(.90,.84,.52), smoothstep(.45,.8,ver)*(1. - smoothstep(.8,1.,ver))*.35); if(e < 0.) c = mix(c, vec3(.97,.62,.66), .45);
    float n = linea(q.x*4.5*(1. + q.y*.5), .06); det = n*.28; h = q.x*(1.15 - q.y)*.24; hx = vUv.y; gan = .95; den = 1.05; ve = smoothstep(.86,1.,w)*.9 + n*.55 + smoothstep(.85,1.,q.y); re = .42; }
  else if(vT == PULPA){ float w = abs(e), r1, r2, sm = motas(q*vec2(12.5,12.5), .93*smoothstep(.86,.78,w), 1.5, .155, 6.3, r1); vec2 pp = q*3.; c = mix(vec3(.985,.965,.945), vec3(.97,.86,.88), smoothstep(.45,.86,w) + .3*vn(q*6.)*.6); float fb = vn(vec2(atan(q.y*.7, q.x)*24., length(q)*3.)); c = mix(c, vec3(.94,.80,.84), smoothstep(.6,.9,fb)*.35);
    c = mix(c, vec3(.89,.12,.47), smoothstep(.865,.89,w)); c = mix(c, vec3(.17,.12,.16), sm); det = max(sm*.95, trazo(w - .875, .008, an(w))*.4); gan = .22; h = q.y*.5; ve = sm*1.3 + smoothstep(.88,.95,w)*.5; re = .5; op = .85*(1. - sm)*smoothstep(.9,.86,w); }
  else if(vT == BAYA){ float cor = smoothstep(.735,.75,q.y), vello = fbm(vec2(q.x*1.6 + sem*20., q.y*4.)), roz = smoothstep(.58,.74,vn(vec2(q.x*2.1 + sem*50., q.y*5.))); vec3 az = mix(vec3(.24,.24,.56), vec3(.36,.30,.66), vn(vec2(q.x, q.y*3. + sem*9.))), cera = vec3(.62,.68,.90);
    c = mix(az, cera, clamp(smoothstep(.25,.75,vello)*.62 + .32*N.y, 0., .85)*(1. - roz*.75)); c = mix(c, mix(vec3(.80,.40,.58), vec3(.72,.80,.52), smoothstep(.45,.9,e)), smoothstep(.0,.35,e)); c = mix(c, c*vec3(.62,.55,.66), cor*.7); float lb = .5 + .5*cos(q.x*5. + sem*6.);
    det = max(trazo(q.y - .857, .006, an(q.y)), trazo(q.y - .745, .004, an(q.y))*.8)*.8; float w9, pt = motas(vec2(q.x*4.5, q.y*13.) + sem*9., .42, 1., .13, 0., w9)*smoothstep(.08,.2,q.y); h = q.y*.55 + .03*sin(q.x + sem*6.); hx = q.x*.2; gan = 1.05; den = 1.12; ve = trazo(q.y - .845, .022, .01)*1.2 + (1. - cor)*pt*.55; re = .74; }
  else if(vT == BAYA_CORTE){ float w = abs(e), r = length(q), a = atan(q.x, q.y); c = mix(vec3(.90,.93,.78), vec3(.76,.84,.66), smoothstep(.2,.7,r)); float loc = smoothstep(.12,.0,abs(r - .38) - .10)*smoothstep(-.2,.3,cos(a*5.)), r1, sm = motas(q*9., .9*loc, 1.5, .2, 6.3, r1); c = mix(c, vec3(.66,.70,.50), loc*.5); c = mix(c, vec3(.62,.38,.18), sm); c = mix(c, vec3(.36,.26,.62), smoothstep(.86,.95,w)); det = max(sm*.7, trazo(w - .9, .01, an(w))*.4); gan = .25; h = r*.4; ve = sm + smoothstep(.9,.97,w); re = .65; op = .6*smoothstep(.95,.86,w); }
  else if(vT == CEREZA){ float m = vn(vec2(q.x*2.5 + sem*30., q.y*4.)); c = mix(vec3(.56,.03,.10), vec3(.36,.01,.09), m); c = mix(c, vec3(.80,.14,.16), smoothstep(.55,1.,vn(vec2(q.x*1.2 + sem*11., q.y*2.2)))*.55); float w9, pt = motas(vec2(q.x*7., q.y*19.) + sem*9., .5, 1., .085, 0., w9); c = mix(c, vec3(.82,.32,.28), pt*.35); den = 1.3; vec3 H = normalize(uLuz + Vv); res = 1.25*smoothstep(.966,.978,dot(N, H) + .012*vn(vP.xy*26.)) + .30*smoothstep(.25,.0,NV)*smoothstep(.0,.6,-N.y);
    h = q.y*.62 + .045*sin(q.x + 1.); hx = q.x*.25; gan = .9; ve = smoothstep(.12,.0,min(q.x, 2.*PI - q.x))*.5; re = .80; }
  else if(vT == CEREZA_CORTE){ float w = abs(e), a = atan(q.x, q.y); c = mix(vec3(.93,.44,.38), vec3(.80,.18,.22), smoothstep(.35,.95,w) + .3*vn(vec2(a*22., length(q)*3.))); c = mix(c, vec3(.97,.70,.60), smoothstep(.72,.9,vn(vec2(a*30., 1.)))*smoothstep(.9,.5,w)*.6); c = mix(c, vec3(.42,.02,.10), smoothstep(.92,.97,w)); det = trazo(w - .945, .012, an(w))*.5; h = a*.12; gan = .5; ve = smoothstep(.72,.9,vn(vec2(a*30., 1.)))*.7 + smoothstep(.93,.98,w); re = .7; op = .25; }
  else if(vT == HUESO){ c = mix(vec3(.88,.70,.50), vec3(.70,.49,.32), fbm(vec2(q.x*4., q.y*9.))); h = q.y*.16; gan = 1.1; det = trazo(q.x - .02, .035, an(q.x))*.5; ve = .9; re = 1.; }
  else if(vT == HOJA){ float w = abs(q.x), cc = q.y - .15*pow(w, 1.35)*(1. - q.y*.45), k = cc*8., d = abs(fract(k + .5) - .5), px = an(k), vivo = smoothstep(.0,.06,w)*smoothstep(1.,.9,w); float gro = .055*(1. - w*.75)*(1. - q.y*.4);
    float nl = smoothstep(gro + px, gro - px, d)*smoothstep(1.,.93,w), nc = trazo(w, .030*(1. - q.y*.65), an(q.x)), t1 = fract(w*7. + .35*vn(vec2(k*2., w*9.)) + floor(k)*.37), ter = trazo(t1 - .5, .045, an(w*7.))*vivo*smoothstep(.0,.2,d), rt = smoothstep(.10,.0,abs(vn(vec2(k*5., w*22.)) - .5))*vivo*.55;
    c = mix(vec3(.16,.47,.42), vec3(.33,.66,.57), smoothstep(.0,.42,d)*.75 + .3*fbm(vec2(q.x*3. + sem*9., q.y*5.))); c = mix(c, vec3(.52,.74,.50), smoothstep(.55,1.,vn(vec2(q.x*1.6 + sem*40., q.y*2.5)))*.42); if(!fr) c = mix(c, vec3(.72,.85,.79), .68); float ner = max(nl, nc); c = mix(c, vec3(.80,.90,.76), ner*.85); c = mix(c, vec3(.46,.33,.46), smoothstep(.95,1.,w)*.35);
    float som = trazo(fract(k + .5) - .5 - gro - px*1.3, px*.7, px*.7)*vivo; det = max(max(som*.75, trazo(w - .036*(1. - q.y*.65), an(q.x)*.7, an(q.x)*.7)*.8), max(ter*.38, rt*.25)); h = k*.05; hx = q.x*.12 + q.y*.05; gan = fr ? 1.05 : .8; ve = max(max(nl, nc*1.1), max(ter*.55, rt*.35)); re = .16; det *= 1. - ner; }
  else if(vT == TEPALO){ float w = q.x, n = linea(w*4.*(1. + .25*q.y) + .5, .055); c = mix(vec3(.985,.97,.86), vec3(.90,.92,.68), smoothstep(.6,.0,q.y)*.85 + .3*vn(vec2(w*7., q.y*3.))); c = mix(c, vec3(.80,.85,.60), smoothstep(.16,.0,abs(w))*.4*smoothstep(1.,.2,q.y) + smoothstep(.88,1.,q.y)*.45); if(!fr) c = mix(c, vec3(.86,.90,.68), .55); h = w*.13*(1.2 - .6*q.y*q.y); hx = vUv.y; gan = .62; den = .75; det = n*.26; ve = n*1.15 + smoothstep(.94,1.,abs(w))*.6 + .16*smoothstep(.7,.0,q.y); re = .72; op = .86; }
  else if(vT == LABELO){ float w = abs(q.x), v = q.y; if(fr){ c = mix(vec3(.96,.95,.78), vec3(.985,.96,.84), v); c = mix(c, vec3(.97,.88,.58), smoothstep(.78,1.,v)*.35); det = linea(q.x*11., .05)*.25; ve = linea(q.x*11., .05)*.7 + smoothstep(.96,1.,v); re = .5; }
      else { float p = linea(q.x*9. + .2*vn(vec2(q.x*8., v*9.)), .11)*smoothstep(.55,.2,w); c = mix(vec3(.88,.56,.12), vec3(.97,.80,.34), smoothstep(.35,.85,v)); c = mix(c, vec3(.985,.96,.82), smoothstep(.80,.97,v + .05*vn(vec2(q.x*30., 1.)) - .10*smoothstep(.5,.1,w))); c = mix(c, vec3(.76,.38,.08), p*smoothstep(1.,.6,v)*.85); det = p*.55*smoothstep(1.,.55,v); ve = p + .35; re = .95; }
    h = q.x*.42; hx = vUv.y; gan = .62; den = .92; op = .72; }
  else if(vT == COLUMNA){ c = mix(vec3(.90,.93,.74), vec3(.96,.76,.30), e); h = vUv.y; gan = .6; ve = e; re = .8; op = .6; }
  else if(vT == BOTON){ float n = linea(q.x*6., .035); c = mix(vec3(.72,.80,.50), vec3(.95,.94,.74), smoothstep(.0,.55,q.y)*(.75 + .4*vn(vec2(q.x*12., q.y*3.)))); c = mix(c, vec3(.68,.78,.46), smoothstep(.86,1.,q.y)*.7); h = vUv.x; hx = vUv.y; det = n*.4; gan = .8; ve = n + .1; re = .42; op = .3; }
  else if(vT == RAMITA){ vec3 v1 = vec3(.66,.72,.42), le = vec3(.50,.32,.24); c = mix(v1, le, clamp(e, 0., 1.)); if(e < -.9) c = vec3(.45,.70,.60); else if(e < -.4) c = vec3(.76,.82,.52); if(parte == 6. && e < .5) c = mix(vec3(.66,.68,.36), vec3(.80,.36,.30), .35 + .4*vn(vec2(vUv.y*3., sem))); c *= .9 + .2*vn(vec2(vUv.x*50., vUv.y*12.)); float w; det = e > .3 ? motas(vec2(vUv.x*30., vUv.y*30.), .4, .4, .16, .3, w)*.7 : 0.; if(e > .9) det = max(det, trazo(fract(q.y) - .04, .05, an(q.y))*.8); h = vUv.y; gan = .85; ve = .35; re = .45; }

  float dl = dot(N, uLuz), so = sombra(vP, N); so = mix(1., so, smoothstep(-.05,.18,dl));
  float luz = .26 + .74*clamp(dl, 0., 1.)*so + .10*clamp(-N.y*.5 + N.x*.6, 0., 1.); if(vT == HOJA || vT == TEPALO || vT == LABELO) luz = max(luz, .30 + .30*clamp(-dl, 0., 1.)*so + .16*clamp(dl + .4, 0., 1.)*so);
  luz = clamp(luz + res*.5, 0., 1.);
  float tem = .06*vn(vP.xy*7.) + .03*vn(vP.xy*19.);                      // el pulso de la mano
  float d = raya(h + tem*an(h)*uEsp*1.6, uEsp); float dc = raya(hx + tem*.05, uEsp*1.15); d = min(d, dc/1.4 + cruz); d = gan < .36 ? 2. : d/gan + res*2.;   // las caras cortadas no llevan rayado
  float borde = pow(clamp(1. - NV, 0., 1.), 2.2);
  oPig = vec4(clamp(c, 0., 1.), clamp(den*(1. - .8*clamp(res, 0., 1.))/1.6, 0., 1.));
  oTin = vec4(clamp(d*.6, 0., 1.), clamp(det, 0., 1.), luz, (mod(vM.z*97., 251.) + 3.)/255.);
  if(vT == TALLO){ float rama = sem < .5 ? 5. : sem < 1.5 ? 3. : sem < 2.5 ? 2. : sem < 3.5 ? 6. : 7.; if(e*1.3 - .15 > h1(floor(gl_FragCoord.xy*.5))) parte = rama; }   // cada tallo toma el color del órgano que alimenta
  oSav = vec4(s, clamp(ve, 0., 2.), re*NV*NV*(.4 + .6*NV) + borde*.10, parte + clamp(op, 0., .98));
}
`;

// Un programa por parte: cada uno trae solo las superficies que esa parte usa, y así compila en paralelo y rápido.
export function fragPara(tipos) {
  const l = FRAG.split('\n'), es = l.map(x => x.match(/^\s*(?:else )?if\(vT == (\w+)\)\{/)), ini = es.findIndex(Boolean), fin = l.findIndex((x, i) => i > ini && x.startsWith('  float dl ='));
  const bloques = []; for (let i = ini; i < fin; i++) { if (es[i]) bloques.push([es[i][1], [l[i]]]); else if (l[i].trim()) bloques.at(-1)[1].push(l[i]); }
  const usa = bloques.filter(([k]) => tipos.has(k)).map(([, x], i) => x.join('\n').replace(/^\s*(?:else )?/, i ? '  else ' : '  ')); let f = [...l.slice(0, ini), ...usa, ...l.slice(fin)].join('\n');
  if (!tipos.has('TALLO')) f = f.replace(/ {2}if\(vT == TALLO\)\{ float rama[^\n]*\n/, ''); return f;
}
// Lo que comparten todas las superficies (ruido, rayado, motas), para quien traiga las suyas.
export const cabeza = define => FRAG.slice(0, FRAG.indexOf('float sombra(')).replace(DEFINE, () => define);
