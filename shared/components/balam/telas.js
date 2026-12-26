// balam · lo que se mueve solo: las cintas de la máscara, el máxtlatl y la capa. Aquí están
// solo sus puntos; los usan el dibujo (elenco.js) y la malla que lo anima (malla.js).
import { mez, loc } from './pincel.js';

// dos cintas que cuelgan de la nuca, en coordenadas de la cabeza
export const cintas = ({ t = 0, aire = 0 } = {}) => [[0, 13, 0], [1, 10, 1.4]].map(([k, l, w]) => { const q = [[-5.4, -5 + k]], a = Math.abs(aire); for (let i = 1; i <= 5; i++) { const u = i / 5; q.push([-5.4 - u * (2.6 + 7 * a) - Math.sin(t * 3.1 + u * 3.4 + w) * u * 1.6, -5 + k + u * l * (1 - .75 * Math.min(1, a)) - Math.cos(t * 2.7 + u * 2.6 + w) * u * 1.2 * (.4 + a)]); } return q; });

// el paño que cuelga del cinturón; si topa con el piso, se tiende
export function panio(F, { t = 0, aire = 0, piso = 1e3 } = {}) {
  const m = F.m, o = F.en(.2, 4.4 * F.t.ancho + F.t.panza * .5), q = [], A = [], B = []; for (let i = 0; i <= 6; i++) { const u = i / 6; let x = o[0] + (-aire * 13 * u * u + Math.sin(t * 2.3 + u * 2.6) * .9 * u) * m, y = o[1] + u * 19 * (1 - .35 * Math.abs(aire)); if (y > piso - 1) { x -= (y - piso + 1) * m * .9; y = piso - 1 + .5 * Math.sin(i * 2); } q.push([x, y]); }
  q.forEach((p, i) => { const w = 2.3 + (i / 6) ** 3 * 2.7, a = q[Math.max(0, i - 1)], b = q[Math.min(6, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / h * w, ny = -(b[0] - a[0]) / h * w; A.push([p[0] - nx, p[1] - ny]); B.push([p[0] + nx, p[1] + ny]); }); return { A, B };
}
// la capa cuelga del cuello y la mueve el aire: dos orillas de siete puntos
export function manto(F, { t = 0, aire = 0, piso = 1e3 } = {}, { largo = 34, ancho = 13 } = {}) {
  const m = F.m, n = 6, A = [], B = [], o1 = F.en(.98, -4), o2 = F.en(.93, -F.w * .95), a = Math.abs(aire);
  for (let i = 0; i <= n; i++) { const u = i / n, w = u * u, dx = -(w * (5 + 26 * aire) + Math.sin(t * 2.1 + u * 3) * 1.5 * u) * m, dy = u * largo * (1 - .45 * a) + Math.cos(t * 1.9 + u * 2.4) * .9 * u; A.push([o1[0] + dx * .72 + 2 * m * u, Math.min(piso - 1, o1[1] + dy * 1.02)]); B.push([o2[0] + dx * 1.12 - ancho * m * Math.sin(u * 1.5), Math.min(piso - 1, o2[1] + dy * .94)]); } return { A, B, n };
}
export const enTela = ({ A, B }, u, v) => { const n = A.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(u * n))), f = u * n - i; return mez(mez(A[i], A[i + 1], f), mez(B[i], B[i + 1], f), v); };
// las plumas del brazo: nueve, rígidas, que se abren como abanico cuando el brazo se dobla
export function remera(b, i) { const u = i / 8, t = .22 + u * 1.5, p = b.en(t, -.5), q = b.en(t, -2), g = loc(p, Math.atan2(q[1] - p[1], q[0] - p[0]) + (-.22 + u * 1.05) * b.lado), l = (12.6 + Math.sin(u * 3.1) * 2.6 + (i % 2) * 1.2) / 15; return c => g([c[0] * l, c[1], c[2]]); }
