// La forma de origen de cada deidad, centrada en su punto y con radio cercano a 1.
import { TAU, azar, V, sua, mez, en, curva, ruido } from './malla.js';
import { marco, cara, solido, convexo, signos, CICLOS, TODAS, prisma, torno, esfera, barra, hilo, aro, entre, poligono } from './cuerpos.js';
import { C } from './cosmos-tipos.js';

const PHI = (1 + Math.sqrt(5)) / 2, k3 = (P, k) => P.map(p => V.k(p, k));
// 1. Eon: una esfera con textura de cosmos. La rodean sus dimensiones: el cubo dentro del cubo.
function eon(M, m) {
  esfera(M, [0, 0, 0], .56, { ...m, tipo: C.COSMICO }, { nu: 72, nv: 48 });
  const f = marco([0, 0, 0], [.28, .94, .22], [-.52, .1, .85]), t = { ...m, tipo: C.TINTA, sem: 1 }, A = signos([.62, .62, .62]), B = signos([.97, .97, .97]);
  const E = (P, r) => { for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (P[i].filter((x, k) => x !== P[j][k]).length === 1) barra(M, P[i], P[j], r, t, { f, nu: 6 }); };
  E(A.map(p => V.k(p, .95)), .009); E(B, .011); A.forEach((p, i) => barra(M, V.k(p, .95), B[i], .006, t, { f, nu: 5 })); for (const p of B) esfera(M, p, .026, t, { f, nu: 10, nv: 7 });
  aro(M, [0, 0, 0], .80, .006, t, { f: marco([0, 0, 0], [.1, .2, 1], [0, 1, 0]), n: 80, nu: 5 });
}
// 2. Nuskustra: luz. Una estrella de cinco puntas talladas y todo el espectro alrededor.
function nuskustra(M, m) {
  const P = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = k % 2 ? .37 : .90; P.push([Math.sin(a) * r, Math.cos(a) * r, 0]); }
  for (const z of [.24, -.24]) for (let k = 0; k < 10; k++) cara(M, [P[k], P[(k + 1) % 10], [0, 0, z]], { ...m, tipo: C.ESPECTRO, sem: (k + .5) / 10 });
  const r = azar(2); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, c = Math.abs(Math.cos(a * 2.5)), l = (i % 2 ? 1.02 : 1.14) + r() * .10 - .10 * c, r0 = mez(.50, .97, c ** 6) + .03; barra(M, [Math.sin(a) * r0, Math.cos(a) * r0, -.02], [Math.sin(a) * l, Math.cos(a) * l, -.02], .0095, { ...m, tipo: C.ESPECTRO, sem: i / 80 }, { nu: 5, r1: .002, e: 1 }); }
  for (const [k, w] of [[.55, .008], [1.0, .005]]) aro(M, [0, 0, -.03], k, w, { ...m, tipo: C.TINTA, sem: 1 }, { n: 90, nu: 5 });
}
// Rayo: quiebra el tramo por la mitad varias veces.
const rayo = (M, a, b, r, m, R, n = 5, ab = .22) => {
  let P = [a, b]; for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const l = V.l(V.r(P[i], P[i - 1])) * ab; Q.push(V.s(V.m(P[i - 1], P[i], .5), [(R() - .5) * 2 * l, (R() - .5) * 2 * l, (R() - .5) * l]), P[i]); } P = Q; }
  for (let i = 1; i < P.length; i++) barra(M, P[i - 1], P[i], mez(r, r * .3, i / P.length), m, { nu: 5, r1: mez(r, r * .3, (i + 1) / P.length), tapas: false }); return P;
};
// 3. Illapa: el tetraedro que eligió, sin dejar de soltar energía.
function illapa(M, m) {
  const T = [[0, .92, 0], [.80, -.42, .34], [-.74, -.46, .44], [.02, -.38, -.86]].map(p => V.k(p, .92)), R = azar(33), ch = { ...m, tipo: C.CHISPA }; solido(M, T, { ...m, tipo: C.PLASMA, sem: 1 });
  for (const t of T) for (let k = 0; k < 3; k++) { const d = V.n(V.s(V.n(t), [(R() - .5) * 1.5, (R() - .5) * 1.5, (R() - .5) * .6])), P = rayo(M, t, V.s(t, V.k(d, .26 + R() * .34)), .014, ch, R, 4); rayo(M, P[7], V.s(P[7], V.k(V.n(V.s(d, [(R() - .5) * 2, (R() - .5) * 2, 0])), .12 + R() * .16)), .008, ch, R, 3); }
  for (const [i, j] of [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]]) rayo(M, V.k(T[i], 1.03), V.k(T[j], 1.03), .011, ch, R, 5, .10);
}
// 4. Quetzalcóatl: una onda de viento que da la impresión de una serpiente emplumada. Sin cabeza: es viento.
function quetzalcoatl(M, m) {
  const K = curva([[-1.10, -.44, .0], [-.72, -.86, .12], [.02, -.90, .22], [.70, -.58, .10], [.74, -.04, -.12], [.18, .18, -.20], [-.46, .10, -.02], [-.72, .50, .14], [-.30, .92, .10], [.36, .90, .0], [.86, .62, -.05], [1.14, .74, 0]], 220), gr = v => .135 * sua(0, .25, v) * sua(1.02, .55, v) + .006, pl = { ...m, tipo: C.PLUMA };
  M.tubo(K, 14, 220, v => gr(v) * .8, { ...pl, id: M.nueva(), sem: 0 }, { q: (u, v) => [u, v * 40], e: () => 0 });
  for (let i = 0; i < 46; i++) for (const lado of [-1, 0, 1]) {
    const t = .03 + (i + (lado ? .5 : 0)) / 46 * .93, F = K.en(t), g = gr(t), a = lado * .95 + .15 * Math.sin(i * 2.1), N = V.s(V.k(F.n, Math.cos(a)), V.k(F.b, Math.sin(a))), L = g * (lado ? 2.7 : 3.1) + .04, o = V.s(F.p, V.k(N, g * .55)), d = V.n(V.s(V.k(F.t, -1), V.k(N, .52))), f = marco(o, d, N), w = L * .19;
    M.rejilla(6, 9, (u, v, q) => { const x = (u * 2 - 1), W = w * Math.pow(Math.sin(Math.PI * Math.min(1, v * .93 + .05)), .7); q.p = en(f, x * W, v * L, .10 * L * Math.sin(v * 2.4) - .10 * W * x * x); q.uv = [x * W, v * L]; q.q = [x, v]; q.s = t * 4 + v * .3; q.e = 1; }, { ...pl, id: M.nueva(), sem: (i % 3) / 3 }); }
  for (let j = 0; j < 7; j++) { const h = .16 + j * .042, a = j * .9; hilo(M, Array.from({ length: 16 }, (_, i) => { const F = K.en(Math.min(1, .02 + i / 15 * (.9 - (j % 3) * .12))); return V.s(F.p, V.s(V.k(F.n, Math.cos(a + i * .16) * h * 1.5), V.k(F.b, Math.sin(a + i * .16) * h * 1.5))); }), v => .0075 * Math.sin(Math.PI * Math.min(1, v + .06)) + .0015, { ...m, tipo: C.TINTA, sem: 1 }, { n: 110, nu: 5 }); }
}
// 5. Ereshiki: una manta negra que flota sobre un dodecaedro incandescente; por dos huecos sale humo.
function ereshiki(M, m) {
  const P = k3([...signos([1, 1, 1]), ...signos([0, 1 / PHI, PHI], CICLOS)], .36), f = marco([0, -.02, 0], [.1, .98, .2]); solido(M, P.map(p => en(f, ...p)), { ...m, tipo: C.BRASA, sem: 1 });
  M.rejilla(150, 60, (u, v, o) => {
    const a = u * TAU, cae = sua(.42, 1, v), th = Math.min(v * 3.2, 1.62), pl = Math.cos(a * 7 + .6) * .6 + Math.cos(a * 11 + 2) * .4, R = .80 * Math.sin(th) + cae * (.05 + .13 * pl) + .03 * ruido(Math.cos(a) * 3, Math.sin(a) * 3, v * 5), y = .80 * Math.cos(th) - .92 * cae * (1 + .16 * Math.cos(a * 3 + 1)) + .02 * ruido(a * 2, v * 7, 3);
    o.p = [Math.sin(a) * R * 1.02, y + .06, Math.cos(a) * R]; o.uv = [a * .8, v * 2.2]; o.q = [u < .5 ? a : a - TAU, v]; o.s = v; o.e = pl; }, { ...m, tipo: C.MANTO, id: M.nueva() }, { cierra: true });
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const ph = j * 1.7 + s; hilo(M, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [s * (.23 + .05 * j * t) + .15 * t * Math.sin(t * 5 + ph), .33 + t * (.72 + j * .09), .70 - .20 * t + .05 * Math.cos(t * 6 + ph)]; }), v => .017 * Math.sin(Math.PI * Math.min(1, v * .9 + .1)) + .002, { ...m, tipo: C.TINTA, sem: 2 }, { n: 50, nu: 6 }); }
}
// 6. Kali: ausencia de color; un icosaedro truncado del que solo existen los hexágonos, y su rastro.
function kali(M, m) {
  const P = k3([...signos([0, 1, 3 * PHI], CICLOS), ...signos([1, 2 + PHI, 2 * PHI], CICLOS), ...signos([PHI, 2, 2 * PHI + 1], CICLOS)], .78 / 4.956), f = marco([0, 0, 0], [.2, .96, .18], [.1, -.1, 1]), W = P.map(p => en(f, ...p)), F = convexo(W);
  for (const q of F) if (q.length === 6) { const c = V.k(q.reduce((a, i) => V.s(a, W[i]), [0, 0, 0]), 1 / 6), A = q.map(i => V.m(c, W[i], .93)), n = V.n(c); cara(M, A, { ...m, tipo: C.NEGRO }); const B = q.map(i => V.s(V.m(c, W[i], .55), V.k(n, .012))); for (let i = 0; i < 6; i++) barra(M, B[i], B[(i + 1) % 6], .006, { ...m, tipo: C.NEGRO, sem: 1 }, { nu: 4, tapas: false }); }
  const r = azar(6); for (let j = 0; j < 22; j++) { const a = r() * TAU, b = (r() - .5) * 1.4, o = [Math.cos(a) * Math.cos(b) * .72, Math.sin(b) * .72, Math.sin(a) * Math.cos(b) * .5], h = r() * 9; hilo(M, Array.from({ length: 8 }, (_, i) => { const t = i / 7; return V.s(o, [t * (.55 + .3 * Math.sin(h)) + .10 * Math.sin(t * 7 + h), -t * (.55 + .35 * Math.cos(h)) + .09 * Math.cos(t * 6 + h), -.2 * t]); }), v => .016 * (1 - v) + .002, { ...m, tipo: C.NEGRO, sem: 1 }, { n: 44, nu: 5 }); }
}
// 7. Heimdallir: una bola de fuego hecha de heptágonos que giran unos dentro de otros.
function heimdallir(M, m) {
  const ll = { ...m, tipo: C.LLAMA }, H = poligono(7), r = azar(7); esfera(M, [0, 0, 0], .30, { ...ll, sem: 1 }, { nu: 40, nv: 26 });
  [[.44, [.1, .3, 1]], [.55, [.9, .2, .4]], [.66, [-.3, .9, .5]], [.77, [.5, -.6, .7]], [.88, [-.8, -.2, .6]], [.97, [.15, .15, 1]]].forEach(([R, d], j) => { const f = marco([0, 0, 0], V.x(V.n(d), [.3, .2, .8]), d); for (let i = 0; i < 7; i++) { const a = H[i], b = H[(i + 1) % 7]; barra(M, [a[0] * R, a[1] * R, 0], [b[0] * R, b[1] * R, 0], .030 - j * .002, { ...ll, sem: 2 }, { f, nu: 4 }); } });
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + r() * .12, l = .22 + r() * .30, R = .93, g = r() > .5 ? 1 : -1, c = Math.sin(a), s = Math.cos(a), P = (t, w) => { const k = R + t * l, z = g * .16 * t * t + w * .055 * (1 - t) ** .8 * (.6 + 1.2 * t); return [c * k + s * z, s * k - c * z + t * t * .13, -.04]; };
    entre(M, t => P(t, -1), t => P(t, 1), .018, { ...ll, sem: 3 }, { nu: 4, nv: 16, q: (u, v) => [u * 2 - 1, v] }); }
}
// 8. Nuna: un rombicuboctaedro sólido y simple.
function nuna(M, m) { const f = marco([0, 0, 0], [.22, .94, .28], [-.42, .1, .9]), P = k3(signos([1, 1, 1 + Math.SQRT2], TODAS), .335).map(p => en(f, ...p)); solido(M, P, { ...m, tipo: C.BARRO }); }
// 9. Cerunnos: una onda que da vida por donde pasa; se enrolla como un helecho y le brotan hojas.
function cerunnos(M, m) {
  const r = azar(9), br = { ...m, tipo: C.BROTE }, P = Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = 3.9 - t * 9.4, R = .10 + .78 * (1 - t) ** 1.15; return t < .12 ? null : [Math.cos(a) * R + .06, Math.sin(a) * R + .10, .10 * Math.sin(t * 6)]; }).filter(Boolean), K = curva([[-1.12, -.92, .1], [-.86, -.74, .1], ...P], 200), gr = v => .062 * (1 - v * .72);
  M.tubo(K, 12, 200, gr, { ...br, id: M.nueva(), sem: 0 }, { q: (u, v) => [u, v * 30], e: () => 0 });
  for (let i = 0; i < 64; i++) {
    const t = .02 + i / 64 * .90, F = K.en(t), c = V.r(F.p, [.06, .10, 0]), fuera = V.n(V.r(c, V.k(F.t, V.p(c, F.t)))), L = (.34 - .25 * t) * (.8 + .4 * r()), z = (i % 2 ? 1 : -1) * .55, d = V.n(V.s(V.s(fuera, V.k(F.t, .75)), [0, 0, z])), f = marco(V.s(F.p, V.k(fuera, gr(t) * .7)), d, [fuera[1] * .3, -fuera[0] * .3, 1]);
    M.rejilla(8, 12, (u, v, o) => { const x = u * 2 - 1, W = L * .24 * Math.pow(Math.sin(Math.PI * Math.min(1, v ** .8 * .97 + .02)), .85) * (1 + .10 * Math.cos(v * 38)); o.p = en(f, x * W, v * L, .16 * L * v * v + .22 * Math.abs(x) * W); o.uv = [x * W, v * L]; o.q = [x, v]; o.s = t * 4 + v * .4; o.e = 1; }, { ...br, id: M.nueva(), sem: r() }); }
  for (let i = 0; i < 15; i++) { const t = .06 + r() * .7, F = K.en(t), a = r() * TAU, n = V.s(V.k(F.n, Math.cos(a)), V.k(F.b, Math.sin(a))), p = V.s(F.p, V.k(n, .12 + r() * .10)); hilo(M, [F.p, V.s(V.m(F.p, p, .5), [0, .02, 0]), p], .007, { ...br, sem: 0 }, { n: 8, nu: 5 }); if (i % 3) esfera(M, p, .026 + r() * .018, { ...br, sem: 2 }, { nu: 12, nv: 8 }); else torno(M, [[.012, -.03], [.055, 0], [.045, .03], [0, .05]], { ...br, sem: 3 }, { f: marco(p, n), nu: 14, nv: 3 }); }
}
// 10. Fujin: un viento gélido que enfría por donde pasa.
function fujin(M, m) {
  const r = azar(101), h = { ...m, tipo: C.ESCARCHA }, K = curva([[1.22, -.62, 0], [.60, -.72, .1], [-.10, -.50, .16], [-.66, -.10, .1], [-.70, .42, 0], [-.22, .74, -.1], [.30, .56, -.05], [.36, .14, .06], [.02, .04, .1]], 160);
  for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, h0 = .06 + (j % 3) * .055; hilo(M, Array.from({ length: 18 }, (_, i) => { const t = Math.max(0, i / 17 - (j % 4) * .03), F = K.en(t); return V.s(F.p, V.s(V.k(F.n, Math.cos(a + i * .25) * h0), V.k(F.b, Math.sin(a + i * .25) * h0))); }), v => .012 * Math.sin(Math.PI * Math.min(1, v * .95 + .04)) + .002, { ...m, tipo: C.TINTA, sem: 2 }, { n: 110, nu: 5 }); }
  for (let i = 0; i < 96; i++) { const t = .10 + r() * .88, F = K.en(t), a = r() * TAU, n = V.s(V.k(F.n, Math.cos(a)), V.k(F.b, Math.sin(a) * .7)), l = (.10 + .34 * r() ** 2) * (.55 + .7 * Math.sin(Math.PI * t)), w = l * .13 + .008, d = V.n(V.s(n, V.k(F.t, .9))), f = marco(V.s(F.p, V.k(n, .03 + r() * .10)), d); solido(M, [...poligono(6, w, r()).map(([x, z]) => en(f, x, 0, z)), ...poligono(6, w * .92, 0).map(([x, z]) => en(f, x, l * .62, z)), en(f, 0, l, 0)], h, { s: t * 4 }); }
  for (const [x, y, z, R] of [[.86, .30, .1, .22], [-1.0, .72, .1, .17], [.62, .98, 0, .14], [-.92, -.62, .1, .13]]) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = (l, s) => [x + Math.sin(a) * l + Math.cos(a) * s, y + Math.cos(a) * l - Math.sin(a) * s, z]; barra(M, [x, y, z], q(R, 0), R * .045, h, { nu: 5 }); for (const u of [.42, .66, .86]) for (const s of [1, -1]) barra(M, q(R * u, 0), q(R * (u + .20), s * R * .24 * (1.25 - u)), R * .032, h, { nu: 4 }); }
}
// 11. Dengenloa: gotas que flotan sin tocarse y fluyen como una sola ola.
function dengenloa(M, m) {
  const r = azar(11), K = curva([[-1.18, -.62, 0], [-.78, -.70, 0], [-.30, -.50, 0], [.10, -.05, 0], [.28, .46, 0], [.02, .82, 0], [-.42, .80, 0], [-.60, .46, 0], [-.38, .22, 0], [-.18, .40, 0]], 120), g = { ...m, tipo: C.GOTA };
  for (let j = 0; j < 7; j++) { const w = (j - 3) / 3, n = 34; for (let i = 0; i < n; i++) { const t = (i + (j % 2) * .5) / n, F = K.en(t), R = .056 * (1 - .52 * t) * (.75 + .5 * r()) * (1 - .25 * Math.abs(w)), p = V.s(F.p, V.s(V.k(F.n, (r() - .5) * .04), [w * .10, -.10 * w * w, w * .50])); esfera(M, p, R, g, { f: marco([0, 0, 0], F.t), nu: 11, nv: 8, s: t * 4 }); } }
  for (let i = 0; i < 90; i++) { const x = -1.15 + r() * 2.3, z = (r() - .5) * 1.2, y = -.78 - .10 * Math.sin(x * 3.2 + z) - r() * .16; esfera(M, [x, y, z], .022 + r() * .034, g, { nu: 9, nv: 7, s: 0 }); }
  for (let i = 0; i < 34; i++) { const a = r() * 2.6 + .2, d = .25 + r() * .7; esfera(M, [.18 + Math.cos(a) * d, .62 + Math.sin(a) * d * .6, (r() - .5) * .7], .012 + r() * .022, g, { nu: 8, nv: 6, s: 4 }); }
}
// 12. Seshat: prismas con textura de cosmos que se mueven como una onda.
function seshat(M, m) {
  const co = { ...m, tipo: C.COSMICO, sem: 1 }, f = marco([0, 0, 0], [.10, .90, .42]);
  [[.88, 24, .080, .36, 0], [.58, 18, .066, .30, 1.0], [.30, 12, .056, .24, 2.0]].forEach(([R, n, w, h, ph], j) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, y = .24 * Math.sin(a * 3 + ph) + .10 * j, H = h * (1 + .45 * Math.cos(a * 3 + ph)), g = marco([Math.sin(a) * R, y, Math.cos(a) * R], [Math.sin(a) * .16, 1, Math.cos(a) * .16], [Math.sin(a), 0, Math.cos(a)], f), F = [poligono(4, 1, TAU / 8), poligono(6), poligono(3)][(i + j) % 3]; prisma(M, F, -H, H, w, co, { f: g, s: i / n * 5 }); } });
  aro(M, [0, 0, 0], 1.06, .006, { ...m, tipo: C.TINTA, sem: 1 }, { f: { o: f.o, x: f.x, y: f.z, z: f.y }, n: 90, nu: 5 });
}
export const ORIGENES = [eon, nuskustra, illapa, quetzalcoatl, ereshiki, kali, heimdallir, nuna, cerunnos, fujin, dengenloa, seshat];
