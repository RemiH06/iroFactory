// balam · la fiesta elegida, que comparten todas las secciones. Cada herramienta guarda
// lo suyo en el navegador con `lee` y `guarda`; nada sale de la página.
import { mas, aFecha } from './calendario.js';

const oyen = []; let actual = null;
export const fiesta = () => actual;
export const alCambiar = fn => { oyen.push(fn); if (actual) fn(actual); };
export const pon = e => { actual = e; oyen.forEach(fn => fn(e)); };

export const lee = (k, si) => { try { const v = JSON.parse(localStorage.getItem('balam-' + k)); return v ?? si; } catch { return si; } };
export const guarda = (k, v) => { try { localStorage.setItem('balam-' + k, JSON.stringify(v)); } catch { /* sin almacenamiento: vive en la página */ } };

const f = o => new Intl.DateTimeFormat('es-MX', o);
const L = f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), M = f({ weekday: 'long', day: 'numeric', month: 'long' }), C = f({ day: 'numeric', month: 'short', year: 'numeric' });
export const largo = d => L.format(aFecha(d)), medio = d => M.format(aFecha(d)), corto = d => C.format(aFecha(d));
export const dias = n => (n === 1 ? '1 día' : `${n} días`);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pesos = n => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
export const enDias = n => mas(actual.f, -n);

export async function copia(texto, aviso, bien = 'Copiado.') { try { await navigator.clipboard.writeText(texto); aviso.textContent = bien; } catch { aviso.textContent = 'No se pudo copiar: el navegador no dio permiso.'; } }
export function baja(nombre, dato, tipo = 'text/plain') { const a = document.createElement('a'), u = URL.createObjectURL(dato instanceof Blob ? dato : new Blob([dato], { type: tipo })); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
