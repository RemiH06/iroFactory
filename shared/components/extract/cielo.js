// El cielo de la cosmogonía: todo lo que no es cuerpo. Se dibuja en el plano de Gea (centro en 0, radio 4), con
// líneas de grabado para el día y con luz para la noche, en un solo pase que solo corre cuando la lámina cambia.
// Cada fuerza trae su propio cielo y se va cuando llega la siguiente; `uN` es el avance (instante k en uN = k + 2).
import { MESES } from './cuerpos.js';
import { RUIDO } from './superficies.js';
import { ESPECTRO } from './cosmos-tipos.js';

export const CIELO = /* glsl */`
precision highp float; precision highp int; in vec2 vU; layout(location = 0) out vec4 oD; layout(location = 1) out vec4 oN;
uniform vec4 uMira, uSol, uLun; uniform float uN, uPx, uDprC, uGiro; uniform vec3 uTono[16], uLuzP[16]; uniform sampler2D uRu, uCarat, uProf; uniform float uBorra; uniform vec4 uClaro; uniform float uClaroK;
${RUIDO}
#define PI 3.14159265
#define TAU 6.2831853
float I = 0.; vec3 K = vec3(0.), L = vec3(0.);
float camp(float a, float b, float c, float d){ return smoothstep(a, b, uN)*(1. - smoothstep(c, d, uN)); }
float tr(float d, float w){ return smoothstep(w*uDprC + .75, w*uDprC - .75, abs(d)/uPx); }                 // línea de w pixeles de medio ancho
// Rayado de separación pareja en pantalla; f es cuánto avanza x por punto. Devuelve la distancia a la línea, de 0 a 1.
float raya(float x, float f, float esp){ float l = log2(f*esp*uDprC), l0 = floor(l), k = 1. - (l - l0), P = exp2(l0 + 1.), px = P/f; return min(abs(fract(x/P + .5) - .5)*px, abs(fract(x/P) - .5)*px/max(k, .02))*2.*(1. + k)/px; }
float graba(float d, float t){ return (1. - smoothstep(t - .14, t + .14, d))*smoothstep(.0, .05, t); }     // la línea engorda con el tono
void tinta(float a, vec3 luz){ I = 1. - (1. - I)*(1. - clamp(a, 0., 1.)); L += luz*a; }
vec3 abso(vec3 c){ return -log(max(c, vec3(.02))); }
${ESPECTRO}
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float rn(vec2 p){ return texture(uRu, p*.12).r; }
void main(){
  vec2 p = uMira.xy + (vU - .5)*vec2(uMira.z*uMira.w, uMira.z), o = vec2(0., 8.35), po = p - o; float px = uPx, ro = length(po), ao = atan(po.x, po.y), g = length(p), ag = atan(p.x, p.y), pinta = smoothstep(3.55, 4.05, uN);
  { vec2 q = pow(abs((vU - uClaro.xy)/uClaro.zw), vec2(4.)); if(uClaroK > .99 && pow(q.x + q.y, .25) < .70){ oD = vec4(1.); oN = vec4(0.); return; } }   // debajo del texto no hay nada que dibujar

  if(uBorra < .002){ vec2 e = 9.*uDprC*vec2(uPx/uMira.z/uMira.w, uPx/uMira.z), k = pow(abs((vU - uClaro.xy)/uClaro.zw), vec2(4.)); if((uClaroK < .01 || pow(k.x + k.y, .25) > 1.1) && max(texture(uProf, vU).r, max(max(texture(uProf, vU + e).r, texture(uProf, vU - e).r), max(texture(uProf, vU + vec2(e.x, -e.y)).r, texture(uProf, vU - vec2(e.x, -e.y)).r))) < .99999){ oD = vec4(1.); oN = vec4(0.); return; } }   // ni detrás de un cuerpo

  // ── Antes: Demitar es lo de afuera y Antitor lo de adentro; al unirse, sus líneas se enroscan ──
  float w = 1. - smoothstep(1.72, 1.98, uN);
  if(w > 0.){
    float z = 1. - .93*pow(smoothstep(1.30, 2., uN), 1.6); vec2 q = p/z; float r = max(length(q), .001), a = atan(q.y, q.x)/TAU, R0 = 2.5, ant = smoothstep(.02, .26, uN), uni = smoothstep(.92, 1.42, uN), pq = px/z;
    float gi = uni*(log(r + .35)*.52), x = (a + gi)*128., f = 128./TAU/r*pq*sqrt(1. + pow(uni*.52*TAU*.8, 2.)), d = raya(x, f, 5.2), onda = rn(q*.35 + 3.);
    float fuera = smoothstep(R0 - pq, R0 + pq, r), tD = fuera*(.46*exp(-(r - R0)*.55) + .10*smoothstep(9., 4., r))*(.55 + .9*onda)*smoothstep(-.4, .3, uN + .4), tU = .62*exp(-r*.24)*(.7 + .6*onda);
    tinta(graba(d, mix(tD, tU, uni))*w*(1. - uni*(1. - smoothstep(.0, .35, r))), mix(vec3(.80,.78,.92), vec3(.80,.62,.98), uni)*.75);
    float Ra = R0*.90*(1. - pow(1. - ant, 3.)), dentro = smoothstep(Ra + pq, Ra - pq, r), con = raya(r, pq, 4.4), tex = 1. - .50*(1. - smoothstep(.06, .22, con))*(.3 + .9*rn(q*1.3)); float neg = dentro*mix(tex, .85*exp(-r*r*.55), uni);
    tinta(neg*w, vec3(0.)); K += vec3(.62,.70,.60)*neg*w; L *= 1. - neg; L += vec3(.62,.46,.98)*w*(1. - uni)*exp(-abs(r - Ra)*9.)*.55*step(.02, Ra); tinta(tr((r - R0)*z, .8)*w*(1. - uni), vec3(.95,.92,1.)); tinta(tr((r - R0*1.06)*z, .45)*w*(1. - uni)*.7, vec3(.6)); }

  // ── Estrellas: cada una con su tinte cuando llega la luz; con la muerte, algunas se apagan ──
  float vS = smoothstep(2.35, 3., uN)*(1. - .8*camp(11.6, 12., 13.4, 13.9)), hue = 0., pol = 0.;
  if(vS > .01){ vec2 q = rot(uGiro*.22)*((vU - .5)*vec2(uMira.w, 1.)*(9.4 - .35*log2(uMira.z)) + vec2(3., 11. + uMira.y*.18)); for(int c = 0; c < 2; c++){ float e = c == 0 ? 1. : 2.3; vec2 u = q*e + float(c)*17., i = floor(u), r2 = h2(i); float n = h1(i + 4.4); if(n > (c == 0 ? .62 : .55)) continue;
      vec2 v = (u - i - .22 - .56*r2)/e; float ps = px*(9.4 - .35*log2(uMira.z))/uMira.z, l = length(v), t = (c == 0 ? .055 + .10*r2.y*r2.y : .022 + .02*r2.x), an = atan(v.y, v.x), br = c == 0 ? (n < .2 ? 8. : n < .4 ? 6. : 4.) : 4.; hue = fract(n*7.31 + r2.x);
      float muere = step(h1(i + 9.9), .46)*smoothstep(6.55, 7., uN), ar = abs(sin(an*br*.5))*l, est = max(smoothstep(.75, -.3, (ar - .30*t*(1. - l/t))/ps), smoothstep(.8, -.2, (l - t*.17)/ps))*step(l, t), hueca = smoothstep(1.6, .4, abs(l - t*.34)/ps); est = mix(est, hueca*.8, muere);
      vec3 co = mix(vec3(.92,.90,1.), espectro(hue), .62*pinta); pol = max(pol, est); tinta(est*vS*mix(.85, .55, pinta), co*mix(.95, .30, muere)); K += abso(mix(vec3(1.), espectro(hue), .75))*est*pinta*vS*(1. - muere); L += co*exp(-l*l/(t*t)*9.)*.30*vS*(1. - muere); } }

  // ── Sol: apagado al principio; luz, energía y calor le van dando rayos ──
  float mS = 0., I0 = I; vec3 K0 = K, L0 = L;
  if(uSol.z > .02){ I = 0.; K = L = vec3(0.); vec2 s = p - uSol.xy; float R = uSol.z, r = length(s), F = uSol.w, D = r/R, den = smoothstep(R + px, R - px, r); mS = den; float viva = clamp(F*3., 0., 1.); vec3 n = vec3(s/R, sqrt(max(0., 1. - D*D))); float lu = clamp(dot(n, normalize(vec3(-.52,.66,.62))), 0., 1.), ton = mix(.50*(1. - lu), .52*pow(D, 5.) + .05, viva), a = atan(s.x, s.y);
    if(den > 0.){ float d = raya(mix(s.y*.9 + s.x*.25, r, step(.5, viva)), px, 4.6); tinta(graba(d, ton)*den*.85, vec3(1.,.80,.42)*viva*.5 + vec3(.30,.28,.36)*(1. - viva)); K += abso(vec3(.98,.85,.45))*den*pinta*(.35 + .65*viva)*(.75 + .5*rn(s*.8))*mix(1., .10 + .90*D*D, smoothstep(.85, 1., F)); L += vec3(1.,.74,.32)*den*viva*(.22 + .34*(1. - D)); }
    tinta(tr(r - R, .75), mix(vec3(.5,.48,.6), vec3(1.,.86,.52), viva));
    if(F > .02 && r > R){ float cal = smoothstep(1., 1.5, F), N = 32., x = a/TAU*N, k = floor(x), al = mod(k, 2.), Lr = R*(al < .5 ? .78 : .50)*min(F, 1.25)*(1. + .16*sin(k*2.4)), t = (r - R*1.07)/Lr, u = fract(x) - .5, an = TAU/N*r; if(t > -.05 && t < 1.){ float on = al > .5 ? 1. : cal*.8; u += on*.17*sin(t*8.5 + k)*smoothstep(0., .5, t); float hw = .36*(1. - t)*step(0., t), dd = (abs(u) - hw)*an, in_ = smoothstep(px, -px, dd); mS = max(mS, in_); tinta(tr(dd, .55)*step(0., t)*.9, vec3(1.,.80,.44)*.9); tinta(graba(raya(r, px, 5.2), .10 + .52*smoothstep(-.10, .34, u)*(1. - .4*t))*in_*smoothstep(-.12, -.02, u)*.85, vec3(1.,.70,.34)*.35); K += abso(mix(vec3(.98,.82,.44), vec3(.94,.54,.36), cal*t))*in_*pinta*(.55 + .75*rn(s*1.3 + k))*(1. - .35*smoothstep(.36, -.30, u)); L += mix(vec3(1.,.72,.30), vec3(1.,.36,.16), cal*t)*in_*.24; }
      L += vec3(1.,.66,.30)*F*.16*exp(-(r - R)/R*2.2); K += abso(vec3(1.,.93,.76))*pinta*F*.55*exp(-(r - R)/R*2.); } }

  float IS = I; vec3 KS = K, LS = L; I = mix(I0, 0., mS); K = mix(K0, vec3(0.), mS); L = mix(L0, vec3(0.), mS);

  // ── 1. Espacio: la línea, la retícula, el mosaico de pentágonos y el caleidoscopio de hexágonos ──
  w = camp(2.45, 2.95, 3.25, 3.75); if(w > 0.){
    float fr = (uN - 2.5)*17., ve = w*smoothstep(fr, fr - 1.6, ro); vec2 q = po; float d1 = 1e3; if(ro > 1.62){ float es = ro < 2.75 ? .42 : ro < 4.3 ? .66 : .74; int nd = ro < 2.75 ? 2 : ro < 4.3 ? 5 : 3; for(int i = 0; i < nd; i++){ float a = float(i)*PI/float(nd) + (nd == 5 ? .157 : .0), v = dot(q, vec2(cos(a), sin(a)))/es + (nd == 5 ? .2*float(i + 1) : .0); d1 = min(d1, abs(fract(v) - .5)*es); } }
    vec3 lz = vec3(.86,.82,1.)*.55; tinta(tr(d1, .45)*ve*.62, lz); for(int i = 0; i < 3; i++){ float R = i == 0 ? 1.62 : i == 1 ? 2.75 : 4.3; tinta(tr(ro - R, .7)*ve, lz*1.3); tinta(tr(ro - R - .07, .4)*ve*.8, lz); } tinta(tr(po.y, .55)*ve*step(1.62, ro), lz*1.5); }

  // ── 2. Luz: el espectro entero, como una aurora que cubre el mundo ──
  w = camp(3.55, 4., 4.30, 5.); if(w > 0.){ float fr = (uN - 3.52)*24., n1 = texture(uRu, vec2(ao/TAU*2., ro*.018)).r, n2 = texture(uRu, vec2(ao/TAU*5. + .3, ro*.03 + n1*.2)).g, cor = smoothstep(.32, .74, n2)*.8 + .25, am = w*smoothstep(fr, fr - 3., ro)*smoothstep(1.0, 1.9, ro)*(.35 + .85*exp(-ro*.16)); vec3 c = espectro(ao/TAU + .10*(n1 - .5)); K += abso(mix(vec3(1.), c, .82))*am*cor; L += c*am*cor*.62; tinta(graba(raya(ao/TAU*256., 256./TAU/max(ro, .1)*px, 5.), .16*cor + .05*n1)*am*.8, c*.55); }

  // ── 3. Energía: el cosmos se llena de descargas ──
  w = camp(4.55, 5., 5.30, 5.85); if(w > 0.){ for(int i = 0; i < 7; i++){ float a0 = float(i)/7.*TAU + .35, da = abs(mod(ao - a0 + PI, TAU) - PI)*ro, zz = (abs(fract(ro*1.05 + float(i)*.37) - .5) - .25)*.62 + (abs(fract(ro*3.1 + float(i)*.61) - .5) - .25)*.20, s = mod(ao - a0 + PI, TAU) - PI, d = s*ro - zz*smoothstep(1.2, 2.2, ro), hasta = 4.6 + 3.2*h1(vec2(float(i), 3.)); float v = step(1.35, ro)*smoothstep(hasta, hasta - .8, ro)*w; tinta(tr(d, 2.3*(1.15 - ro/hasta))*v, vec3(1.,.90,.45)*1.2); L += vec3(1.,.82,.30)*exp(-abs(d)*7.)*.45*v; K += abso(vec3(.99,.80,.26))*exp(-abs(d)*3.4)*v*1.1; } }

  // ── 4. Aire: corrientes alrededor de Gea, con la atmósfera teñida ──
  w = camp(5.52, 6., 6.35, 6.95) + .24*smoothstep(6.4, 7., uN)*(1. - smoothstep(11.2, 12., uN)); if(w > .01 && g > 3.9){ float n1 = texture(uRu, vec2(ag/TAU*3. - uN*.05, g*.05)).r - .5, n2 = texture(uRu, vec2(ag/TAU*6. + .2 - uN*.12, g*.10 + n1*.3)).g, x = (g + n1*2.3 + .10*sin(ag*9. + g*2.))*3.4, gx = max(length(vec2(dFdx(x), dFdy(x))), 1e-4), lar = smoothstep(.44, .62, n2 + .10*sin(floor(x)*2.4))*smoothstep(9.2, 5.4, g)*w, dx = abs(fract(x) - .5)/gx, an2 = lar*1.9*uDprC; tinta(smoothstep(an2 + .6, max(an2 - .6, 0.), dx)*smoothstep(.0, .25, lar), vec3(1.,.78,.52)*.7); K += abso(vec3(1.,.86,.68))*w*pinta*exp(-(g - 4.)*.85)*(.7 + n1); L += vec3(1.,.62,.32)*w*exp(-(g - 4.)*1.6)*.26; }

  // ── 5. Muerte: todo lo demás empieza a caer ──
  w = camp(6.55, 7., 7.30, 7.85); if(w > 0.){ for(int c = 0; c < 2; c++){ float e = 2.6 + 1.7*float(c), co = floor(p.x*e), hc = h1(vec2(co, float(c)*7. + 1.)); vec2 q = vec2(p.x*e, p.y*(.30 + .16*hc) + uN*(1.6 + 2.*hc) + hc*9.), i = vec2(co, floor(q.y)), r2 = h2(i + 3.); if(r2.x > .60) continue; float la = .16 + .30*r2.y, y = (q.y - i.y - .5)/la, dx = (q.x - co - .2 - .6*h1(i + 5.))/e + .03*sin(q.y*9. + hc*20.)*(y + 1.); if(abs(y) < 1.){ float t = (1. - y)*.5; tinta(tr(dx, 1.35*t*t + .1)*smoothstep(0., .22, t)*w*.8, vec3(.80,.78,.84)*.6*t); if(c == 0) tinta(smoothstep(1., -.2, (length(vec2(dx, (y + .98)*la/(.30 + .16*hc))) - .022)/uPx)*w*.8, vec3(.9)); } } K += vec3(.10)*w*smoothstep(11., 5., p.y); }

  // ── 6. Oscuridad: la Luna tapa al Sol y el cielo se cierra a pura línea ──
  w = camp(7.45, 8., 8.45, 8.95); if(w > 0.){ vec2 s = p - uLun.xy; float r = length(s), n1 = rn(p*.5), t = w*(.80 - .26*smoothstep(.4, 0., (r - uLun.z)/3.) - .18*smoothstep(3., 9., r) + .22*(n1 - .5)); float d = min(raya(r, px, 4.2), raya(s.x*.6 + s.y*.8, px, 4.8)/1.25 + .30); float h = graba(d, t)*step(uLun.z*.99, r)*(1. - pol); I = 1. - (1. - I)*(1. - h); L *= 1. - .55*w*(1. - exp(-max(0., r - uLun.z)*.5)); L += vec3(.55,.46,.80)*h*.10; K += vec3(.42,.46,.34)*w*step(uLun.z*.99, r); }

  // ── 7. Calor: la onda ígnea rebasa a la Luna ──
  w = camp(8.50, 9., 9.32, 9.90); if(w > 0.){ vec2 s = p - uSol.xy; float r = length(s), a = atan(s.x, s.y), x = r + .13*sin(a*11. + r*2.6 + uN*9.) + .30*(rn(p*.7) - .5), ca = w*exp(-max(0., r - uSol.z)*.26); tinta(tr((fract(x*2.1 - uN*2.) - .5)/2.1, .5 + .8*ca)*ca*.75*step(uSol.z*1.1, r), vec3(1.,.42,.20)*.7); K += abso(mix(vec3(.93,.42,.30), vec3(.99,.76,.48), smoothstep(2., 7., r)))*ca*.72; L += mix(vec3(1.,.34,.14), vec3(.7,.12,.10), smoothstep(2., 7., r))*ca*.30; }

  // ── 10. Frío: nieve y un aire verde ──
  w = camp(11.5, 12., 12.35, 12.9); if(w > 0.){ for(int c = 0; c < 2; c++){ float e = c == 0 ? 1.1 : 2.2; vec2 q = vec2(p.x + .22*sin(p.y*1.3 + float(c)), p.y + uN*1.6)*e + float(c)*5.3, i = floor(q), r2 = h2(i); if(r2.x > .60) continue; vec2 v = (q - i - .3 - .4*r2)/e; float R = (c == 0 ? .17 : .07)*(.6 + .7*r2.y), l = length(v), a = abs(mod(atan(v.y, v.x) + r2.y*3., PI/3.) - PI/6.); vec2 u = l*vec2(cos(PI/6. - a), sin(PI/6. - a)); float f = tr(u.y, .55)*step(l, R); if(c == 0) for(int j = 1; j < 4; j++) f = max(f, tr((u.x - float(j)*R*.24 - u.y*.6)*.86, .45)*step(u.y, R*.30*(1.2 - float(j)*.24))*step(l, R)); tinta(f*w*.85, vec3(.72,.98,.88)*.8); } K += abso(vec3(.80,.93,.86))*w*(.55 + .5*rn(p*.4)); L += vec3(.12,.42,.32)*w*.22; }

  // ── 11. Agua: el diluvio ──
  w = camp(12.5, 13., 13.35, 13.9); if(w > 0.){ vec2 q0 = rot(.16)*p; for(int c = 0; c < 3; c++){ float e = 2.4 + 1.5*float(c); vec2 q = vec2(q0.x*e, q0.y*(.42 + .12*float(c)) + uN*(5. + 2.*float(c))) + float(c)*3.7, i = floor(q), r2 = h2(i); if(r2.x > .62) continue; vec2 v = q - i - vec2(.15 + .7*r2.y, .5); float la = .14 + .30*h1(i + 5.), y = v.y/la; tinta(tr(v.x/e, .35 + .55*(1. - y))*step(abs(y), 1.)*w*(.85 - .2*float(c)), vec3(.52,.76,1.)*.62); }
    float nu = smoothstep(8.2, 11., p.y + 1.4*(rn(p*.45 + 2.) - .5)); K += abso(vec3(.66,.78,.92))*w*(.45 + .55*nu); tinta(graba(raya(p.y + .3*rn(p), px, 4.6), .55*nu)*w, vec3(.30,.44,.70)*.35); L += vec3(.06,.16,.40)*w*.35; }

  // ── 12. Tiempo: la carátula con los doce meses, y la aguja que da la vuelta ──
  w = smoothstep(13.55, 14., uN)*(1. - smoothstep(15.55, 15.95, uN)); if(w > 0. && g > 4.){ vec2 q = rot(-uGiro)*p/11.6; float ab = smoothstep(13.6, 14., uN), t = max(abs(q.x), abs(q.y)) < 1. ? texture(uCarat, q*.5 + .5).r : 0.; vec3 lz = uLuzP[12]; tinta(t*w, lz*.95); float av = smoothstep(14.42, 14.96, uN)*TAU, a = mod(atan(q.x, q.y), TAU), ab2 = mod(av - a, TAU), bar = step(a, av)*exp(-ab2*2.6)*step(uN, 14.97)*step(g, 9.55); K += abso(vec3(.66,.84,.95))*bar*.8; L += lz*bar*.30; tinta(graba(raya(g, px, 5.), .5*bar), lz*.4); if(uN > 14.42 && uN < 14.99) tinta(tr(sin(a - av)*g, 1.1)*step(cos(a - av), 1.)*step(0., cos(a - av))*step(g, 9.55), lz*1.2); }

  // ── El final: cielo de juicio y, después, cada deidad en un planeta distinto ──
  w = camp(15.45, 15.95, 16.35, 16.8); if(w > 0.){ vec2 s = p - uLun.xy; float r = length(s), n1 = rn(p*.22); K += abso(mix(vec3(.86,.44,.38), vec3(.98,.84,.70), smoothstep(3., 22., r)))*w*(.5 + .7*n1); tinta(graba(raya(atan(s.x, s.y)/TAU*256., 256./TAU/max(r, .1)*px, 5.4), .34*(1. - smoothstep(4., 26., r))*(.4 + 1.2*n1))*w*.8, vec3(1.,.44,.30)*.35); L += vec3(.75,.16,.12)*w*.28*exp(-r*.06); }
  w = smoothstep(16.45, 16.95, uN); if(w > 0.){ for(int k = 1; k <= 12; k++){ float f = float(k), a = f*PI/6., ab = mix(.6, 1., w); vec2 s = p - vec2(sin(a)*(5.25 + .25*sin(f*2.3)), .2 + cos(a)*(5.55 + .2*sin(f*3.7)))*ab; float R = (k == 4 ? .46 : k == 12 ? .36 : .20 + .13*fract(f*.618))*w, r = length(s); if(r > R*2.4) continue; float D = r/R, den = smoothstep(R + px, R - px, r); vec3 n = vec3(s/R, sqrt(max(0., 1. - D*D))); float lu = clamp(dot(n, normalize(vec3(-.52,.66,.62))), 0., 1.); vec3 t = uTono[k], lz = uLuzP[k];
      if(k == 12){ vec2 u = rot(-.42)*s; float el = length(u*vec2(1., 3.1)), an2 = smoothstep(R*1.95 + px, R*1.95 - px, el)*smoothstep(R*1.32 - px, R*1.32 + px, el)*(1. - den*step(0., u.y)); den *= 1. - an2*step(u.y, 0.); K += abso(t)*an2*.8; tinta(max(tr((el - R*1.95)*.6, .5), tr((el - R*1.32)*.6, .5))*(1. - den), lz*.8); L += lz*an2*.4; }
      float ba = k == 4 ? .5 + .5*sin(s.y/R*11. + sin(s.x/R*3.)) : rn(s/R*.9 + f); K += abso(mix(t, vec3(.95,.92,.86), .34 + .36*ba))*den*(.65 + .7*(1. - lu)); tinta(graba(raya(s.y*.8 + s.x*.4, px, 3.8), .72*(1. - lu) - .06)*den, lz*.12); tinta(tr(r - R, .6), lz*.9); L += lz*den*(.10 + .5*lu)*(.7 + .5*ba); L += lz*exp(-max(0., r - R)/R*2.6)*.10; } }

  I = 1. - (1. - I*(1. - mS))*(1. - IS); K = K*(1. - mS*.88) + KS; L = L*(1. - mS) + LS;   // y el Sol, encima
  float gr = .78 + .44*rn(p*1.7 + 5.); oD = vec4(exp(-K*gr)*mix(vec3(1.), vec3(.24,.17,.23), clamp(I, 0., 1.)*.86), 1.); oN = vec4(clamp(L, 0., 1.), 0.);
}`;

// La carátula: doce meses por orden de nacimiento, 360 días y las marcas de las horas.
export { MESES };
export function caratula(lado = 2048) {
  const c = document.createElement('canvas'); c.width = c.height = lado; const x = c.getContext('2d'), m = lado / 2, u = m / 11.6; x.fillStyle = 'black'; x.fillRect(0, 0, lado, lado); x.strokeStyle = x.fillStyle = 'white'; x.translate(m, m);
  const aro = (r, w) => { x.lineWidth = w * u; x.beginPath(); x.arc(0, 0, r * u, 0, Math.PI * 2); x.stroke(); }; aro(9.60, .035); aro(9.68, .014); aro(9.92, .014); aro(10.86, .014); aro(10.94, .05); aro(11.40, .02);
  for (let d = 0; d < 360; d++) { const a = d * Math.PI / 180, l = d % 30 === 15 ? .0 : d % 5 === 0 ? .24 : .14; if (!l) continue; x.lineWidth = (d % 5 ? .014 : .026) * u; x.beginPath(); x.moveTo(Math.sin(a) * 9.68 * u, -Math.cos(a) * 9.68 * u); x.lineTo(Math.sin(a) * (9.68 + l) * u, -Math.cos(a) * (9.68 + l) * u); x.stroke(); }
  for (let k = 1; k <= 12; k++) { x.save(); x.rotate((k * 30 + 15) * Math.PI / 180); x.lineWidth = .03 * u; x.beginPath(); x.moveTo(0, -9.60 * u); x.lineTo(0, -11.40 * u); x.stroke(); x.restore(); }
  x.font = `500 ${.74 * u}px Grenze, serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; MESES.forEach((t, i) => { const L = [...t], W = L.map(l => x.measureText(l).width + .05 * u), S = W.reduce((a, b) => a + b, 0), R = 10.18 * u; let s = -S / 2; L.forEach((l, j) => { const ab = i > 2 && i < 8, a = (i + 1) * Math.PI / 6 + (ab ? -1 : 1) * (s + W[j] / 2) / R; x.save(); x.rotate(ab ? a + Math.PI : a); x.fillText(l, 0, ab ? R + .47 * u : -R); x.restore(); s += W[j]; }); });
  for (let k = 0; k < 12; k++) for (let h = 0; h < 5; h++) { const a = (k * 30 + (h - 2) * 6) * Math.PI / 180; x.beginPath(); x.arc(Math.sin(a) * 11.17 * u, -Math.cos(a) * 11.17 * u, (h === 2 ? .10 : .035) * u, 0, 7); h === 2 ? x.stroke() : x.fill(); } return c;
}
