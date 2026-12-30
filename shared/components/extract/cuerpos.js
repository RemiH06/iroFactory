// Sólidos para la cosmogonía. Cada cara plana lleva su propio id: la estampa entinta donde cambia el id, así que
// las aristas se dibujan solas. Todo se arma en coordenadas de un marco (`base`), con la misma Malla que la planta.
import { TAU, V, base, en, curva, mez, ruido } from './malla.js';

export const MARCO = base([0, 0, 0], [0, 1, 0]);
export const marco = (o, d = [0, 1, 0], cara = [0, 0, 1], f = null) => { const b = base(o, d, cara); return f ? { o: en(f, ...o), x: V.r(en(f, ...b.x), f.o), y: V.r(en(f, ...b.y), f.o), z: V.r(en(f, ...b.z), f.o) } : b; };
export const poligono = (n, r = 1, a0 = 0) => Array.from({ length: n }, (_, k) => { const a = a0 + k / n * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; });   // la primera punta queda arriba

// Los meses que repartió Seshat, en el orden de sus hermanos.
export const MESES = ['Prembre', 'Secembre', 'Tritembre', 'Cuartubre', 'Pentubre', 'Hexubre', 'Heptubre', 'Octubre', 'Novembre', 'Decembre', 'Undembre', 'Dodembre'];
// Las figuras de las deidades, en el orden de los instantes: son la planta de su pilar y el signo de la carátula.
export const FIGURAS = [
  poligono(40), Array.from({ length: 10 }, (_, k) => { const a = k / 10 * TAU, r = k % 2 ? .46 : 1.12; return [Math.sin(a) * r, Math.cos(a) * r]; }), poligono(3, 1.16), [[0, 1.14], [.72, 0], [0, -1.14], [-.72, 0]], poligono(5, 1.06), poligono(6, 1.03),
  poligono(7, 1.02), poligono(8, 1.02, TAU / 16), poligono(9), poligono(4, 1.16, TAU / 8), [[-.52, .68], [1.16, .68], [.52, -.68], [-1.16, -.68]], poligono(12),
];

// Nube de buril: tres pisos de borlas sobre una base plana. Todas llevan el mismo id para que la prensa no contornee cada bola; el volumen lo hace el rayado.
const BORLAS = [[-1.10, .10, .26], [-.62, .16, .38], [-.05, .18, .44], [.52, .16, .40], [1.06, .09, .27], [-.80, .34, .24], [-.36, .52, .34], [.22, .56, .36], [.70, .36, .27], [-.08, .82, .25], [.40, .80, .19]];
export function nube(M, [X, Y, Z], s, m, R) {
  const id = M.nueva(), a = R() * 40, gira = R() < .5 ? -1 : 1; for (const [x, y, q] of BORLAS) { const c = [x * gira + (R() - .5) * .10, y + (R() - .5) * .06, (R() - .5) * .45 * (1.1 - y)], g = q * (.92 + .16 * R()); M.rejilla(16, 11, (u, v, o) => { const w = u * TAU, h = v * Math.PI, S = Math.sin(h), n = [Math.sin(w) * S, -Math.cos(h), Math.cos(w) * S], k = g * (1 + .16 * ruido(n[0] * 2.6 + a + x * 9, n[1] * 2.6 + y * 7, n[2] * 2.6) + .07 * ruido(n[0] * 6 + a, n[1] * 6 + x * 5, n[2] * 6)), B = c[1] + n[1] * k * .92, pi = -.02 + .035 * Math.sin((c[0] + n[0] * k) * 6 + a); o.p = [X + (c[0] + n[0] * k * 1.12) * s, Y + (B < pi ? pi + (B - pi) * .16 : B) * s, Z + (c[2] + n[2] * k) * s]; o.uv = [w * g * s, h * g * s]; o.q = [u, v]; o.e = m.e; }, { ...m, id }, { cierra: true }); }
}
// Cara plana en abanico desde su centro (o desde `c`). `v` del rayado corre por la cara, en unidades del mundo.
export function cara(M, P, m, { c = null, s = 0, e = 0, id = null } = {}) {
  const n = P.length, o = c || V.k(P.reduce((a, b) => V.s(a, b)), 1 / n), x = V.n(V.r(P[1], P[0])), nn = V.n(V.x(x, V.r(P[P.length > 3 ? 3 : 2], P[0]))), y = V.x(nn, x);
  M.rejilla(n, 1, (u, v, k) => { const p = v < .5 ? o : P[Math.round(u * n) % n], d = V.r(p, o); k.p = p; k.uv = [V.p(d, x), V.p(d, y)]; k.q = [u, v]; k.s = s; k.e = e; }, { ...m, id: id ?? M.nueva() }, { cierra: true });
}
// Caras de un sólido convexo a partir de sus vértices: se prueba cada plano y se ordena cada cara por ángulo.
export function convexo(P) {
  const n = P.length, C = [], ya = new Set();
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let N = V.x(V.r(P[j], P[i]), V.r(P[k], P[i])); if (V.l(N) < 1e-6) continue; N = V.n(N); let d = V.p(N, P[i]); if (d < 0) { N = V.k(N, -1); d = -d; }
    const en = []; let fuera = false; for (let q = 0; q < n; q++) { const h = V.p(N, P[q]) - d; if (h > 1e-5) { fuera = true; break; } if (h > -1e-5) en.push(q); } if (fuera) continue; const l = en.join(); if (ya.has(l)) continue; ya.add(l);
    const c = V.k(en.reduce((a, q) => V.s(a, P[q]), [0, 0, 0]), 1 / en.length), x = V.n(V.r(P[en[0]], c)), y = V.x(N, x); C.push(en.map(q => { const v = V.r(P[q], c); return [Math.atan2(V.p(v, y), V.p(v, x)), q]; }).sort((a, b) => a[0] - b[0]).map(a => a[1])); }
  return C;
}
export const solido = (M, P, m, o = {}) => { for (const f of o.caras || convexo(P)) if (!o.solo || o.solo(f)) cara(M, f.map(q => P[q]), m, o); };
// Todas las permutaciones con signo de una terna: de ahí salen los vértices de los poliedros.
export const signos = ([a, b, c], ciclos = [[0, 1, 2]]) => { const r = new Map(); for (const p of ciclos) for (let k = 0; k < 8; k++) { const v = [a, b, c].map((x, i) => x * (k >> i & 1 ? -1 : 1)), q = p.map(i => v[i]); r.set(q.map(x => x.toFixed(4) || 0).join(), q); } return [...r.values()]; };
export const CICLOS = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], TODAS = [...CICLOS, [0, 2, 1], [2, 1, 0], [1, 0, 2]];

// Prisma: un polígono (x, z del marco) que sube de y0 a y1; `k` lo ensancha arriba y `tw` lo tuerce.
export function prisma(M, F, y0, y1, r, m, { f = MARCO, k = 1, tw = 0, tapas = true, s = 0, n = 1, liso = false } = {}) {
  const N = F.length, p = (i, v) => { const [x, z] = F[(i % N + N) % N], a = tw * v, c = Math.cos(a), q = Math.sin(a), R = r * mez(1, k, v); return en(f, (x * c - z * q) * R, mez(y0, y1, v), (x * q + z * c) * R); }, h = y1 - y0;
  if (liso) M.rejilla(N, n, (u, v, o) => { const i = Math.round(u * N); o.p = p(i, v); o.uv = [u * TAU * r, y0 + v * h]; o.q = [u, v]; o.s = s + v * h; }, { ...m, id: M.nueva() }, { cierra: true });
  else for (let i = 0; i < N; i++) { const l = Math.hypot(F[(i + 1) % N][0] - F[i][0], F[(i + 1) % N][1] - F[i][1]) * r; M.rejilla(1, n, (u, v, o) => { o.p = V.m(p(i, v), p(i + 1, v), u); o.uv = [u * l, y0 + v * h]; o.q = [u, v]; o.s = s + v * h; }, { ...m, id: M.nueva() }); }
  if (tapas) for (const v of [0, 1]) cara(M, F.map((_, i) => p(i, v)), m, { c: en(f, 0, mez(y0, y1, v), 0), s: s + v * h });
}
// Torno: un perfil [radio, altura] que gira. `gajos` lo acanala. Los tramos de `corta` empiezan pieza nueva (arista viva).
export function torno(M, perfil, m, { f = MARCO, nu = 36, gajos = 0, hondo = .06, nv = 5, corta = null, s = 0, e = 0, id = null } = {}) {
  const partes = []; let a = 0; perfil.forEach((_, i) => { if (i === perfil.length - 1 || corta?.includes(i)) { partes.push(perfil.slice(a, i + 1)); a = i; } });
  for (const P of partes) { const C = P.length > 2 ? curva(P.map(([r, y]) => [r, y, 0]), (P.length - 1) * nv) : null, L = C ? C.largo : Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); M.rejilla(nu, C ? C.n : 1, (u, v, o) => { const q = C ? C.P[Math.round(v * C.n)] : [mez(P[0][0], P[1][0], v), mez(P[0][1], P[1][1], v)], w = u * TAU, r = Math.max(0, q[0]) * (gajos ? 1 - hondo + hondo * 2 * Math.abs(Math.cos(w * gajos / 2)) ** .7 : 1); o.p = en(f, Math.sin(w) * r, q[1], Math.cos(w) * r); o.uv = [w * Math.max(.05, P[0][0]), v * L]; o.q = [u, v]; o.s = s + q[1]; o.e = e; }, { ...m, id: id ?? M.nueva() }, { cierra: true, voltea: P[0][1] > P.at(-1)[1] }); }
}
export const esfera = (M, c, r, m, { f = MARCO, nu = 28, nv = 16, e = 0, s = 0, id = null } = {}) => { const o0 = en(f, ...c); M.rejilla(nu, nv, (u, v, o) => { const a = u * TAU, b = v * Math.PI, R = Math.sin(b); o.p = V.s(o0, V.k(V.s(V.s(V.k(f.x, Math.sin(a) * R), V.k(f.y, -Math.cos(b))), V.k(f.z, Math.cos(a) * R)), r)); o.uv = [a * r, b * r]; o.q = [a, v]; o.s = s + v * r; o.e = e; }, { ...m, id: id ?? M.nueva() }, { cierra: true }); };
// Barra entre dos puntos, aro y tubo por puntos.
export const barra = (M, a, b, r, m, { f = MARCO, nu = 12, r1 = r, tapas = true, s = 0, e = 0 } = {}) => { const A = en(f, ...a), B = en(f, ...b), g = base(A, V.r(B, A)), l = V.l(V.r(B, A)); torno(M, tapas ? [[0, 0], [r, 0], [r1, l], [0, l]] : [[r, 0], [r1, l]], m, { f: g, nu, corta: [1, 2], s, e }); };
export const hilo = (M, P, r, m, { f = MARCO, nu = 7, n = 40, s0 = 0, e = 0, q = null, cara: c } = {}) => { const C = curva(P.map(p => en(f, ...p)), n, c); M.tubo(C, nu, n, typeof r === 'function' ? r : () => r, { ...m, id: M.nueva() }, { s0, e: typeof e === 'function' ? e : () => e, q }); return C; };
export const aro = (M, c, R, r, m, { f = MARCO, n = 48, nu = 9, k = 1, e = 0, a0 = 0, a1 = TAU, s = 0 } = {}) => M.rejilla(nu, n, (u, v, o) => { const a = mez(a0, a1, v), w = u * TAU, d = R + Math.cos(w) * r; o.p = en(f, c[0] + Math.sin(a) * d, c[1] + Math.cos(a) * d * k, c[2] + Math.sin(w) * r); o.uv = [w * r, a * R]; o.q = [u, v]; o.s = s + a * R; o.e = e; }, { ...m, id: M.nueva() }, { cierra: true });
// Lámina entre dos orillas A(t) y B(t) (puntos [x, y] o [x, y, z] del marco), con grosor que puede variar.
export const entre = (M, A, B, g, m, { f = MARCO, nu = 6, nv = 30, q = null, uv = null, s = 0, bulto = 0 } = {}) => M.placa(nu, nv, (u, v) => { const a = A(v), b = B(v); return en(f, mez(a[0], b[0], u), mez(a[1], b[1], u), mez(a[2] || 0, b[2] || 0, u) + bulto * Math.sin(u * Math.PI)); }, g, { ...m, id: m.id ?? M.nueva() }, { q, uv: uv || ((u, v) => [u * .3, v]), s: (u, v) => s + v });
// Curva plana que pasa por puntos, para las orillas de `entre`.
export const trazo = P => { const C = curva(P.map(p => [p[0], p[1], p[2] || 0]), 60); return t => C.en(t).p; };
// Silueta estrellada: contorno r(a) visto desde su centro, extruido, con canto propio y caras apenas bombeadas.
export function galleta(M, contorno, g, m, { f = MARCO, n = 160, anillos = 8, bulto = 0, canto = m, s = 0 } = {}) {
  const P = Array.from({ length: n }, (_, i) => contorno(i / n * TAU));
  for (const k of [1, -1]) M.rejilla(n, anillos, (u, v, o) => { const p = P[Math.round(u * n) % n]; o.p = en(f, p[0] * v, p[1] * v, k * (g / 2 + bulto * (1 - v ** 2.4))); o.uv = [p[0] * v, p[1] * v]; o.q = [p[0] * v, p[1] * v]; o.e = v; o.s = s + v; }, { ...m, id: M.nueva() }, { cierra: true, voltea: k > 0 });
  M.rejilla(n, 2, (u, v, o) => { const p = P[Math.round(u * n) % n], h = 1 + .03 * Math.sin(v * Math.PI); o.p = en(f, p[0] * h, p[1] * h, mez(g / 2, -g / 2, v)); o.uv = [u * 6, v * g]; o.q = [u, v]; o.s = s + 1; o.e = 1; }, { ...canto, id: M.nueva() }, { cierra: true });
}
