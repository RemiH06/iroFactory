// La cosmogonía en la página: una parada por momento, con el texto de un lado y la escena detrás (`herbario.js`
// lee `data-n` y lleva el avance). Abajo, los doce signos: son el índice de la sección y se entintan al pasar.
import { FIGURAS } from './cuerpos.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const signo = k => `<svg viewBox="-1.5 -1.5 3 3" aria-hidden="true"><polygon points="${FIGURAS[k - 1].map(([x, y]) => `${x.toFixed(3)},${(-y).toFixed(3)}`).join(' ')}"/></svg>`;

export function mount({ host, paradas, fichas = {} }) {
  const ids = paradas.map(p => p.id || (p.k ? `instante-${p.k}` : 'antes')), doce = paradas.filter(p => p.k);
  host.innerHTML = paradas.map((p, n) => `
<article class="ex-parada co-parada" id="${ids[n]}" data-pose="cosmos" data-n="${n}" data-lado="1" data-voz${p.k ? ` data-k="${p.k}"` : ''}>
  <div class="panel">
    ${n ? `<h3 tabindex="-1">${esc(p.titulo)}</h3>` : `<h2 id="h-cosmogonia" tabindex="-1">${esc(p.titulo)}</h2>`}
    ${p.fuerza ? `<p class="co-fuerza">${signo(p.k)}${esc(p.fuerza)}${fichas[p.k] ? `<a href="#deidad-${fichas[p.k]}">Su ficha</a>` : ''}</p>` : ''}
    <blockquote>${esc(p.cita)}</blockquote>
    <p>${esc(p.texto)}</p>
    ${p.tesoro ? `<dl class="co-tesoro"><dt>${esc(p.tesoro)}</dt><dd>${p.alias.map(esc).join(', ')}</dd></dl>` : ''}
    ${p.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(p.duda)}</p>` : ''}
  </div>
</article>`).join('') + `
<nav class="co-signos" data-voz aria-label="Los doce instantes"><ol>${doce.map(p => `<li><a href="#instante-${p.k}" data-k="${p.k}" aria-label="${p.k}, ${esc(p.titulo)}">${signo(p.k)}<span aria-hidden="true">${esc(p.titulo)}</span></a></li>`).join('')}</ol></nav>`;
  const signos = [...host.querySelectorAll('.co-signos a')];
  return { lee(el) { const n = el.dataset.n === undefined || !host.contains(el) ? -1 : +el.dataset.n; document.body.classList.toggle('en-cosmos', n >= 0); for (const a of signos) { const k = +a.dataset.k; a.classList.toggle('ya', n - 2 >= k); if (n - 2 === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); } } };
}
