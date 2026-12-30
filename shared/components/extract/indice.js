// El índice: la planta entera con el nombre de cada parte. Sale solo cuando la planta termina de crecer, y desde
// cualquier lugar con el botón «La planta»: la cámara se aleja, se elige un órgano y la cámara cae sobre él.
import { $ } from '../../core/core.js';

export function mount({ indice, boton, capitulos, main, marca, libros, antes = () => {} }) {
  const de = Object.fromEntries(libros.map(l => [l.parte, l])), orden = ['hoja', 'baya', 'tallo', 'raiz', 'flor', 'fruto', 'corteza', 'cactacea'];
  indice.innerHTML = orden.map(k => `<a href="#${k}" data-parte="${k}" data-voz><b>${de[k].organo}</b><i>${de[k].sabor}</i></a>`).join('');
  let H = null, regreso = null, desde = 0;
  const abre = si => {
    if (!H || si === H.abierto) return; if (si) regreso = document.activeElement; H.abre(si); document.body.classList.toggle('indice-abierto', si); desde = scrollY;
    main.inert = si; boton.setAttribute('aria-expanded', si); boton.textContent = si ? 'Cerrar' : 'La planta'; if (si) boton.focus({ preventScroll: true }); else if (regreso?.isConnected) regreso.focus({ preventScroll: true });
  };
  // Ir a una sección: se cierra el índice, la página salta y la cámara hace el viaje.
  const ir = (id, a) => { antes(id, a); const el = document.getElementById(id); if (!el) return; regreso = null; abre(false); if (!H?.llega(id)) el.scrollIntoView(); history.replaceState(null, '', '#' + id); el.querySelector('h1, h2, h3')?.focus({ preventScroll: true }); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.doc') || e.metaKey || e.ctrlKey) return; const id = a.getAttribute('href').slice(1); antes(id, a); if (document.getElementById(id)) { e.preventDefault(); ir(id, a); } });
  boton.addEventListener('click', () => abre(!H?.abierto)); addEventListener('keydown', e => { if (e.key === 'Escape' && H?.abierto) abre(false); });
  addEventListener('scroll', () => { if (H?.abierto && Math.abs(scrollY - desde) > innerHeight * .12) abre(false); }, { passive: true });   // bajar también lo cierra: se vuelve a la lectura

  // El título del encabezado es el del libro que se lee: 100% [sabor] Extract.
  const sabor = $(marca); let puesto = '';
  const lee = (el, tinte) => {
    const l = libros.find(x => x.id === tinte), t = l ? l.sabor : '', mandos = boton.parentElement; for (const m of [mandos.parentElement, ...mandos.parentElement.children]) if (tinte) m.dataset.tinte = tinte; else delete m.dataset.tinte; document.body.classList.toggle('en-hoja', el.dataset.pose === 'fondo'); document.body.classList.toggle('corre', !!el.style.getPropertyValue('--alto')); for (const a of capitulos.querySelectorAll('a')) a.toggleAttribute('aria-current', a.hash === '#' + (el.classList.contains('ex-libro') ? 'extractos' : el.closest('section').id)); if (t === puesto) return; puesto = t;
    const viejo = sabor.querySelector('.va'); if (viejo) { viejo.classList.remove('va'); setTimeout(() => viejo.remove(), 450); } let w = 0;
    if (t) { const s = document.createElement('span'); s.textContent = t; s.dataset.tinte = tinte; sabor.append(s); w = s.offsetWidth; s.getBoundingClientRect(); s.classList.add('va'); } sabor.style.width = w ? `calc(${w}px + .28em)` : '0px';
  };
  return { une(h) { H = h; boton.hidden = !h; if (h && location.hash.length > 1) { const id = location.hash.slice(1); antes(id); if (document.getElementById(id)) h.llega(id); } if (h?.vuelve != null) scrollTo({ top: h.vuelve, behavior: 'instant' }); }, ir, lee };
}
