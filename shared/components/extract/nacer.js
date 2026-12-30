// Hilo aparte: arma la cosmogonía. Cada pieza sale como un tramo de la misma malla, en su propio espacio.
import { Malla } from './malla.js';
import { gea, costuras, humanos, bosque, pilares, ampollas, estelas } from './gea.js';
import { TESOROS } from './tesoros.js';
import { ORIGENES } from './origenes.js';
import { gema } from './gemas.js';
import { INICIO } from './cosmos-tipos.js';

const M = new Malla(), t0 = performance.now(), tramos = [], det = {}; M.tau = () => 0;
// Centro de una pieza, medio ancho, medio alto y radio.
const caja = (a, b) => { const m = [9, 9, 9], x = [-9, -9, -9]; for (let i = a; i < b; i++) for (let c = 0, j = M.i[i] * 16; c < 3; c++) { m[c] = Math.min(m[c], M.v[j + c]); x[c] = Math.max(x[c], M.v[j + c]); } const o = m.map((q, c) => (q + x[c]) / 2); let r = 0; for (let i = a; i < b; i++) { const j = M.i[i] * 16; r = Math.max(r, Math.hypot(M.v[j] - o[0], M.v[j + 1] - o[1], M.v[j + 2] - o[2])); } return [...o, (x[0] - m[0]) / 2, (x[1] - m[1]) / 2, r]; };
const tramo = (clase, k, fn) => { const a = M.ni, t = performance.now(); fn(); const s = new Set(); for (let i = a; i < M.ni; i += 3) s.add(M.v[M.i[i] * 16 + 10]); tramos.push({ clase, k, i: a, n: M.ni - a, tipos: [...s], caja: clase === 'tesoro' || clase === 'origen' ? caja(a, M.ni) : null }); det[clase + k] = Math.round(performance.now() - t); };
tramo('gea', 0, () => gea(M)); tramo('mundo', 0, () => { pilares(M); ampollas(M); costuras(M); humanos(M); }); tramo('bosque', 0, () => bosque(M)); tramo('estela', 0, () => estelas(M));
for (let k = 1; k <= 12; k++) { tramo('tesoro', k, () => M.con([0, 1, 0], INICIO + k - .34, () => TESOROS[k - 1](M, { parte: k, sem: 0 }))); tramo('origen', k, () => M.con([0, 0, 0], INICIO + k - .30, () => ORIGENES[k - 1](M, { parte: k, sem: 0 }))); }
const planos = [[]]; for (let k = 1; k <= 13; k++) tramo('gema', k, () => { planos[k] = gema(M, k); });
// El punto del que brota y su momento caben en enteros de 16 bits: posición sobre 10 y momento sobre 20.
const c = new Int16Array(M.nv * 4); for (let k = 0; k < M.nv * 4; k++) c[k] = Math.round(M.c[k] / (k % 4 === 3 ? 20 : 10) * 32767);
const v = M.v.slice(0, M.nv * 16), i = M.i.slice(0, M.ni); postMessage({ v, i, c, tramos, planos, nv: M.nv, ni: M.ni, ms: Math.round(performance.now() - t0), det }, [v.buffer, i.buffer, c.buffer]);
