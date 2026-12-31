// sideral · el Cuaderno: los documentos del ecosistema, abiertos a un lado del cielo. El cielo se recorre para seguir
// entero y cada documento lo anota mientras se lee. Los textos están en la página (`<article data-hoja>`); cada módulo
// de aquí arma lo que sale de los datos. Cada documento tiene su dirección, `#cuaderno/eclipse/Bakery`, y se copia en
// Markdown. Sin WebGL 2 se lee igual, sin anotaciones.
import { el, aMarkdown } from './kit.js';
import { creaLeer } from './hoja-leer.js';
import { creaDiagrama } from './hoja-diagrama.js';
import { creaEclipse } from './hoja-eclipse.js';
import { creaRutas } from './hoja-rutas.js';
import { creaBitacora } from './hoja-bitacora.js';
import { creaNorma } from './hoja-norma.js';

const CREA = { leer: creaLeer, diagrama: creaDiagrama, eclipse: creaEclipse, constelaciones: creaRutas, bitacora: creaBitacora, norma: creaNorma };
export function creaCuaderno(caja, boton, ctx) {
  const { textos, despierta, cam } = ctx, listas = {}, hojas = Object.fromEntries([...caja.querySelectorAll('[data-hoja]')].map(h => [h.dataset.hoja, h])), nav = caja.querySelector('nav'), rollo = caja.querySelector('.rollo'), voz = caja.querySelector('[role="status"]'), alto = caja.querySelector('.alto'); let actual = null, abierto = false;
  const direccion = () => `#cuaderno/${actual}${listas[actual]?.arg ? '/' + listas[actual].arg : ''}`;
  function prepara(q) { // cada documento se arma la primera vez que se abre
    if (listas[q]) return listas[q]; const h = listas[q] = { arg: '' }; return Object.assign(h, CREA[q](hojas[q], { ...ctx, dirige(arg, nueva) { h.arg = arg || ''; if (abierto && actual === q && location.hash !== direccion()) history[nueva ? 'pushState' : 'replaceState'](null, '', direccion()); } }));
  }
  function abre(q, arg = '') { if (q !== 'constelaciones') try { arg = decodeURIComponent(arg); } catch { arg = ''; }
    if (!CREA[q]) q = actual || 'leer'; const otra = q !== actual || !abierto, primera = !abierto; if (abierto && otra) listas[actual]?.sale?.(); actual = q;
    if (!abierto) { abierto = true; caja.hidden = false; document.body.classList.add('con-cuaderno'); boton.setAttribute('aria-pressed', true); mide(); }
    const h = prepara(q); if (otra) { for (const [k, e] of Object.entries(hojas)) e.hidden = k !== q; nav.querySelectorAll('a').forEach(a => a.hash === `#cuaderno/${q}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); rollo.scrollTop = 0; voz.textContent = ''; document.title = `${hojas[q].dataset.titulo} · sideral`; } else if (q !== 'bitacora') rollo.scrollTop = 0;
    h.entra?.(arg, otra); if (primera && !matchMedia('(pointer: coarse)').matches) hojas[q].focus({ preventScroll: true }); despierta();
  }
  function cierra() { if (!abierto) return; listas[actual]?.sale?.(); abierto = false; caja.hidden = true; caja.classList.remove('entero'); alto.textContent = 'Ampliar'; document.body.classList.remove('con-cuaderno'); document.body.style.removeProperty('--pliego'); boton.setAttribute('aria-pressed', false); if (cam) { Object.assign(cam.cubre, { x: 0, y: 0 }); cam.ajusta(); } ctx.alCerrar(); despierta(); }
  function mide() { if (!abierto || !cam) return; const r = { width: caja.offsetWidth, height: caja.offsetHeight }, abajo = r.width > innerWidth * .9; cam.cubre.x = abajo ? 0 : r.width; if (!abajo) cam.cubre.y = 0; else if (!caja.classList.contains('entero')) cam.cubre.y = r.height; cam.ajusta(); document.body.style.setProperty('--pliego', `${abajo ? 0 : r.width}px`); for (const h of Object.values(listas)) h.mide?.(); }
  async function copia() {
    const t = (listas[actual].markdown?.() ?? aMarkdown(hojas[actual])).trim() + '\n'; if (!t.trim()) { voz.textContent = 'Todavía no hay nada que copiar.'; return; }
    try { await navigator.clipboard.writeText(t); voz.textContent = 'Copiado en Markdown.'; } catch { const u = URL.createObjectURL(new Blob([t], { type: 'text/markdown' })); el('a', { href: u, download: `sideral-${actual}.md` }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); voz.textContent = 'Se descargó en Markdown.'; } // sin permiso para copiar, se baja
  }
  caja.querySelector('.copia').onclick = copia; caja.querySelector('.cierra').onclick = () => { cierra(); boton.focus({ preventScroll: true }); }; alto.onclick = () => { alto.textContent = caja.classList.toggle('entero') ? 'Reducir' : 'Ampliar'; };
  rollo.addEventListener('click', e => { if (!e.target.closest('a[href^="#cuaderno/"]')) textos.interno(e, rollo); }); // una nota al pie no cambia la dirección
  return { abre, cierra, mide, direccion, get abierto() { return abierto; }, get actual() { return actual; }, get lamina() { return abierto ? listas[actual]?.lamina || null : null; }, viste() { for (const h of Object.values(listas)) h.viste?.(); }, paso(dt) { let mueve = false; for (const h of Object.values(listas)) if (h.paso?.(dt)) mueve = true; return mueve; } };
}
