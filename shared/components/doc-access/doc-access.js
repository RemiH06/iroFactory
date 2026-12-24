// ══════════════════════════════════════════════════════
// Doc Access · quién puede pedir qué, y cuánto. Matriz de rangos contra
// endpoints (los rangos se heredan: cada uno puede lo del anterior) y una
// calculadora de cuotas: con tantas peticiones por minuto, a qué rango le
// alcanza, cuántas se rechazan y cuánto dura la cuota del día.
// Vive dentro de `.doc` con las variables de doc-prose.
//   mount({ el, api })     api.rangos: [{ nombre, puede, minuto, dia|null }]
//   alcanza(rango, ritmo) → { rechazadas, horas }   (sin DOM)
// ══════════════════════════════════════════════════════
import { copiar } from '../doc-api/doc-api.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => n.toLocaleString('es-MX');

export function alcanza(r, ritmo) {
  const pasan = Math.min(ritmo, r.minuto);
  return { rechazadas: ritmo - pasan, horas: r.dia === null || r.dia >= pasan * 1440 ? null : r.dia / pasan / 60 };
}
const dura = h => (h === null ? 'todo el día' : h >= 1 ? `${h.toFixed(1).replace('.0', '')} h` : `${Math.round(h * 60)} min`);

export function mount({ el, api }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; if (!root) return;
  const R = api.rangos, tope = Math.max(...R.map(r => r.minuto)) * 1.25, aRitmo = v => Math.max(1, Math.round(Math.pow(tope, v / 100)));
  root.classList.add('doc-acc');
  root.innerHTML = `<div class="doc-acc-scroll" tabindex="0" role="region" aria-label="Matriz de rangos"><table>
      <thead><tr><th scope="col">Endpoint</th>${R.map((r, i) => `<th scope="col" data-r="${i}">${esc(r.nombre)}</th>`).join('')}</tr></thead>
      <tbody>${api.endpoints.map(e => `<tr><th scope="row"><b class="doc-api-m">${e.metodo}</b> <code>${esc(e.ruta)}</code></th>${R.map((_, i) => `<td data-r="${i}" class="${i >= e.rango ? 'si' : 'no'}"><span aria-hidden="true"></span><span class="sr-only">${i >= e.rango ? 'sí' : 'no'}</span></td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Por minuto</th>${R.map((r, i) => `<td data-r="${i}">${num(r.minuto)}</td>`).join('')}</tr><tr><th scope="row">Por día</th>${R.map((r, i) => `<td data-r="${i}">${r.dia === null ? 'sin tope' : num(r.dia)}</td>`).join('')}</tr></tfoot></table></div>
    <h3>¿Qué rango necesitas?</h3>
    <label class="doc-acc-ritmo">Peticiones por minuto <output></output><input type="range" min="0" max="100" value="58"></label>
    <ul class="doc-acc-cal">${R.map(r => `<li><b>${esc(r.nombre)}</b><span class="doc-acc-bar" aria-hidden="true"><i></i></span><span class="doc-acc-txt"></span></li>`).join('')}</ul>
    <button type="button" class="doc-acc-copy">Copiar la matriz en Markdown</button>`;
  const rango = root.querySelector('input'), filas = [...root.querySelectorAll('.doc-acc-cal li')];
  const pinta = () => {
    const n = aRitmo(+rango.value); root.querySelector('output').textContent = num(n); rango.setAttribute('aria-valuetext', `${n} por minuto`);
    const listos = R.map(r => { const a = alcanza(r, n); return a.rechazadas === 0 && a.horas === null; }), mejor = listos.indexOf(true);
    filas.forEach((f, i) => {
      const a = alcanza(R[i], n); f.classList.toggle('is-mejor', i === mejor); f.classList.toggle('is-corto', !listos[i]);
      f.querySelector('i').style.width = `${Math.min(100, n / R[i].minuto * 100)}%`;
      f.querySelector('.doc-acc-txt').textContent = a.rechazadas ? `rechaza ${num(a.rechazadas)} por minuto` : a.horas === null ? (i === mejor ? 'alcanza, el rango mínimo' : 'alcanza') : `la cuota del día dura ${dura(a.horas)}`;
    });
  };
  rango.addEventListener('input', pinta); pinta();
  // al pasar por una columna se enciende completa
  root.querySelector('table').addEventListener('pointerover', e => { const c = e.target.closest('[data-r]')?.dataset.r; root.querySelectorAll('table [data-r]').forEach(t => t.classList.toggle('is-col', t.dataset.r === c)); });
  root.querySelector('table').addEventListener('pointerleave', () => root.querySelectorAll('.is-col').forEach(t => t.classList.remove('is-col')));
  root.querySelector('.doc-acc-copy').addEventListener('click', e => copiar([`| Endpoint | ${R.map(r => r.nombre).join(' | ')} |`, `|---|${R.map(() => ':-:|').join('')}`, ...api.endpoints.map(x => `| \`${x.metodo} ${x.ruta}\` | ${R.map((_, i) => (i >= x.rango ? 'sí' : 'no')).join(' | ')} |`), `| Por minuto | ${R.map(r => num(r.minuto)).join(' | ')} |`, `| Por día | ${R.map(r => (r.dia === null ? 'sin tope' : num(r.dia))).join(' | ')} |`].join('\n'), e.currentTarget));
}
