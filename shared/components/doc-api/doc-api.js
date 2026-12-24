// ══════════════════════════════════════════════════════
// Doc API · referencia de endpoints. Se elige una ruta, se cambian sus
// parámetros y el ejemplo (curl, Python o JavaScript) se reescribe con esos
// valores. El documento OpenAPI 3.1 completo se copia o se descarga.
// Vive dentro de `.doc` con las variables de doc-prose.
//   mount({ el, api }) → { abrir(metodo, ruta) }
//   mountCode({ el, peticion }) → { pinta() }   solo el ejemplo con pestañas
// Forma de `api`: ver assets/data/empress/api.js. El lenguaje elegido se
// comparte entre todos los ejemplos de la página.
// ══════════════════════════════════════════════════════
import { ejemplo, openapi, LENGUAJES } from './snippets.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const q = e => (typeof e === 'string' ? document.querySelector(e) : e);
let lenguaje = 'curl'; const oyentes = [];

export async function copiar(texto, boton) {
  const antes = boton.dataset.texto ??= boton.textContent;
  try { await navigator.clipboard.writeText(texto); boton.textContent = 'Copiado'; } catch { boton.textContent = 'No se pudo copiar'; }
  clearTimeout(boton._t); boton._t = setTimeout(() => { boton.textContent = antes; }, 1800);
}

export function mountCode({ el, peticion }) {
  const root = q(el); if (!root) return { pinta() {} };
  root.classList.add('doc-code');
  root.innerHTML = `<div class="doc-code-bar"><div role="group" aria-label="Lenguaje del ejemplo">${LENGUAJES.map(([id, n]) => `<button type="button" data-l="${id}">${n}</button>`).join('')}</div><button type="button" class="doc-code-copy" aria-live="polite">Copiar</button></div><pre tabindex="0"><code></code></pre>`;
  const pinta = () => { root.querySelector('code').textContent = ejemplo(lenguaje, peticion()); root.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lenguaje)); };
  root.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => { lenguaje = b.dataset.l; oyentes.forEach(f => f()); }));
  root.querySelector('.doc-code-copy').addEventListener('click', e => copiar(ejemplo(lenguaje, peticion()), e.currentTarget));
  oyentes.push(pinta); pinta();
  return { pinta };
}

export function mount({ el, api }) {
  const root = q(el); if (!root) return;
  let act = api.endpoints[0], val = {};
  const grupos = [...new Set(api.endpoints.map(e => e.grupo))];
  root.classList.add('doc-api');
  root.innerHTML = `<nav class="doc-api-list" aria-label="Endpoints">${grupos.map(g => `<p>${esc(g)}</p><ul>${api.endpoints.map((e, i) => (e.grupo === g ? `<li><button type="button" data-i="${i}"><b class="doc-api-m">${e.metodo}</b><code>${esc(e.ruta)}</code></button></li>` : '')).join('')}</ul>`).join('')}</nav>
    <div class="doc-api-det"></div>
    <div class="doc-api-exp"><span>Contrato completo, OpenAPI 3.1</span><button type="button" data-copia>Copiar</button><button type="button" data-baja>Descargar</button></div>`;
  const det = root.querySelector('.doc-api-det');
  const campos = e => [...(e.params || []), ...(e.cuerpo || []).map(c => ({ ...c, en: 'body' }))];
  const DONDE = { path: 'ruta', query: 'consulta', body: 'cuerpo' };
  // el texto de un campo, al tipo que pide la API
  const leer = c => { const t = val[c.nombre + c.en]; if (t === '' || t === undefined) return undefined; if (c.tipo === 'array') return t.split(',').map(s => s.trim()).filter(Boolean); if (c.tipo === 'number' || c.tipo === 'integer') return Number.isFinite(+t) ? +t : t; return t; };
  const peticion = () => {
    let ruta = act.ruta; const qs = new URLSearchParams(), cuerpo = {};
    campos(act).forEach(c => { const v = leer(c); if (c.en === 'path') ruta = ruta.replace(`{${c.nombre}}`, encodeURIComponent(v ?? `{${c.nombre}}`)); else if (v !== undefined) c.en === 'query' ? qs.set(c.nombre, v) : (cuerpo[c.nombre] = v); });
    return { metodo: act.metodo, url: api.base + ruta + (qs.size ? `?${qs}` : ''), cuerpo: act.cuerpo ? cuerpo : null };
  };
  let codigo = null;
  const pinta = () => {
    root.querySelectorAll('[data-i]').forEach(b => (api.endpoints[b.dataset.i] === act ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    const cs = campos(act); val = Object.fromEntries(cs.map(c => [c.nombre + c.en, c.ejemplo === undefined ? '' : String(c.ejemplo)]));
    det.innerHTML = `<h3>${esc(act.titulo)}</h3><p class="doc-api-ruta"><b class="doc-api-m">${act.metodo}</b><code>${esc(act.ruta)}</code><span>Rango mínimo: ${esc(api.rangos[act.rango].nombre)}</span></p>
      ${cs.length ? `<div class="doc-api-params">${cs.map((c, i) => `<div><label for="dap-${i}"><code>${esc(c.nombre)}</code> <span>${esc(c.tipo)}, ${DONDE[c.en]}${c.requerido ? ', obligatorio' : ''}</span></label>${c.opciones ? `<select id="dap-${i}" data-c="${i}">${c.requerido ? '' : '<option value="">sin filtro</option>'}${c.opciones.map(o => `<option${o === c.ejemplo ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>` : `<input id="dap-${i}" data-c="${i}" value="${esc(val[c.nombre + c.en])}" autocomplete="off" spellcheck="false">`}<small>${esc(c.nota || '')}</small></div>`).join('')}</div>` : '<p>No lleva parámetros.</p>'}
      <div class="doc-api-code"></div>
      <p class="doc-api-res">Respuesta <b>${act.estado}</b>${act.respuesta ? '' : ', sin cuerpo'}</p>${act.respuesta ? `<pre tabindex="0"><code>${esc(JSON.stringify(act.respuesta, null, 2))}</code></pre>` : ''}
      ${act.errores ? `<p class="doc-api-err">Puede fallar con ${act.errores.map(n => `<a href="#error-${n}">${n}</a>`).join(', ')}.</p>` : ''}`;
    if (codigo) oyentes.splice(oyentes.indexOf(codigo.pinta), 1);
    codigo = mountCode({ el: det.querySelector('.doc-api-code'), peticion });
    det.querySelectorAll('[data-c]').forEach(i => i.addEventListener('input', () => { const c = cs[i.dataset.c]; val[c.nombre + c.en] = i.value; codigo.pinta(); }));
  };
  root.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { act = api.endpoints[b.dataset.i]; pinta(); }));
  const doc = () => JSON.stringify(openapi(api), null, 2);
  root.querySelector('[data-copia]').addEventListener('click', e => copiar(doc(), e.currentTarget));
  root.querySelector('[data-baja]').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([doc()], { type: 'application/json' })); a.download = 'openapi.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  pinta();
  return { abrir(m, r) { act = api.endpoints.find(e => e.metodo === m && e.ruta === r) || act; pinta(); } };
}
