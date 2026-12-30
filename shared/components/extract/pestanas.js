// Vistas de una misma ficha: una tira de pestañas (flechas, Inicio y Fin) y sus paneles.
export const tira = (uid, vistas, activa, nombre) => `<div class="ex-vistas" role="tablist" aria-label="${nombre}">${vistas.map(([k, t]) => `<button type="button" role="tab" id="${uid}-t-${k}" data-vista="${k}" aria-controls="${uid}-${k}" aria-selected="${k === activa}" tabindex="${k === activa ? 0 : -1}">${t}</button>`).join('')}</div>`;
export const vista = (uid, k, activa, html) => `<div class="ex-vista" role="tabpanel" id="${uid}-${k}" data-de="${k}" aria-labelledby="${uid}-t-${k}"${k === activa ? '' : ' hidden'}>${html}</div>`;

// Oye los cambios de todas las tiras que haya dentro de `raiz`, también las que se dibujen después.
export function pestanas(raiz, alCambiar = () => {}) {
  const pon = (b, foco) => { const t = b.closest('[role=tablist]'); for (const x of t.children) { const si = x === b; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !si; } if (foco) b.focus({ preventScroll: true }); alCambiar(b.dataset.vista, t); };
  raiz.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b && b.getAttribute('aria-selected') !== 'true') pon(b); });
  raiz.addEventListener('keydown', e => { const b = e.target.closest('[role=tab]'); if (!b) return; const L = [...b.parentElement.children], i = L.indexOf(b), j = { ArrowRight: (i + 1) % L.length, ArrowLeft: (i + L.length - 1) % L.length, Home: 0, End: L.length - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); pon(L[j], true); });
}
