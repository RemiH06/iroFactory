// balam · el cuerpo de los murales: proporción de códice (cinco cabezas), torso casi de
// frente con cara y piernas de perfil, miembros de una sola línea, manos de dedos en gancho
// y pie con el dedo gordo levantado. Está articulado: una pose dice dónde van la cadera, las
// manos y los pies, y codos y rodillas se resuelven solos, así que entre dos poses se mueve.
//
//   pose = { m, h:[x,y], e, c, k, g, bn, bf, pn, pf, cn, cf, rn, rf, mn, mf, an, af, tn, tf, z:{} }
//     m mira a la derecha (1) o a la izquierda (-1) · h cadera · e inclinación · c arco de la
//     espalda · k cabeza · g cuánto abre el pecho · b manos · p tobillos · c codo · r rodilla
//     (1 o -1) · m tipo de mano · a, t giro de mano y de pie · sufijo n cerca, f lejos
//   F = arma(pose, talla)      huesos y piezas, en las mismas coordenadas
import { T, curva, loc, mez, dist, ovalo } from './pincel.js';

const RAD = Math.PI / 180; export const LIMB = { mus: 23, esp: 21.5, bra: 16, ant: 15.5, tor: 28 };
export const PIERNA = [[0, 6.2, 7.2], [.3, 6.2, 6.4], [.7, 4.3, 4.3], [.94, 3.9, 3], [1.02, 4, 2.9], [1.14, 2.9, 3.5], [1.36, 2.4, 4.7], [1.62, 1.9, 2.9], [1.86, 1.6, 1.8], [2, 1.9, 2.1]];
export const BRAZO = [[0, 3.5, 4.3], [.2, 3.6, 4.2], [.5, 3.1, 3.2], [.85, 2.3, 2.6], [1, 2.2, 2.9], [1.24, 2.8, 2.6], [1.62, 1.9, 1.8], [1.9, 1.4, 1.5], [2, 1.6, 1.7]];
const tabla = (W, t) => { let i = 0; while (i < W.length - 2 && t > W[i + 1][0]) i++; const a = W[i], b = W[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), s = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; };

// codo o rodilla: el punto a l1 de A y l2 de C, del lado que diga el signo
function dobla(A, C, l1, l2, lado) {
  let dx = C[0] - A[0], dy = C[1] - A[1], d = Math.hypot(dx, dy) || .01; const max = (l1 + l2) * .995, min = Math.abs(l1 - l2) + 3; if (d > max || d < min) { const q = Math.max(min, Math.min(max, d)); C = [A[0] + dx / d * q, A[1] + dy / d * q]; dx = C[0] - A[0]; dy = C[1] - A[1]; d = q; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return [[A[0] + dx / d * a - dy / d * h * lado, A[1] + dy / d * a + dx / d * h * lado], C];
}
// un miembro de una sola línea: t va de 0 a 2 (la articulación en 1); v de -1 (atrás) a 1 (adelante)
export function miembro(A, B, C, W, lado, gordo = 1) {
  const l1 = dist(A, B), l2 = dist(B, C), r1 = Math.min(.42, 6.5 / l1), r2 = Math.min(.42, 6.5 / l2);
  const pos = t => { if (t <= 1 - r1) return mez(A, B, t); if (t >= 1 + r2) return mez(B, C, t - 1); const k = (t - 1 + r1) / (r1 + r2), a = mez(A, B, 1 - r1), c = mez(B, C, r2); return mez(mez(a, B, k), mez(B, c, k), k); };
  const en = (t, v = 0, mas = 0) => { const p = pos(t), a = pos(Math.max(-.02, t - .02)), b = pos(Math.min(2.02, t + .02)), dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1, [wf, wb] = tabla(W, t), w = v >= 0 ? v * (wf * gordo + mas) : v * (wb * gordo + mas); return [p[0] + dy / h * w * lado, p[1] - dx / h * w * lado]; };
  // lo mismo, con v en unidades: así se dobla la malla
  const a = (t, w) => { const p = pos(t), u = pos(Math.max(-.02, t - .02)), v = pos(Math.min(2.02, t + .02)), dx = v[0] - u[0], dy = v[1] - u[1], h = Math.hypot(dx, dy) || 1; return [p[0] + dy / h * w * lado, p[1] - dx / h * w * lado]; };
  const tramo = (a, b, mas = 0, n = Math.max(4, Math.ceil((b - a) * 16))) => { const f = [], k = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; f.push(en(t, 1, mas)); k.push(en(t, -1, mas)); } return [...f, ...k.reverse()]; };
  const an = Math.atan2(C[1] - B[1], C[0] - B[0]), an0 = Math.atan2(B[1] - A[1], B[0] - A[0]);
  // el hombro (o la cadera) cierra redondo
  const cont = () => { const f = [], k = [], n = 34; for (let i = 0; i <= n; i++) { const t = 2 * i / n; f.push(en(t, 1)); k.push(en(t, -1)); } const [wf, wb] = tabla(W, 0), cap = []; for (let i = 1; i < 7; i++) { const q = i / 7 * Math.PI, w = (wb + (wf - wb) * i / 7) * gordo; const p = [-Math.sin(q) * w * .92, -Math.cos(q) * w * lado * -1]; const c = Math.cos(an0), s = Math.sin(an0); cap.push([A[0] + p[0] * c - p[1] * s, A[1] + p[0] * s + p[1] * c]); } return [...f, ...k.reverse(), ...cap]; };
  return { A, B, C, en, a, tramo, cont, an, an0, lado };
}

// manos: muñeca en 0,0; dedos hacia +x; pulgar hacia +y. El puño es el de la figura que
// avanza en la lámina 60 (dedos en gancho y el pulgar chico); las otras siguen su regla:
// palma corta, dedos largos y pulgar que se separa.
export const MANOS = {
  puno: { c: [T('-1,-1.8 .7,-2 1.6,-1.8 2.9,-1.1 4.3,-1 5.8,-1 6.9,-.4 7.6,1 7.8,2.8 7.1,4 6,4.6 4.7,4.6 4,4 4.4,3.2 3.5,3.1 3.6,2.2 2.6,2.4 1.9,2.1 2.2,1.2 1,1.6 -1,1.6')], l: [T('6.6,2.2 6.2,3.1 5.3,3.3 4.4,3.2'), T('5.2,1.7 4.8,2.4 4.1,2.5 3.6,2.2'), T('3.9,1.1 3.4,1.6 2.9,1.4'), T('2.3,1.2 1.6,.8 1.1,1.2')] },
  agarra: { c: [T('-1,-1.8 .9,-2.1 3,-2.1 5.4,-2.6 7.6,-2.2 8.6,-.6 8.3,1.3 7,2.4 5.6,2 5.9,.8 4.8,.4 3.7,1 4,2.8 5.1,4.4 5.6,6 4.6,6.6 3.3,5.2 1.9,3.4 .7,1.9 -1,1.6')], l: [T('8.4,-.9 7,-1.2 5.8,-.6'), T('8.4,.4 7.1,.1 6.1,.5'), T('7.6,1.7 6.7,1.2 6,1.4'), T('5.3,5.2 4.9,5.9')] },
  abierta: { c: [T('-1,-1.8 .8,-2.1 2.8,-2.6 5.4,-4.1 8.4,-5.5 10,-5.3 9.6,-4.3 7.4,-3 10.2,-3.8 11.8,-3.4 11.4,-2.3 8.4,-1.4 11.2,-1.4 12.4,-.7 11.6,.2 8.2,.3 10,.9 10.7,1.7 9.8,2.4 6.8,1.9 4.7,2 4.8,3.6 4.4,5.8 3.3,6.4 2.8,4.6 1.6,2.6 .6,1.8 -1,1.6')], l: [T('7.4,-3 5.8,-2.2 4.6,-1.9'), T('8.4,-1.4 6.6,-1 5,-.9'), T('8.2,.3 6.6,.3 5,.2'), T('2.6,2 3.1,.6 4.2,-.2'), T('9.8,-5 9.1,-4.8')] },
  plana: { c: [T('-1,-1.8 1.8,-2.4 4.8,-2.4 8.4,-2.9 11.6,-3.2 13.2,-2.6 12.4,-1.8 9,-1.4 11.4,-1.3 12.2,-.7 11,-.1 8,.1 9.8,.7 9.6,1.4 7.2,1.5 5,1.4 5.4,3 6.8,4.2 6.6,5 5,4.6 3,3 1.2,1.9 -1,1.6')], l: [T('9,-1.4 7,-1.1 5.4,-1'), T('8,.1 6.5,.1 5.2,0'), T('4.8,1.4 3.9,1 3.6,.2'), T('12.8,-2.8 12,-2.5')] },
  senala: { c: [T('-1,-1.8 2,-2.5 5,-2.6 8.8,-3.6 12.4,-4.6 13.5,-4 12.7,-3.1 9.4,-1.9 7.4,-1.2 7.9,.4 7,2 5.2,2.6 5,3.8 3.9,4.4 2.6,3 1.1,1.8 -1,1.6')], l: [T('7.4,-1.2 6,-.8 5.1,-.1'), T('7.8,.3 6.4,.3 5.5,.9'), T('6.9,2 5.8,1.6 5,2'), T('13,-4 12.3,-3.7')] },
};
// el pie descalzo de la lámina 60: talón salido, empeine tendido y el dedo gordo levantado
const PIE = T('-1.9,-2.4 -2.4,-.3 -3.9,1.4 -4.8,2.9 -4.2,4.2 -1.6,4.5 1.2,3.8 3.6,4 6,4.8 8.6,5 11.4,4.9 13,4.1 13.2,2.8 12.1,1.9 10.3,1.8 7.9,1 5,-.2 3,-1.4 1.8,-2.4');
export const DEDOS = [T('9.3,1.9 9.4,3.1 10.6,3.9 12.8,3.9'), T('12.4,2.1 11.7,2.6 12.2,3.2 13.1,3'), T('5.6,4.7 5.8,3.8 6.8,3.7 7.3,4.6'), T('7.3,4.7 7.6,3.7 8.6,3.7 9,4.6')];

export function arma(o, talla = {}) {
  const t = { ancho: 1, panza: 0, brazo: 1, pierna: 1, cabeza: 1, ...talla }, s = (o.m ?? 1) < 0 ? -1 : 1, m = s * Math.max(.14, Math.abs(o.m ?? 1)), e = (o.e || 0) * RAD, g = o.g ?? .85, L = LIMB.tor, H = o.h;
  const d = [Math.sin(e) * s, -Math.cos(e)], f = [Math.cos(e) * m, Math.sin(e)], c = o.c || 0, N = [H[0] + d[0] * L, H[1] + d[1] * L], Q = [H[0] + d[0] * L * .5 + f[0] * c * 2, H[1] + d[1] * L * .5 + f[1] * c * 2];
  // el espinazo es una curva: u de 0 (cadera) a 1 (cuello), v hacia el pecho
  const en = (u, v = 0) => { const k = Math.max(0, Math.min(1, u)), a = mez(H, Q, k), b = mez(Q, N, k), p = mez(a, b, k), h = dist(a, b) || 1, tx = (b[0] - a[0]) / h, ty = (b[1] - a[1]) / h, ex = (u - k) * L; return [p[0] + tx * ex - ty * v * m, p[1] + ty * ex + tx * v * m]; };
  const a = t.ancho, ga = Math.abs(g), w = (5.4 + 3 * ga) * a, z = t.panza;
  const torso = curva([[-.12, 4.4 * a], [.04, 6.5 * a + z * .5], [.2, 6.9 * a + z * 1.1], [.38, 6.2 * a + z], [.56, 6.2 * a + z * .3], [.72, w], [.88, w * .96], [.98, 4.5 * a], [1.06, 2.9], [1.06, -2.9], [.98, -4.7 * a], [.88, -w], [.7, -w * 1.02], [.5, -6.3 * a], [.34, -5.8 * a], [.16, -7.1 * a], [0, -7.5 * a], [-.12, -5.2 * a]].map(([u, v]) => en(u, v)), true, 1.2);
  const Sn = en(.87, -(w - 1.6) * Math.sign(g || 1) * ga), Sf = en(.88, (w - 1.9) * Math.sign(g || 1) * ga), Hn = en(.03, -1.9 * a), Hf = en(.03, 2 * a);
  const brazo = (S, h, lado, an, tipo) => { const [E, M] = dobla(S, h, LIMB.bra, LIMB.ant, lado), b = miembro(S, E, M, BRAZO, lado, t.brazo), q = loc(M, b.an + (an || 0) * RAD * s, 1), y = -lado; return { ...b, tipo: tipo || 'puno', mano: p => q([p[0], p[1] * y]) }; };
  const pierna = (S, h, lado, an) => { const [E, M] = dobla(S, h, LIMB.mus, LIMB.esp, lado), b = miembro(S, E, M, PIERNA, s, t.pierna), q = loc(M, (an || 0) * RAD * s, m); return { ...b, pie: p => q(p) }; };
  const codo = v => (v ?? 1) * s, rod = v => -(v ?? 1) * s;
  const R = { o, m, t, en, torso, w, N, H, S: [Sn, Sf], bn: brazo(Sn, o.bn, codo(o.cn), o.an, o.mn), bf: brazo(Sf, o.bf, codo(o.cf), o.af, o.mf), pn: pierna(Hn, o.pn, rod(o.rn), o.tn), pf: pierna(Hf, o.pf, rod(o.rf), o.tf) };
  R.cab = loc(en(1.1, .2), ((o.k || 0) + (o.e || 0) * .15) * RAD * s, m, t.cabeza); return R;
}
export const pieDe = p => curva(PIE.map(p.pie), true, .8);
export const manoDe = b => { const M = MANOS[b.tipo]; return { c: M.c.map(q => curva(q.map(b.mano), true, .6)), l: M.l.map(q => curva(q.map(b.mano), false, .5)) }; };

// entre dos poses: los números corren (también m: la figura gira como papel), lo demás
// cambia a la mitad
export function entre(a, b, k) {
  const o = {}, ks = new Set([...Object.keys(a), ...Object.keys(b)]), num = (u, v) => u + (v - u) * k; for (const q of ks) { const u = a[q], v = b[q]; if (typeof u === 'number' && typeof v === 'number' && !/^(cn|cf|rn|rf)$/.test(q)) o[q] = num(u, v); else if (Array.isArray(u) && Array.isArray(v)) o[q] = [num(u[0], v[0]), num(u[1], v[1])]; else if (typeof u === 'number' && v === undefined && !/^(cn|cf|rn|rf)$/.test(q)) o[q] = num(u, 0); else if (typeof v === 'number' && u === undefined && !/^(cn|cf|rn|rf)$/.test(q)) o[q] = num(0, v); else o[q] = k < .5 ? u ?? v : v ?? u; } return o;
}
export { ovalo, curva, T, loc, mez, dist };
