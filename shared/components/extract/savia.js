// Savia: una herramienta para escribir series. Se elige un hecho de un libro y se ve qué cambia en los siguientes; lo que se
// contradice va marcado, y se pueden apuntar hechos propios, que solo se guardan en este navegador. Es opcional: la página se la
// pasa a `juguetes.js` con sus hechos, [{ id, l: libro, t: qué pasa, n: nota, sube: [ids], duda, abre: con cuál empieza }].
import { esc, copia } from './texto.js';
const CAJA = 'ext-savia', cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function savia({ host, hechos, libros, orden, al }) {
  let propios = []; try { propios = JSON.parse(localStorage.getItem(CAJA)) || []; } catch { propios = []; }
  const guarda = () => { try { localStorage.setItem(CAJA, JSON.stringify(propios)); } catch { /* sin permiso de guardar, duran lo que la página */ } };
  const de = Object.fromEntries(libros.map(l => [l.clave, l])), num = k => orden.indexOf(k), todos = () => [...hechos, ...propios], busca = id => todos().find(h => h.id === id), nombre = k => `<span class="ju-libro" data-libro="${de[k].id}">${de[k].sabor}</span>`;
  const viene = h => hechos.filter(x => x.sube?.includes(h.id));
  // Todo lo que alcanza un hecho, como árbol. Si algo llega por dos caminos, se cuenta una vez, en el primero.
  const arbol = (h, visto = new Set([h.id])) => (h.sube || []).filter(id => !visto.has(id) && visto.add(id)).map(busca).map(x => [x, arbol(x, visto)]);
  const plano = A => A.flatMap(([h, B]) => [h, ...plano(B)]);
  const antes = (h, s = new Set()) => { for (const x of viene(h)) if (!s.has(x.l)) { s.add(x.l); antes(x, s); } return s; };
  let hecho = hechos.find(h => h.abre) || hechos[0], libro = hecho.l; const cinta = host.querySelector('.ju-libros'), caja = host.querySelector('.ju-hechos');
  cinta.innerHTML = orden.map(k => `<button type="button" data-l="${k}" data-libro="${de[k].id}" aria-pressed="false">${de[k].sabor}</button>`).join('');

  const boton = (h, mas = '') => `<button type="button" data-h="${h.id}">${mas}${esc(h.t)}${h.duda ? ' <i class="ju-sello">por confirmar</i>' : ''}${h.mio ? ' <i class="ju-sello mio">apunte tuyo</i>' : ''}</button>`;
  const rama = A => A.map(([h, B]) => `<li>${boton(h, nombre(h.l) + ' ')}${B.length ? `<ol>${rama(B)}</ol>` : ''}</li>`).join('');
  function escena() {
    if (!hecho) { al({ de: num(libro), a: [], antes: [], solo: true }, de[libro].id); return; }
    const P = plano(arbol(hecho)), a = []; for (const h of P) { const k = num(h.l), x = a.find(q => q.k === k); if (x) x.roto &&= !!h.duda; else a.push({ k, roto: !!h.duda }); } if (hecho.toca) for (const l of hecho.toca) a.push({ k: num(l), roto: true });
    al({ de: num(hecho.l), a, antes: [...antes(hecho)].map(num).filter(k => k !== num(hecho.l)) }, de[hecho.l].id); }
  function pinta(enfoca) {
    host.classList.toggle('con-hecho', !!hecho);
    for (const b of cinta.children) b.setAttribute('aria-pressed', b.dataset.l === libro);
    if (!hecho) { const L = todos().filter(h => h.l === libro); caja.innerHTML = `<h4 tabindex="-1">Hechos de ${de[libro].sabor}</h4><ul class="ju-lista" tabindex="0" aria-label="Hechos de ${de[libro].sabor}">${L.map(h => { const n = h.toca ? h.toca.length : new Set(plano(arbol(h)).map(x => x.l).filter(l => l !== h.l)).size; return `<li>${boton(h)}<small>${n ? `sube a ${cuantos(n, 'libro', 'libros')}` : 'cabo suelto'}</small></li>`; }).join('')}</ul>`; }
    else { const h = hecho, A = arbol(h), V = viene(h), P = plano(A);
      caja.innerHTML = `<button type="button" class="ju-vuelve" data-vuelve>← Hechos de ${de[h.l].sabor}</button><h4 tabindex="-1">${esc(h.t)}</h4>${h.n ? `<p>${esc(h.n)}</p>` : ''}${h.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(h.duda)}</p>` : ''}`
        + (A.length ? `<h5>Sube a</h5><ol class="ju-lista ju-arbol" tabindex="0" aria-label="Consecuencias">${rama(A)}</ol>` : h.toca?.length ? `<h5>Hay que revisar</h5><p>${h.toca.map(nombre).join(', ')}</p>` : `<p class="ex-nota"><b>Cabo suelto.</b> ${h.mio ? 'No marcaste ningún libro.' : h.l === orden.at(-1) ? 'Es el último libro: ya no sube a ninguno.' : 'Las notas no dicen a dónde va.'}</p>`)
        + (V.length ? `<h5>Viene de</h5><ul class="ju-viene">${V.map(x => `<li>${boton(x, nombre(x.l) + ' ')}</li>`).join('')}</ul>` : '')
        + `<p class="ex-fila">${P.length || h.toca?.length ? '<button type="button" class="ex-boton plano" data-copia>Copiar lista de revisión</button>' : ''}${h.mio ? '<button type="button" class="ex-boton plano" data-borra>Borrar apunte</button>' : ''}</p>`; }
    if (enfoca) caja.querySelector('h4').focus({ preventScroll: true }); escena(); }
  const abre = (h, enfoca = true) => { hecho = h; libro = h.l; pinta(enfoca); };
  // La lista para revisar, en Markdown: una casilla por cada cosa que cambia.
  const lista = h => { const linea = (A, s = '') => A.map(([x, B]) => `${s}- [ ] **${de[x.l].sabor}**: ${x.t}${x.duda ? ` (por confirmar: ${x.duda})` : ''}\n${linea(B, s + '  ')}`).join(''); return `## Si cambia «${h.t}» (${de[h.l].sabor})\n\n${h.duda ? `> Por confirmar: ${h.duda}\n\n` : ''}${h.toca ? h.toca.map(l => `- [ ] **${de[l].sabor}**: revisar\n`).join('') : linea(arbol(h))}`; };

  cinta.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { libro = b.dataset.l; hecho = null; pinta(); } });
  caja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) abre(busca(b.dataset.h)); else if ('vuelve' in b.dataset) { hecho = null; pinta(true); } else if ('copia' in b.dataset) copia(b, lista(hecho)); else if ('borra' in b.dataset) { propios = propios.filter(x => x !== hecho); guarda(); hecho = null; pinta(true); } });
  // Apuntar un hecho propio: en qué libro pasa y qué libros posteriores toca.
  const f = host.querySelector('form'), sel = f.elements.libro, casillas = f.querySelector('.ju-casillas'); sel.innerHTML = orden.map(k => `<option value="${k}">${de[k].sabor}</option>`).join(''); sel.value = libro;
  const ponCasillas = () => { const L = orden.slice(num(sel.value) + 1); casillas.innerHTML = L.length ? L.map(k => `<label><input type="checkbox" name="toca" value="${k}">${de[k].sabor}</label>`).join('') : '<span>Es el último libro.</span>'; }; ponCasillas(); sel.addEventListener('change', ponCasillas);
  f.addEventListener('submit', e => { e.preventDefault(); const t = f.elements.t.value.trim(); if (!t) { f.elements.t.focus(); return; } const h = { id: 'mio-' + Date.now(), l: sel.value, t, toca: [...f.querySelectorAll('[name=toca]:checked')].map(c => c.value), mio: true }; propios.push(h); guarda(); f.reset(); sel.value = h.l; ponCasillas(); f.closest('details').open = false; abre(h); });
  pinta();
  return { organo(k) { libro = orden[k]; hecho = null; pinta(); }, escena };
}
