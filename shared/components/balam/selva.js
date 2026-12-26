// balam · la selva: el jaguar del códice entre hojas pintadas con su misma tinta.
//
// Cada hoja es una tarjeta curva de Three.js con contorno y aguada (hojas-linea y
// hojas-forma, 16 especies). Las plantas crecen por regla: giro de 137.5°, inclinación
// según la edad de la hoja y peso que la dobla. Lo lejano se deslava hasta el color
// del papel. El jaguar es el calco de la lámina 8, plano, con cola y cabeza de títere.
//
// El lienzo va encima de la página, sin recibir el puntero: donde hay una lámina de
// papel deja un hueco, y unas hojas chicas se asoman sobre sus esquinas.
//
// mount({ host, base, laminas, pie, colores }) → { viva, tema(), fiesta() }
import * as THREE from 'three';
import { reduceMotion, theme, clamp, lerp, makeLoop } from '../../core/core.js';
import { E, PALETA, azar } from './hojas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), G = 2.39996, TAU = Math.PI * 2;

const LUZ = `
uniform float uT, uNoche; uniform vec3 uSol, uBruma, uBruma2, uTinta, uCam, uPapel; uniform vec4 uLuc[6]; uniform sampler2D tRuido;
vec3 bruma(vec3 c, vec3 w, float cuanto){ float d = distance(w, uCam); float f = 1. - exp(-max(d - uCam.z - .6, 0.) * .10); vec3 b = mix(uBruma, uBruma2, smoothstep(2.6, 5.2, length(w.xy - vec2(.2, 2.6)) + (texture(tRuido, w.xy * .05).r - .5) * 3.)); return mix(c, b, f * cuanto * .92); }
vec3 luciernagas(vec3 w, vec3 n){ vec3 o = vec3(0.); for (int i = 0; i < 6; i++) { vec3 d = uLuc[i].xyz - w; float r = dot(d, d); o += uLuc[i].w * (.35 + .65 * abs(dot(n, d) / sqrt(r + .01))) / (1. + r * 5.5); } return min(o, vec3(1.15)) * vec3(1., .86, .38); }
`;
// al cerrarse, las hojas de enfrente también se estiran; plumas y orillas siguen a su objeto
const MUNDO = 'vec3 w = aP + aZ * k + gira(aQ, l) * (1. + .4 * k * step(.01, dot(aZ, aZ)));', SUELTA = 'vec3 w = (modelMatrix * vec4(aP + gira(aQ, l), 1.)).xyz;';
const HOJA_V = `
attribute vec3 aP, aZ; attribute vec4 aQ, aT, aB, aC; uniform vec4 uMano; uniform vec3 uDer, uArr; uniform float uCierre, uAsp; uniform vec3 uPal[48];
varying vec2 vU; varying float vC; varying vec3 vN, vW, vA, vB, vL; varying float vO;
${'uniform float uT;'}
vec3 gira(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main(){
  float x = position.x, y = uv.y, f = aB.w, r = sin(uT * .22 + aP.x * .35 + aP.z * .2) * .5 + .5, soplo = (.35 + r * r) * aC.z;
  float D = aB.x + soplo * (.075 * sin(uT * 1.15 + f) + .035 * sin(uT * 2.7 + f * 1.7)), L = aB.z + soplo * .05 * sin(uT * .9 + f * 2.1); D = abs(D) < .002 ? .002 : D; L = abs(L) < .002 ? .002 : L;
  vec2 p = vec2((1. - cos(L * y)) / L, sin(L * y) / L) * aT.y + vec2(cos(L * y), -sin(L * y)) * x * aT.x; p.y *= y < .001 ? 1. : sin(D * y) / (D * y);
  vec3 l = vec3(p, -(1. - cos(D * y)) / D * aT.y + aB.y * abs(x) * aT.x), n = normalize(vec3(-sign(x) * aB.y * 1.2, sin(D * y), cos(D * y)));
  float k = smoothstep(0., 1., clamp(uCierre * 1.5 - fract(f * 7.13) * .5, 0., 1.)); ${MUNDO}
  // la mano aparta: la punta se va más que la base
  vec4 c = projectionMatrix * viewMatrix * vec4(aP + aZ * k + gira(aQ, vec3(0., aT.y * .55, 0.)), 1.); vec2 d = (c.xy / c.w - uMano.xy) * vec2(uAsp, 1.); float e = exp(-dot(d, d) * uMano.w) * uMano.z * y * y * (1. - k); d = normalize(d + vec2(.001)); w += (uDer * d.x + uArr * d.y * .6) * e * min(aT.y, 1.9) * .62;
  int s = int(aT.z + .5) * 3; float m = aC.x; vA = uPal[s]; vB = uPal[s + 1]; vL = uPal[s + 2]; vec3 seca = vec3(.80, .58, .26); vB = mix(vB, seca, max(m, 0.) * .8); vL = mix(vL, seca * 1.15, max(m, 0.)); vA = mix(vA, vA.bgr * vec3(.7, 1., 1.05), max(-m, 0.));
  vU = vec2(x + .5, y * aT.w); vC = aT.z; vN = gira(aQ, n); vW = w; vO = aC.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;
const HOJA_F = `
varying vec2 vU; varying float vC; varying vec3 vN, vW, vA, vB, vL; varying float vO; uniform sampler2D tLinea, tForma;
${LUZ}
void main(){
  vec2 g = vec2(.125, .5), dx = dFdx(vU) * g, dy = dFdy(vU) * g; float ce = floor(vC + .5); vec2 u = (vec2(mod(ce, 8.), floor(ce / 8.)) + vec2(clamp(vU.x, .004, .996), 1. - clamp(fract(vU.y * .9999), .002, .998))) * g;
  float fo = textureGrad(tForma, u, dx, dy).r, li = textureGrad(tLinea, u, dx, dy).r, a = clamp((fo - .27) / max(fwidth(fo), .06) + .5, 0., 1.); if (a < .08) discard;
  vec3 n = normalize(gl_FrontFacing ? vN : -vN); float t = clamp(fo * 2. - 1., 0., 1.), gb = .5, dif = dot(n, uSol) * .5 + .5;
  // pigmento plano sobre papel: el envés lleva la carga oscura, y donde no llegó la aguada se ve el papel
  float cub = smoothstep(.05, .17, t), carga = smoothstep(.30, .80, t); vec3 pig = mix(vB, vL, carga * .75); pig = mix(pig, vA, gl_FrontFacing ? (1. - vO) * .75 : .8); pig *= mix(.74, 1.04, vO);
  vec3 c = mix(uPapel * mix(.80, 1., vO), pig, cub);
  // de noche queda el azul de la luna y lo que alumbran las luciérnagas
  vec3 no = c * vec3(.17, .40, .44) + vec3(.13, .30, .33) * pow(dif, 2.5) * (.3 + 1.1 * gb) * vO + c * luciernagas(vW, n) * 2.2; c = mix(c, no, uNoche);
  li = smoothstep(.12, .62, li * (.92 + .2 * vO)); c = mix(c, uTinta, li * .95); gl_FragColor = vec4(bruma(c, vW, 1.), a);
}`;

const TITERE_V = `
varying vec2 vU; varying vec3 vW; uniform float uT, uVida;
vec2 rota(vec2 p, vec2 c, float a){ p -= c; return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)) + c; }
void main(){
  vU = uv; vec2 q = vec2(uv.x, uv.y * 1.4407), p = q; // en anchos de figura, con y hacia arriba
  float cola = smoothstep(.80, .86, uv.x) * smoothstep(.10, .30, uv.y), al = clamp((uv.y - .1) / .62, 0., 1.);
  p = mix(p, rota(p, vec2(.88, .16), (.035 * sin(uT * .9) + .075 * al * sin(uT * .9 - al * 2.4)) * uVida), cola);
  float cab = smoothstep(.60, .74, uv.y) * (1. - cola); p = mix(p, rota(p, vec2(.44, .92), .022 * sin(uT * .55) * uVida), cab);
  float pecho = exp(-pow((uv.y - .48) / .16, 2.)) * (1. - cola); p.x += (q.x - .55) * .010 * sin(uT * 1.5) * pecho * uVida; p.y += .004 * sin(uT * 1.5) * smoothstep(.2, .7, uv.y) * uVida;
  vec3 l = position; l.xy += (p - q) * vec2(${'ESC'}); vec4 w = modelMatrix * vec4(l, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const JAGUAR_F = `
varying vec2 vU; varying vec3 vW; uniform sampler2D tCap; uniform vec3 uCuero[2], uLinea[2], uGorro, uCara, uCin;
${LUZ}
float ce(vec2 k){ return texture(tCap, (vec2(vU.x, 1. - vU.y) + k) / vec2(3., 2.)).r; }
void main(){
  float tin = ce(vec2(0.)), si = ce(vec2(1., 0.)), go = ce(vec2(2., 0.)), ca = ce(vec2(0., 1.)), cin = ce(vec2(1., 1.)), oj = ce(vec2(2., 1.));
  float px = fwidth(si) + .004, a = clamp((si - .42) / px + .5, 0., 1.); if (a < .05) discard;
  float in1 = smoothstep(.5 - px, .5 + px, si), gor = smoothstep(.49, .52, go), car = smoothstep(.49, .52, ca), ti = smoothstep(.16, .6, tin);
  vec2 q = vU * vec2(3., 4.3); float m = texture(tRuido, q * .21).r, fi = texture(tRuido, q * 1.7).g, gb = .5;
  // volumen apenas: la orilla se redondea como en un relieve bajo
  float b = clamp((si - .5) * 2., 0., 1.); vec2 gr = vec2(dFdx(si), dFdy(si)) / max(fwidth(vU.x) * 8., .0001); vec3 n = normalize(vec3(-gr * (1. - b) * .55, 1.));
  vec3 cu = mix(uCuero[0], uCuero[1], uNoche); cu = mix(cu, uGorro, gor); cu = mix(cu, uCara, car);
  float lu = .95 + .16 * (m - .5) * 2. + .10 * (fi - .5) + dot(n.xy, uSol.xy) * .22; vec3 c = cu * lu; c = mix(c, c * vec3(.90, .74, .58), smoothstep(.60, .40, m) * .45 * (1. - gor) * (1. - car) * (1. - uNoche)); c *= mix(.86, 1.20, gb * (1. - uNoche * .6)); c *= mix(.74, 1., smoothstep(0., .30, vU.y));
  vec3 no = c * mix(vec3(.62, .74, .80), vec3(.92), max(gor, car)) + cu * luciernagas(vW, vec3(0., 0., 1.)) * .9; c = mix(c, no, uNoche);
  vec3 lin = mix(mix(uLinea[0], uLinea[1], uNoche), uLinea[0], max(gor, car)); lin *= .92 + .2 * fi; c = mix(c, lin, ti);
  c = mix(c, vec3(.09, .06, .05), smoothstep(.35, .65, oj)); c = mix(c, uCin, smoothstep(.35, .65, cin)); c = mix(uCin * mix(1., .72, uNoche), c, in1);
  gl_FragColor = vec4(bruma(c, vW, .5), a);
}`;
const LETRA_F = `
varying vec2 vU; varying vec3 vW; uniform sampler2D tCap; uniform vec3 uFrente[2], uCanto[2]; uniform float uProp;
${LUZ}
float s(vec2 u){ u = clamp(u, vec2(.004), vec2(.996)); return texture(tCap, (vec2(u.x, 1. - u.y) + vec2(1., 0.)) / vec2(3., 2.)).r; }
void main(){
  vec2 u = vU * 1.12 - .06, w = vU * vec2(5., 1.6); u += (vec2(texture(tRuido, w * .31).r, texture(tRuido, w * .31 + .4).r) - .5) * vec2(.010, .030); float te = texture(tRuido, w * .22 + .7).r - .5, d = s(u), px = fwidth(d) + .01, a = smoothstep(.12 - px, .12 + px, d + te * .10); if (a < .05) discard;
  vec2 q = vU * vec2(5., 1.6); float m = texture(tRuido, q * .23).r, f = texture(tRuido, q * 1.4).g, gb = .5;
  vec3 F = mix(uFrente[0], uFrente[1], uNoche), C = mix(uCanto[0], uCanto[1], uNoche); float ras = texture(tRuido, vec2(q.x * .55 + q.y * .2, q.y * 1.3 - q.x * .1)).g; vec3 c = F * (.98 + .10 * (m - .5)), roj = C * (1. + .16 * (ras - .5) + .16 * (m - .5)); c = mix(c, roj, smoothstep(.52, .56, d + te * .05) * (1. - .5 * smoothstep(.72, .80, ras * .6 + f * .5)));
  c = mix(c, uTinta, smoothstep(.055 + te * .07 + .02, .045 + te * .07, abs(d - .47 + te * .03)) * .96);
  c = mix(c, c * vec3(.74, .82, .84) + F * luciernagas(vW, vec3(0., 0., 1.)) * .5, uNoche); gl_FragColor = vec4(bruma(c, vW, .4), a);
}`;
const TRONCO_V = `varying vec3 vN, vW; varying vec2 vU; void main(){ vU = uv; vN = normalize(normal); vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const TRONCO_F = `
varying vec3 vN, vW; varying vec2 vU;
${LUZ}
void main(){
  vec3 n = normalize(vN), v = normalize(uCam - vW); float fr = abs(dot(n, v)), m = texture(tRuido, vU * vec2(3., .55)).r, f = texture(tRuido, vU * vec2(9., 1.4)).g, an = texture(tRuido, vec2(vU.x * 1.3, vU.y * 5.)).r, gb = .4, dif = dot(n, uSol) * .5 + .5;
  float z = .25 + .5 * dif + .3 * gb + .5 * (m - .5); z = mix(z, (floor(z * 5.) + .5) / 5., .5); vec3 c = mix(vec3(.62, .58, .47), vec3(.88, .82, .68), clamp(z, 0., 1.)); c = mix(c, vec3(.36, .58, .57), smoothstep(.50, .56, m) * .8);
  vec3 no = c * vec3(.17, .36, .40) + c * luciernagas(vW, n) + vec3(.06, .14, .17) * pow(1. - fr, 2.); c = mix(c, no, uNoche);
  float li = max(smoothstep(.34, .16, fr), smoothstep(.645, .67, an) * .7 * smoothstep(.2, .5, f)); c = mix(c, uTinta, li * .9); gl_FragColor = vec4(bruma(c, vW, 1.), 1.);
}`;
const FONDO_F = `
varying vec2 vU; uniform float uAsp, uCorre; uniform vec3 uAstro, uSuelo;
${LUZ}
void main(){
  vec2 p = (vU - vec2(.505 + uCorre, .62)) * vec2(uAsp, 1.); float r = length(p), m = texture(tRuido, vU * vec2(uAsp, 1.) * .55).r, f = texture(tRuido, vU * vec2(uAsp, 1.) * 2.6).g;
  // el campo se pinta en franjas alrededor del claro; adentro queda el estuco
  float fr = texture(tRuido, vec2(vU.x * uAsp * .34 + vU.y * .05, vU.y * 2.1 + vU.x * .12)).g, orla = r + (m - .5) * .40 + (fr - .5) * .10, campo = smoothstep(.47, .53, orla); vec3 c = mix(uBruma, uBruma2, campo * (.86 + .20 * (fr - .5))); c *= .985 + .08 * (f - .5) + .07 * (m - .5) + .05 * (fr - .5);
  float R = .235 + .004 * (f - .5), d = smoothstep(R + .004, R - .004, r); vec3 as = uAstro * (1. + .16 * (m - .5) + .12 * (f - .5)); as *= 1. + .10 * (fr - .5); c = mix(c, as, d * .96);
  // el signo del sol: aro de tinta que engorda y adelgaza, y dos rayas en cada rumbo
  float an = atan(p.y, p.x), gr = .0042 + .0026 * sin(an * 2. + 1.) + .002 * (m - .5); c = mix(c, uTinta, smoothstep(gr + .0016, gr, abs(r - R + .003)) * mix(.9, .55, uNoche)); vec2 k = abs(p); k = k.x > k.y ? k : k.yx; float ry = smoothstep(.0072, .0052, abs(k.y - .032 - .003 * (f - .5))) * step(R - .058, k.x) * step(k.x, R - .016); c = mix(c, uTinta, ry * mix(.85, .5, uNoche) * step(r, R)); float ec = smoothstep(.45, .1, dot(uAstro, vec3(.333))), hal = max(r - R, 0.); c += (mix(uAstro, vec3(.75, .78, .62), .5) * exp(-hal * 7.) * .2 + vec3(.80, .74, .48) * (exp(-hal * 34.) * .62 + exp(-hal * 9.) * .26) * ec * (.8 + .5 * m)) * uNoche * (1. - d); // en el rumbo negro la luna es un eclipse
  gl_FragColor = vec4(c, 1.);
}`;


/** Las plantas: listas de hojas {p, q, w, h, cel, droop, pliegue, lat, ...}. */
function siembra(asp, dist, tan, medio, corre) { // corre: cuánto se movió el encuadre, en altos de pantalla
  const r = azar(20), de = (a, b) => a + (b - a) * r(), H = [], borde = z => (dist - z) * tan * asp, techo = z => medio + (dist - z) * tan, piso = z => medio - (dist - z) * tan, cx = z => -(dist - z) * tan * 2 * corre, chico = Math.min(1, asp * .75 + .28); // orillas de la vista a esa profundidad
  const hoja = (p, th, ph, cel, h, o = {}) => {
    const d = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), n = V(-Math.cos(th) * Math.cos(ph), Math.sin(th), -Math.cos(th) * Math.sin(ph)); n.lerp(V(de(-.3, .3), .15, 1), o.cara ?? .5).addScaledVector(d, -n.dot(d)).normalize();
    const m = new THREE.Matrix4().makeBasis(d.clone().cross(n), d, n), q = new THREE.Quaternion().setFromRotationMatrix(m);
    H.push({ p, q, w: h * .5 * (o.ancho ?? 1), h, cel, droop: o.droop ?? de(.4, 1.1), pliegue: o.pliegue ?? de(.1, .35), lat: o.lat ?? de(-.25, .25), fase: r() * TAU, matiz: o.matiz ?? (r() < .06 ? de(.3, .8) : de(-.5, .12)), oc: o.oc ?? 1, viento: o.viento ?? 1, rep: o.rep ?? 1, z: o.z || V(0, 0, 0) });
  };
  // roseta: las hojas nuevas al centro y paradas, las viejas afuera y vencidas
  const mata = (cel, x, y, z, n, h, [a, b], o = {}) => { const g = r() * TAU; for (let i = 0; i < n; i++) { const e = (i + .5) / n; hoja(V(x + de(-.05, .05) * h, y, z + de(-.05, .05) * h), lerp(a, b, e) + de(-.08, .08), g + i * G, Array.isArray(cel) ? cel[r() * cel.length | 0] : cel, h * lerp(.78, 1.08, e) * de(.88, 1.1), { ...o, droop: (o.droop ?? .9) * lerp(.35, 1.2, e), oc: (o.oc ?? 1) * lerp(1, .5, e * e) }); } };
  const palma = (x, y, z, alto, n, h, cel = E.guano) => { mata(cel, x, y + alto, z, n, h, [.12, 1.9], { droop: .75, cara: .35 }); };
  const colgante = (x, y, z, n, h, cel, o = {}) => { for (let i = 0; i < n; i++) hoja(V(x + de(-.5, .5) * h, y + de(-.2, .3), z + de(-.3, .3)), Math.PI - de(.1, .75), r() * TAU, cel, h * de(.75, 1.15), { droop: de(-.5, .3), cara: .75, ...o }); };

  // fondo: palmas y espesura casi deslavadas
  for (let i = 0; i < 16; i++) { const z = de(-15, -9.5), x = cx(z) + de(-1, 1) * borde(z) * 1.05; palma(x, -1, z, de(1.8, 5.8), 9, de(2.2, 3.4), r() < .6 ? E.guano : E.helecho); }
  for (let i = 0; i < 26; i++) { const z = de(-12, -7), x = cx(z) + de(-1, 1) * borde(z) * 1.05; mata([E.ramita, E.ramon, E.platanillo], x, -1.6, z, 7, de(2., 3.4), [.05, .75], { cara: .8 }); }
  // en medio, dejando libre el claro del astro
  const lados = (n, z0, z1, x0, f) => { for (let i = 0; i < n; i++) { const z = de(z0, z1), sg = i % 2 ? 1 : -1, b = borde(z); f(lerp(sg * Math.min(x0, b * .8), cx(z) + sg * b * 1.05, (i + r()) / n), z, sg); } };
  lados(8, -7, -4.5, 2.6, (x, z) => palma(x, -1, z, de(2.2, 4.4), 12, de(2.1, 2.9), E.helecho));
  lados(12, -6, -3, 1.9, (x, z) => mata([E.platanillo, E.rasgada], x, -1.2, z, 7, de(2.8, 3.9), [.04, .62], { droop: 1, cara: .7 }));
  lados(10, -3.6, -1.4, 1.7, (x, z) => mata(E.makal, x, -1, z, 7, de(1.7, 2.5), [.1, .95], { droop: 1.2, cara: .75 }));
  for (let i = 0; i < 9; i++) mata([E.ramita, E.xate, E.ramon], de(-2.6, 2.6), -.9, de(-3, -1.2), 7, de(1.5, 2.3), [.05, .85], { cara: .7 });
  lados(8, -3, -.8, 2.2, (x, z, sg) => { for (let i = 0; i < 2; i++) hoja(V(x + de(-.3, .3), -.4, z), de(.02, .3), sg > 0 ? Math.PI : 0, E.flor, de(2.1, 2.9), { droop: .1, cara: .95, matiz: 0, pliegue: .1 }); });
  // al pie del título: lo que le crece encima
  const an = Math.min(borde(.8), 3.6);
  for (let i = 0; i < 26; i++) { const z = de(-.7, 2.2), b = borde(z); mata([E.helecho, E.xate, E.ramon, E.makal, E.ramita][i % 5], cx(z) + lerp(-b, b, (i * .618) % 1), -1.35 - z * .12, z, 7, de(.8, 1.15), [.15, 1.25], { cara: .6, droop: 1, oc: .8 }); }
  for (let i = 0; i < 17; i++) { const x = lerp(-an, an, (i + r()) / 17), c = i % 4; mata([E.helecho, E.xate, E.makal, E.helecho][c], x, -1.12, de(.35, 1.1), [7, 6, 5, 6][c], de(.75, 1.1), [.1, 1.15], { cara: .7, droop: 1 }); }
  for (let i = 0; i < 5; i++) { const x = lerp(-an, an, (i + .5) / 5) + de(-.3, .3); mata(E.bromelia, x, -.86, de(.7, 1.2), 15, de(.62, .85), [.15, 1.35], { cara: .25, droop: .8, ancho: .7, matiz: r() < .4 ? .5 : -.1 }); hoja(V(x, -.82, 1), .06, 0, E.espiga, .72, { droop: .1, cara: 1, matiz: 0 }); }
  for (let i = 0; i < 6; i++) hoja(V((i % 2 ? 1 : -1) * de(2.55, 3.5), -.6, de(-.2, .9)), de(.02, .2), r() * TAU, E.brote, de(.9, 1.25), { droop: 0, cara: 1, matiz: .1, lat: 0 });
  // bejucos
  for (let i = 0; i < 9; i++) { const z = de(-6, 1.4), b = borde(z), sg = i % 2 ? 1 : -1, x = lerp(sg * Math.min(1.9, b * .55), cx(z) + sg * b, r()), l = de(5, 8.5); hoja(V(x, techo(z) + .4, z), Math.PI, 0, E.bejuco, l, { droop: 0, cara: 1, ancho: .1, lat: de(-.35, .35), matiz: 0, rep: l * 1.1, pliegue: 0, viento: .5 }); if (r() < .7) mata([E.ramita, E.comun], x, lerp(3, techo(z), r()), z, 5, de(.8, 1.2), [.6, 2.2], { cara: .7 }); }
  // primer plano: enmarca, y se cierra al cambiar de fiesta
  const frente = (n, f) => { for (let i = 0; i < n; i++) f(i, i % 2 ? 1 : -1, (i / 2 | 0) / Math.max(1, (n / 2 | 0) - 1)); };
  frente(10, (i, sg, v) => { const z = de(3.4, 5.2), b = borde(z), x = cx(z) + sg * (b + de(.05, .5) + (sg * corre > 0 ? 1 : 0)), a = lerp(piso(z) + .4, techo(z) - .7, v); if (asp < 1 && Math.abs(a - medio * .28 - .4) < 1.5) return; // en vertical, nada tapa el título
     for (let k = 0; k < 4; k++) hoja(V(x, a + de(-.3, .3), z + de(-.2, .2)), de(.35, 1.25), sg > 0 ? Math.PI + de(-.4, .4) : de(-.4, .4), [E.platanillo, E.rasgada, E.makal, E.comun][(i + k) % 4], de(1.35, 2.1) * chico, { cara: .8, oc: .42, droop: de(.3, .9), z: V(-sg * (b * de(.55, 1.15)), de(-.2, .4), de(-.8, 0)) }); });
  frente(8, (i, sg, v) => { const z = de(2.6, 4.6), b = borde(z), u = lerp(-b, b, (i + .5) / 8), x = cx(z) + u; colgante(x, techo(z) + (Math.abs(u) < b * .45 || corre ? .75 : .3), z, 5, de(1., 1.55) * lerp(1, chico, .5), [E.ceiba, E.ramita, E.comun, E.ramon][i % 4], { oc: .5, z: V(-x * .25, -de(.8, 2.1), 0) }); });
  frente(8, (i, sg, v) => { const z = de(2.8, 4.4), b = borde(z), u = lerp(-b, b, (i + .5) / 8), x = cx(z) + u; if (corre && Math.abs(x) < 2.9 * (dist - z) / dist) return; mata([E.guano, E.xate, E.helecho, E.makal][i % 4], x, piso(z) - (Math.abs(u) < b * .45 ? .75 : .25), z, 7, de(1., 1.5) * chico, [.1, 1.], { oc: .5, cara: .75, z: V(-x * .2, de(.9, 1.7), 0) }); });
  // en vertical sobra cielo: ramas de arriba para llenarlo
  if (asp < 1 && techo(0) > 7) for (let i = 0; i < 12; i++) { const z = de(-4, 1), b = borde(z); colgante(lerp(-b, b, (i * .618) % 1), techo(z) + .2, z, 6, de(1.6, 2.6), [E.ceiba, E.ramita, E.comun, E.ramon][i % 4], { oc: .8 }); }
  return H.sort((a, b) => b.p.z - a.p.z);
}
/** Hojas que se asoman sobre las esquinas de cada lámina; no siguen a la cámara. */
function asoma(cajas, W, H, tan, medio, dist, corre, cabe) { // cabe: qué tan ancho quedó el claro entre las láminas
  const r = azar(31), de = (a, b) => a + (b - a) * r(), L = [], z = dist - 6.3, u = 6.3 * tan * 2 / H, X = px => (px - W / 2 - corre) * u, Y = py => medio + (H / 2 - py) * u;
  const brota = (px, py, g, n, h, cel) => { for (let i = 0; i < n; i++) { const a = g + (n > 1 ? i / (n - 1) - .5 : 0) * 1.7 + de(-.12, .12), d = V(Math.cos(a), Math.sin(a), 0), nn = V(-Math.sin(a) * .35, Math.cos(a) * .35, .9).normalize(); nn.addScaledVector(d, -nn.dot(d)).normalize(); const k = h * de(.8, 1.2) * u; L.push({ p: V(X(px + de(-6, 6)), Y(py + de(-6, 6)), z + i * .012), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d.clone().cross(nn), d, nn)), w: k * .5, h: k, cel: Array.isArray(cel) ? cel[i % cel.length] : cel, droop: de(.2, .7), pliegue: .2, lat: de(-.3, .3), fase: r() * TAU, matiz: de(-.4, .1), oc: .85, viento: 1.3, rep: 1, z: V(0, 0, 0) }); } };
  cajas.forEach((c, i) => { const f = [[E.xate, E.helecho], [E.makal, E.comun], [E.helecho, E.ramita], [E.ramon, E.xate]];
    if (i === 0) { brota(c.x - 2, c.y + c.h + 4, 2.25, 5, 100, f[2]); brota(c.x + c.w + 2, c.y + c.h + 4, corre ? 1.5 : .9, 5, corre ? 70 : 104, f[0]); return; }
    const izq = c.x < W / 2, fuera = izq ? c.x - 6 : c.x + c.w + 6, dentro = izq ? c.x + c.w - 2 : c.x + 2; brota(fuera, c.y - 8, izq ? -.7 : -2.44, 4, 74, f[(i + 1) % 4]); if (cabe > .7) brota(dentro, c.y + c.h + 6, izq ? .15 : 3.0, 5, 112 * cabe, f[i % 4]); brota(fuera, c.y + c.h + 12, izq ? 1.0 : 2.14, 5, 84, f[(i + 2) % 4]); });
  return L;
}

export async function mount({ host, base = '../assets/img/balam/', laminas = [], pie = null, colores }) {
  const nada = { viva: false, tema() {}, fiesta() {} };
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return nada; }
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.domElement.setAttribute('aria-hidden', 'true');
  const carga = new THREE.TextureLoader(), tex = async (n, rep = false) => { const t = await carga.loadAsync(n); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; t.format = THREE.RedFormat; t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return t; };
  let T, tPapel; try { T = await Promise.all(['hojas-linea', 'hojas-forma', 'jaguar-capas', 'titulo-capas'].map(n => tex(base + n + '.webp'))); tPapel = await carga.loadAsync(base + 'capa-lamina.webp'); tPapel.flipY = false; } catch { return nada; }
  // manchas de luz y de pigmento: ruido por octavas que se repite sin costura
  const tRuido = (() => { const n = 256, r = azar(7), d = new Uint8Array(n * n * 4), oct = [4, 8, 16, 32, 64].map(k => ({ k, v: Array.from({ length: 2 }, () => Float32Array.from({ length: k * k }, r)) })), s = t => t * t * (3 - 2 * t); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 2; c++) { let a = 0, w = 0; for (const { k, v } of c ? oct.slice(2) : oct.slice(0, 4)) { const X = x / n * k, Y = y / n * k, i = X | 0, j = Y | 0, f = s(X - i), g = s(Y - j), q = v[c], p = (a, b) => q[(b % k) * k + a % k], e = 1 / Math.sqrt(k); a += e * lerp(lerp(p(i, j), p(i + 1, j), f), lerp(p(i, j + 1), p(i + 1, j + 1), f), g); w += e; } d[(y * n + x) * 4 + c] = clamp((a / w - .5) * 1.7 + .5, 0, 1) * 255; d[(y * n + x) * 4 + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();

  const col = colores(), v3 = c => new THREE.Vector3(...c), S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .5, 60), tan = Math.tan(16 * Math.PI / 180);
  const U = { uT: { value: 0 }, uNoche: { value: theme.dark ? 1 : 0 }, uSol: { value: V(-.42, .78, -.30).normalize() }, uBruma: { value: V(0, 0, 0) }, uBruma2: { value: V(0, 0, 0) }, uTinta: { value: V(0, 0, 0) }, uPapel: { value: V(.90, .845, .70) }, uCam: { value: cam.position }, uLuc: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, tRuido: { value: tRuido }, uAsp: { value: 1 }, uVida: { value: 1 } };
  const mat = (vertexShader, fragmentShader, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, ...uniforms }, alphaToCoverage: true, side: THREE.DoubleSide, ...o });

  // fondo con el astro
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat('varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, .9999, 1.); }', FONDO_F, { uCorre: { value: 0 }, uAstro: { value: V(0, 0, 0) }, uSuelo: { value: V(0, 0, 0) } }, { alphaToCoverage: false, depthWrite: false })); fondo.frustumCulled = false; fondo.renderOrder = 9; S.add(fondo);
  // hojas
  const mano = new THREE.Vector4(0, 0, 0, 14), uH = { tLinea: { value: T[0] }, tForma: { value: T[1] }, uMano: { value: mano }, uDer: { value: V(1, 0, 0) }, uArr: { value: V(0, 1, 0) }, uCierre: { value: 1 }, uPal: { value: PALETA.flat().map(v3) } }, mHoja = mat(HOJA_V, HOJA_F, uH);
  const tarjeta = lista => { const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1, 4, 9); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; const at = (n, k, f) => { const d = new Float32Array(lista.length * k); lista.forEach((h, i) => d.set(f(h), i * k)); g.setAttribute(n, new THREE.InstancedBufferAttribute(d, k)); };
    at('aP', 3, h => h.p.toArray()); at('aZ', 3, h => h.z.toArray()); at('aQ', 4, h => h.q.toArray()); at('aT', 4, h => [h.w, h.h, h.cel, h.rep]); at('aB', 4, h => [h.droop, h.pliegue, h.lat, h.fase]); at('aC', 4, h => [h.matiz, h.oc, h.viento, 0]); g.instanceCount = lista.length; return g; };
  const follaje = new THREE.Mesh(new THREE.BufferGeometry(), mHoja); follaje.frustumCulled = false; follaje.renderOrder = 1; S.add(follaje);

  // las que se asoman al papel van con la cámara y siempre adelante; los huecos, justo detrás de ellas
  const mAsoma = mat(HOJA_V.replace(MUNDO, SUELTA).replace(/\}$/, 'gl_Position.z = (-.99 + .004 * gl_Position.z / gl_Position.w) * gl_Position.w; }'), HOJA_F, { ...uH, uCierre: { value: 0 } }), orillas = new THREE.Mesh(new THREE.BufferGeometry(), mAsoma); orillas.frustumCulled = false; orillas.renderOrder = -3; orillas.matrixAutoUpdate = false; S.add(orillas);
  const hueco = (f, o) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat('attribute vec2 aPx; uniform float uZ; varying vec2 vU, vPx; attribute vec2 aSz; varying vec2 vSz; void main(){ vU = uv; vPx = aPx; vSz = aSz; gl_Position = vec4(position.xy, uZ, 1.); }', f, { tPapel: { value: tPapel }, uZ: { value: o.z } }, o.m)); m.frustumCulled = false; m.renderOrder = o.r; S.add(m); return m; };
  const papel = hueco('varying vec2 vU; uniform sampler2D tPapel; void main(){ if (texture(tPapel, vU).a < .5) discard; gl_FragColor = vec4(0.); }', { z: -.95, r: -2, m: { alphaToCoverage: false } });
  const sombra = hueco('varying vec2 vPx, vSz; void main(){ vec2 q = abs(vPx) - vSz + 14.; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 14.; gl_FragColor = vec4(vec3(1. - .55 * smoothstep(20., -6., d) * .8), 1.); }', { z: -.94, r: 20, m: { alphaToCoverage: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } });
  const cuadros = (cajas, aire, dy) => { const P = [], X = [], A = [], Z = [], I = []; cajas.forEach((c, i) => { const x0 = c.x - aire, x1 = c.x + c.w + aire, y0 = c.y - aire + dy, y1 = c.y + c.h + aire + dy; [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], k) => { P.push(x / W * 2 - 1, 1 - y / Hh * 2, 0); X.push((k === 1 || k === 2) !== !!c.espejo ? 1 : 0, k > 1 ? 1 : 0); A.push(x - (x0 + x1) / 2, y - (y0 + y1) / 2); Z.push(c.w / 2, c.h / 2); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(X, 2)); g.setAttribute('aPx', new THREE.Float32BufferAttribute(A, 2)); g.setAttribute('aSz', new THREE.Float32BufferAttribute(Z, 2)); g.setIndex(I); return g; };

  const orla = hueco('varying vec2 vU; uniform float uNoche; uniform vec3 uMesa[2]; void main(){ gl_FragColor = vec4(mix(uMesa[0], uMesa[1], uNoche), smoothstep(.0, 1., vU.y)); }', { z: -.94, r: 21, m: { alphaToCoverage: false, transparent: true, depthWrite: false } }); orla.material.uniforms.uNoche = U.uNoche; orla.material.uniforms.uMesa = { value: col.mesa.map(v3) };

  // ceibas al fondo: tronco liso con contrafuertes
  { const P = [], N = [], X = [], I = []; const tronco = (x, z, r0, n, g0) => { const o = P.length / 3, A = 40, B = 26; for (let j = 0; j <= B; j++) { const y = -1.6 + (j / B) ** 1.5 * 11; for (let i = 0; i <= A; i++) { const a = i / A * TAU, f = (Math.max(0, Math.cos(n * a / 2 + g0)) ** 7) * Math.exp(-(y + 1.6) * .62) * r0 * 4.2, R = r0 * (1 + .12 * Math.sin(y * .7 + g0)) + f; P.push(x + Math.cos(a) * R + .16 * Math.sin(y * .45 + g0), y, z + Math.sin(a) * R); X.push(i / A * 3, y * .32); } } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = o + j * (A + 1) + i, b = a + A + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } };
    tronco(-3.5, -5.2, .52, 5, .4); tronco(4.5, -7.6, .62, 6, 1.1); tronco(-7.4, -9.6, .7, 5, 2.); tronco(1.7, -11.5, .5, 4, .2); tronco(8.6, -10.6, .6, 5, .9);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(X, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(TRONCO_V, TRONCO_F, {}, { alphaToCoverage: false })); m.renderOrder = 3; m.frustumCulled = false; S.add(m); }

  // el jaguar, sentado en el título
  const JH = 3.1, JW = JH / 1.4407, uJ = { tCap: { value: T[2] }, uCuero: { value: col.cuero.map(v3) }, uLinea: { value: col.linea.map(v3) }, uGorro: { value: v3(col.gorro) }, uCara: { value: v3(col.cara) }, uCin: { value: v3(col.cordon) } };
  const jaguar = new THREE.Mesh(new THREE.PlaneGeometry(JW, JH, 36, 48), mat(TITERE_V.replace('ESC', JW.toFixed(4)), JAGUAR_F, uJ)); jaguar.renderOrder = 0; S.add(jaguar);
  // penacho de quetzal: sale de la nuca y se vence hacia atrás, como en los perfiles mayas
  const nuca = V((.60 - .5) * JW, (.735 - .5) * JH, -.03), plumas = [], rp = azar(5); for (let i = 0; i < 27; i++) { const v = i / 26, th = lerp(-.45, 1.65, v) + (rp() - .5) * .1, d = V(Math.sin(th), Math.cos(th), 0), n = V(0, 0, 1); plumas.push({ p: nuca.clone().add(V((rp() - .5) * .05, (rp() - .5) * .08, -i % 3 * .035 - .02)), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d.clone().cross(n), d, n)), w: .21 + rp() * .05, h: lerp(1.3, 2.35, Math.sin(Math.PI * (.2 + v * .62))) * (.9 + rp() * .2), cel: E.pluma, droop: .12, pliegue: .12, lat: lerp(1.75, .85, v) + rp() * .35, fase: v * 3, matiz: 0, oc: 1, viento: .9, rep: 1, z: V(0, 0, 0) }); }
  const mPluma = mat(HOJA_V.replace(MUNDO, SUELTA), HOJA_F.replace('c = mix(c, no, uNoche);', 'c = mix(c, no + c * .34, uNoche);'), { ...uH, uCierre: { value: 0 } }), penacho = new THREE.Mesh(tarjeta(plumas), mPluma); penacho.frustumCulled = false; penacho.renderOrder = 0; S.add(penacho);
  // el título, tallado
  const LW = 5.1, prop = 751 / 225, letra = new THREE.Mesh(new THREE.PlaneGeometry(LW * 1.12, LW / prop * 1.12), mat('varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', LETRA_F, { tCap: { value: T[3] }, uFrente: { value: col.frente.map(v3) }, uCanto: { value: col.canto.map(v3) }, uProp: { value: prop } })); letra.renderOrder = 0; S.add(letra);

  // luciérnagas de noche
  const NL = 46, rl = azar(99), semillas = Array.from({ length: NL }, () => [rl() * TAU, rl() * TAU, .12 + rl() * .3, rl()]), gL = new THREE.BufferGeometry(); gL.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NL * 3), 3)); gL.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(NL), 1));
  const lucs = new THREE.Points(gL, mat('attribute float aB; varying float vB; uniform float uD; void main(){ vB = aB; vec4 p = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = uD * 300. / -p.z; }', `varying float vB; uniform float uNoche; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(.20, .14, d) + exp(-d * 5.) * .22 * (1. - d); gl_FragColor = vec4(mix(vec3(1., .95, .75) * .35, vec3(1., .84, .34), uNoche) * max(a, 0.) * vB, 1.); }`, { uD: { value: 1 } }, { alphaToCoverage: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lucs.frustumCulled = false; lucs.renderOrder = 13; S.add(lucs);

  const DIA = { b: [.918, .865, .735], b2: [.40, .655, .665], t: [.115, .10, .095], s: [.13, .27, .21] }, NOCHE = { b: [.118, .262, .290], b2: [.040, .118, .142], t: [.012, .03, .036], s: [.010, .035, .040] }; let astro = col.astro[theme.dark ? 1 : 0]; const astroV = [...astro];
  let marca = '', dist = 12, W = 0, Hh = 0, dpr = 1, noche = U.uNoche.value, metaN = noche, cierre = 1, metaC = 1, vistaX = 0, vistaY = 0, ox = 0, oy = 0, fuerza = 0, ult = 0, cambio = null, lento = false, cuenta = 0, suma = 0;
  const inicio = new THREE.Matrix4(), pon = (k, u) => u.value.set(...DIA[k].map((v, i) => lerp(v, NOCHE[k][i], noche)));
  const mide = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const o = host.getBoundingClientRect(), cajas = [pie, ...laminas].filter(Boolean).map(e => { const q = e.getBoundingClientRect(); return { x: q.left - o.left, y: q.top - o.top, w: e.offsetWidth, h: e.offsetHeight, espejo: e.dataset.espejo != null, pie: e === pie }; }).filter(c => c.y < h - 30 && c.w), llave = w + ' ' + h + cajas.map(c => [c.x, c.y, c.w, c.h].map(Math.round)); const cambia = llave !== marca; marca = llave; W = w; Hh = h; dpr = Math.min(devicePixelRatio || 1, 1.5) * (lento ? .8 : 1); R.setPixelRatio(dpr); R.setSize(w, h, false); lucs.material.uniforms.uD.value = dpr * h / 900;
    if (!cambia) return; const asp = w / h, p = cajas.find(c => c.pie), junto = p && p.w < w * .62 && h < 520, x0 = Math.max(0, ...cajas.filter(c => !c.pie && c.x < w / 2 || junto && c === p).map(c => c.x + c.w)), x1 = Math.min(w, ...cajas.filter(c => !c.pie && c.x > w / 2).map(c => c.x)), hueco1 = clamp((x1 - x0) / 830, .5, 1);
    // el título cabe entre las láminas de los lados y queda justo arriba de la cuenta
    dist = Math.max(junto ? 10.4 : 12, 5.45 / (2 * tan * asp * (x1 - x0) / w)); cam.aspect = asp; U.uAsp.value = asp; const alto = dist * tan, medio = p && !junto ? alto * (1 - 2 * (h - p.y) / h) - .34 : alto - .55, mitad = (x0 + x1 - w) / 2, corre = Math.abs(mitad) > 8 ? mitad : 0; const grande = asp < .8 ? clamp((medio + alto - 2.5) / JH, 1, 1.32) : 1; fondo.material.uniforms.uCorre.value = corre / w; if (corre) cam.setViewOffset(w, h, -corre, 0, w, h); else cam.clearViewOffset();
    cam.userData = { x: 0, y: medio, z: dist, mira: medio, alto }; letra.position.set(0, .60, 0); jaguar.scale.setScalar(grande); penacho.scale.setScalar(grande); jaguar.position.set(.34 - (grande - 1) * .5, .94 + JH / 2 * grande, -.12); penacho.position.copy(jaguar.position); follaje.geometry.dispose(); follaje.geometry = tarjeta(siembra(asp, dist, tan, medio, corre / h)); cam.updateProjectionMatrix();
    orillas.geometry.dispose(); orillas.geometry = tarjeta(asoma(cajas, w, h, tan, medio, dist, corre, hueco1)); papel.geometry.dispose(); papel.geometry = cuadros(cajas, 0, 0); sombra.geometry.dispose(); sombra.geometry = cuadros(cajas, 30, 7); orla.geometry.dispose(); orla.geometry = cuadros([{ x: 0, y: h - 90, w, h: 91 }], 0, 0); inicio.makeTranslation(0, medio, dist).invert();
  };
  const dibuja = ms => {
    if (!W) return; const t = ms / 1000, dt = clamp(t - ult, 0, .05), quieto = reduceMotion.matches; ult = t; if (!quieto) U.uT.value = t; U.uVida.value = quieto ? 0 : 1;
    noche = quieto ? metaN : noche + (metaN - noche) * (1 - Math.exp(-dt * 2.6)); U.uNoche.value = noche; pon('b', U.uBruma); pon('b2', U.uBruma2); pon('t', U.uTinta); pon('s', fondo.material.uniforms.uSuelo); astro.forEach((v, i) => { astroV[i] += (v - astroV[i]) * (quieto ? 1 : 1 - Math.exp(-dt * 4)); }); fondo.material.uniforms.uAstro.value.set(...astroV);
    cierre = quieto ? metaC : cierre + (metaC - cierre) * (1 - Math.exp(-dt * (metaC > cierre ? 5.5 : 2.3))); if (cambio && cierre > .93) { cambio(); cambio = null; metaC = 0; } uH.uCierre.value = cierre;
    const f = 1 - Math.exp(-dt * 3); vistaX += (ox - vistaX) * f; vistaY += (oy - vistaY) * f; fuerza *= Math.exp(-dt * 1.3); mano.z += (Math.min(fuerza, 1) - mano.z) * (1 - Math.exp(-dt * 6));
    const c = cam.userData; cam.position.set(c.x + vistaX * .75, c.y + vistaY * .32, c.z); cam.lookAt(vistaX * .12, c.mira, 0); cam.updateMatrixWorld(); orillas.matrix.multiplyMatrices(cam.matrixWorld, inicio); orillas.matrixWorldNeedsUpdate = true; uH.uDer.value.setFromMatrixColumn(cam.matrixWorld, 0); uH.uArr.value.setFromMatrixColumn(cam.matrixWorld, 1);
    const a = .022 * Math.sin(U.uT.value * .55) * U.uVida.value, cx = (.44 - .5) * JW, cy = (.92 / 1.4407 - .5) * JH, g = V(-cx, -cy, 0).applyAxisAngle(V(0, 0, 1), a).add(V(cx, cy, 0)).multiplyScalar(jaguar.scale.x); penacho.rotation.z = a; penacho.position.copy(jaguar.position).add(g);
    const P = gL.attributes.position.array, B = gL.attributes.aB.array, bw = c.z * tan * cam.aspect; semillas.forEach(([p, q, v, k], i) => { const T = U.uT.value * v; P[i * 3] = Math.sin(p + T * .9) * bw * (.3 + k * .75) + Math.sin(T * 2.3 + q) * .4; P[i * 3 + 1] = 1.7 + Math.sin(q + T * .7) * 2.1 + Math.sin(T * 3.1 + p) * .2; P[i * 3 + 2] = Math.cos(p * 3 + T * .5) * 2.6 - .4; const br = Math.max(0, Math.sin(U.uT.value * (.7 + k) + q)) ** 2; B[i] = br * noche; if (i < 6) { const l = U.uLuc.value[i]; l.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], noche * (.4 + br * 1.7)); } }); gL.attributes.position.needsUpdate = gL.attributes.aB.needsUpdate = true;
    R.render(S, cam);
    // si el equipo no llega a 60, se dibuja con menos puntos
    if (!lento && !quieto && dt > .001 && dt < .05) { suma += dt; if (++cuenta === 90) { if (suma / 90 > .0178) { lento = true; mide(); } cuenta = suma = 0; } }
  };
  const L = makeLoop(host, dibuja);
  host.append(R.domElement); mide(); const ro = new ResizeObserver(() => { mide(); L.still(); }); [host, pie, ...laminas].forEach(e => e && ro.observe(e)); document.fonts?.ready.then(() => { mide(); L.still(); });
  addEventListener('pointermove', ev => { const q = host.getBoundingClientRect(), x = ((ev.clientX - q.left) / q.width) * 2 - 1, y = 1 - ((ev.clientY - q.top) / q.height) * 2; if (Math.abs(x) > 1.1 || Math.abs(y) > 1.1) return; fuerza = Math.min(fuerza + Math.hypot(x - mano.x, y - mano.y) * 2.2, 1.6); mano.x = x; mano.y = y; ox = x; oy = y; if (reduceMotion.matches) L.still(); }, { passive: true });
  dibuja(performance.now()); host.classList.add('listo'); metaC = 0; L.still();
  return {
    viva: true, renderer: R, escena: S, cam,
    tema() { metaN = theme.dark ? 1 : 0; astro = colores().astro[metaN]; L.still(); },
    /** Las hojas se cierran, el jaguar cambia de máscara y se abren otra vez. */
    fiesta() { const c = colores(), pinta = () => { uJ.uGorro.value.set(...c.gorro); uJ.uCara.value.set(...c.cara); astro = c.astro[metaN]; }; if (reduceMotion.matches) { pinta(); L.still(); return; } cambio = pinta; metaC = 1; L.start(); },
  };
}
