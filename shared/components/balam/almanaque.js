// balam · almanaque de fiestas: lista, cuenta de rojo y tinta, y alta de fechas.
// Rojo: el día al que se llega. Tinta: los días que faltan. Rojo + tinta = rojo.
import { $, $$ } from '../../core/core.js';
import { maya, busca, deTexto, aTexto, aFecha, deFecha, mas } from './calendario.js';
import { cantidad, dia, signoDe, clave } from './glifos.js';

const LLAVE = 'balam-fiestas';
const largo = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const corto = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dias = n => (n === 1 ? '1 día' : `${n} días`);
const idDe = p => `${p.fecha}·${p.nombre}`;

/**
 * @param {object} o
 * @param {Array} o.ejemplos  { id, nombre, principal? } con `fecha` 'AAAA-MM-DD',
 *   `cada` [mes, día] (se repite cada año) o `busca` (condición sobre fecha y día maya)
 * @param {(fiesta) => void} [o.alCambiar]
 */
export function mount({ ejemplos, alCambiar = () => {} }) {
  let hoy = deFecha(new Date()), lista = [], elegida = null;
  const guarda = v => { try { localStorage.setItem(LLAVE, JSON.stringify(v)); } catch { /* sin almacenamiento: vive en la página */ } };
  let propias = []; try { propias = (JSON.parse(localStorage.getItem(LLAVE)) || []).filter(e => e?.nombre && /^\d{4}-\d\d-\d\d$/.test(e.fecha)); } catch { propias = []; }

  const resuelve = e => {
    if (e.fecha) return deTexto(e.fecha);
    if (e.cada) { const f = { a: hoy.a, m: e.cada[0], d: e.cada[1] }; return maya(f).n < maya(hoy).n ? { ...f, a: hoy.a + 1 } : f; }
    return busca(hoy, e.busca);
  };
  const arma = () => {
    const H = maya(hoy);
    lista = [...ejemplos, ...propias.map(p => ({ ...p, id: idDe(p), propia: true }))]
      .map(e => { const f = resuelve(e), m = maya(f); return { ...e, f, m, faltan: m.n - H.n }; })
      .filter(e => e.faltan >= 0).sort((a, b) => a.faltan - b.faltan);
    if (!lista.some(e => e.id === elegida)) elegida = (lista.find(e => e.principal) || lista[0])?.id;
  };

  const pintaHoy = () => {
    const H = maya(hoy);
    $('#hoy-dia').innerHTML = dia(H);
    $('#hoy-texto').innerHTML = `<b>${H.num} ${H.nombre}</b>, ${H.haab}<br>${largo.format(aFecha(hoy))}<br>${H.larga}`;
  };
  const pintaLista = () => {
    $('#fiestas').innerHTML = lista.map(e => `<li><button type="button" class="t-ol" data-id="${esc(e.id)}" aria-pressed="${e.id === elegida}">${signoDe(e.m.signo)}<span class="t-nombre">${esc(e.nombre)}<small>${corto.format(aFecha(e.f))}, ${e.faltan ? `en ${dias(e.faltan)}` : 'hoy'}</small></span></button>${e.propia ? `<button type="button" class="borra" data-borra="${esc(e.id)}" aria-label="Borrar ${esc(e.nombre)}">×</button>` : ''}</li>`).join('');
  };
  const pintaCuenta = () => {
    const e = lista.find(x => x.id === elegida); if (!e) return;
    const H = maya(hoy), r = e.m.rumbo, caja = $('#cuenta');
    caja.classList.remove('pinta'); void caja.offsetWidth; caja.classList.add('pinta');
    caja.innerHTML = `<figure class="c-hoy">${dia(H)}<figcaption>hoy, ${H.num} ${H.nombre}</figcaption></figure>`
      + `<figure class="c-falta">${e.faltan ? cantidad(e.faltan, 4) : '<span class="ya">ya</span>'}<figcaption>${e.faltan ? `falta${e.faltan === 1 ? '' : 'n'} ${dias(e.faltan)}` : 'es hoy'}</figcaption></figure>`
      + `<figure class="c-llega">${dia(e.m, 9)}<figcaption>llega en ${e.m.num} ${e.m.nombre}</figcaption></figure>`;
    $('#ev-nombre').textContent = e.nombre; $('#ev-fecha').textContent = largo.format(aFecha(e.f));
    $('#preside').innerHTML = `<b>${e.m.nombre}</b> es del ${r.rumbo} y su color es el <b>${r.color}</b>: de ese color van la máscara y el disco del cielo.${e.m.signo === 14 ? ' Además, Ix es el día del jaguar.' : ''}`;
    alCambiar(e);
  };
  const elige = id => { if (id === elegida) return; elegida = id; $$('.t-ol').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); pintaCuenta(); };

  $('#fiestas').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (!b.dataset.borra) { elige(b.dataset.id); return; }
    propias = propias.filter(p => idDe(p) !== b.dataset.borra); guarda(propias);
    const antes = elegida; arma(); pintaLista(); if (antes !== elegida) pintaCuenta(); $('.t-ol[aria-pressed="true"]')?.focus();
  });

  const forma = $('#alta'), cuando = forma.elements.fecha;
  cuando.min = aTexto(hoy); cuando.max = aTexto(mas(hoy, 7300)); if (!cuando.value) cuando.value = aTexto(mas(hoy, 100));
  forma.addEventListener('submit', ev => {
    ev.preventDefault();
    const p = { nombre: forma.elements.nombre.value.trim(), fecha: cuando.value }; if (!p.nombre || !p.fecha) return;
    propias = [...propias.filter(x => idDe(x) !== idDe(p)), p]; guarda(propias);
    elegida = idDe(p); arma(); pintaLista(); pintaCuenta(); forma.elements.nombre.value = '';
    $('.t-ol[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  });

  $('#clave').innerHTML = clave();
  const todo = () => { arma(); pintaHoy(); pintaLista(); pintaCuenta(); };
  // el almanaque avanza solo al cambiar el día
  setInterval(() => { const n = deFecha(new Date()); if (aTexto(n) !== aTexto(hoy)) { hoy = n; todo(); } }, 30000);
  todo();
  return { get actual() { return lista.find(e => e.id === elegida); } };
}
