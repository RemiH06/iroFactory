// Herramientas de geometría: azar con semilla, ruido, curvas con marco y rejillas con normales.
// Vértice (16 flotantes): posición 3, normal 3, uv 2 (coordenadas del rayado), q 2 (parámetros
// de la forma), tipo, parte, semilla, id (para el contorno), savia (distancia desde la punta
// de la raíz) y e (extra, cada tipo lo usa a su modo).
export const PASO = 16, TAU = Math.PI * 2;
export const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
export const mez = (a, b, t) => a + (b - a) * t;
const h3 = n => { n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 2147483648 - 1; };
// Se llama millones de veces: sin funciones ni arreglos nuevos adentro (en Firefox cuestan varias veces más).
export function ruido(x, y = 0, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = Math.imul(X, 374761393), b = Math.imul(X + 1, 374761393), c = Math.imul(Y, 668265263), d = Math.imul(Y + 1, 668265263), e = Math.imul(Z, 1274126177), f = Math.imul(Z + 1, 1274126177);
  const p = h3(a ^ c ^ e), q = h3(a ^ d ^ e), r = h3(a ^ c ^ f), s = h3(a ^ d ^ f), k = p + (h3(b ^ c ^ e) - p) * u, l = q + (h3(b ^ d ^ e) - q) * u, m = r + (h3(b ^ c ^ f) - r) * u, n = s + (h3(b ^ d ^ f) - s) * u, g = k + (l - k) * v;
  return g + (m + (n - m) * v - g) * w;
}

// ── Vectores ──
export const V = {
  s: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  r: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  k: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  p: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  l: a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]),
  n: a => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  m: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  gira: (v, e, a) => { const c = Math.cos(a), s = Math.sin(a), d = V.p(v, e) * (1 - c), x = V.x(e, v); return [v[0] * c + x[0] * s + e[0] * d, v[1] * c + x[1] * s + e[1] * d, v[2] * c + x[2] * s + e[2] * d]; },
};
// Base ortonormal: `y` es la dirección del órgano y `z` la cara que mira hacia `cara`.
export function base(o, dir, cara = [0, 0, 1]) {
  const y = V.n(dir); let z = V.r(cara, V.k(y, V.p(cara, y)));
  if (V.l(z) < 1e-4) z = V.r([1, 0, 0], V.k(y, y[0]));
  z = V.n(z); return { o, x: V.x(y, z), y, z };
}
export const en = (b, x, y, z) => [b.o[0] + b.x[0] * x + b.y[0] * y + b.z[0] * z, b.o[1] + b.x[1] * x + b.y[1] * y + b.z[1] * z, b.o[2] + b.x[2] * x + b.y[2] * y + b.z[2] * z];
export const dir = (b, x, y, z) => V.r(en(b, x, y, z), b.o);

// ── Curva por puntos (Catmull-Rom) con marco que no se tuerce ──
export function curva(pts, n = 64, cara = [0, 0, 1]) {
  const m = pts.length - 1, g = k => (k < 0 ? V.r(V.k(pts[0], 2), pts[1]) : k > m ? V.r(V.k(pts[m], 2), pts[m - 1]) : pts[k]);
  const cr = t => {
    const f = Math.min(m - 1e-6, t * m), i = Math.floor(f), u = f - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u));
  };
  const M = n * 4, D = [cr(0)], L = [0];
  for (let i = 1; i <= M; i++) { D.push(cr(i / M)); L.push(L[i - 1] + V.l(V.r(D[i], D[i - 1]))); }
  const largo = L[M], P = [];
  for (let i = 0, k = 0; i <= n; i++) { const s = largo * i / n; while (k < M - 1 && L[k + 1] < s) k++; P.push(V.m(D[k], D[k + 1], Math.min(1, (s - L[k]) / (L[k + 1] - L[k] || 1)))); }
  const T = P.map((_, i) => V.n(V.r(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])));
  let nn = V.n(V.r(cara, V.k(T[0], V.p(cara, T[0]))));
  const N = [nn], B = [V.x(T[0], nn)];
  for (let i = 1; i <= n; i++) { nn = V.n(V.r(nn, V.k(T[i], V.p(nn, T[i])))); N.push(nn); B.push(V.x(T[i], nn)); }
  return {
    P, T, N, B, n, largo,
    en(t) { const f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i; return { p: V.m(P[i], P[i + 1], u), t: V.n(V.m(T[i], T[i + 1], u)), n: V.n(V.m(N[i], N[i + 1], u)), b: V.n(V.m(B[i], B[i + 1], u)) }; },
  };
}

// ── Malla única de toda la planta ──
export class Malla {
  constructor() { this.v = new Float32Array(1 << 20); this.i = new Uint32Array(1 << 20); this.nv = 0; this.ni = 0; this.id = 1;
    // Crecimiento: `c` guarda por vértice el punto del que brota (xyz) y el momento en que nace (0 a 1).
    this.c = new Float32Array(1 << 18); this.tau = () => 0; this.ata = null; this.sueltos = 0; }
  // Lo que se dibuje dentro de `fn` brota entero desde `p` en el momento `b`. Lo demás engorda anillo por anillo, según su savia.
  tarde(d, fn) { const t = this.tau; this.tau = s => t(s) + d; try { return fn(); } finally { this.tau = t; } }   // lo que nace un poco después que la rama de donde cuelga
  con(p, b, fn) { const a = this.ata; this.ata = { p, b }; try { return fn(); } finally { this.ata = a; } }
  nueva() { return ++this.id; }
  cabe(v, i) {
    while ((this.nv + v) * PASO > this.v.length) { const a = new Float32Array(this.v.length * 2); a.set(this.v); this.v = a; }
    while ((this.nv + v) * 4 > this.c.length) { const a = new Float32Array(this.c.length * 2); a.set(this.c); this.c = a; }
    while (this.ni + i > this.i.length) { const a = new Uint32Array(this.i.length * 2); a.set(this.i); this.i = a; }
  }
  // f(u, v, o) llena o.p (posición) y, si quiere, o.uv, o.q, o.s (savia), o.e (extra), o.tipo.
  // `cierra`: u da la vuelta completa. La normal sale de los vecinos, así que sigue a cualquier deformación.
  rejilla(nu, nv, f, m, { cierra = false, voltea = false } = {}) {
    const W = nu + 1, n = W * (nv + 1), P = new Float64Array(n * 3), b0 = this.nv;
    this.cabe(n, nu * nv * 6);
    const A = this.v, C = this.c, ata = this.ata, o = { c: null, b: null, p: null, uv: null, q: null, s: 0, e: 0, tipo: m.tipo };
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
      const u = i / nu, v = j / nv, a = (b0 + k) * PASO;
      o.uv = null; o.q = null; o.c = null; o.b = null; o.s = m.s || 0; o.e = m.e || 0; o.tipo = m.tipo; f(u, v, o);
      const p = o.p; P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2];
      A[a] = p[0]; A[a + 1] = p[1]; A[a + 2] = p[2];
      A[a + 6] = o.uv ? o.uv[0] : u; A[a + 7] = o.uv ? o.uv[1] : v; A[a + 8] = o.q ? o.q[0] : u; A[a + 9] = o.q ? o.q[1] : v;
      A[a + 10] = o.tipo; A[a + 11] = m.parte; A[a + 12] = m.sem || 0; A[a + 13] = m.id || 0; A[a + 14] = o.s; A[a + 15] = o.e;
      const q = ata ? ata.p : o.c || (this.sueltos++, p), h = (b0 + k) * 4; C[h] = q[0]; C[h + 1] = q[1]; C[h + 2] = q[2]; C[h + 3] = ata ? ata.b : o.b ?? this.tau(o.s);
    }
    const sg = voltea ? -1 : 1, polo = [];
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
      const i0 = i ? i - 1 : cierra ? nu - 1 : 0, i1 = i < nu ? i + 1 : cierra ? 1 : nu, j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1);
      const a = (j * W + i0) * 3, b = (j * W + i1) * 3, c = (j0 * W + i) * 3, d = (j1 * W + i) * 3;
      const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.sqrt(x * x + y * y + z * z), h = (b0 + k) * PASO;
      if (l < 1e-12) { polo.push([j, i, h]); continue; }
      A[h + 3] = sg * x / l; A[h + 4] = sg * y / l; A[h + 5] = sg * z / l;
    }
    for (const [j, i, h] of polo) { // en un polo la normal es la del renglón vecino, promediada
      const jj = j === 0 ? 1 : j === nv ? nv - 1 : j - 1; let x = 0, y = 0, z = 0;
      const suma = q => { const r = (b0 + jj * W + q) * PASO; x += A[r + 3]; y += A[r + 4]; z += A[r + 5]; };
      if (cierra) for (let q = 0; q < nu; q++) suma(q); else suma(i);
      const l = Math.hypot(x, y, z); if (l < 1e-9) { A[h + 4] = 1; continue; }
      A[h + 3] = x / l; A[h + 4] = y / l; A[h + 5] = z / l;
    }
    const I = this.i; let t = this.ni;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = b0 + j * W + i, b = a + 1, c = a + W, d = c + 1;
      if (voltea) { I[t++] = a; I[t++] = d; I[t++] = b; I[t++] = a; I[t++] = c; I[t++] = d; } else { I[t++] = a; I[t++] = b; I[t++] = d; I[t++] = a; I[t++] = d; I[t++] = c; }
    }
    this.ni = t; this.nv += n;
  }
  // Tubo sobre una curva. r(t, a) es el radio; las puntas se cierran si r llega a 0.
  tubo(C, nu, nv, r, m, { s0 = 0, s1 = null, e = null, q = null, a0 = 0 } = {}) {
    const rr = Math.max(r(.3, 0), .004), fin = s1 ?? s0 + C.largo; let vv = -1, F = null;
    this.rejilla(nu, nv, (u, v, o) => {
      if (v !== vv) { vv = v; F = C.en(v); }
      const a = u * TAU + a0, R = r(v, a), c = Math.cos(a) * R, s = Math.sin(a) * R;
      o.p = [F.p[0] + F.n[0] * c + F.b[0] * s, F.p[1] + F.n[1] * c + F.b[1] * s, F.p[2] + F.n[2] * c + F.b[2] * s];
      o.uv = [a * rr, v * C.largo]; o.q = q ? q(u, v) : [u, v]; o.s = mez(s0, fin, v); o.c = F.p; if (e) o.e = e(v, a);
    }, m, { cierra: true });
  }
  // Placa con grosor: S(u, v) es la hoja media. Se cierra como un tubo aplastado, así tiene canto.
  // e = +1 en la cara de afuera, −1 en la de adentro.
  placa(nu, nv, S, grosor, m, { uv = null, s = null, q = null, c = null, b = null } = {}) {
    const W = nu + 1, P = [], N = [], gz = typeof grosor === 'function' ? grosor : () => grosor, tot = 2 * nu + 2;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(S(i / nu, j / nv));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) N.push(V.n(V.x(V.r(P[j * W + Math.min(nu, i + 1)], P[j * W + Math.max(0, i - 1)]), V.r(P[Math.min(nv, j + 1) * W + i], P[Math.max(0, j - 1) * W + i]))));
    this.rejilla(tot, nv + 2, (uu, vv, o) => {
      const k = Math.round(uu * tot) % tot, jj = Math.round(vv * (nv + 2)), j = Math.min(nv, Math.max(0, jj - 1)), tapa = jj === 0 || jj === nv + 2;
      const fuera = k <= nu, i = fuera ? k : 2 * nu + 1 - k, a = j * W + i, u = i / nu, v = j / nv, g = tapa ? 0 : gz(u, v) * .5 * (fuera ? 1 : -1);
      o.p = V.s(P[a], V.k(N[a], g)); o.e = fuera ? 1 : -1; o.q = q ? q(u, v) : [u, v]; if (uv) o.uv = uv(u, v); if (s) o.s = s(u, v); if (c) { o.c = c(v); o.b = b(v); }
    }, m, { cierra: true });
  }
}

// ── La misma pieza para verse chica y en movimiento ──
// Los vértices que caen en la misma celda (y miran hacia el mismo lado) se vuelven uno, y se van los triángulos que se
// cierran. No hay vértices nuevos: son índices de más al final de `i`, y cada tramo dice dónde quedaron los suyos (`li`, `ln`).
export function ligera(v, i, nv, tramos, celda) {
  let pot = 1; while (pot < nv * 2) pot *= 2; const llave = new Float64Array(pot), quien = new Int32Array(pot), rep = new Int32Array(nv), sal = new i.constructor(tramos.reduce((n, t) => n + t.n, 0)), k1 = 1 / celda; let n = 0;
  for (const t of tramos) {
    llave.fill(-1); rep.fill(-1); t.li = i.length + n; const a = n;
    const de = j => { if (rep[j] >= 0) return rep[j]; const o = j * 16, x = Math.round(v[o] * k1) + 1024, y = Math.round(v[o + 1] * k1) + 1024, z = Math.round(v[o + 2] * k1) + 1024, q = (v[o + 10] % 64) * 16 + (v[o + 3] > 0 ? 8 : 0) + (v[o + 4] > 0 ? 4 : 0) + (v[o + 5] > 0 ? 2 : 0) + (v[o + 14] > .5 ? 1 : 0), K = ((x * 2048 + y) * 2048 + z) * 1024 + q;
      let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(q, 2654435)) & (pot - 1); while (llave[h] !== -1 && llave[h] !== K) h = (h + 1) & (pot - 1); if (llave[h] === -1) { llave[h] = K; quien[h] = j; } return rep[j] = quien[h]; };
    for (let j = t.i; j < t.i + t.n; j += 3) { const A = de(i[j]), B = de(i[j + 1]), C = de(i[j + 2]); if (A !== B && B !== C && A !== C) { sal[n++] = A; sal[n++] = B; sal[n++] = C; } } t.ln = n - a; }
  const s = new i.constructor(i.length + n); s.set(i); s.set(sal.subarray(0, n), i.length); return s;
}
