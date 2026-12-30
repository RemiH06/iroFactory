// Las doce lunas, solo los números: se calculan en un hilo aparte junto con la planta.
import { azar, ruido, V, sua } from './malla.js';

const fib = (n, f = 0) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + f; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
// Mapa de la costra: normal en xyz y claridad en alfa. Cada cráter solo toca los puntos que alcanza.
export function costra(r, W = 1024, H = 512) {
  const h = new Float32Array(W * H), al = new Float32Array(W * H), dirs = (x, y) => { const f = (y + .5) / H * Math.PI, a = (x + .5) / W * Math.PI * 2; return [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = dirs(x, y), n = ruido(d[0] * 1.7 + 3, d[1] * 1.7, d[2] * 1.7) + .5 * ruido(d[0] * 4, d[1] * 4 + 7, d[2] * 4), k = y * W + x; al[k] = 1 - .52 * sua(.02, .42, n); h[k] = .0035 * ruido(d[0] * 26, d[1] * 26, d[2] * 26) + .010 * ruido(d[0] * 7, d[1] * 7, d[2] * 7) * (1 - .7 * sua(.02, .42, n)); }
  const N = 420; for (const [i, p] of fib(N, 1.3).entries()) {
    const o = V.n(V.s(p, [(r() - .5) * .5, (r() - .5) * .5, (r() - .5) * .5])), R = i % 47 === 0 ? .17 + r() * .09 : .012 + .10 * r() ** 4.2, al2 = R * 1.9, f0 = Math.acos(o[1]), rayos = r() < .10 ? 1 : 0, jo = r(), ph = r() * 9, alc = rayos ? R * 5 : al2;
    const y0 = Math.max(0, Math.floor((f0 - alc) / Math.PI * H)), y1 = Math.min(H - 1, Math.ceil((f0 + alc) / Math.PI * H)); for (let y = y0; y <= y1; y++) { const sf = Math.sin((y + .5) / H * Math.PI), da = Math.min(Math.PI, alc / Math.max(sf, .02) * 1.2), a0 = Math.atan2(o[2], o[0]), n = Math.ceil(da / (Math.PI * 2) * W), xc = Math.floor(a0 / (Math.PI * 2) * W); for (let q = -n; q <= n; q++) { const x = ((xc + q) % W + W) % W, d = dirs(x, y), s = Math.acos(Math.min(1, V.p(d, o))) / R, k = y * W + x; if (2 * n >= W && q === n) continue;
      if (s < 1.9) { h[k] += R * (s < 1 ? -.20 * (1 - s ** 2.6) + (R > .05 ? .10 * Math.exp(-((s / .16) ** 2)) : 0) : 0) + R * .13 * Math.exp(-(((s - 1) / .13) ** 2)) * (.7 + .3 * jo); al[k] = Math.min(1.1, al[k] + .20 * jo * Math.exp(-(((s - 1) / .4) ** 2))); }
      if (rayos && s < 5) { const t = V.r(d, V.k(o, V.p(d, o))), a = Math.atan2(V.p(t, V.n(V.x(o, [.3, .9, .2]))), V.p(t, V.n(V.x(o, V.x(o, [.3, .9, .2]))))); al[k] = Math.min(1.15, al[k] + .30 * Math.max(0, Math.sin(a * 7 + ph) * Math.sin(a * 11 + ph * 2)) * sua(5, .9, s)); } } }
  }
  const px = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, f = (y + .5) / H * Math.PI, a = (x + .5) / W * Math.PI * 2, sf = Math.max(Math.sin(f), .02), ha = (h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W]) / (4 * Math.PI / W) / sf, hf = (h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x]) / (2 * Math.PI / H), d = dirs(x, y), ta = [-Math.sin(a), 0, Math.cos(a)], tf = [Math.cos(f) * Math.cos(a), -Math.sin(f), Math.cos(f) * Math.sin(a)], n = V.n(V.r(d, V.s(V.k(ta, ha * 1.5), V.k(tf, hf * 1.5)))); for (let j = 0; j < 3; j++) px[k * 4 + j] = Math.round((n[j] * .5 + .5) * 255); px[k * 4 + 3] = Math.round(Math.max(0, Math.min(1, al[k] / 1.15)) * 255); }
  return { px, W, H };
}
export function pedazo(c, vecinos, k, det = 40) {
  // Desde el centro del pedazo se lanza cada dirección hasta la esfera o hasta el plano que lo separa de un vecino.
  // El mínimo es suave: el canto queda limpio y se sabe cuánto es costra y cuánto fractura.
  const P = [], F = [], pos = [], nor = [], q = [], ix = [], cen = V.k(c, .74), nu = det * 2, nv = det, ch = V.p(cen, cen), a0 = V.n(V.x(c, Math.abs(c[2]) < .8 ? [0, 0, 1] : [1, 0, 0])), b0 = V.x(a0, c), K = .012;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const f = j / nv * Math.PI, a = i / nu * Math.PI * 2, d = V.s(V.s(V.k(a0, Math.sin(f) * Math.cos(a)), V.k(c, Math.cos(f))), V.k(b0, Math.sin(f) * Math.sin(a))), b = V.p(cen, d), te = -b + Math.sqrt(Math.max(0, b * b - ch + 1)), L = [te];
    for (const w of vecinos) { const n = V.r(w, c), den = V.p(n, d); if (den < 1e-5) continue; const h = V.p(V.r(V.k(V.s(w, c), .5), cen), n) / den, x = V.s(cen, V.k(d, Math.min(h, 2))); L.push(Math.max(.03, h * (.94 + .11 * ruido(x[0] * 4 + k, x[1] * 4, x[2] * 4) + .05 * ruido(x[0] * 12, x[1] * 12, x[2] * 12 + k)))); }
    if (V.p(c, d) < -.02) L.push(.42 / -V.p(c, d) * (1 + .22 * ruido(d[0] * 4, d[1] * 4, d[2] * 4 + k)));
    const mn = Math.min(...L); let su = 0; for (const x of L) su += Math.exp(-(x - mn) / K); const t = mn - K * Math.log(su); P.push(V.s(cen, V.k(d, t))); F.push(Math.exp(-(te - mn) / K) / su);
  }
  const W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = j * W + i, r = V.r(P[o], cen); let n = V.x(V.r(P[j * W + (i < nu ? i + 1 : 1)], P[j * W + (i ? i - 1 : nu - 1)]), V.r(P[Math.min(nv, j + 1) * W + i], P[Math.max(0, j - 1) * W + i])); if (V.l(n) < 1e-9) n = r; n = V.n(n); if (V.p(n, r) < 0) n = V.k(n, -1); pos.push(...P[o]); nor.push(...n); q.push(F[o], 0); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; ix.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), q: new Float32Array(q), ix: new Uint32Array(ix) };
}
// Doce semillas alrededor del disco; cada pedazo es lo que queda más cerca de la suya (Voronoi).
export const angulo = (k, N = 12) => Math.PI / 2 - (k + .5) / N * Math.PI * 2;
export function lunasDatos() {
  const r = azar(12), mapa = costra(r), S = Array.from({ length: 12 }, (_, k) => { const a = angulo(k) + (r() - .5) * .22; return V.n([Math.cos(a), Math.sin(a), .72 + (r() - .5) * .42]); });
  return { mapa, S, piezas: S.map((c, k) => pedazo(c, S.filter(x => x !== c), k)) };
}
