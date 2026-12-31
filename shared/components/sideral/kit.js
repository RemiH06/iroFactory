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

// Un documento de la página, en Markdown. Lo que no se lee (controles, muestras de color) no pasa.
export function aMarkdown(raiz) {
  const limpio = t => t.replace(/\s+/g, ' ').trim(), linea = n => limpio([...n.childNodes].map(x => x.nodeType === 3 ? x.textContent : x.nodeType !== 1 || x.matches('button, canvas, svg, [hidden], [aria-hidden="true"], .sr-only') ? '' : x.tagName === 'A' && !x.hash ? `[${linea(x)}](${x.href})` : x.matches('kbd, code') ? `\`${x.textContent}\`` : x.matches('b, strong') ? `**${linea(x)}**` : x.matches('i, em') ? `*${linea(x)}*` : linea(x)).join(' ').replace(/ ([.,;:)])/g, '$1'));
  const bloque = n => {
    if (n.matches('button, canvas, svg, [hidden], [aria-hidden="true"], .sr-only, .sin-md')) return ''; const t = n.tagName, h = /^H([1-6])$/.exec(t); if (h) return `${'#'.repeat(h[1])} ${linea(n)}`; if (t === 'P' || t === 'FIGCAPTION' || t === 'SUMMARY') return t === 'SUMMARY' ? `**${linea(n)}**` : linea(n);
    if (t === 'UL' || t === 'OL') return [...n.children].map((x, i) => `${t === 'OL' ? `${i + 1}.` : '-'} ${linea(x)}`).join('\n'); if (t === 'BLOCKQUOTE') return [...n.children].map(x => `> ${linea(x)}`).join('\n>\n');
    if (t === 'DL') { const s = []; for (const x of n.children) x.tagName === 'DT' ? s.push(`- **${linea(x)}:**`) : s[s.length - 1] += ` ${linea(x)}`; return s.join('\n'); }
    if (t === 'TABLE') { const f = [...n.rows].map(r => `| ${[...r.cells].map(c => linea(c) || ' ').join(' | ')} |`); f.splice(1, 0, `|${'---|'.repeat(n.rows[0].cells.length)}`); return f.join('\n'); } return [...n.children].map(bloque).filter(Boolean).join('\n\n');
  };
  return bloque(raiz);
}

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
