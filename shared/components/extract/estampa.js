// Segundo pase: la estampa. De día, papel, aguada y línea entintada con el color de cada parte;
// de noche, la misma plancha con la savia encendida. Tercer pase: lo que se mueve (savia, halo, cambio de modo).
import { RUIDO } from './superficies.js';

// El claro del texto: ahí no se dibuja. Su orilla se ablanda en proporción al tamaño de la caja; con `uCajon`, en una
// franja fija de pixeles (en el teléfono, los textos largos desteñían el dibujo de arriba).
const CLARO = `uniform float uCajon; float hueco(vec2 u){ vec2 d = abs(u - uClaro.xy), q = pow(d/uClaro.zw, vec2(4.)); if(uCajon < .5) return 1. - smoothstep(.74, 1.08, pow(q.x + q.y, .25)); d = (d - uClaro.zw*.80)*uVista + 40.; return 1. - smoothstep(-8., 34., length(max(d, 0.)) + min(max(d.x, d.y), 0.) - 40.); }`;
export const PANT = /* glsl */`out vec2 vU; void main(){ vU = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

// Papel: r = grano, g = fibra, b = manchas lentas, a = ruido fino. Se repite sin costura.
export const PAPEL = /* glsl */`
precision highp float; in vec2 vU; out vec4 o;
float h(vec2 p, float n){ p = mod(p, n); p = fract(p*vec2(.1031, .11369) + .137); p += dot(p, p.yx + 19.19); return fract((p.x + p.y)*p.x*p.y*43.7 + p.x*17.3); }
float v(vec2 u, float n){ vec2 p = u*n, i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i, n), h(i + vec2(1,0), n), f.x), mix(h(i + vec2(0,1), n), h(i + vec2(1,1), n), f.x), f.y); }
void main(){
  float g = v(vU, 256.)*.45 + v(vU + .3, 128.)*.35 + v(vU + .7, 64.)*.2, a = 0.;
  for(int k = 0; k < 5; k++){ float t = float(k)*.63; vec2 q = mat2(1., float(k) - 2., -(float(k) - 2.), 1.)*vU; a = max(a, smoothstep(.72, .98, v(vec2(q.x, q.y) + float(k)*.17, 96.))*smoothstep(.3,.9,v(q*1. + .5, 32.))); }
  float b = v(vU, 4.)*.5 + v(vU + .21, 8.)*.3 + v(vU + .43, 16.)*.2; o = vec4(g, a, b, v(vU, 512.)); }`;

// Oclusión ambiental desde la profundidad, a media resolución.
export const OCL = /* glsl */`
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uProf; uniform vec2 uCN, uTan; uniform float uRad; uniform int uNM;
${RUIDO}
float lin(vec2 u){ float z = textureLod(uProf, u, 0.).r; return uCN.x*uCN.y/(uCN.y - z*(uCN.y - uCN.x)); }
vec3 pos(vec2 u){ float z = lin(u); return vec3((u*2. - 1.)*uTan*z, -z); }
void main(){
  float z0 = texture(uProf, vU).r; if(z0 > .99999){ o = vec4(1.); return; }
  vec3 p = pos(vU), n = normalize(cross(dFdx(p), dFdy(p))); float r0 = h1(gl_FragCoord.xy)*6.283, s = 0.; vec2 esc = uRad/(uTan*-p.z)*.5;
  float M = float(uNM); for(int i = 0; i < uNM; i++){ float a = r0 + float(i)*2.39996, r = sqrt((float(i) + .5)/M); vec3 q = pos(vU + vec2(cos(a), sin(a))*r*esc) - p; float d = length(q); s += max(0., dot(n, q/max(d, 1e-4)) - .12)*smoothstep(uRad*2.2, uRad*.4, d); }
  o = vec4(clamp(1. - s/M*2.3, 0., 1.)); }`;
export const DIFUMA = /* glsl */`precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; void main(){ vec4 s = vec4(0.); for(int j = -2; j <= 1; j++) for(int i = -2; i <= 1; i++) s += textureLod(uT, vU + (vec2(i, j) + .5)*uPx, 0.); o = s/16.; }`;

const COMUN = /* glsl */`
precision highp float; precision highp int; in vec2 vU;
uniform sampler2D uPig, uTin, uSav, uProf, uOcl, uPapel, uCielo; uniform vec2 uRes, uCN, uVista, uCentro; uniform float uSS, uDpr, uFuerza[16], uClaroK, uTecho, uBorra, uHayC, uEd; uniform vec4 uClaro; uniform int uFino;
// Fuerza: qué tanto color lleva cada parte (la que se estudia va pintada; el resto queda a lápiz). Claro: el hueco del texto.
float fuerza(ivec2 c){ return uFuerza[int(floor(texelFetch(uSav, c, 0).a))]; }
// Borrador: entre la planta y el cosmos la hoja se limpia, de la orilla al centro y por manchas del papel; al volver, el centro sale primero.
float borra(){ return uBorra < .002 ? 0. : smoothstep(0., .22, uBorra*1.24 - (.46*smoothstep(.26, .74, texture(uPapel, gl_FragCoord.xy/uDpr/900. + .11).b) + .54*smoothstep(.95, .05, length((vU - uCentro)*vec2(uRes.x/uRes.y, 1.))))*.98 - .02); }
${CLARO}
float claro(){ return max(uClaroK*hueco(vU), uTecho*smoothstep(1. - 92./uVista.y, 1. - 50./uVista.y, vU.y)*step(1., uVista.y)); }
float lin(float z){ return uCN.x*uCN.y/(uCN.y - z*(uCN.y - uCN.x)); }
float prof(ivec2 p){ return lin(texelFetch(uProf, p, 0).r); }
// Contorno: cambia la pieza o hay un escalón de profundidad. Devuelve qué tanto de los vecinos es «otro».
float contorno(vec2 p, float R, ivec2 lim){
  ivec2 c = clamp(ivec2(p), ivec2(0), lim); float id = texelFetch(uTin, c, 0).a, d = prof(c), n = 0.; if(abs(id - .0078) < .0019) return 0.;   // un brillo no lleva contorno
  for(int i = 0; i < 4; i++){ float a = float(i)*.7854 + .39; vec2 v = vec2(cos(a), sin(a))*R; ivec2 A = clamp(ivec2(p + v), ivec2(0), lim), B = clamp(ivec2(p - v), ivec2(0), lim);
    float ia = texelFetch(uTin, A, 0).a, ib = texelFetch(uTin, B, 0).a, da = prof(A), db = prof(B);
    float ma = step(.0019, abs(ia - .0078)), mb = step(.0019, abs(ib - .0078)); n += max(step(.0019, abs(ia - id)), smoothstep(.035, .07, abs(da + db - 2.*d)*uEd*step(abs(ia - id), .0019)))*ma + max(step(.0019, abs(ib - id)), smoothstep(.035, .07, abs(da + db - 2.*d)*uEd))*mb; }
  return n/8.;
}
`;
export const DIA = COMUN + /* glsl */`
layout(location = 0) out vec4 o; uniform vec3 uHoja, uTinta; uniform vec4 uPlancha;
void main(){
  vec2 px = gl_FragCoord.xy, css = px/uDpr; ivec2 lim = ivec2(uRes*uSS) - 1; vec4 pa = texture(uPapel, css/512.), pl = texture(uPapel, css/1900. + .3), po = texture(uPapel, css/210.);
  // Papel
  vec3 hoja = uHoja*(1. + (pa.r - .5)*.055 + (pa.a - .5)*.03); hoja *= 1. - .05*smoothstep(.45, .8, pl.b)*vec3(.4, .8, 1.5); hoja = mix(hoja, hoja*vec3(.90, .84, .74), pa.g*.22);
  vec2 bc = min(css - uPlancha.xy, uPlancha.zw - css); float dp = min(bc.x, bc.y); hoja *= 1. - .10*smoothstep(3., .0, abs(dp + 1.5)) + .05*smoothstep(3., 0., abs(dp - 2.5)); hoja *= mix(.985, 1., smoothstep(-1., 2., dp));
  vec2 vi = vU*2. - 1.; hoja *= 1. - .10*pow(clamp(length(vi*vec2(.72, .8)), 0., 1.3), 4.);
  // Aguada: corrida un poco de la línea, con charco en la orilla y grano del papel
  vec2 tiem = (texture(uPapel, css/150.).rb - .5)*vec2(4.2)*uDpr, q = px + vec2(1.1, -.9)*uDpr + tiem; vec4 s = vec4(0.); float cub = 0., op = 0., luz = 0., cl = claro(), bo = borra(); vec3 fondo = uHayC > .5 ? hoja*mix(texture(uCielo, vU).rgb, vec3(1.), max(cl, bo)) : hoja;
  for(int i = 0; i < 5; i++){ float a = float(i)*2.4, r = i == 0 ? 0. : 1.5*uDpr; ivec2 c = clamp(ivec2((q + r*vec2(cos(a), sin(a)))*uSS), ivec2(0), lim); vec4 t = texelFetch(uTin, c, 0), g = texelFetch(uPig, c, 0); float k = step(.001, t.a); cub += k; float fz = fuerza(c); fz *= fz; s += vec4(g.rgb*k, g.a*k*fz); luz += t.b*k; op += fract(texelFetch(uSav, c, 0).a)*k*fz; }
  float id0 = texelFetch(uTin, clamp(ivec2(q*uSS), ivec2(0), lim), 0).a, igual = 0.; if(cub > 0.){ s /= cub; op /= cub; luz /= cub; } cub /= 5.;
  for(int i = 0; i < 8; i++){ float a = float(i)*.7854 + .2; igual += step(abs(texelFetch(uTin, clamp(ivec2((q + 5.*uDpr*vec2(cos(a), sin(a)))*uSS), ivec2(0), lim), 0).a - id0), .0019); }
  float charco = 1. - igual/8., oc = texture(uOcl, vU).r, som = 1. - luz*mix(.55, 1., oc);
  float den = s.a*1.6*(.50 + 1.15*som)*(1. + .42*charco)*(.86 + .34*pl.r + .24*(po.b - .5)*2.)*(1. + (pa.r - .5)*.42);
  vec3 K = -log(max(s.rgb, vec3(.012))), agua = hoja*exp(-K*den); vec3 temp = s.rgb*mix(1.03, .70, som)*(1. + (pa.r - .5)*.04);
  vec3 col = mix(fondo, mix(agua, temp, op), smoothstep(0., .8, cub)*(1. - .96*cl)*(1. - bo));
  // sombra tirada muy tenue sobre el papel, para que la planta no flote
  // Línea
  vec2 w = (texture(uPapel, css/90. + .5).rb - .5)*1.5*uDpr; float tin = 0., cnt = 0., fila = 0.; vec3 loc = vec3(0.); float nl = 0., fz = 0.; int M = uFino == 1 ? 4 : 1;
  for(int k = 0; k < M; k++){ vec2 sub = M == 1 ? vec2(0.) : vec2(k & 1, k >> 1)*.5 - .25, p = (px + w + sub)*uSS; ivec2 c = clamp(ivec2(p), ivec2(0), lim); vec4 t = texelFetch(uTin, c, 0); float ss = 1. - t.b*mix(.35, 1., oc), gr = 0.;
    if(t.a > .001){ float g = smoothstep(.30, .98, ss)*.66*(.8 + .4*pl.a); g *= .75 + .5*po.r; gr = 1. - smoothstep(g - .10, g + .10, t.r/.6); gr *= smoothstep(.0, .06, g); gr = max(gr, t.g*(.55 + .45*ss)); loc += texelFetch(uPig, c, 0).rgb; fz += fuerza(c); nl += 1.; }
    float R = (.62 + .55*ss*step(.001, t.a) + .35*(po.r - .5))*uDpr*uSS; float n = contorno(p, max(R, 1.), lim); cnt += smoothstep(.10, .55, n); fila += smoothstep(.55, .85, n)*step(.001, t.a); tin += gr; }
  tin /= float(M); cnt /= float(M);
  if(nl > 0.) fz /= nl; else if(cnt > .01){ for(int i = 0; i < 6; i++){ float a = float(i)*1.047; ivec2 c = clamp(ivec2((px + 1.8*uDpr*vec2(cos(a), sin(a)))*uSS), ivec2(0), lim); if(texelFetch(uTin, c, 0).a > .001){ fz = fuerza(c); break; } } }
  loc = nl > 0. ? loc/nl : s.rgb*step(.01, cub) + vec3(.4)*step(cub, .01);
  vec3 tl = mix(uTinta, loc*loc*.42, .52); float seca = (.82 + .30*pa.r)*mix(.40, 1., fz)*(1. - .93*cl)*(1. - bo); tl = mix(mix(uTinta, uHoja, .30), tl, fz);   // tinta a la poupée: la línea lleva algo del color de su parte
  col = mix(col, tl, clamp(tin*.80*seca, 0., 1.)); fila /= float(M); col = mix(col, mix(mix(uTinta, tl, 1. - fz), mix(tl, loc*.62, fila*fz), .35 + .6*fila), clamp(cnt*mix(.90, .62, fila)*seca, 0., 1.));
  o = vec4(clamp(col, .015, .985), 1.);
}`;

export const NOCHE = COMUN + /* glsl */`
layout(location = 0) out vec4 oB; layout(location = 1) out vec4 oS; uniform vec3 uFondo, uParte[16];
void main(){
  vec2 px = gl_FragCoord.xy, css = px/uDpr; ivec2 lim = ivec2(uRes*uSS) - 1; vec4 pa = texture(uPapel, css/512.), pl = texture(uPapel, css/1900. + .3), po = texture(uPapel, css/210.);
  float oc = texture(uOcl, vU).r; vec2 w = (texture(uPapel, css/90. + .5).rb - .5)*1.2*uDpr; int M = uFino == 1 ? 4 : 1;
  vec3 col = vec3(0.); float cub = 0., cnt = 0., ve = 0., re = 0., sa = 0., fz = 0., cl = claro(), bo = borra(); int pm = 0;
  for(int k = 0; k < M; k++){ vec2 sub = M == 1 ? vec2(0.) : vec2(k & 1, k >> 1)*.5 - .25, p = (px + w + sub)*uSS; ivec2 c = clamp(ivec2(p), ivec2(0), lim); vec4 t = texelFetch(uTin, c, 0); float kk = step(.001, t.a);
    if(kk > .5){ vec4 g = texelFetch(uPig, c, 0), v = texelFetch(uSav, c, 0); int pi = int(floor(v.a)); vec3 sv = uParte[pi]; float li = t.b*mix(.45, 1., oc), gl = smoothstep(.34, 1., li)*.50, l = 1. - smoothstep(gl - .10, gl + .10, t.r/.6);
      vec3 b = g.rgb*mix(vec3(.030,.030,.060), vec3(.17,.17,.26), li*li); b += mix(g.rgb*vec3(.80,.86,1.1), sv, .55)*l*(.10 + .24*li)*(.7 + .6*po.r); b *= 1. - .6*t.g*(1. - min(v.g, 1.)); b += mix(vec3(.86,.88,1.), sv, .42)*step(.99, t.r)*smoothstep(.30, .16, g.a)*smoothstep(.45, .9, t.b)*.62; if(uHayC > .5 || pi > 7){ b += g.rgb*(.10 + .30*li + .55*l*(.3 + .7*li))*(.35 + .65*min(g.a*1.6, 1.)) + g.rgb*g.rgb*v.g*.75; v.gb *= vec2(.55, .62); } float f = uFuerza[pi], f2 = f*f; fz += f; col += b*mix(.30, 1., f2); ve += v.g*mix(.45, 1., oc)*f2; float ry = max(1. - smoothstep(.34, .54, t.r/.6), step(.99, t.r)*.55); re += v.b*oc*oc*(.42 + .85*ry)*f2; sa += v.r; pm = pi; cub += 1.; }
    cnt += smoothstep(.10, .55, contorno(p, max(.62*uDpr*uSS, 1.), lim)); }
  float F = float(M); cnt /= F; if(cub > 0.){ ve /= cub; re /= cub; sa /= cub; col /= cub; fz /= cub; } cub /= F;
  if(cnt > .02 && cub < .5){ ivec2 c = ivec2(px*uSS); for(int i = 0; i < 6; i++){ float a = float(i)*1.047; ivec2 q = clamp(c + ivec2(vec2(cos(a), sin(a))*2.2*uDpr*uSS), ivec2(0), lim); if(texelFetch(uTin, q, 0).a > .001){ vec4 v = texelFetch(uSav, q, 0); pm = int(floor(v.a)); sa = v.r; fz = uFuerza[pm]; break; } } }
  float vis = (1. - .94*cl)*(1. - bo); vec3 ci = uHayC > .5 ? texture(uCielo, vU).rgb*vis*(1. - cub) : vec3(0.); cub *= (1. - .96*cl)*(1. - bo); ve *= vis; re *= vis; cnt *= mix(.30, 1., fz*fz)*vis;
  oB = vec4(col*cub + ci, cub); oS = vec4(sa, ve*cub, re*cub, float(pm) + clamp(cnt, 0., .99));
}`;

// Luz que emite la savia: pulsos que suben desde la punta de la raíz hasta el último órgano.
const SAVIA = /* glsl */`
uniform vec3 uParte[16]; uniform float uT, uPulso;
vec3 savia(vec4 s, float hondo){ int k = int(floor(s.a)); float cn = fract(s.a); vec3 c = uParte[clamp(k, 0, 15)]; float f = fract(s.r*.21 - uT*.085), g = fract(s.r*.21*.62 - uT*.061 + .4), p = (pow(f, 4.)*smoothstep(1., .97, f) + .6*pow(g, 6.)*smoothstep(1., .97, g))*uPulso, on = .55 + .45*sin(s.r*1.15 - uT*.33);
  vec3 cl = mix(c, vec3(1., .97, .90), .45*p); vec3 e = cl*mix(vec3(1.), cl, .45)*(s.g*(.24 + .30*on + 1.7*p) + s.b*hondo*(.10 + .16*on + .62*p) + cn*(.24 + .14*on + .5*p)); return clamp(e, 0., 6.); }
`;
// Vuelve a poner una plancha guardada, con su profundidad, para que lo que se mueve se dibuje encima.
export const REPONE = /* glsl */`precision highp float; precision highp int; uniform highp sampler2D uA, uB, uC, uD; layout(location = 0) out vec4 oPig; layout(location = 1) out vec4 oTin; layout(location = 2) out vec4 oSav; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); oPig = texelFetch(uA, p, 0); oTin = texelFetch(uB, p, 0); oSav = texelFetch(uC, p, 0); gl_FragDepth = texelFetch(uD, p, 0).r; }`;
export const EMITE = /* glsl */`precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uSN, uBN, uLunas; uniform float uHayC; ${SAVIA} void main(){ vec2 px = 1./vec2(textureSize(uSN, 0)); vec3 e = vec3(0.); for(int i = 0; i < 4; i++) e += savia(texelFetch(uSN, ivec2((vU + (vec2(i & 1, i >> 1)*2. - 1.)*px)*vec2(textureSize(uSN, 0))), 0), 1.); vec4 l = texture(uLunas, vU); e = e*.25 + l.rgb*l.rgb*.30*l.a; if(uHayC > .5){ vec4 b = texture(uBN, vU); e += b.rgb*b.rgb*(.55*(1. - b.a) + .40*b.a*max(b.r, max(b.g, b.b))); } o = vec4(mix(vec3(0.), clamp(e, 0., 6.), step(vec3(0.), e)), 1.); }`;
export const BAJA = /* glsl */`precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT0; uniform vec2 uD; void main(){ vec3 s = texture(uT0, vU).rgb*.204; s += (texture(uT0, vU + uD*1.407).rgb + texture(uT0, vU - uD*1.407).rgb)*.304; s += (texture(uT0, vU + uD*3.294).rgb + texture(uT0, vU - uD*3.294).rgb)*.094; o = vec4(s, 1.); }`;

// Ruido suave que se repite, en medio flotante: lo usan los frentes de la infusión.
export const RUIDO_LENTO = /* glsl */`
precision highp float; in vec2 vU; out vec4 o;
float h(vec2 p, float n, float s){ p = mod(p, n); p = fract(p*vec2(.1031, .11369) + .137 + s); p += dot(p, p.yx + 19.19); return fract((p.x + p.y)*p.x*p.y*43.7 + p.x*17.3); }
float v(vec2 u, float n, float s){ vec2 p = u*n, i = floor(p), f = fract(p); f = f*f*f*(f*(f*6. - 15.) + 10.); return mix(mix(h(i, n, s), h(i + vec2(1,0), n, s), f.x), mix(h(i + vec2(0,1), n, s), h(i + vec2(1,1), n, s), f.x), f.y); }
float o3(vec2 u, float n, float s){ return v(u, n, s)*.55 + v(u + .37, n*2., s + .1)*.29 + v(u + .71, n*4., s + .2)*.16; }
void main(){ o = vec4(o3(vU, 5., 0.), o3(vU, 5., .31), o3(vU, 11., .62), o3(vU, 23., .83)); }`;

// Infusión: el extracto cae desde el órgano y se corre por el papel mojado. Cada onda es (x, y, avance, semilla);
// lo que suma es tinta que absorbe (Beer-Lambert), así que tiñe la lámina entera sin tapar nada.
const INFUSION = /* glsl */`
uniform sampler2D uRu; uniform vec3 uTinD[5], uTinN[5], uTinB[5], uPapelB; uniform vec4 uOnda[4], uGota; uniform int uNO; uniform float uSeg;
float frente(vec4 w, vec2 as, out float orilla, out float veta){
  vec2 p = vU*as, d = p - w.xy*as; float r = length(d), lej = length(max(w.xy, 1. - w.xy)*as), quieto = smoothstep(.62, 1., w.z);
  vec2 n1 = texture(uRu, p*.42 + w.w).rg - .5, q = p*.95 + n1*.42; vec2 n2 = texture(uRu, q + vec2(w.w, -w.z*.07)).rg - .5, n3 = texture(uRu, q*2.3 + n2*.75 - vec2(0., w.z*.10)).ba - .5;
  float F = r + (n1.x*.62 + n2.x*.46 + n3.x*.20 + n3.y*.07)*smoothstep(-.05, .42, r), x = w.z*(lej + .62) - .02 - F;
  orilla = (exp(-pow((x - .010)/.011, 2.)) + .45*exp(-pow((x - .035)/.045, 2.)))*(1. - quieto);
  veta = ((1. - abs(n2.y*2.6 + n3.x*1.6))*.9 + n3.y*1.5 - .55)*(1. - quieto)*smoothstep(0., .25, x);
  return smoothstep(-.004, .012, x)*.82 + .18*smoothstep(-.13, .05, x); }
`;
export const FINAL = /* glsl */`
precision highp float; precision highp int; in vec2 vU; out vec4 o;
uniform sampler2D uDia, uBN, uSN, uB1, uB2, uB3, uB4, uPapel, uLunas; uniform float uNoche, uDpr, uLejos, uCerca; uniform vec2 uRes, uRaizP; uniform vec3 uFondo; uniform vec4 uLente, uClaro; uniform float uClaroK; uniform vec2 uEspejo, uVista; ${CLARO} uniform sampler2D uFigL; ${SAVIA} ${INFUSION}
void main(){
  vec2 css = gl_FragCoord.xy/uDpr, as = vec2(uRes.x/uRes.y, 1.); ivec2 c = ivec2(gl_FragCoord.xy); vec2 uv = vU;
  // La lente: una ventana con la figura de la deidad. Como toda lente, da vuelta a lo que muestra; además lo pasa al otro modo.
  float le = 0., aroL = 0.; if(uLente.z > .0005){ vec2 q = (vU - uLente.xy)*as; float r = textureLod(uFigL, vec2(atan(q.x, q.y)/6.2831853, .5), 0.).r, d = (length(q)/r - uLente.z)*uRes.y*r; le = smoothstep(.7, -.7, d)*(1. - uClaroK*hueco(vU)); aroL = smoothstep(2.6*uDpr, .8*uDpr, abs(d + 1.*uDpr)) + .5*smoothstep(1.2*uDpr, .3*uDpr, abs(d + 7.*uDpr)) + .22*exp(min(d, 0.)/uDpr/16.)*le; aroL *= 1. - uClaroK*hueco(vU); if(d < 0.){ float a = atan(q.x, q.y)*uEspejo.x + uEspejo.y; uv = uLente.xy + vec2(sin(a), cos(a))*length(q)/as; } }
  vec3 dia = texture(uDia, uv).rgb, noc = vec3(0.); vec4 pa = texture(uPapel, css/512.);
  // Tinte: arranca en el del papel y cada onda lo va cambiando.
  float man = .90 + .20*texture(uRu, vU*as*.8 + .2).r; vec3 ab = log(uTinD[0]/uPapelB), fo = uTinN[0], bri = vec3(0.);
  for(int i = 0; i < uNO; i++){ float ori, vet, m = frente(uOnda[i], as, ori, vet); vec3 a = log(uTinD[i + 1]/uPapelB); ab = mix(ab, a*(1. + 1.15*vet), m) + (a*1.3 - .05)*ori; fo = mix(fo, uTinN[i + 1]*(1. + max(vet, -.4)*1.1), m); bri += uTinB[i + 1]*(ori*.42 + max(vet, 0.)*.16*m); }
  dia *= exp(ab*man*(1. + (pa.r - .5)*.25));
  // El cambio de modo sube con la savia: primero la raíz, al final la flor.
  float lejos = length((vU - uRaizP)*as)/uLejos, fr = lejos + (pa.b - .5)*.08, m = smoothstep(fr, fr + .14, mix(uCerca - .05, 1.18, uNoche)); m = mix(m, 1. - m, le);
  if(m > 0.){
    vec4 b = texture(uBN, uv), s = texture(uSN, uv), l = texture(uLunas, uv); float r = length((vU - vec2(.5, .46))*as);
    vec3 f = fo*(1.16 - .52*smoothstep(.1, .95, r)); f *= 1. + (pa.r - .5)*.20 + (pa.a - .5)*.10; f = mix(f, f*1.35, pa.g*.25); f += bri*(.8 + .4*pa.r); f = mix(f, l.rgb, l.a);
    noc = f*(1. - b.a) + b.rgb; noc += savia(s, 1.)*.78;
    noc += texture(uB1, uv).rgb*.34 + texture(uB2, uv).rgb*.30 + texture(uB3, uv).rgb*.30 + texture(uB4, uv).rgb*.34;
    noc = 1. - exp(-noc*1.30); }
  vec3 col = mix(dia, noc, m); float bo = m*(1. - m)*4.*(1. - step(.001, le)*step(le, .999)); col += bo*vec3(.95, .72, .42)*.22; if(aroL > 0.) col = mix(col, mix(vec3(.20,.13,.19), uParte[int(uLente.w + .5)]*.75 + .25, mix(uNoche, 1. - uNoche, le)), clamp(aroL, 0., 1.)*.85);
  // La gota, mientras cae: una lente de extracto con su brillo.
  if(uGota.w > 0.){ vec2 g = (gl_FragCoord.xy/uRes - uGota.xy)*uRes/uDpr/uGota.z; float cola = 1. + .55*smoothstep(0., 2.2, g.y)*g.y; vec2 h = vec2(g.x*cola, g.y > 0. ? g.y*.56 : g.y); float q = length(h), mg = smoothstep(1.03, .95, q)*uGota.w; vec3 a = exp(log(max(uTinD[uNO], .02)/uPapelB)*3.4), n = uTinB[uNO]; float bo2 = smoothstep(.55, 1., q), br = smoothstep(.30, .16, length(h - vec2(-.34, .34))) + .5*smoothstep(.5, .2, length(h - vec2(.28, -.42)))*bo2; col = mix(col, mix(col*a*(1. - .35*bo2), n*(.35 + .5*bo2), m) + br*mix(vec3(.55), n, .3*m), mg); }
  o = vec4(clamp(col, .012, .985), 1.);
}`;
// Mapa de partes, chico: con él la página sabe qué órgano hay bajo el dedo.
export const QUIEN = /* glsl */`precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uTin, uSav; void main(){ ivec2 t = textureSize(uTin, 0), c = ivec2(vU*vec2(t)); float p = 0.; for(int i = 0; i < 9; i++){ ivec2 q = clamp(c + ivec2(i % 3 - 1, i/3 - 1)*3, ivec2(0), t - 1); if(texelFetch(uTin, q, 0).a > .001){ p = floor(texelFetch(uSav, q, 0).a) + 1.; if(i == 4) break; } } o = vec4(p/255., 0., 0., 1.); }`;
