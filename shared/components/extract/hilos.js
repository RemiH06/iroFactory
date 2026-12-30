// La savia que sube: un hilo que da vueltas al tronco y se va por cada rama hasta su órgano, con gotas ensartadas. Son nueve
// piezas (el tronco y ocho ramales). `s` es lo que se ha recorrido dentro de cada una, para que brote en orden y en los dos sentidos.
import { V, TAU, sua, mez } from './malla.js';
import { hilo, esfera } from './cuerpos.js';
import { C } from './cosmos-tipos.js';

const ORGANOS = ['raiz', 'tallo', 'flor', 'baya', 'corteza', 'cactacea', 'fruto', 'hoja'], Y0 = -.42, Y1 = 3.70, eje = y => [.1 * Math.sin(y * 1.35 + .3), y, .04 * Math.sin(y * 1.1)];
const fase = y => 1.15 + (y - Y0) * 4.35, abre = y => mez(.60, .56, sua(.2, 1.4, y)) + .10 * sua(1.5, 1.9, y) * sua(3.75, 3.3, y);
const enTronco = (y, r = abre(y)) => { const c = eje(y), a = fase(y); return [c[0] + Math.sin(a) * r, y, c[2] + Math.cos(a) * r]; };
const NUDO = { raiz: -.32, tallo: .55, cactacea: .98, corteza: 2.35, baya: 2.42, flor: 3.62, fruto: 3.58, hoja: 3.55 };   // a qué altura del tronco sale cada ramal

export function hilos(M, tramo, vias) {
  const m = { tipo: C.SAVIA, parte: 15 }, largos = [];
  const pieza = (k, P, r, n) => tramo('hilo', k, () => {
    const n0 = M.nv, K = hilo(M, P, v => r * (1 + .14 * Math.sin(v * P.length * 5)), m, { nu: 9, n }); for (let i = n0; i < M.nv; i++) M.v[i * 16 + 14] = M.v[i * 16 + 9] * K.largo;
    for (let d = .16; d < K.largo - .05; d += .42 + .12 * Math.sin(d * 7)) { const q = K.en(d / K.largo), R = r * (1.50 + .32 * Math.sin(d * 11)), a = M.nv; M.con(q.p, 0, () => esfera(M, V.s(q.p, V.k(q.n, r * .5)), R, { ...m, sem: 1 }, { nu: 12, nv: 8 })); for (let i = a; i < M.nv; i++) M.v[i * 16 + 14] = d; }
    largos[k] = K.largo; });
  pieza(0, Array.from({ length: 60 }, (_, i) => enTronco(mez(Y0, Y1, i / 59))), .054, 420);
  // Un ramal: del hilo del tronco a la rama, y por ella en espiral, siempre por afuera.
  const porRama = (yn, R, vueltas) => { const P = [enTronco(yn)], n = R.length; R.forEach((p, i) => { if (i < 5) return; const t = V.n(V.r(R[Math.min(n - 1, i + 1)], R[i - 1])), z = V.n(V.r([0, 0, 1], V.k(t, t[2]))), x = V.x(t, z), g = -.5 + i / (n - 1) * TAU * vueltas, q = p[3] * 1.12 + .030; P.push(V.s(p, V.k(V.s(V.k(z, Math.cos(g)), V.k(x, Math.sin(g))), q))); }); return P; };
  const aro = (y0, y1, v, r) => Array.from({ length: 40 }, (_, i) => { const u = i / 39, y = mez(y0, y1, u), a = fase(y0) + u * TAU * v, c = eje(y), R = mez(abre(y0), r, sua(0, .2, u)); return [c[0] + Math.sin(a) * R, y, c[2] + Math.cos(a) * R]; });
  const cormo = Array.from({ length: 56 }, (_, i) => { const u = i / 55, y = mez(NUDO.raiz, -1.95, u), a = fase(NUDO.raiz) - u * TAU * 1.9, f = vias.cormo, k = Math.min(f.length - 1.001, Math.max(0, (-y - .1) / .1)), j = Math.floor(k), R = mez(abre(NUDO.raiz), mez(f[j], f[j + 1], k - j) + .045, sua(0, .12, u)); return [Math.sin(a) * R, y, Math.cos(a) * R]; });
  const P = {
    raiz: cormo, tallo: aro(NUDO.tallo, .92, 1.6, .70), corteza: aro(NUDO.corteza, 2.98, 1.7, .78), baya: porRama(NUDO.baya, vias.baya, 3.2), flor: porRama(NUDO.flor, vias.flor, 4), fruto: porRama(NUDO.fruto, vias.fruto, 3.4), hoja: porRama(NUDO.hoja, vias.hoja, 3.4),
    cactacea: [...porRama(NUDO.cactacea, vias.cactacea, .6), [1.42, 1.86, .62], [1.76, 2.10, .74], [2.10, 2.32, .72], [2.5, 2.56, .64], [2.9, 2.58, .60], [3.24, 2.34, .58], [3.42, 2.05, .56]],
  };
  ORGANOS.forEach((k, i) => pieza(i + 1, P[k], .047, 200));
  // Cuánto se ha recorrido en el tronco al llegar a cada nudo.
  const A = [0], N = 400; for (let i = 1, a = enTronco(Y0); i <= N; i++) { const b = enTronco(mez(Y0, Y1, i / N)); A.push(A[i - 1] + V.l(V.r(b, a))); a = b; }
  return { largos, nudos: ORGANOS.map(k => A[Math.round((NUDO[k] - Y0) / (Y1 - Y0) * N)] / A[N] * largos[0]) };
}
