// Hilo aparte: talla los juguetes. Recibe qué familias quiere la página y por dónde pasan las ramas de la planta (para los hilos
// de la savia), y manda cada familia en cuanto la termina.
import { Malla, ligera } from './malla.js';
import { rodaja } from './rodaja.js';
import { medio, ceja, RASGOS } from './rostro.js';

const manda = (familia, arma, poses = null) => {
  const t0 = performance.now(), M = new Malla(), tramos = []; M.tau = () => 0;
  const tramo = (clase, k, fn) => { const a = M.ni; fn(); const s = new Set(); for (let i = a; i < M.ni; i += 3) s.add(M.v[M.i[i] * 16 + 10]); tramos.push({ clase, k, i: a, n: M.ni - a, tipos: [...s] }); };
  const mas = arma(M, tramo) || {}, c = new Int16Array(M.nv * 4); for (let k = 0; k < M.nv * 4; k++) c[k] = Math.round(M.c[k] / (k % 4 === 3 ? 20 : 10) * 32767);
  const v = M.v.slice(0, M.nv * 16); let i = M.i.slice(0, M.ni); if (familia === 'rodaja') i = ligera(v, i, M.nv, tramos, .02);
  if (poses) mas.poses = poses.map(f => { const N = new Malla(); N.tau = () => 0; f(N); if (N.nv !== M.nv) throw new Error(`${familia} cambia de piezas entre posturas`); const p = new Float32Array(N.nv * 6); for (let j = 0; j < N.nv; j++) for (let q = 0; q < 6; q++) p[j * 6 + q] = N.v[j * 16 + q]; return p; });
  postMessage({ familia, v, i, c, tramos, ...mas, nv: M.nv, ni: M.ni, ms: Math.round(performance.now() - t0) }, [v.buffer, i.buffer, c.buffer, ...(mas.poses || []).map(p => p.buffer)]);
};
self.onmessage = async e => {
  const { vias, partes, familias } = e.data, va = f => familias.includes(f);
  if (va('hilos')) { const { hilos } = await import('./hilos.js'); manda('hilos', (M, tramo) => hilos(M, tramo, vias)); }
  manda('rodaja', (M, tramo) => { tramo('rodaja', 0, () => rodaja(M, partes.rodaja)); });
  if (va('guadana')) { const { guadana } = await import('./guadana.js'); manda('guadana', (M, tramo) => guadana(M, tramo, partes.guadana)); }
  manda('rostro', (M, tramo) => { tramo('rostro', 0, () => medio(M, partes.rostro, 1)); tramo('ceja', 0, () => ceja(M, partes.rostro)); }, [1, 0].map(ab => M => { medio(M, partes.rostro, ab); ceja(M, partes.rostro); }));
  manda('rasgos', (M, tramo) => { Object.entries(RASGOS(partes.rostro)).forEach(([k, f]) => tramo('rasgo', k, () => f(M))); });
  postMessage({ fin: true });
};
