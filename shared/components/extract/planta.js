// La planta quimérica. Regla de la quimera: cada órgano viene de una sola especie. Hay una raíz (taro),
// un tallo (ruibarbo), una corteza (canela) y una hoja (menta). Del cormo suben cinco pecíolos trenzados
// que la corteza amarra; cada uno sigue por su lado y termina en un órgano: flor, hoja, fruto, baya o cactácea.
import { Malla, azar, V, TAU, sua, mez } from './malla.js';
import { raiz, tallos, peciolo, vaina, corteza, raja, yema } from './tronco.js';
import { ramita, hoja, racimo, manojo, cladodio, pitahaya, flor, boton, bractea } from './organos.js';
import { P } from './tipos.js';

export const eje = y => [.1 * Math.sin(y * 1.35 + .3), y, .04 * Math.sin(y * 1.1)];

export function planta() {
  const M = new Malla(), r = azar(7), t0 = performance.now(), tramos = {}, marca = k => { tramos[k] = [M.ni, performance.now()]; };
  M.tau = s => .02 + (2.4 - s) * .07; const { savia: s0 } = raiz(M); marca('raiz');
  M.tau = s => .15 + (s - s0) * .058;   // de aquí en adelante, la savia sube y con ella el brote

  // ── Tallo ──
  const G = Math.PI / 180, cuadrado = a => 1 + .1 * Math.cos(a * 4 + .8);
  const [cac, bay, flo, fru, hoj] = tallos(M, {
    eje, s0, y1: 3.4, ramas: [
      { a0: -72 * G, sale: .95, puntos: [[.62, 1.2, .1], [.95, 1.42, .18], [1.2, 1.62, .24]], r0: .15, r1: .075, trans: .22, punta: .9 },
      { a0: 0, sale: 2.5, puntos: [[-.62, 2.92, .5], [-1.28, 3.1, .55], [-2.05, 3.2, .42], [-2.8, 3.06, .35], [-3.35, 2.78, .3]], r0: .1, r1: .028, trans: .16 },
      { a0: 72 * G, sale: 3.72, puntos: [[.02, 4.35, -.2], [-.04, 4.95, -.12], [.06, 5.55, 0], [.26, 6.15, .08], [.56, 6.72, .12], [.98, 7.18, .12]], r0: .125, r1: .035, trans: .2 },
      { a0: 144 * G, sale: 3.68, puntos: [[.52, 4.08, -.04], [1.15, 4.46, .02], [1.9, 4.64, .08], [2.65, 4.76, 0], [3.3, 5.1, -.1]], r0: .115, r1: .035, trans: .16 },
      { a0: 216 * G, sale: 3.68, puntos: [[.0, 4.16, .3], [-.5, 4.62, .42], [-1.12, 5.05, .4], [-1.7, 5.52, .3], [-2.12, 6.08, .15]], r0: .115, r1: .035, trans: .18, seccion: cuadrado },
    ],
  });
  M.con([-.34, 0, .34], .17, () => peciolo(M, [[-.34, .0, .34], [-.62, .42, .5], [-.98, .98, .58]], .19, [-.3, .72, .62], s0, 7));
  M.con([.38, 0, .36], .2, () => peciolo(M, [[.38, .0, .36], [.6, .3, .52], [.78, .62, .66]], .15, [.25, .7, .66], s0, 8));
  [[-.1, .1, .5, .42, 1.5, 1], [2.1, .02, .5, .5, 1.4, 2], [3.7, .02, .52, .55, 1.5, 3], [5.35, .0, .55, .6, 1.3, 4]].forEach(([a, y, R, alto, ancho, sem]) => M.con(eje(y), .13, () => vaina(M, { a, y, R, alto, abre: .13, ancho, sem, s: s0, eje })));
  M.con([0, -.1, 0], -1, () => yema(M, [0, -.16, 0], [-.04, 1, .05], .86, .37, { sem: 9, s: s0, parte: P.RAIZ, capas: 3 }));   // el brote de la semilla: después queda escondido entre los tallos
  M.con([.02, -.02, .56], .12, () => yema(M, [.02, -.02, .56], [.05, 1, .32], .5, .16, { sem: 3, s: s0, parte: P.TALLO, capas: 2 })); M.con([-.62, -.06, .18], .15, () => yema(M, [-.62, -.06, .18], [-.5, 1, .1], .34, .11, { sem: 5, s: s0, parte: P.TALLO, capas: 2 }));
  marca('tallo');

  // ── Corteza ──
  const sc = s0 + 1.9;
  corteza(M, { eje, y0: 1.72, y1: 3.62, R: .5, s0: sc, frente: -.3 });
  raja(M, { puntos: [[.36, 3.42, .34], [.62, 3.66, .56], [.94, 3.5, .8], [1.12, 3.02, .92], [1.1, 2.42, .96]], ancho: .46, cara: [.2, .75, -.6], nace: .5, sem: 2, s0: sc + 1.8, k0: 1.2, k1: 8.6 });
  raja(M, { puntos: [[-.46, 2.02, .22], [-.78, 2.12, .36], [-1.12, 1.98, .5], [-1.36, 1.62, .56], [-1.42, 1.2, .56]], ancho: .36, cara: [-.2, .8, -.5], nace: .45, sem: 5, s0: sc, k0: 1.4, k1: 11 });
  raja(M, { puntos: [[-.4, 3.46, -.2], [-.68, 3.6, -.2], [-.98, 3.72, -.1], [-1.2, 3.98, .0]], ancho: .27, cara: [.5, -.2, -.8], nace: .54, sem: 8, s0: sc + 1.8, k0: 1.6, k1: 14, n: 60 });
  marca('corteza');

  // ── Cactácea ──
  const sk = cac.savia(1);
  cladodio(M, [[1.14, 1.55, .22], [1.5, 1.92, .4], [2.02, 2.2, .46]], { W: .43, festones: 5, a0: .28, tw: .3, s: sk, sem: .1 });
  cladodio(M, [[1.98, 2.18, .46], [2.5, 2.5, .36], [3.08, 2.44, .3], [3.42, 2.06, .34]], { W: .41, festones: 6, a0: .2, tw: -.45, s: sk + 1, sem: .3 });
  cladodio(M, [[1.5, 1.86, .44], [1.78, 1.5, .84], [2.0, 1.12, .98]], { W: .33, festones: 4, a0: -.3, tw: .4, s: sk + .5, sem: .5 });
  cladodio(M, [[2.3, 2.38, .38], [2.46, 2.86, .22], [2.36, 3.42, .12], [2.44, 3.8, .1]], { W: .27, festones: 6, a0: .1, tw: .6, s: sk + 1.4, sem: .7, joven: 1 });
  const cuelga = (p, d, R, o) => { const n = V.n(d); M.con(p, M.tau(o.s) + .13, () => { ramita(M, [V.r(p, V.k(n, .06)), V.s(p, V.k(n, .05))], .07, .1, { parte: P.CACTACEA, s: o.s, e: 0, nv: 6, nu: 14 }); pitahaya(M, V.s(p, V.k(n, R * 1.2)), n, R, o); }); };
  cuelga([3.45, 1.99, .35], [.16, -1, .1], .46, { s: sk + 2.6, sem: 1.2 }); cuelga([2.03, 1.04, 1.0], [.06, -1, .08], .43, { s: sk + 1.5, sem: 2.3, media: true, cara: [-.12, .06, 1] });
  for (let i = 0; i < 7; i++) { const y = 1.7 + r() * .5, x = 1.3 + r() * .6, q = [x, y, .2]; M.tarde(.05 + (x - 1.3) * .06, () => ramita(M, [q, V.s(q, [-.25 - r() * .2, -.05 + r() * .1, -.05]), V.s(q, [-.5 - r() * .3, -.2 - r() * .3, .1 * r()]), V.s(q, [-.62 - r() * .3, -.5 - r() * .4, .1])], .016, .004, { parte: P.CACTACEA, s: sk, e: .7, nu: 5 })); }
  marca('cactacea');

  // ── Baya ──
  const rama = (R, f) => { const v = mez(R.t0, 1, f), F = R.C.en(v); return { ...F, r: R.R(v), s: R.savia(v) }; };
  for (const [f, dx, l, n, corte, sem] of [[.42, -.05, .95, 9, -1, 1], [.68, -.12, 1.15, 11, 4, 2], [.97, -.22, .9, 9, -1, 3]]) { const F = rama(bay, f), o = V.s(F.p, [0, -F.r * .5, .02]); racimo(M, o, [[o[0] + dx * .7, o[1] - l * .32, o[2] + .16], [o[0] + dx, o[1] - l * .7, o[2] + .2], [o[0] + dx * .9, o[1] - l, o[2] + .16]], { n, R: .205, s: F.s, sem, corte }); }
  marca('baya');

  // ── Fruto ──
  for (const [f, n, corte, sem, largo] of [[.34, 3, -1, 1, .92], [.62, 3, 1, 2, 1.06], [.9, 2, -1, 3, .84]]) { const F = rama(fru, f); manojo(M, V.s(F.p, [0, -F.r * .7, F.r * .4]), [.05, -1, .35], { n, corte, sem, largo, s: F.s, R: .335 }); }
  marca('fruto');

  // ── Hoja: pares opuestos y cruzados, como en la menta ──
  const par = (R, f, L, giro, o = {}) => {
    const F = rama(R, f); for (const sg of [1, -1]) {
      const h = V.s(V.k(F.n, Math.cos(giro) * sg), V.k(F.b, Math.sin(giro) * sg)), d = V.n(V.s(V.k(h, 1), V.s(V.k(F.t, o.sube ?? .38), [0, 0, .12])));
      hoja(M, V.s(F.p, V.k(h, F.r * .75)), d, { L: L * (.94 + r() * .12), W: o.W ?? .27, cara: V.n(V.s(V.k(F.t, .75), V.s([0, .25, .75], V.k(h, -.15)))), caida: .75 + r() * .5, alza: .2 + r() * .2, giro: (r() - .5) * .7, sem: r(), s: F.s, dientes: o.dientes ?? 12, nu: o.nu ?? 40 });
    }
  };
  [[.24, 1.62, 1.35], [.42, 1.5, .0], [.58, 1.32, 1.5], [.72, 1.1, .15], [.84, .8, 1.4], [.92, .54, .1], [.975, .34, 1.5]].forEach(([f, L, g], i) => par(hoj, f, L, g, { W: .3, dientes: i < 4 ? 13 : 9, nu: i < 4 ? 46 : 28, sube: .3 + i * .1 }));
  const punta = hoj.C.en(1); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; hoja(M, punta.p, V.n(V.s(punta.t, V.s(V.k(punta.n, Math.cos(a) * .5), V.k(punta.b, Math.sin(a) * .5)))), { L: .26, W: .26, cara: punta.t, caida: -.5, alza: -.1, sem: r(), s: hoj.savia(1), dientes: 7, nu: 20 }); }
  par(flo, .14, 1.3, .2, { sube: .25, W: .29 }); par(flo, .33, 1.12, 1.45, { sube: .3, W: .28 });
  const sola = (R, f, L, d, cara, o = {}) => { const F = rama(R, f); hoja(M, F.p, d, { L, W: .28, cara, caida: .9 + r() * .3, alza: .3, giro: (r() - .5) * .8, sem: r(), s: F.s, dientes: 10, nu: 34, ...o }); };
  sola(fru, .22, .95, [.35, 1, .35], [-.2, .2, 1]); sola(fru, .42, 1.05, [.75, .75, .5], [-.5, .5, .8]); sola(fru, .55, .9, [.15, 1, -.1], [.4, .1, 1]); sola(fru, .74, .95, [.9, .55, .45], [-.3, .7, .7]); sola(fru, .84, .8, [.3, 1, .1], [.2, 0, 1]); sola(fru, 1, .85, [1, .45, .2], [-.3, .7, .7]); sola(fru, .99, .6, [.5, 1, .3], [-.6, .3, .8], { nu: 26 });
  sola(bay, .3, .78, [-.35, 1, .4], [.3, .2, 1]); sola(bay, .45, .72, [-.8, .8, .1], [.5, .5, .8]); sola(bay, .56, .8, [-.15, 1, .25], [-.2, .1, 1]); sola(bay, .7, .72, [-.75, .8, .4], [.4, .6, .7]); sola(bay, .82, .66, [-.2, 1, .2], [-.3, .2, 1]); sola(bay, .94, .7, [-1, .55, .3], [.3, .8, .6]); sola(bay, 1, .62, [-1, -.05, .3], [.1, .8, .6]); sola(bay, .16, .6, [-.6, .3, .9], [.2, .9, .4]);
  marca('hoja');

  // ── Flor ──
  const abre = (f, c, cara, E, sem, arriba) => { const F = rama(flo, f), z = V.n(cara), fin = V.r(c, V.k(z, .02)), a = V.m(F.p, c, .4); ramita(M, [F.p, V.s(a, [0, -.06, -.08]), V.r(fin, V.k(z, .26 * E)), fin], .03, .05 * E, { parte: P.FLOR, s: F.s, e: -.6, nu: 12, nv: 26, bulto: .008 }); M.con(F.p, M.tau(F.s) + .06, () => bractea(M, V.r(F.p, [0, .03, 0]), V.n(V.s(V.r(c, F.p), [0, -.1, .2])), .24, .09, { s: F.s, sem, cara: [0, 1, .3] })); M.con(fin, M.tau(F.s) + .19 + sem * .025, () => flor(M, c, z, { E, s: F.s + .8, sem, arriba })); };
  abre(.5, [-.62, 6.02, .62], [-.8, -.12, .68], 1.22, 1, [-.1, 1, .1]); abre(.6, [1.02, 5.98, .7], [.78, -.2, .7], 1.18, 2, [.12, 1, .1]); abre(.74, [.12, 6.98, .62], [-.22, .02, .95], 1.12, 3, [.05, 1, 0]);
  [[.8, [.75, .1, .35], .62, .085], [.86, [-.45, .8, .3], .54, .076], [.9, [.85, .42, .1], .48, .068], [.94, [-.05, 1, .3], .4, .058], [.97, [.9, .6, .3], .32, .05], [1, [.55, 1, .05], .26, .042], [1, [.2, 1, .3], .2, .034]].forEach(([f, d, L, R], i) => { const F = rama(flo, f), n = V.n(d), p = V.s(F.p, V.k(n, .16 + .1 * (1 - f) * 4)); ramita(M, [F.p, V.s(V.m(F.p, p, .5), [0, -.02, .01]), p], .018, .026, { parte: P.FLOR, s: F.s, e: -.6, nv: 8 }); M.con(p, M.tau(F.s) + .12, () => boton(M, V.r(p, V.k(n, .02)), n, L, R, { s: F.s + .2, sem: r() })); M.con(F.p, M.tau(F.s) + .06, () => bractea(M, F.p, V.n(V.s(n, [0, .2, .2])), .15, .05, { s: F.s, sem: r() })); });
  marca('flor');

  const grupos = []; { let a = 0; for (const [n] of Object.values(tramos)) { const s = new Set(); let nace = 9, fin = -9; const lo = [9, 9, 9], hi = [-9, -9, -9];
    for (let k = a; k < n; k++) { const q = M.i[k]; if (k % 3 === 0) s.add(M.v[q * 16 + 10]); const b = M.c[q * 4 + 3]; if (b < nace) nace = b; if (b > fin) fin = b; for (let j = 0; j < 3; j++) { const x = M.v[q * 16 + j]; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } }
    const c = V.m(lo, hi, .5); grupos.push({ i: a, n: n - a, tipos: [...s], nace, fin, c, r: V.l(V.r(hi, lo)) / 2 }); a = n; } }
  // El brote cabe en enteros de 16 bits: posición sobre 8.5 y momento sobre 2.
  const brote = new Int16Array(M.nv * 4); for (let k = 0; k < M.nv * 4; k++) brote[k] = Math.round(M.c[k] / (k % 4 === 3 ? 2 : 8.5) * 32767);
  const tri = {}; let ant = 0, tt = t0; for (const [k, [n, t]] of Object.entries(tramos)) { tri[k] = [(n - ant) / 3, Math.round(t - tt)]; ant = n; tt = t; }
  // Por dónde pasa cada rama y qué tan gordo es el cormo a cada altura: por ahí trepa el hilo de la savia.
  const via = R => Array.from({ length: 64 }, (_, i) => { const v = mez(Math.max(.02, R.t0 - .02), .985, i / 63), p = R.C.en(v).p; return [p[0], p[1], p[2], R.R(v)]; }), gordo = Array(24).fill(.05); for (let k = 0; k < tramos.raiz[0]; k += 7) { const q = M.i[k] * 16; if (M.v[q + 10] > 1) continue; const j = Math.round((-M.v[q + 1] - .1) / .1); if (j >= 0 && j < 24) gordo[j] = Math.max(gordo[j], Math.hypot(M.v[q], M.v[q + 2])); }
  const vias = { cormo: gordo, cactacea: via(cac), baya: via(bay), flor: via(flo), fruto: via(fru), hoja: via(hoj) };
  // Centro de cada parte, para el rótulo y el acercamiento.
  const vistas = {
    raiz: { c: [0, -1.35, 0], r: 2.0, ancla: [-.45, -1.05, .7] }, tallo: { c: [-.1, .85, .2], r: 1.25, ancla: [-.88, .82, .7] }, corteza: { c: [.0, 2.65, .3], r: 1.45, ancla: [1.02, 2.62, 1.0] },
    cactacea: { c: [2.45, 1.75, .5], r: 1.85, ancla: [3.62, 1.35, .7] }, baya: { c: [-2.3, 2.55, .5], r: 1.4, ancla: [-2.5, 2.35, .6] }, fruto: { c: [2.1, 4.35, .3], r: 1.45, ancla: [3.22, 3.72, .4] },
    hoja: { c: [-1.3, 5.0, .4], r: 1.75, ancla: [-1.62, 4.72, .6] }, flor: { c: [.3, 6.5, .6], r: 1.55, ancla: [1.5, 6.3, .8] },
  };
  return { v: M.v.slice(0, M.nv * 16), i: M.i.slice(0, M.ni), brote, sueltos: M.sueltos, nv: M.nv, ni: M.ni, tri, grupos, ms: Math.round(performance.now() - t0), vistas, vias };
}
