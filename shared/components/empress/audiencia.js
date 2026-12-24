// ══════════════════════════════════════════════════════
// Audiencia · el juguete de empress. Se arma una petición (una ranura por
// método), el fénix la lleva y regresa con la respuesta sellada: 准
// aprobada, 駁 rechazada. Responde corte.js, así que lo que se registra
// existe de verdad hasta recargar la página. Un 500 agrieta el jarrón.
//   mount({ el, api, piezas, volar, quebrar }) → { provocar(codigo) }
// ══════════════════════════════════════════════════════
import { crearCorte, PASOS } from './corte.js';
import { TRAZOS } from '../../../assets/data/empress/trazos.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RANURAS = [['GET', 'Consultar'], ['POST', 'Registrar'], ['PUT', 'Corregir'], ['DELETE', 'Retirar']];
const FRASES = { 200: 'Concedida', 201: 'Registrada', 204: 'Retirada, sin cuerpo' };
const NUEVA = '{\n  "nombre": "Cuenco de lotos",\n  "esmalte": "cobalto",\n  "alto_cm": 12\n}';

export function mount({ el, api, piezas, volar = () => Promise.resolve(), quebrar = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; if (!root) return;
  let corte = crearCorte(api, piezas), ocupada = false;
  root.classList.add('aud');
  root.innerHTML = `<form class="aud-form" novalidate>
      <fieldset class="aud-ranuras"><legend>Ranura</legend>${RANURAS.map(([m, t], i) => `<label><input type="radio" name="metodo" value="${m}"${i ? '' : ' checked'}><span><b>${m}</b>${t}</span></label>`).join('')}</fieldset>
      <p class="aud-ruta"><code></code></p>
      <div class="aud-campos">
        <label data-si="id">Pieza<input name="id" list="aud-ids" autocomplete="off" spellcheck="false"><datalist id="aud-ids"></datalist></label>
        <label>Rango<select name="rango">${api.rangos.map((r, i) => `<option value="${i}">${esc(r.nombre)}</option>`).join('')}</select></label>
        <label>Llave<select name="llave"><option value="vigente">Vigente</option><option value="vencida">Vencida</option><option value="ninguna">Sin llave</option></select></label>
        <label>Servicio<select name="falla"><option value="0">Funciona</option><option value="500">Se rompe</option><option value="503">En mantenimiento</option></select></label>
      </div>
      <label data-si="cuerpo" class="aud-cuerpo">Cuerpo, en JSON<textarea name="cuerpo" rows="5" spellcheck="false">${NUEVA}</textarea></label>
      <div class="aud-pie"><button class="btn btn-lleno">Presentar</button><p class="aud-cuota"><span></span><i aria-hidden="true"><b></b></i></p><button type="button" class="btn" data-gasta>Gastar la cuota</button></div>
    </form>
    <ol class="aud-pasos" aria-label="Por dónde pasa la petición">${PASOS.map(p => `<li>${p}</li>`).join('')}</ol>
    <div class="aud-resp" role="status"><p class="aud-vacio">Todavía no presentas nada. Empieza con GET.</p></div>
    <ol class="aud-bitacora" aria-label="Últimas peticiones"></ol>`;
  const f = root.querySelector('form'), $ = s => root.querySelector(s), resp = $('.aud-resp'), pasos = [...root.querySelectorAll('.aud-pasos li')];
  const lee = () => { const d = Object.fromEntries(new FormData(f)); return { ...d, id: d.metodo === 'POST' ? '' : d.id.trim(), rango: +d.rango, falla: +d.falla }; };
  const cuota = () => {
    const u = corte.uso(+f.rango.value, Date.now()); $('.aud-cuota span').textContent = `${u.usadas} de ${u.limite} por minuto${u.usadas ? `, se repone en ${u.segundos} s` : ''}`;
    $('.aud-cuota b').style.width = `${u.usadas / u.limite * 100}%`; $('.aud-cuota').classList.toggle('es-llena', u.usadas >= u.limite);
  };
  const forma = () => {
    const p = lee(), conId = p.metodo !== 'POST', conCuerpo = p.metodo === 'POST' || p.metodo === 'PUT';
    $('[data-si="id"]').hidden = !conId; $('[data-si="cuerpo"]').hidden = !conCuerpo;
    f.id.placeholder = p.metodo === 'GET' ? 'vacío: todas' : 'pz_0417';
    $('.aud-ruta code').textContent = `${p.metodo} /v1/piezas${conId && (p.id || p.metodo !== 'GET') ? `/${p.id || '{id}'}` : ''}`;
    $('#aud-ids').innerHTML = corte.ids().map(i => `<option value="${i}">`).join(''); cuota();
  };
  const muestra = (p, r) => {
    const bien = r.estado < 400, frase = bien ? FRASES[r.estado] : api.errores.find(e => e.codigo === r.estado).titulo, signo = bien ? '准' : '駁';
    pasos.forEach((li, i) => { li.className = `es-${r.pasos[i][1]}`; li.innerHTML = `${r.pasos[i][0]}<span class="sr-only">: ${r.pasos[i][1]}</span>`; });
    resp.innerHTML = `<svg class="aud-sello ${bien ? 'es-ok' : 'es-mal'}" viewBox="-90 -90 1180 1180" role="img" aria-label="${bien ? 'Sello de aprobada' : 'Sello de rechazada'}"><rect x="-50" y="-50" width="1100" height="1100" rx="70"/><path d="${TRAZOS[signo]}"/></svg>
      <p class="aud-estado"><b>${r.estado}</b> ${esc(frase)}</p>
      <pre tabindex="0"><code>${esc(Object.entries(r.cabeceras).map(([k, v]) => `${k}: ${v}`).join('\n'))}${r.cuerpo ? `\n\n${esc(JSON.stringify(r.cuerpo, null, 2))}` : ''}</code></pre>
      ${bien ? '' : `<p><a href="#error-${r.estado}">Cómo se arregla un ${r.estado}</a></p>`}`;
    const li = document.createElement('li'); li.className = bien ? 'es-ok' : 'es-mal'; li.innerHTML = `<b>${r.estado}</b> <code>${esc($('.aud-ruta code').textContent)}</code> <span>${esc(api.rangos[p.rango].nombre)}</span>`;
    const lista = $('.aud-bitacora'); lista.prepend(li); while (lista.children.length > 5) lista.lastChild.remove();
    if (r.estado === 500) quebrar();
  };
  const presenta = async () => {
    if (ocupada) return; ocupada = true;
    const p = lee(), b = $('.btn-lleno'), r = corte.pedir(p); b.setAttribute('aria-disabled', 'true'); b.textContent = 'En camino';
    pasos.forEach(li => { li.className = ''; }); resp.classList.add('es-espera');
    try { await volar(); } finally { muestra(p, r); resp.classList.remove('es-espera'); b.removeAttribute('aria-disabled'); b.textContent = 'Presentar'; ocupada = false; forma(); }
  };
  f.addEventListener('submit', e => { e.preventDefault(); presenta(); });
  f.addEventListener('input', forma);
  $('[data-gasta]').addEventListener('click', () => { corte.gastar(+f.rango.value); cuota(); });
  setInterval(() => { if (!document.hidden) cuota(); }, 1000);
  forma();

  return {
    // deja el formulario listo para que falle con ese código, y lo presenta
    provocar(codigo) {
      if (ocupada) return;
      if (!corte.ids().length) corte = crearCorte(api, piezas);
      const id = corte.ids()[0], pon = v => { for (const [k, x] of Object.entries({ metodo: 'GET', id: '', rango: 2, llave: 'vigente', falla: 0, cuerpo: NUEVA, ...v })) f.elements[k].value = x; };
      const nombre = corte.nombre(id);
      pon({ 400: { metodo: 'POST', cuerpo: '{\n  "nombre": "Cuenco de lotos",\n  "esmalte": "cobalto"' }, 401: { llave: 'vencida' }, 403: { metodo: 'DELETE', id, rango: 0 }, 404: { id: 'pz_9999' }, 409: { metodo: 'POST', cuerpo: JSON.stringify({ nombre, esmalte: 'cobalto' }, null, 2) }, 422: { metodo: 'POST', cuerpo: '{\n  "nombre": "Cuenco de lotos",\n  "esmalte": "rojo"\n}' }, 429: { rango: 0 }, 500: { falla: 500 }, 503: { falla: 503 } }[codigo]);
      if (codigo === 429) corte.gastar(0);
      forma(); presenta();
    }
  };
}
