// ══════════════════════════════════════════════════════
// DOC ARTWORK · ficha de pieza de un catálogo razonado: número, título,
// fecha, técnica, medidas, edición, estado, precio, procedencia y
// exposiciones, más la cédula de muro como la que se pega junto a la pieza.
// El estado «vendida» lleva el punto rojo de las galerías. Los campos se
// editan en su lugar, se guardan en el navegador por pieza y se exportan a
// Markdown o JSON.
//   mount({
//     el, entries: [{ id, numero, titulo, fecha, tecnica, medidas: { w, h }, edicion,
//                     estado, precio, procedencia, exposiciones: [], origen, imagen }],
//     states: [[valor, etiqueta]], sold: 'vendida', base: ruta de las imágenes,
//     storage: prefijo de localStorage, currency: 'MXN', onSelect(id) })
//   → { select(id), current() }
// Sin JS se queda lo que traiga `el`.
// ══════════════════════════════════════════════════════
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ el, entries, states, sold = 'vendida', base = '', storage, currency = 'MXN', onSelect = () => {} } = {}) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root || !entries?.length) return null;
  const uid = 'aw-' + Math.random().toString(36).slice(2, 7);
  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 0 });
  const key = id => storage && `${storage}:${id}`;
  const load = e => { try { const s = key(e.id) && JSON.parse(localStorage.getItem(key(e.id)) || 'null'); return s ? { ...e, ...s } : structuredClone(e); } catch { return structuredClone(e); } };
  let cur = load(entries[0]);

  const year = d => String(d || '').slice(0, 4);
  const dims = v => `${v.medidas.w} × ${v.medidas.h} cm`;
  const price = v => (v.precio > 0 ? money.format(v.precio) : 'No aplica');
  const label = v => (states.find(s => s[0] === v.estado) || [v.estado, v.estado])[1];

  root.innerHTML = `
    <div class="aw-bar">
      <label for="${uid}-sel">Pieza</label>
      <select id="${uid}-sel">${entries.map(e => `<option value="${esc(e.id)}">${esc(e.numero)} · ${esc(e.titulo)}</option>`).join('')}</select>
    </div>
    <div class="aw-grid">
      <figure class="aw-fig"><img alt="" width="1600" height="900"><span class="aw-dot" aria-hidden="true"></span>
        <figcaption class="aw-label" aria-label="Cédula de muro"></figcaption></figure>
      <form class="aw-form" aria-label="Ficha de la pieza">
        <div class="aw-row"><label for="${uid}-titulo">Título</label><input id="${uid}-titulo" name="titulo" autocomplete="off"></div>
        <div class="aw-row"><label for="${uid}-fecha">Fecha</label><input id="${uid}-fecha" name="fecha" type="date"></div>
        <div class="aw-row wide"><label for="${uid}-tecnica">Técnica</label><input id="${uid}-tecnica" name="tecnica" autocomplete="off"></div>
        <div class="aw-row"><span class="aw-l" id="${uid}-m">Medidas (cm)</span><span class="aw-dims" role="group" aria-labelledby="${uid}-m"><input name="w" type="number" min="1" aria-label="Ancho en centímetros"> × <input name="h" type="number" min="1" aria-label="Alto en centímetros"></span></div>
        <div class="aw-row"><label for="${uid}-edicion">Edición</label><input id="${uid}-edicion" name="edicion" autocomplete="off"></div>
        <div class="aw-row"><label for="${uid}-estado">Estado</label><select id="${uid}-estado" name="estado">${states.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select></div>
        <div class="aw-row"><label for="${uid}-precio">Precio (${currency})</label><input id="${uid}-precio" name="precio" type="number" min="0" step="500"></div>
        <div class="aw-row wide"><label for="${uid}-procedencia">Procedencia</label><input id="${uid}-procedencia" name="procedencia" autocomplete="off"></div>
        <div class="aw-row wide"><label for="${uid}-exposiciones">Exposiciones <small>una por renglón</small></label><textarea id="${uid}-exposiciones" name="exposiciones" rows="2"></textarea></div>
      </form>
    </div>
    <div class="aw-actions"><button type="button" class="aw-btn" data-act="md">Copiar Markdown</button><button type="button" class="aw-btn" data-act="json">Descargar JSON</button><button type="button" class="aw-btn quiet" data-act="reset">Volver al ejemplo</button></div>
    <p class="aw-status" role="status"></p>`;
  const $ = s => root.querySelector(s), form = $('form'), status = $('.aw-status');

  const markdown = v => [
    `# ${v.numero} · ${v.titulo}`, '',
    `| Campo | Valor |`, `|---|---|`,
    `| Fecha | ${v.fecha} |`, `| Técnica | ${v.tecnica} |`, `| Medidas | ${dims(v)} |`, `| Edición | ${v.edicion} |`,
    `| Estado | ${label(v)} |`, `| Precio | ${price(v)} |`, `| Procedencia | ${v.procedencia} |`, `| Origen | ${v.origen || ''} |`, '',
    '## Exposiciones', '', ...v.exposiciones.map(x => `- ${x}`), '',
  ].join('\n');

  function paint() {
    const v = cur;
    $('.aw-fig img').src = base + v.imagen;
    $('.aw-fig img').alt = `${v.titulo}, ${v.tecnica.toLowerCase()}`;
    root.dataset.estado = v.estado;
    $('.aw-dot').hidden = v.estado !== sold;
    $('.aw-label').innerHTML = `<b>${esc(v.titulo)}</b>, ${esc(year(v.fecha))}<br>${esc(v.tecnica)}<br>${esc(dims(v))} · ed. ${esc(v.edicion)}<br><span class="aw-state">${v.estado === sold ? '● ' : ''}${esc(label(v))}${v.precio > 0 && v.estado !== sold ? ' · ' + esc(price(v)) : ''}</span>`;
  }
  function fill() {
    const v = cur, f = form.elements;
    f.titulo.value = v.titulo; f.fecha.value = v.fecha; f.tecnica.value = v.tecnica; f.w.value = v.medidas.w; f.h.value = v.medidas.h;
    f.edicion.value = v.edicion; f.estado.value = v.estado; f.precio.value = v.precio; f.procedencia.value = v.procedencia; f.exposiciones.value = v.exposiciones.join('\n');
    $('select').value = v.id;
    paint();
  }
  const save = () => { try { if (key(cur.id)) localStorage.setItem(key(cur.id), JSON.stringify(cur)); } catch { /* sin almacenamiento */ } };

  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', e => {
    const n = e.target.name, val = e.target.value;
    if (n === 'w' || n === 'h') cur.medidas[n] = Math.max(1, +val || 1);
    else if (n === 'precio') cur.precio = Math.max(0, +val || 0);
    else if (n === 'exposiciones') cur.exposiciones = val.split('\n').map(s => s.trim()).filter(Boolean);
    else cur[n] = val;
    save(); paint();
  });
  $('select').addEventListener('change', e => select(e.target.value));
  root.querySelector('.aw-actions').addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.act; if (!act) return;
    if (act === 'md') (navigator.clipboard ? navigator.clipboard.writeText(markdown(cur)) : Promise.reject()).then(() => { status.textContent = `Ficha de ${cur.titulo} copiada como Markdown.`; }, () => { status.textContent = 'No se pudo copiar: el navegador no dio permiso.'; });
    if (act === 'json') { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(cur, null, 2)], { type: 'application/json' })), download: `${cur.numero}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); status.textContent = `Se descargó ${cur.numero}.json.`; }
    if (act === 'reset') { try { localStorage.removeItem(key(cur.id)); } catch { /* igual */ } cur = structuredClone(entries.find(x => x.id === cur.id)); fill(); status.textContent = 'Regresó la ficha de ejemplo.'; }
  });
  function select(id) { const e = entries.find(x => x.id === id); if (!e || e.id === cur.id) return; cur = load(e); fill(); onSelect(id); }
  fill();
  return { select, current: () => cur, markdown: () => markdown(cur) };
}
