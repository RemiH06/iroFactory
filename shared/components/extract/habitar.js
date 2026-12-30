// Hilo aparte: arma lo que vive en la planta. Manda cada familia en cuanto la termina, para que la primera no espere a la última.
import { Malla, V, ligera } from './malla.js';
import { hilo } from './cuerpos.js';
import { C } from './cosmos-tipos.js';
import { TERRARIOS, CUELGA } from './terrarios.js';
import { FAUNA } from './fauna.js';
import { corona, guirnalda } from './corona.js';
import { ANCHO, RAMAS, RADIO } from './sitios.js';

const manda = (familia, arma) => {
  const t0 = performance.now(), M = new Malla(), tramos = []; M.tau = () => 0;
  const tramo = (clase, k, fn) => { const a = M.ni; fn(); const s = new Set(); for (let i = a; i < M.ni; i += 3) s.add(M.v[M.i[i] * 16 + 10]); tramos.push({ clase, k, i: a, n: M.ni - a, tipos: [...s] }); };
  const mas = arma(M, tramo) || {}, c = new Int16Array(M.nv * 4); for (let k = 0; k < M.nv * 4; k++) c[k] = Math.round(M.c[k] / (k % 4 === 3 ? 20 : 10) * 32767);
  const v = M.v.slice(0, M.nv * 16); let i = M.i.slice(0, M.ni);
  if (familia === 'terrarios') i = ligera(v, i, M.nv, tramos.filter(t => t.clase === 'terrario'), .03);
   postMessage({ familia, v, i, c, tramos, ...mas, nv: M.nv, ni: M.ni, ms: Math.round(performance.now() - t0) }, [v.buffer, i.buffer, c.buffer, ...(mas.poses || []).flat().map(p => p.buffer)]);
};
// Zarcillo: sale de la punta de una rama, se arquea y baja al nudo del que cuelga el frasco. En `s` va qué tan lejos de
// la rama está cada punto (0 a 1), para que crezca en orden.
const zarcillo = (M, k) => {
  const A = RAMAS[k], [x, y, z, s] = ANCHO[k], B = [x, y + CUELGA * s, z], l = Math.sign(B[0] - A[0]), d = Math.abs(B[0] - A[0]), al = .55 + d * .16, m = { tipo: C.CUERDA, parte: 15, sem: 1 }, alza = Math.max(A[1], B[1]);
  const marca = (n0, f) => { for (let i = n0; i < M.nv; i++) M.v[i * 16 + 14] = f(M.v[i * 16 + 9]); };
  let n0 = M.nv; const K = hilo(M, [A, [A[0] + l * d * .22, Math.max(A[1] + al * .55, A[1] + (alza - A[1]) * .5), A[2] + .22], [A[0] + l * d * .60, alza + al * .55, (A[2] + B[2]) / 2 + .15], [B[0] - l * d * .10, B[1] + al * .42, B[2] + .02], B], v => .050 * (1 - v * .62) * (1 + .06 * Math.sin(v * 60)), m, { nu: 9, n: 90 }); marca(n0, v => v);
  for (const [t, sg, R] of [[.30, 1, .20], [.56, -1, .26], [.80, 1, .15]]) {
    const q = K.en(t).p, P = [q]; for (let i = 2; i < 30; i++) { const u = i / 29, a = u * 13 * sg, w = R * (1 - u) ** 1.1 * .6, h = Math.min(1, u * 2.4); P.push([q[0] + l * R * 1.2 * h + Math.sin(a) * w * h, q[1] + sg * R * 1.4 * h - Math.cos(a) * w * h, q[2] + .10 * u]); }
    n0 = M.nv; hilo(M, P, v => .017 * (1 - v * .72), m, { nu: 6, n: 90 }); marca(n0, v => t + .14 * v); }
};
manda('terrarios', (M, tramo) => {
  TERRARIOS.forEach((f, k) => tramo('terrario', k, () => f(M, 8 + k)));
  for (let k = 0; k < 6; k++) tramo('zarcillo', k, () => zarcillo(M, k));
  for (let k = 0; k < 6; k++) tramo('cordon', k, () => { hilo(M, [[0, 0, 0], [0, 4, 0], [0, 9, 0]], () => .017, { tipo: C.CUERDA, parte: 8 + k, sem: 0 }, { nu: 7, n: 30 }); });
});
manda('corona', (M, tramo) => {
  corona(M, 15, tramo);
  tramo('aro', 0, () => { for (let j = 0; j < 3; j++) hilo(M, Array.from({ length: 64 }, (_, i) => { const a = i / 63 * Math.PI * 2 * .985 + .02, w = a * 9 + j * 2.094, R = RADIO - .10 + .062 * Math.cos(w); return [Math.sin(a) * R, 2.05 + Math.cos(a) * R, 1.0 + .062 * Math.sin(w)]; }), v => .040 * Math.min(1, 8 * v + .3, 8 * (1 - v) + .3), { tipo: C.CUERDA, parte: 15, sem: 1 }, { nu: 7, n: 320 }); for (let i = 0; i < M.nv; i++) if (M.v[i * 16 + 10] === C.CUERDA) M.v[i * 16 + 14] = M.v[i * 16 + 9]; guirnalda(M, 15, RADIO, 2.05); });
});
// Cada bicho se arma en `POSES` momentos; de los demás solo hacen falta la posición y la normal.
const POSES = 13; FAUNA.forEach((f, k) => manda('bicho', (M, tramo) => {
  tramo('bicho', k, () => f(M, 14, 0)); const poses = []; for (let j = 0; j < POSES; j++) { let N = M; if (j) { N = new Malla(); N.tau = () => 0; f(N, 14, j / (POSES - 1)); if (N.nv !== M.nv) throw new Error(`el bicho ${k} cambia de piezas en la postura ${j}`); } const p = new Float32Array(N.nv * 6); for (let i = 0; i < N.nv; i++) for (let c = 0; c < 6; c++) p[i * 6 + c] = N.v[i * 16 + c]; poses.push(p); }
  return { poses }; }));
postMessage({ fin: true });
