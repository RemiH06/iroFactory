// balam · los arreos: lo que visten las figuras, con la gramática del códice. Los puños y las
// espinilleras con su muesca, su círculo y sus puntos salen de la lámina 60; las bandas con
// filo, las cuentas con su gancho y las puntas que se abren en trapecio, de las 46, 50 y 60.
//
//   grupo(P, [[contorno, pigmento, det]])   varias piezas con un solo contorno
//   puntos(P, linea)                        la línea de puntos que baja por la piel
//   manguito(P, miembro, a, b, pigmento)    puño o espinillera de tela con muesca
//   colgante(P, marco, l, w, pigmentos)     una punta de ceñidor con sus bandas
import { ovalo, curva, T, loc, mez, dist } from './cuerpo.js';

export const G = .6; // grueso del contorno, en unidades de cuerpo (la figura mide unas 100)
// un grupo comparte contorno: primero la tinta de todos, encima el pigmento
export const grupo = (P, L, g = G, s = 0) => { L.forEach(([c], i) => P.tinta(c, { g: g * 2, cerrada: true, s: s + i })); L.forEach(([c, pig, det, orilla]) => P.agua(c, pig, { det, orilla })); };
export const linea = (P, pts, g = .5, s = 0, o = {}) => P.tinta(pts, { g, s, ini: .3, fin: .7, ...o });
export const mancha = (P, c, pig = 'negro') => { P.plano(c, pig, .9); };

export function puntos(P, L, { r = .3, paso = 1.2, c = 'tinta', s = 0 } = {}) { let q = 0, k = 0; for (let i = 1; i < L.length; i++) { const d = dist(L[i], L[i - 1]); q += d; if (q >= paso) { q = 0; P.punto(L[i], r * (1 + .28 * Math.sin(k * 2.3 + s)), c, k++ + s); } } }
// la cuenta de los collares: un disco apenas chueco con un gancho adentro
export function cuenta(P, c, r, pig = 'papel', s = 0) { const o = ovalo(c, r * (1 + .06 * Math.sin(s * 3)), r * (1 - .05 * Math.sin(s * 5)), s, 30); P.tinta(o, { g: G * 1.7, cerrada: true, s }); P.agua(o, pig, { orilla: .3, sombra: false }); const a = s * 1.7 + 2.2; linea(P, Array.from({ length: 9 }, (_, i) => { const t = a + i * .42, k = r * (.62 - i * .035); return [c[0] + Math.cos(t) * k, c[1] + Math.sin(t) * k]; }), .38, s); }
// un disco con sus anillos: orejeras, pectorales, ruedas del ceñidor
export function disco(P, c, r, [fuera, dentro = 'papel', ojo = 'tinta'], s = 0) { const o = ovalo(c, r, r * .97, s, 34); P.tinta(o, { g: G * 2, cerrada: true, s }); P.agua(o, fuera); const i = ovalo([c[0] + r * .04, c[1] + r * .05], r * .52, r * .5, s, 26); P.tinta(i, { g: .9, cerrada: true, s: s + 2 }); P.agua(i, dentro, { orilla: 0 }); P.punto([c[0] + r * .05, c[1] + r * .04], r * .17, ojo, s); }

/* ── lo que va sobre brazos y piernas: t a lo largo, v a lo ancho (1 es adelante) ── */
export const cruza = (M, t, mas = .5, comba = .012) => curva([-1, -.5, 0, .5, 1].map(v => M.en(t + comba * (1 - v * v), v, mas)), false, .5);
export function fajita(P, M, a, b, pig, { mas = .45, s = 0 } = {}) { const c = curva([...M.tramo(a, b, mas, 3).map(p => p)], true, .7); P.tinta(c, { g: G * 1.7, cerrada: true, s }); P.agua(c, pig, { orilla: .3 }); }
export function bandas(P, M, L, o = {}) { L.forEach(([a, b, pig], i) => fajita(P, M, a, b, pig, { ...o, s: i * 3 + 1 })); }
// el puño: la orilla de arriba hace una muesca en gancho, adentro un círculo y tres puntos
export function manguito(P, M, a, b, pig, { mas = .5, s = 0, det = null, filo = 'rojo' } = {}) {
  const d = b - a, e = (t, v) => M.en(a + d * t, v, mas), alto = [[0, 1], [-.02, .56], [.16, .5], [.32, .3], [.3, .02], [.13, -.02], [.05, -.22], [.02, -.6], [0, -1]].map(([t, v]) => e(t, v)), lado = [], otro = []; for (let i = 0; i <= 6; i++) { lado.push(e(i / 6, -1)); otro.push(e(1 - i / 6, 1)); }
  const c = [...curva(alto, false, .5), ...curva(lado, false, .7), ...curva(otro, false, .7)]; P.tinta(c, { g: G * 1.7, cerrada: true, s }); P.agua(c, pig, { det: () => { det?.(); if (filo) P.agua(curva([e(.8, -1.2), e(.8, 1.2), e(1.05, 1.2), e(1.05, -1.2)].map(p => [...p, 1]), true), filo, { orilla: 0 }); } });
  linea(P, cruza({ en: (t, v, m) => M.en(t, v, m) }, a + d * .8, mas), .5, s + 1); if (det) return; const o = e(.52, .1), r = Math.min(1.05, dist(e(.5, -1), e(.5, 1)) * .16); P.tinta(ovalo(o, r, r * 1.25, M.an), { g: .5, cerrada: true, s }); for (let i = 0; i < 3; i++) P.punto(e(.64 + i * .05, .02 - i * .06), .24, 'tinta', i);
}
// las cuentas que amarran la rodilla o la muñeca
export function sarta(P, M, t, n, pigs, { r = 1.25, mas = .5 } = {}) { for (let i = 0; i < n; i++) { const v = -.86 + 1.72 * i / (n - 1); cuenta(P, M.en(t + .014 * (1 - v * v), v, mas), r, pigs[i % pigs.length], i + t * 3); } }

/* ── puntas y nudos ── */
export function colgante(P, g, l, w, pigs, s = 0) {
  const an = u => w * (u < .45 ? .42 + u * .1 : .46 + (u - .45) * 1), lado = m => [0, .25, .5, .75, 1].map(u => g([l * u, m * an(u)])), c = [...curva(lado(-1), false, .7), ...curva([g([l, -an(1)]), g([l * 1.05, -w * .4]), g([l * 1.01, 0]), g([l * 1.06, w * .45]), g([l, an(1)])], false, .5), ...curva(lado(1).reverse(), false, .7)];
  const tr = (a, b) => [g([l * a, -w * 1.4]), g([l * b, -w * 1.4]), g([l * b, w * 1.4]), g([l * a, w * 1.4])], ry = (u, e = 0) => [g([l * u, -an(u) * .96]), g([l * u + e, 0]), g([l * u, an(u) * .96])];
  grupo(P, [[c, 'papel', () => { P.agua(tr(.5, .66), pigs[0], { orilla: 0 }); P.agua(tr(.66, .74), pigs[1], { orilla: 0 }); if (pigs[2]) P.agua(tr(.9, 1.1), pigs[2], { orilla: 0 }); }]], G * .9, s); for (const [i, u] of [.5, .66, .74].entries()) linea(P, ry(u, .3), .42, s + i); linea(P, [g([l * .08, 0]), g([l * .28, w * .06]), g([l * .46, 0])], .36, s);
}
export function nudo(P, g, r, pig, s = 0) { for (const [x, y, a, b] of [[-.95, -.1, .95, .8], [.95, .05, .95, .84]]) { const c = curva([[x - a, y], [x - a * .5, y - b], [x + a * .5, y - b * .9], [x + a, y], [x + a * .4, y + b], [x - a * .6, y + b * .9]].map(q => g([q[0] * r, q[1] * r])), true, .4); P.tinta(c, { g: G * 1.7, cerrada: true, s: s + x }); P.agua(c, pig, { orilla: .3 }); linea(P, curva([[x - a * .5, y + .2], [x, y - .25], [x + a * .5, y + .1]].map(q => g([q[0] * r, q[1] * r])), false, .4), .36, s); } cuenta(P, g([0, 0]), r * .62, 'papel', s); }
// la pluma de la lámina 60: angosta abajo, redonda arriba, con el centro oscuro abierto en U
export function pluma(P, f, o, an, l, w, pig, s = 0, punta = null) {
  const g = loc(o, an), c = f([[0, -w * .36], [l * .4, -w * .5], [l * .74, -w * .98], [l * .95, -w * .66], [l * 1.02, 0], [l * .95, w * .66], [l * .74, w * .98], [l * .4, w * .5], [0, w * .36]].map(g), 1), u = f([[l * .6, -w * .3], [l * .74, -w * .55], [l * .87, -w * .34], [l * .9, 0], [l * .86, w * .36], [l * .74, w * .55], [l * .62, w * .3]].map(g));
  grupo(P, [[c, 'papel', () => { P.agua(f([[-l * .1, -w * 2], [l * .5, -w * 2], [l * .5, w * 2], [-l * .1, w * 2]].map(g), 1), pig, { orilla: 0 }); }]], G * .85, s); P.tinta(u, { g: w * .42, s, c: punta || 'negro', a: .85, ini: .2, fin: .3 }); linea(P, f([[l * .04, 0], [l * .4, w * .05], [l * .72, 0]].map(g)), .36, s);
}
// una voluta que termina en gancho
export const voluta = (P, pts, g, pig, s = 0) => { P.tinta(pts, { g: g + G * 1.9, s, ini: .1, fin: .2, tiembla: .5 }); P.tinta(pts, { g, s, c: pig, ini: .1, fin: .2, tiembla: .5 }); };
