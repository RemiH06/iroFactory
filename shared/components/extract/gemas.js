// Las gemas que Nuna pulió para cada hermano, talladas en la figura que les dio Eon. La mesa mira hacia +z y la
// cintura está en z = 0. Cada talla sale de la envolvente convexa de sus anillos, así que toda faceta es plana; sus
// planos viajan al shader, que sigue la luz por dentro (`gema-piel.js`).
import { TAU, V, azar } from './malla.js';
import { FIGURAS, convexo, cara, poligono } from './cuerpos.js';
import { C } from './cosmos-tipos.js';

const anillo = (F, k, z) => F.map(([x, y]) => [x * k, y * k, z]), medios = F => F.map((p, i) => { const q = F[(i + 1) % F.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
// Brillante: cintura, corona con facetas de estrella y de cometa, mesa, y pabellón hasta la culata.
const brillante = F => { const n = F.length, m = medios(F); return [...anillo(F, 1, .035), ...anillo(F, 1, -.035), ...anillo(m, n < 5 ? .90 : .88, .19), ...(n < 7 ? anillo(F, .52, .36) : []), ...anillo(m, .62, .36), ...anillo(F, .70, -.30), ...anillo(m, .46, -.50), [0, 0, -.80]]; };
// Escalonada: los mismos lados, cada vez más chicos.
const escalonada = F => [[1, -.04], [1, .05], [.85, .21], [.62, .33], [.80, -.27], [.50, -.52], [.16, -.70]].flatMap(([k, z]) => anillo(F, k, z));
const redonda = [...anillo(poligono(16, 1.02), 1, .035), ...anillo(poligono(16, 1.02), 1, -.035), ...anillo(poligono(8, .86, TAU / 16), 1, .19), ...anillo(poligono(8, .60), 1, .36), ...anillo(poligono(8, .50, TAU / 16), 1, -.42), [0, 0, -.80]];
const bruta = (() => { const r = azar(1313), P = []; while (P.length < 34) { const v = V.n([r() - .5, r() - .5, r() - .5]); P.push([v[0] * .80, v[1] * (1.02 + .1 * r()), v[2] * .72]); } return P; })();
const esquinada = [[-.56, .84], [.56, .84], [.84, .56], [.84, -.56], [.56, -.84], [-.56, -.84], [-.84, -.56], [-.84, .56]], F = k => FIGURAS[k - 1];
const TALLAS = { 1: redonda, 2: brillante(poligono(5, 1.14)), 3: brillante(F(3)), 4: brillante(F(4)), 6: escalonada(F(6)), 7: brillante(F(7)), 8: brillante(F(8)), 9: brillante(F(9)), 10: escalonada(esquinada), 11: escalonada(F(11).map(([x, y]) => [x * .92, y * .96])), 12: escalonada(F(12)), 13: bruta };

const plano = P => { const n = V.n(V.x(V.r(P[1], P[0]), V.r(P[2], P[0]))), d = V.p(n, P[0]); return d < 0 ? [-n[0], -n[1], -n[2], -d] : [...n, d]; };
// Las caras quedan orientadas hacia afuera.
// `cara` da la vuelta al contorno, así que se le pasa al revés para que la faceta mire hacia afuera.
const facetas = (M, caras, m) => caras.forEach((P, i) => { const c = V.k(P.reduce((a, b) => V.s(a, b)), 1 / P.length), n = P.reduce((s, p, j) => V.s(s, V.x(p, P[(j + 1) % P.length])), [0, 0, 0]); cara(M, V.p(n, c) > 0 ? [...P].reverse() : P, m, { s: i }); });

function estrella(M, m) { // cóncava: se talla por mitades, cada punta con su arista
  const E = F(2), z = .05, A = E.map(p => [...p, z]), B = E.map(p => [...p, -z]), T = E.map(([x, y], i) => [x * (i % 2 ? .62 : .48), y * (i % 2 ? .62 : .48), .34]), L = [T];
  for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; L.push([A[i], A[j], T[j]], [A[i], T[j], T[i]], [B[i], [0, 0, -.72], B[j]], [A[i], B[i], B[j], A[j]]); }
  facetas(M, L, m);
}
function bismuto(M, m) { // cristal en tolva: escalones pentagonales que bajan hacia el centro, cada uno con su óxido
  const n = 7, a = k => .98 - k * .128, z = k => .30 - k * .105, P = (r, h) => poligono(5, 1.06 * r, .5 * (1 - r)).map(([x, y]) => [x, y, h]);
  for (let k = 0; k < n; k++) { const e = k / n, A = P(a(k), z(k)), B = P(a(k) - .075, z(k)), D = P(a(k) - .075, z(k + 1)), H = P(a(k + 1), z(k + 1)); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; cara(M, [A[j], A[i], B[i], B[j]], m, { e: 1 + e }); cara(M, [B[j], B[i], D[i], D[j]], m, { e: 1.06 + e }); cara(M, [D[j], D[i], H[i], H[j]], m, { e: 1.1 + e }); } }
  cara(M, P(a(n), z(n)), m, { e: 2 }); let sup = P(a(0), z(0));
  for (let k = 0; k < 5; k++) { const b = P(a(0) * (1 - .10 * k), z(0) - .10 - .15 * k), t = P(a(0) * (1 - .10 * (k + 1)), z(0) - .10 - .15 * k); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; cara(M, [sup[i], sup[j], b[j], b[i]], m, { e: 1 + k * .13 }); cara(M, [b[i], b[j], t[j], t[i]], m, { e: 1.05 + k * .13 }); } sup = t; }
  cara(M, sup, m, { e: 1.7 });
}

// Dibuja la gema k y devuelve sus planos (normal y distancia, de cuatro en cuatro). La del bismuto es opaca y no lleva.
export function gema(M, k) {
  const m = { tipo: C.GEMA, parte: k, sem: 0 }; if (k === 5) { bismuto(M, { ...m, sem: 1 }); return []; }
  const P = TALLAS[k], L = convexo(P).map(f => f.map(i => P[i])); if (k === 2) estrella(M, m); else facetas(M, L, m);
  const pl = L.map(plano).filter(p => k === 13 || Math.abs(p[2]) > .06); if (pl.length > 80) throw new Error(`la gema ${k} tiene ${pl.length} planos`); return pl.flat();   // la cintura es tan delgada que no hace falta seguirla
}
