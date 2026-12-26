// balam · las hojas pintadas, sin Three.js: 16 especies de un atlas (hojas-linea y
// hojas-forma), cada una una tira que se dobla, en un solo dibujo instanciado de WebGL 2.
// La selva de la portada usa las mismas especies y la misma paleta.
//
//   const M = await follaje({ lienzo, base, colores });   null si no hay WebGL 2
//   M.planta(lista)        lista de hojas, de atrás hacia adelante
//   M.dibuja(estado)       estado: { t, cierra, fuera, mano: [x, y, radio, fuerza], aparta: [9], noche, luz: [x, y, r, k] }
//   M.fondo(lienzo2d, lista, estado)   el claro pintado con hojas lejanas, una sola vez
import { glLink } from '../../core/core.js';
import { archivo, mapa } from './imagen.js';

export const E = { platanillo: 0, rasgada: 1, makal: 2, guano: 3, xate: 4, helecho: 5, ceiba: 6, bromelia: 7, comun: 8, ramita: 9, ramon: 10, flor: 11, brote: 12, pluma: 13, bejuco: 14, espiga: 15 };
// sombra, medio y luz de cada especie
export const PALETA = ['2b7f83 4fa3a2 7fbdb2', '3d7f63 6d9f6b a3b573', '1f6470 3b8a92 6fb0ae', '9a8a3c c2a548 dcc06a', '35745c 5c9470 8db183', '5d8a4e 86a35a b2b968', '2d7a86 55a0a4 8cc2b8', 'a8702c cf9a3e e0b85c', '2f6f5a 55916a 8aad78', '4d8450 7a9d58 a8b468', '2a7480 4c989c 80b9b0', '8d2a1c a5341f bd4a2c', '7d8f45 a3aa55 c6bd6c', '0f5f63 1f8f86 5fbda4', '6b5438 8f7448 b3955f', '8d2a1c b03c22 d29a3c'].map(p => p.split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)));
export const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// en píxeles, con y hacia abajo. Cada hoja: base, ángulo, largo; y dos viajes, al cerrarse y al irse
const VS = `#version 300 es
precision highp float;
in vec2 q; in vec4 aP, aT, aB, aD; in vec3 aG;
uniform vec2 uR; uniform float uT, uC, uF, uAp[10]; uniform vec4 uMano; uniform vec3 uPal[48];
out vec2 vU; out vec3 vN, vA, vB, vL; out vec2 vW; flat out float vCe; out float vH, vO;
float tarde(float k, float f){ return smoothstep(0., 1., clamp(k * 1.3 - f * .3, 0., 1.)); }
void main(){
  float x = q.x, y = q.y, f = fract(aT.w * 7.13), kc = tarde(uC, f), kf = tarde(uF, 1. - f), ap = aG.x < 0. ? 0. : uAp[int(aG.x + .5)];
  float an = aP.z + aG.y * ap, h = aT.y * (1. + .22 * kc) * (1. - .10 * min(ap, 1.)), w = aT.x * (1. + .22 * kc), soplo = 1. - .7 * kc;
  float D = aB.x + soplo * (.10 * sin(uT * 1.15 + aT.w) + .04 * sin(uT * 2.7 + aT.w * 1.7)) + ap * .25, L = aB.y + soplo * .07 * sin(uT * .9 + aT.w * 2.1) + aG.y * ap * .35; D = abs(D) < .002 ? .002 : D; L = abs(L) < .002 ? .002 : L;
  vec2 p = vec2((1. - cos(L * y)) / L, sin(L * y) / L) * h + vec2(cos(L * y), -sin(L * y)) * x * w; p.y *= y < .001 ? 1. : sin(D * y) / (D * y);
  vec2 di = vec2(cos(an), sin(an)), pe = vec2(-di.y, di.x), b = aP.xy + aD.xy * kc + aD.zw * kf + vec2(aG.y * .10, .05) * ap * h; vec2 m = b + pe * p.x + di * p.y;
  // la mano aparta: la punta se va más que la base
  vec2 d = b + di * h * .6 - uMano.xy; float e = exp(-dot(d, d) / (uMano.z * uMano.z)) * uMano.w * y * y * (1. - kc); m += normalize(d + vec2(.01, .02)) * e * uMano.z * .42;
  vec3 n = normalize(vec3(-sign(x) * aB.z * 1.3, 0., 1.)); n = normalize(vec3(n.x, sin(D * y) * .9, n.z * cos(D * y))); vN = vec3(pe * n.x + di * n.y, n.z);
  int s = int(aT.z + .5) * 3; vec3 seca = vec3(.80, .58, .26); float mt = aB.w; vA = uPal[s]; vB = mix(uPal[s + 1], seca, max(mt, 0.) * .8); vL = mix(uPal[s + 2], seca * 1.15, max(mt, 0.)); vA = mix(vA, vA.bgr * vec3(.7, 1., 1.05), max(-mt, 0.));
  vU = vec2(x + .5, y); vW = m; vCe = aT.z; vH = aG.z; vO = aP.w; gl_Position = vec4(m.x / uR.x * 2. - 1., 1. - m.y / uR.y * 2., 0., 1.);
}`;
const LUZ = `
uniform float uNoche; uniform vec3 uBruma, uBruma2, uTinta, uPapel; uniform vec4 uLuz; uniform vec2 uR;
float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
float man(vec2 p){ return ns(p) * .55 + ns(p * 2.3) * .28 + ns(p * 5.1) * .17; }`;
const FS = `#version 300 es
precision highp float;
in vec2 vU; in vec3 vN, vA, vB, vL; in vec2 vW; flat in float vCe; in float vH, vO; uniform sampler2D tL, tF; out vec4 o;
${LUZ}
void main(){
  vec2 g = vec2(.125, .5), dx = dFdx(vU) * g, dy = dFdy(vU) * g; vec2 u = (vec2(mod(vCe, 8.), floor(vCe / 8.)) + vec2(clamp(vU.x, .004, .996), 1. - clamp(vU.y, .002, .998))) * g;
  float fo = textureGrad(tF, u, dx, dy).r, li = textureGrad(tL, u, dx, dy).r, a = clamp((fo - .27) / max(fwidth(fo), .06) + .5, 0., 1.); if (a < .01) discard;
  // pigmento plano sobre papel: donde no llegó la aguada se ve el papel
  float t = clamp(fo * 2. - 1., 0., 1.), cub = smoothstep(.05, .17, t), carga = smoothstep(.30, .80, t), dif = dot(normalize(vN), normalize(vec3(-.45, -.62, .64)));
  vec3 pig = mix(vB, vL, carga * .75); pig = mix(pig, vA, (1. - vO) * .8 + smoothstep(.62, .20, dif) * .45); pig *= mix(.72, 1.05, vO) * (.90 + .16 * smoothstep(.2, .9, dif)); vec3 c = mix(uPapel * mix(.78, 1., vO), pig, cub);
  // de noche queda el azul de la luna; la luz la lleva la mano
  vec2 d = (vW - uLuz.xy) / uLuz.z; float lz = uLuz.w / (1. + dot(d, d) * 3.2); vec3 no = c * vec3(.17, .40, .44) + vec3(.10, .24, .27) * pow(max(dif, 0.), 2.5) * vO + c * vec3(1., .84, .42) * lz * 1.15; c = mix(c, no, uNoche);
  li = smoothstep(.12, .62, li * (.92 + .2 * vO)); c = mix(c, uTinta, li * .95);
  float R = length((vW - uR * vec2(.5, .52)) / uR * vec2(2., 2.)); c = mix(c, mix(uBruma, uBruma2, smoothstep(.45, 1.05, R)), vH); o = vec4(c * a, a);
}`;
const PANO_V = `#version 300 es
in vec2 q; void main(){ gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
// el campo se pinta en franjas alrededor del claro; adentro queda el estuco
const PANO_F = `#version 300 es
precision highp float; uniform float uD; out vec4 o;
${LUZ}
void main(){
  vec2 p = vec2(gl_FragCoord.x / uD, uR.y - gl_FragCoord.y / uD), k = (p - uR * vec2(.5, .52)) / uR * 2., w = p / 300.; float m = man(w * .9), f = ns(p * .32) * .5 + ns(p * .11) * .5, fr = ns(vec2(p.x * .006 + p.y * .001, p.y * .034 + p.x * .003));
  float orla = pow(pow(abs(k.x), 3.) + pow(abs(k.y), 3.), 1. / 3.) + (m - .5) * .5 + (fr - .5) * .16, campo = smoothstep(.80, .87, orla); vec3 c = mix(uBruma, uBruma2, campo * (.86 + .22 * (fr - .5))); c *= .975 + .09 * (f - .5) + .08 * (m - .5) + .06 * (fr - .5); o = vec4(c, 1.);
}`;

const DIA = { b: [.918, .865, .735], b2: [.40, .655, .665], t: [.115, .10, .095] }, NOCHE = { b: [.118, .262, .290], b2: [.040, .118, .142], t: [.012, .03, .036] };

export async function follaje({ lienzo, base }) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const P = glLink(gl, VS, FS, { attribs: { q: 0, aP: 1, aT: 2, aB: 3, aD: 4, aG: 5 } }), B = glLink(gl, PANO_V, PANO_F, { attribs: { q: 0 } }); if (!P || !B) return null;
  const pon = async (u, n) => { const a = await archivo(`${base}${n}.webp`), m = await mapa(a, 2048, 1024), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); m.close?.(); };
  await Promise.all([pon(0, 'hojas-linea'), pon(1, 'hojas-forma')]);
  // la tira: dos mitades por nueve tramos
  const V = [], I = [], T = 9; for (let j = 0; j <= T; j++) for (const x of [-.5, 0, .5]) V.push(x, j / T); for (let j = 0; j < T; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); const ib = gl.createBuffer();
  const N = [4, 4, 4, 4, 3], total = 19, haz = () => { const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; N.forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, total * 4, o * 4); gl.vertexAttribDivisor(i + 1, 1); o += n; }); return { va, b, n: 0 }; };
  const mata = haz(), lejos = haz(); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  const quad = gl.createVertexArray(), qb = gl.createBuffer(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = new Map(), u = (p, n) => { const k = (p === P ? 'p.' : 'b.') + n; if (!U.has(k)) U.set(k, gl.getUniformLocation(p, n)); return U.get(k); };
  gl.useProgram(P); gl.uniform1i(u(P, 'tL'), 0); gl.uniform1i(u(P, 'tF'), 1); gl.uniform3fv(u(P, 'uPal[0]'), PALETA.flat(2)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let W = 1, H = 1, d = 1;
  const llena = (z, L) => { const D = new Float32Array(L.length * total); L.forEach((h, i) => D.set([h.x, h.y, h.a, h.oc ?? 1, h.w, h.h, h.cel, h.fase, h.droop ?? .5, h.lat ?? 0, h.pliegue ?? .2, h.matiz ?? 0, ...(h.cierra || [0, 0]), ...(h.fuera || [0, 0]), h.de ?? -1, h.gira ?? 0, h.bruma ?? 0], i * total)); gl.bindBuffer(gl.ARRAY_BUFFER, z.b); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); z.n = L.length; };
  const luz = (p, s) => { const q = k => DIA[k].map((v, i) => v + (NOCHE[k][i] - v) * s.noche); gl.useProgram(p); gl.uniform2f(u(p, 'uR'), W, H); gl.uniform1f(u(p, 'uNoche'), s.noche); gl.uniform3fv(u(p, 'uBruma'), q('b')); gl.uniform3fv(u(p, 'uBruma2'), q('b2')); if (p !== P) return; gl.uniform3fv(u(p, 'uTinta'), q('t')); gl.uniform3f(u(p, 'uPapel'), .90, .845, .70); };
  const pasa = (z, s) => { luz(P, s); gl.uniform1f(u(P, 'uT'), s.t || 0); gl.uniform1f(u(P, 'uC'), s.cierra || 0); gl.uniform1f(u(P, 'uF'), s.fuera || 0); gl.uniform1fv(u(P, 'uAp[0]'), s.aparta || new Float32Array(10)); gl.uniform4fv(u(P, 'uMano'), s.mano || [0, 0, 1, 0]); gl.uniform4fv(u(P, 'uLuz'), s.luz || [0, 0, 1, 0]); gl.bindVertexArray(z.va); gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, z.n); };
  return {
    gl,
    mide(w, h, dpr) { W = w; H = h; d = dpr; const a = Math.round(w * d), b = Math.round(h * d); if (lienzo.width !== a || lienzo.height !== b) { lienzo.width = a; lienzo.height = b; } gl.viewport(0, 0, a, b); },
    planta(L) { llena(mata, L); },
    dibuja(s) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); pasa(mata, s); },
    fondo(l2, L, s) { llena(lejos, L); luz(B, s); gl.uniform1f(u(B, 'uD'), d); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); pasa(lejos, { ...s, t: 3 }); l2.width = Math.round(W); l2.height = Math.round(H); l2.getContext('2d').drawImage(lienzo, 0, 0, l2.width, l2.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
  };
}
