// ══════════════════════════════════════════════════════
// Doc Errors · cada código con su causa, su arreglo y si conviene
// reintentar. Se busca por número o por palabra (sin acentos ni
// mayúsculas), y los que se reintentan con esperas dobles traen su
// calendario. Vive dentro de `.doc` con las variables de doc-prose.
//   mount({ el, api, onTry })   onTry(codigo): si se pasa, cada error trae
//     un botón para provocarlo (empress lo manda a la Audiencia)
//   esperas(intentos, base, tope) → segundos de cada espera (sin DOM)
// Cada error tiene su ancla: #error-429.
// ══════════════════════════════════════════════════════
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const esperas = (n, base = 1, tope = 30) => Array.from({ length: n }, (_, i) => Math.min(tope, base * 2 ** i));
const TEXTO = { no: 'No reintentes sin corregir: va a fallar igual.', cabecera: 'Reintenta cuando pase lo que dice Retry-After.', doble: 'Reintenta con esperas que se duplican, más un poco de azar.' };

export function mount({ el, api, onTry }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; if (!root) return;
  root.classList.add('doc-err');
  root.innerHTML = `<label class="doc-err-q">Buscar por código o por lo que pasó<input type="search" placeholder="429, venció, JSON" autocomplete="off"></label>
    <p class="doc-err-n" role="status"></p>
    <div class="doc-err-list">${api.errores.map(e => `<details id="error-${e.codigo}" data-t="${esc(llano(`${e.codigo} ${e.titulo} ${e.causa} ${e.arreglo}`))}"><summary><b>${e.codigo}</b>${esc(e.titulo)}</summary><div>
      <dl><dt>Causa</dt><dd>${esc(e.causa)}</dd><dt>Arreglo</dt><dd>${esc(e.arreglo)}</dd><dt>¿Reintentar?</dt><dd>${TEXTO[e.espera]}</dd></dl>
      ${e.espera === 'doble' ? `<label class="doc-err-int">Intentos <input type="range" min="1" max="8" value="5"><output></output></label><ol class="doc-err-cal" aria-label="Espera antes de cada reintento"></ol>` : ''}
      ${onTry ? `<button type="button" data-try="${e.codigo}">Provocar un ${e.codigo}</button>` : ''}</div></details>`).join('')}</div>`;
  const items = [...root.querySelectorAll('details')], aviso = root.querySelector('.doc-err-n');
  root.querySelector('input[type="search"]').addEventListener('input', e => {
    const t = llano(e.target.value.trim()); let n = 0;
    items.forEach(d => { const si = t.split(/\s+/).every(p => d.dataset.t.includes(p)); d.hidden = !si; n += si; });
    aviso.textContent = !t ? '' : n ? `${n} de ${items.length}` : 'Ningún error coincide. Prueba con el número.';
  });
  root.querySelectorAll('.doc-err-int').forEach(l => { const i = l.querySelector('input'), pinta = () => { const s = esperas(+i.value), total = s.reduce((a, b) => a + b, 0); l.querySelector('output').textContent = `${i.value}, ${total} s en total`; l.nextElementSibling.innerHTML = s.map(x => `<li style="--w:${x / 30}"><span>${x} s</span></li>`).join(''); }; i.addEventListener('input', pinta); pinta(); });
  root.querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => onTry(+b.dataset.try)));
  // los enlaces #error-n abren su ficha, aunque la búsqueda la tuviera oculta
  const ancla = () => { const d = /^#error-\d+$/.test(location.hash) && root.querySelector(location.hash); if (d) { d.hidden = false; d.open = true; d.scrollIntoView({ block: 'center' }); } };
  addEventListener('hashchange', ancla); ancla();
}
