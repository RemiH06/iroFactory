// ══════════════════════════════════════════════════════
// DOC CERTIFICATE · certificado de autenticidad de una pieza: sus datos,
// número de certificado, a quién se emite, lugar y fecha, la firma y el sello.
// El sello se estampa al pedirlo (con su caída y su mancha; quieto con
// reduced motion). Se imprime solo el certificado y se copia en Markdown.
//   mount({
//     el, entry: () => pieza ({ numero, titulo, fecha, tecnica, medidas: { w, h }, edicion, origen }),
//     issuer: { name, place }, seal: { letter, label }, storage, reduced })
//   → { refresh() }   // volver a leer la pieza (cuando cambia la obra)
// El tema viste el papel, la tinta y el lacre con sus tokens.
// ══════════════════════════════════════════════════════
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ el, entry, issuer = { name: '', place: '' }, seal = { letter: 'R', label: 'Sello' }, storage, reduced = false } = {}) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root) return null;
  const uid = 'ct-' + Math.random().toString(36).slice(2, 7);
  const today = new Date().toISOString().slice(0, 10);
  let form = { para: '', lugar: issuer.place, fecha: today, firma: issuer.name };
  try { const s = storage && JSON.parse(localStorage.getItem(storage) || 'null'); if (s) form = { ...form, ...s }; } catch { /* en memoria */ }
  let sealed = false;

  const fecha = d => { const x = new Date(d + 'T12:00'); return isNaN(x) ? d : x.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const certNo = p => `${p.numero}-C${String(form.fecha).replace(/-/g, '').slice(2)}`;

  root.innerHTML = `
    <div class="ct-grid">
      <article class="ct-paper" aria-labelledby="${uid}-t">
        <p class="ct-kicker">Certificado de autenticidad</p>
        <h3 class="ct-title" id="${uid}-t"></h3>
        <dl class="ct-data"></dl>
        <p class="ct-text"></p>
        <div class="ct-foot">
          <div class="ct-sign"><span class="ct-signature"></span><span class="ct-line"></span><small>Firma</small></div>
          <div class="ct-seal" aria-hidden="true">${sealSvg(seal.letter)}</div>
        </div>
        <p class="ct-no"></p>
      </article>
      <form class="ct-form" aria-label="Datos del certificado">
        <label for="${uid}-para">Se emite a</label><input id="${uid}-para" name="para" autocomplete="off" placeholder="Nombre de quien adquiere">
        <label for="${uid}-lugar">Lugar</label><input id="${uid}-lugar" name="lugar" autocomplete="off">
        <label for="${uid}-fecha">Fecha</label><input id="${uid}-fecha" name="fecha" type="date">
        <label for="${uid}-firma">Firma</label><input id="${uid}-firma" name="firma" autocomplete="off">
        <div class="ct-actions">
          <button type="button" class="ct-btn primary" data-act="seal">Sellar</button>
          <button type="button" class="ct-btn" data-act="print">Imprimir</button>
          <button type="button" class="ct-btn" data-act="md">Copiar Markdown</button>
        </div>
        <p class="ct-status" role="status"></p>
      </form>
    </div>`;
  const $ = s => root.querySelector(s), f = $('form').elements, status = $('.ct-status');
  Object.entries(form).forEach(([k, v]) => { f[k].value = v; });

  function paint() {
    const p = entry();
    $('.ct-title').textContent = p.titulo;
    $('.ct-data').innerHTML = [
      ['Número de obra', p.numero], ['Fecha', fecha(p.fecha)], ['Técnica', p.tecnica],
      ['Medidas', `${p.medidas.w} × ${p.medidas.h} cm`], ['Edición', p.edicion], ['Origen', p.origen || ''],
    ].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    $('.ct-text').innerHTML = `Certifico que la obra descrita es original y de mi autoría${form.para ? `, y que se entrega a <b>${esc(form.para)}</b>` : ''}. Expedido en ${esc(form.lugar || '…')}, el ${esc(fecha(form.fecha))}.`;
    $('.ct-signature').textContent = form.firma;
    $('.ct-no').textContent = `Certificado ${certNo(p)}`;
  }
  const markdown = () => { const p = entry(); return [`# Certificado de autenticidad · ${p.titulo}`, '', `- Número de obra: ${p.numero}`, `- Fecha: ${fecha(p.fecha)}`, `- Técnica: ${p.tecnica}`, `- Medidas: ${p.medidas.w} × ${p.medidas.h} cm`, `- Edición: ${p.edicion}`, form.para ? `- Se emite a: ${form.para}` : '', `- Expedido en ${form.lugar}, el ${fecha(form.fecha)}`, '', `Firma: ${form.firma}`, '', `Certificado ${certNo(p)}${sealed ? ' · sellado' : ''}`].filter(x => x !== '').join('\n'); };
  const unseal = () => { sealed = false; root.classList.remove('is-sealed', 'is-stamping'); };

  $('form').addEventListener('submit', e => e.preventDefault());
  $('form').addEventListener('input', e => { form[e.target.name] = e.target.value; try { if (storage) localStorage.setItem(storage, JSON.stringify(form)); } catch { /* igual */ } unseal(); paint(); });
  root.querySelector('.ct-actions').addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.act; if (!act) return;
    if (act === 'seal') {
      sealed = true; root.classList.remove('is-stamping');
      if (!reduced) { void root.offsetWidth; root.classList.add('is-stamping'); }
      root.classList.add('is-sealed');
      status.textContent = `Certificado ${certNo(entry())} sellado.`;
    }
    if (act === 'print') { document.body.classList.add('print-cert'); root.classList.add('is-printing'); addEventListener('afterprint', () => { document.body.classList.remove('print-cert'); root.classList.remove('is-printing'); }, { once: true }); print(); }
    if (act === 'md') (navigator.clipboard ? navigator.clipboard.writeText(markdown()) : Promise.reject()).then(() => { status.textContent = 'Certificado copiado como Markdown.'; }, () => { status.textContent = 'No se pudo copiar: el navegador no dio permiso.'; });
  });
  paint();
  return { refresh() { unseal(); paint(); }, markdown };
}

// Sello de lacre: borde irregular de cera derramada, anillo y la letra en relieve.
function sealSvg(letter) {
  const pts = [];
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, r = 46 + Math.sin(i * 2.7) * 2.2 + Math.sin(i * 5.3) * 1.6 + (i % 7 === 0 ? 3 : 0); pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`); }
  return `<svg viewBox="0 0 100 100"><defs><radialGradient id="ct-wax" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="var(--wax-hi, #d9344a)"/><stop offset=".55" stop-color="var(--wax, #9e1024)"/><stop offset="1" stop-color="var(--wax-lo, #4a0610)"/></radialGradient></defs>
    <polygon points="${pts.join(' ')}" fill="url(#ct-wax)"/>
    <circle cx="50" cy="50" r="33" fill="none" stroke="var(--wax-lo, #4a0610)" stroke-width="2.4" opacity=".8"/>
    <circle cx="50" cy="50" r="29" fill="none" stroke="var(--wax-hi, #d9344a)" stroke-width=".8" opacity=".7"/>
    <text x="50" y="52" text-anchor="middle" dominant-baseline="middle" font-family="var(--f-title, serif)" font-size="38" fill="var(--wax-lo, #4a0610)" opacity=".85">${esc(letter)}</text>
    <text x="49" y="51" text-anchor="middle" dominant-baseline="middle" font-family="var(--f-title, serif)" font-size="38" fill="var(--wax-hi, #d9344a)" opacity=".55">${esc(letter)}</text></svg>`;
}
