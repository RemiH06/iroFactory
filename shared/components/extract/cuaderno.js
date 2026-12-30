// El cuaderno: letra y contraste en vivo, y los frascos que infunden la hoja.
import { onTheme } from '../../core/core.js';
import { mount as muestra } from '../doc-specimen/doc-specimen.js';

export function mount({ libros, seccion, estados = ['Listo', 'Aviso', 'Error'], alTeñir = () => {} }) {
  let H = null; const caja = seccion.querySelector('#frascos');
  caja.innerHTML = [{ id: '', sabor: 'Papel' }, ...libros].map(l => `<button type="button" data-id="${l.id}" ${l.id ? `data-tinte="${l.id}"` : ''} aria-pressed="${!l.id}"><span aria-hidden="true"></span>${l.sabor}</button>`).join('');
  muestra({ type: { el: '#ex-letra', fonts: [{ name: 'Oliviria nace del sello', family: 'var(--titulo)', weight: 500, size: 38, use: 'Grenze · títulos, nombres y botones' }, { name: 'La savia sube de libro en libro', family: 'var(--cuerpo)', size: 21, use: 'Literata · texto y datos' }, { name: 'Kid with cancer gotta kill God of Thunder.', family: 'var(--cuerpo)', style: 'italic', size: 21, use: 'Literata itálica · frases y notas' }] } });
  const contraste = () => { // los pares se miden con los tokens de la hoja, que cambian con la infusión
    const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, s = getComputedStyle(seccion), t = n => s.getPropertyValue(n).trim();
    seccion.querySelector('#ex-contraste').innerHTML = [['--text', '--bg', 'Texto'], ['--text2', '--bg', 'Lápiz'], ['--accent', '--bg', 'Acento'], ['--text', '--bg2', 'Texto sobre papel doblado'], ['--ok', '--bg', estados[0]], ['--warn', '--bg', estados[1]], ['--danger', '--bg', estados[2]]].map(([f, b, n]) => { const x = lum(t(f)), y = lum(t(b)), r = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); return `<li><span class="spec-chip" style="color:var(${f});background:var(${b})" aria-hidden="true">Aa</span><span class="spec-name">${n}</span><span class="spec-ratio">${r.toFixed(1)}:1</span><span class="spec-pill ${r >= 4.5 ? 'ok' : 'danger'}">${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'no pasa'}</span></li>`; }).join('');
    for (const e of seccion.querySelectorAll('.swatch-hex[id^="hex-"]')) { e.textContent = t('--' + e.id.slice(4)).toUpperCase(); const x = lum(t('--' + e.id.slice(4))); e.style.color = x > .3 ? '#35242F' : '#EFE4EC'; }
  };
  caja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id, r = b.getBoundingClientRect(); for (const x of caja.children) x.setAttribute('aria-pressed', x === b); if (id) seccion.dataset.tinte = id; else delete seccion.dataset.tinte; contraste(); alTeñir(seccion, id); H?.tiñe(seccion, id, (r.left + r.width / 2) / innerWidth, 1 - (r.top + 22) / innerHeight); });
  contraste(); onTheme(() => requestAnimationFrame(contraste)); new MutationObserver(contraste).observe(seccion, { attributes: true, attributeFilter: ['class'] });   // el modo le llega a la hoja cuando la alcanza la noche
  return { une(h) { H = h; } };
}
