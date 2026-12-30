// sideral · la base del tema: su modo, los números que todos usan y dos atajos para armar HTML.
import { initTheme, reduceMotion, $, clamp, lerp, smooth, cssVar } from '../../core/core.js';
import { Vector3 } from 'three';
export { $, clamp, lerp, smooth, cssVar, reduceMotion as quieto };

export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
// Un azar que siempre da lo mismo para el mismo texto: así cada cuerpo se ve igual en cada visita.
export const az = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
export const el = (t, p = {}, ...h) => { const { dataset, ...r } = p, e = Object.assign(document.createElement(t), r); Object.assign(e.dataset, dataset); e.append(...h); return e; };
export const trozos = n => n.split(/(?<=[_-])|(?<=[a-z])(?=[A-Z])/).flatMap((t, i) => i ? [el('wbr'), t] : [t]); // un nombre largo se corta donde se lee
export const insiste = async f => { for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i === 3) throw e; await new Promise(s => setTimeout(s, 350 * i)); } }; // la red puede fallar un momento
export const trae = (u, como) => insiste(() => fetch(u).then(r => { if (!r.ok) throw new Error(`${r.status} ${u}`); return r[como](); }));
export const num = n => n.toLocaleString('es-MX'), plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`;
export const fecha = f => new Date(f + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

// El modo cambia como se revela una placa: el cielo empieza de inmediato y la página se viste a media pasada (`ESPERA`).
const ESPERA = 620, GUARDA = 'sideral-modo';
export function modos({ boton, alCielo, alVestir }) {
  const guardado = (() => { try { return localStorage.getItem(GUARDA); } catch { return null; } })(); let dia = guardado === 'dia', turno;
  const ctl = initTheme({ altClass: 'light', toggle: 'sin-boton', hexes: () => {} }); // el botón es de aquí: initTheme cambiaría la página en el acto
  const pon = (v, ya) => {
    dia = v; clearTimeout(turno); boton.textContent = dia ? 'Noche' : 'Día'; boton.setAttribute('aria-label', dia ? 'Cambiar a la vista de noche' : 'Cambiar a la vista de día, en negativo');
    const viste = () => { ctl.set(dia); alVestir(); }; alCielo(dia, ya || reduceMotion.matches); if (ya || reduceMotion.matches) viste(); else turno = setTimeout(viste, ESPERA);
    if (!ya) try { localStorage.setItem(GUARDA, dia ? 'dia' : 'noche'); } catch { /* sin permiso de guardar, el modo dura lo que la visita */ }
  };
  boton.addEventListener('click', () => pon(!dia)); pon(dia, true); return pon;
}
