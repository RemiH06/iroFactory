// sideral · el salto (Ctrl + K o /): se escribe un nombre, un área o una herramienta y se viaja hasta ahí.
import { el, trozos } from './kit.js';

export function creaSalto(dialogo, { mapa, indice, alElegir }) {
  dialogo.innerHTML = '<form method="dialog"><input type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="salto-lista" aria-label="Repositorio, área o herramienta" placeholder="Repositorio, área o herramienta" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button value="no" aria-label="Cerrar la búsqueda">Cerrar</button></form><ul id="salto-lista" role="listbox" aria-label="Destinos"></ul><p role="status"></p>';
  const caja = dialogo.querySelector('input'), lista = dialogo.querySelector('ul'), nota = dialogo.querySelector('p'), { datos } = mapa; let hay = [], cual = 0;
  const vecinos = () => { const n = mapa.aqui?.(), rs = n ? mapa.lazos(n).map(z => z.otro) : [], v = [...new Set(rs)].map(o => indice.repos.find(e => e.n === o)).filter(Boolean); return v.length ? v : indice.repos.toSorted((a, b) => b.r.commits90 - a.r.commits90); }; // sin escribir nada: lo que se relaciona con este lugar, o lo más activo
  function pinta() {
    const q = caja.value.trim(); hay = (q ? indice.busca(q) : vecinos()).slice(0, 8); cual = 0;
    lista.replaceChildren(...hay.map((e, i) => { const por = indice.porQue(e, q); return el('li', { id: 'salto-' + i, role: 'option', onclick: () => elige(i), onpointermove: () => { if (cual !== i) marca(i); } }, el('b', {}, ...trozos(e.nombre)), el('span', { textContent: por.length ? `${e.pie || e.area.nombre} · hecho con ${por.slice(0, 3).join(', ')}` : e.pie || e.area.nombre })); }));
    nota.textContent = hay.length ? '' : `No hay nada que se llame así ni que esté hecho con eso. El catálogo tiene la lista completa.`; marca(0);
  }
  function marca(i) { cual = i; [...lista.children].forEach((li, j) => { li.setAttribute('aria-selected', j === i); li.classList.toggle('es', j === i); }); if (hay.length) { caja.setAttribute('aria-activedescendant', 'salto-' + i); lista.children[i].scrollIntoView({ block: 'nearest' }); } else caja.removeAttribute('aria-activedescendant'); }
  function elige(i) { const e = hay[i]; if (!e) return; dialogo.close(); alElegir(e.n); }
  caja.addEventListener('input', pinta);
  caja.addEventListener('keydown', e => { const N = hay.length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (N) marca((cual + (e.key === 'ArrowDown' ? 1 : N - 1)) % N); } else if (e.key === 'Enter') { e.preventDefault(); elige(cual); } });
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  return { abre() { if (dialogo.open) return; caja.value = ''; dialogo.showModal(); pinta(); caja.focus(); } };
}
