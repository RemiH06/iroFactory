// rem · la paleta como frascos de tinta de la sacristía: cada token del tema es
// un frasco con su nombre, su valor en el modo actual y su uso. La tinta se
// mece un poco (quieta con reduced motion) y se vuelve a llenar al cambiar de modo.
//
// mount({ el, tokens: [[var, nombre, uso]], reduced })
import { cssVar, onTheme } from '../../core/core.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ el, tokens, reduced = false }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root) return;
  root.classList.add('frascos');
  if (reduced) root.classList.add('is-still');
  root.innerHTML = tokens.map(([v, name, use], i) => { const top = 30 + 66 * (1 - (0.62 + ((i * 37) % 30) / 100)); return `
    <figure class="frasco" style="--ink:var(${v});--d:-${((i * 0.37) % 2).toFixed(2)}s">
      <svg viewBox="0 0 60 96" aria-hidden="true">
        <defs><clipPath id="fr-c${i}"><path d="M20 22h20v8c9 4 14 12 14 24v30c0 5-3 8-8 8H14c-5 0-8-3-8-8V54c0-12 5-20 14-24z"/></clipPath></defs>
        <g clip-path="url(#fr-c${i})"><rect class="fr-ink" x="-20" y="${top.toFixed(1)}" width="100" height="96"/><g transform="translate(0 ${(top - 3).toFixed(1)})"><path class="fr-wave" d="M-20 3q10-3 20 0t20 0t20 0t20 0t20 0v4h-100z"/></g></g>
        <path class="fr-glass" d="M20 22h20v8c9 4 14 12 14 24v30c0 5-3 8-8 8H14c-5 0-8-3-8-8V54c0-12 5-20 14-24z"/>
        <rect class="fr-cork" x="19" y="8" width="22" height="15" rx="2"/>
        <path class="fr-shine" d="M12 56c0-8 3-14 8-17"/>
      </svg>
      <figcaption><b>${esc(name)}</b><code data-v="${esc(v)}"></code><span>${esc(use)}</span></figcaption>
    </figure>`; }).join('');
  const paint = () => root.querySelectorAll('code[data-v]').forEach(c => { c.textContent = cssVar(c.dataset.v); });
  paint(); onTheme(paint);
}
