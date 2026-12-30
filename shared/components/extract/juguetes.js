// Los juguetes en la página: una portada con todos juntos y una parada para cada uno. Lo que se ve lo mueve `utileria.js`;
// aquí van los controles y los textos. Anillos y Tus ojos van siempre. Savia y la guadaña son opcionales: la primera sale si llega
// `savia: { monta, hechos }` (de `savia.js`) y la segunda si llegan sus `eslabones`; sin ellos no se tallan ni se descargan.
import { esc } from './texto.js';
import { ojos } from './ojos.js';
import { radio, anio, zona } from './anillo.js';

const DIBUJO = ['<path d="M0 1.1V-.2M0 .3Q-.8.3-.9-.5Q-.1-.5 0 .3M0-.1Q.8-.1.9-.9Q.1-.9 0-.1"/>', '<path d="M0 1.1V-1.1M0 .5Q-.7.3-.9-.4M0 .1Q.7-.1.9-.8"/><circle cx="-.9" cy="-.6" r=".18"/><circle cx=".9" cy="-1" r=".18"/>', '<circle r="1.05"/><circle r=".68" cx=".05"/><circle r=".3" cx=".08"/>', '<path d="M-1.15.16Q-.25-.86 1.15-.02Q.3.82-1.15.16Z"/><path d="M-.41-.31A.46.46 0 1 0 .46-.33M-1-.34Q-.2-1.18 1.02-.5"/><circle cx=".03" cy="-.02" r=".13"/>', '<path d="M.75-.85Q-.3-1.35-1.05-.2Q-.3-.75.55-.55M.55-1.05L.75 1.15"/>'];
const dibujo = k => `<svg viewBox="-1.4 -1.4 2.8 2.8" aria-hidden="true">${DIBUJO[k]}</svg>`;
const cifra = n => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, ',') : String(n)), año = a => (a < 0 ? `${cifra(-a)} a.c.` : `año ${cifra(a)}`), mayus = s => s[0].toUpperCase() + s.slice(1);

export function mount({ host, savia, zonas, fechas, razas, mezclas, dudaRazas = '', eslabones, libros, dioses, tiñe = () => {} }) {
  const PARADAS = [['juguetes', 'Juguetes', 0], savia && ['savia', 'Savia', 1], ['anillos', 'Anillos', 2], ['tus-ojos', 'Tus ojos', 3], eslabones && ['segadora', 'Segadora Rapaz', 4]].filter(Boolean), ultima = Math.round(fechas.at(-1).a);
  let H = null; const orden = libros.map(l => l.clave), de = Object.fromEntries(libros.map(l => [l.clave, l]));
  host.innerHTML = `
<article class="ex-parada ju-portada" id="los-juguetes" data-pose="juegos" data-lado="1" data-voz>
  <div class="panel">
    <h2 id="h-juguetes" tabindex="-1">Juguetes</h2>
    <p>${{ 2: 'Dos', 3: 'Tres', 4: 'Cuatro' }[PARADAS.length - 1]} juguetes interactivos hechos con datos de la saga. Toca uno para abrirlo.</p>
    <dl class="ex-datos">
      ${savia ? '<div><dt><a href="#savia">Savia</a></dt><dd>Muestra qué cambia en los libros siguientes cuando cambia un hecho.</dd></div>' : ''}
      <div><dt><a href="#anillos">Anillos</a></dt><dd>La línea de tiempo de la saga, marcada en los anillos de un tronco. Va de ${año(zonas[0][0])} a ${ultima}.</dd></div>
      <div><dt><a href="#tus-ojos">Tus ojos</a></dt><dd>Elige el color de cada ojo para ver qué raza, magia y mandamiento le tocan.</dd></div>
      ${eslabones ? '<div><dt><a href="#segadora">Segadora</a></dt><dd>Seis herramientas que se encadenan en una guadaña.</dd></div>' : ''}
    </dl>
  </div>
</article>
${savia ? `<article class="ex-parada ju-parada" id="savia" data-pose="savia" data-lado="1" data-voz aria-labelledby="h-savia">
  <div class="panel">
    <h3 id="h-savia" tabindex="-1">Savia</h3>
    <p class="ju-entra">Elige un hecho para ver qué libros cambian con él. La savia sale de su libro y sube hasta ellos, y se ve punteada si algo está por confirmar.</p>
    <div class="ju-libros" role="group" aria-label="Libro"></div>
    <div class="ju-hechos"></div>
    <details class="ju-apunta"><summary>Apuntar un hecho</summary><form>
      <label class="ex-campo">Qué pasa<input name="t" type="text" maxlength="160" autocomplete="off" placeholder="Alguien encuentra una carta"></label>
      <label class="ex-campo">En qué libro<select name="libro"></select></label>
      <fieldset><legend>Qué libros toca después</legend><div class="ju-casillas"></div></fieldset>
      <p class="ex-fila"><button class="ex-boton" type="submit">Guardar</button><small>Solo se guarda en este navegador.</small></p>
    </form></details>
  </div>
</article>` : ''}
<article class="ex-parada ju-parada" id="anillos" data-pose="anillos" data-lado="1" data-voz aria-labelledby="h-anillos">
  <div class="panel">
    <h3 id="h-anillos" tabindex="-1">Anillos</h3>
    <p class="ju-escala"></p>
    <div class="be-control de-extremo ju-riel"><span>Médula</span><span>Corteza</span><input type="range" min="0" max="1000" step="1" aria-labelledby="h-anillos"></div>
    <div class="ju-fecha" aria-live="polite"></div>
    <p class="ex-fila"><button type="button" class="ex-boton plano" data-va="-1">Anterior</button><button type="button" class="ex-boton plano" data-va="1">Siguiente</button><small class="ju-cuenta"></small></p>
  </div>
</article>
<article class="ex-parada ju-parada" id="tus-ojos" data-pose="ojos" data-lado="1" data-voz aria-labelledby="h-tus-ojos">
  <div class="panel">
    <h3 id="h-tus-ojos" tabindex="-1">Tus ojos</h3>
    <div class="ju-modo" role="radiogroup" aria-label="Cuántos colores"><label><input type="radio" name="ju-dos" value="1">Los dos iguales</label><label><input type="radio" name="ju-dos" value="2" checked>Uno de cada color</label></div>
    <div class="ju-iris" role="group" aria-label="Color del iris"></div>
    <div class="ju-lados" role="group" aria-label="Qué ojo cambias"><button type="button"><span></span>Izquierdo</button><button type="button"><span></span>Derecho</button></div>
    <div class="ju-ficha"></div>
    <p class="ju-junto" aria-live="polite"></p>
    <div class="ju-pie"><button type="button" class="ex-boton plano" data-copia>Copiar ficha</button>${dudaRazas ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(dudaRazas)}</p>` : ''}</div>
  </div>
</article>
${eslabones ? `<article class="ex-parada ju-parada" id="segadora" data-pose="segadora" data-lado="1" data-voz aria-labelledby="h-segadora">
  <div class="panel">
    <h3 id="h-segadora" tabindex="-1">Segadora Rapaz</h3>
    <p class="ju-pista"></p>
    <div class="ju-modo" role="radiogroup" aria-label="Cómo está">${[['sueltos', 'Sueltos'], ['encadenada', 'Encadenados'], ['apretada', 'Apretados']].map(([v, t], i) => `<label><input type="radio" name="ju-seg" value="${v}"${i ? '' : ' checked'}>${t}</label>`).join('')}</div>
    <ol class="ju-eslabones">${eslabones.map((e, k) => `<li><button type="button" data-k="${k}" aria-pressed="false"><b>${e.n}</b><span>${e.h}</span></button>${k < 5 ? `<button type="button" class="ju-une" data-j="${k}" aria-pressed="false" aria-label="Unir ${e.h.toLowerCase()} con ${eslabones[k + 1].h.toLowerCase()}"><svg viewBox="0 0 12 22" aria-hidden="true"><rect x="3" y="1" width="6" height="9" rx="3"/><rect x="3" y="12" width="6" height="9" rx="3"/><path d="M6 7V15"/></svg></button>` : ''}</li>`).join('')}</ol>
    <div class="ju-eslabon" aria-live="polite"></div>
  </div>
</article>` : ''}
<nav class="co-signos es-tira ju-tira" data-voz aria-label="Juguetes"><ol>${PARADAS.map(([id, t, k]) => `<li><a href="#${id}" aria-label="${t}">${dibujo(k)}<span aria-hidden="true">${t}</span></a></li>`).join('')}</ol></nav>
<nav class="es-frascos ju-nombres" data-voz aria-label="Los juguetes de cerca">${PARADAS.slice(1).map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
${savia ? `<div class="es-frascos ju-organos" data-voz aria-hidden="true">${libros.map((l, k) => `<a data-k="${k}" data-libro="${l.id}">${l.sabor}</a>`).join('')}</div>` : ''}
<p class="ju-placa" data-voz data-i="-1" aria-hidden="true"></p>`;
  let donde = ''; const $ = s => host.querySelector(s), pide = () => H?.pide(), rehaz = () => H?.rehaz();

  // ── Savia ── La hoja se infunde con el libro del que sale.
  let ultimo = null; const elS = $('#savia'), sv = savia?.monta({ host: elS, hechos: savia.hechos, libros, orden, al(n, id) { ultimo = n; for (const x of [elS, $('.ju-organos')]) x.dataset.tinte = id; if (donde === 'savia') $('.ju-tira').dataset.tinte = id; H?.util.savia(n); tiñe(elS, id, H); rehaz(); } });

  // ── Anillos ──
  const elA = $('#anillos'), riel = elA.querySelector('input'), fecha = elA.querySelector('.ju-fecha'), escala = elA.querySelector('.ju-escala'), cuenta = elA.querySelector('.ju-cuenta'), placa = $('.ju-placa'), R = fechas.map(f => radio(f.a)), [antes, sig] = elA.querySelectorAll('[data-va]'); let en = 1, r = R[1], exacto = true;
  const cerca = (x, d) => { let m = d, k = null; R.forEach((q, i) => { if (Math.abs(q - x) < m) { m = Math.abs(q - x); k = i; } }); return k; };   // la fecha más próxima, si está a menos de `d`
  function lee(x, i = null, desdeRiel = false, sinGiro = false) { // `x`: radio que se lee; `i`: la fecha exacta, si se llegó con los botones
    r = Math.min(1, Math.max(0, x)); en = i ?? Math.max(0, R.findLastIndex(q => q <= r + .003)); exacto = i !== null; const f = fechas[en], z = zonas[zona(r)], a = anio(r), l = f.l && de[f.l], sigue = fechas[en + 1];
    escala.textContent = r < zonas[0][3] ? 'En la médula todavía no se cuentan los años.' : `En esta zona, cada anillo equivale a ${cifra(z[2])} años.`; const cual = a === null ? 'Sin fecha' : a > ultima + .9 ? `Después de ${ultima}` : mayus(año(Math.round(a / (z[2] / 20)) * (z[2] / 20) || 0));
    fecha.innerHTML = exacto ? `<p class="ju-cuando">${esc(f.f)}</p><h4>${esc(f.t)}</h4>${l ? `<p><a href="#${l.parte}" data-tinte="${l.id}">100% ${l.sabor} Extract</a></p>` : ''}${f.n ? `<p>${esc(f.n)}</p>` : ''}${f.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(f.duda)}</p>` : ''}${f.por ? '<p class="ex-falta">Sin escribir.</p>' : ''}`
      : `<p class="ju-cuando">${cual}</p><h4>${sigue ? 'Anillos sin fecha' : 'Corteza'}</h4><p>${sigue ? `Queda entre «${esc(f.t)}» y «${esc(sigue.t)}».` : `La saga termina en ${ultima}.`}</p>`;
    if (!desdeRiel) riel.value = Math.round(r * 1000); riel.parentElement.style.setProperty('--x', r.toFixed(3)); riel.setAttribute('aria-valuetext', exacto ? `${f.f}: ${f.t}` : cual); antes.disabled = en === 0 && exacto; sig.disabled = en === fechas.length - 1; cuenta.textContent = `${en + 1} de ${fechas.length}`; placa.textContent = exacto ? f.f : cual; placa.dataset.i = exacto ? en : -1; H?.util.anillo(r, exacto ? en : -1, sinGiro); pide(); }
  const fija = i => lee(R[i], i);
  riel.addEventListener('input', () => { const x = riel.value / 1000; lee(x, cerca(x, .0045), true); });
  antes.addEventListener('click', () => fija(exacto ? Math.max(0, en - 1) : en)); sig.addEventListener('click', () => fija(Math.min(fechas.length - 1, en + 1)));

  // ── Tus ojos ──
  let pares = null; const oj = ojos({ host: $('#tus-ojos'), razas, mezclas, dioses, al(ids) { pares = ids; H?.util.ojos(ids); pide(); }, señala(i) { H?.util.señalaOjo(i); pide(); } });

  // ── Segadora ──
  let muestra = () => {}, alUnir = () => {}, sel = -1, modo = 'sueltos', ponE = () => {}; if (eslabones) {
  const elG = $('#segadora'), modos = [...elG.querySelectorAll('[name=ju-seg]')], piezas = [...elG.querySelectorAll('[data-k]')], uniones = [...elG.querySelectorAll('.ju-une')], ficha = elG.querySelector('.ju-eslabon'), pista = elG.querySelector('.ju-pista');
  const PISTA = { sueltos: 'Arrastra cada pieza hasta la que sigue. Solo se enganchan en su orden.', encadenada: 'Los seis eslabones están unidos por una cadena. Puedes jalar cualquiera.', apretada: 'La cadena se recoge y las seis piezas forman una sola guadaña. Arrastra el dibujo para girarla.' };
  function pintaS() { const U = H?.util.hay.guadana ? H.util.unidas : modo === 'sueltos' ? [0, 0, 0, 0, 0] : [1, 1, 1, 1, 1], n = U.filter(Boolean).length; uniones.forEach((b, j) => b.setAttribute('aria-pressed', !!U[j])); for (const m of modos) m.checked = m.value === modo; pista.textContent = PISTA[modo] + (modo === 'sueltos' && n ? ` Van ${n} de 5.` : ''); }
  function pon(m) { modo = m; H?.util.segadora(m); pintaS(); pide(); }
  ponE = (k, limpia) => { sel = limpia && sel === k ? -1 : k; piezas.forEach((b, i) => b.setAttribute('aria-pressed', i === sel)); const e = eslabones[sel]; ficha.innerHTML = e ? `<p><b>${esc(e.d)}</b> ${esc(e.lema)}</p>${e.quien ? `<p>${esc(e.quien)}</p>` : ''}` : '<p>Elige una pieza para ver qué es.</p>'; H?.util.eligeEslabon(sel); pide(); };
  alUnir = () => { if (modo === 'sueltos' && H.util.unidas.every(Boolean)) pon('encadenada'); else pintaS(); };
  for (const m of modos) m.addEventListener('change', () => pon(m.value));
  elG.querySelector('ol').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { ponE(+b.dataset.k, true); return; } if (!H) return; const j = +b.dataset.j, si = !H.util.unidas[j]; if (!si && modo !== 'sueltos') { modo = 'sueltos'; H.util.segadora('sueltos', false, true); } H.util.une(j, si); alUnir(); pide(); });
  muestra = pintaS; ponE(-1); pintaS(); }
  fija(1);

  // En la portada la guadaña se ve armada; al llegar a su parada, se suelta como la dejó quien juega.
  const signos = [...host.querySelectorAll('.ju-tira a')];
  return { familias: [savia && 'hilos', 'rodaja', eslabones && 'guadana', 'rostro', 'rasgos'].filter(Boolean), placas: { juegos: $('.ju-nombres'), organos: $('.ju-organos'), fecha: placa },
    une(h) { H = h; if (!h) return; if (ultimo) h.util.savia(ultimo); h.util.ojos(pares); h.util.anillo(r, exacto ? en : -1); h.util.eligeEslabon(sel); if (donde === 'segadora') h.util.segadora(modo, true); muestra();
      h.juega({ anillo: x => { const i = cerca(x, .009); lee(i === null ? x : R[i], i, false, true); }, deja: () => { h.util.anillo(r, exacto ? en : -1); pide(); }, organo: k => sv?.organo(k), ojo: i => oj.ojo(i), eslabon: k => ponE(k), une: alUnir }); rehaz(); },
    lee(el) { const aqui = host.contains(el); document.body.classList.toggle('en-juegos', aqui); const id = aqui ? el.id : ''; if (id !== donde) { if (id === 'segadora') H?.util.segadora(modo); else if (id === 'los-juguetes' || donde === 'segadora') H?.util.segadora('apretada'); donde = id; if (aqui) $('.ju-tira').dataset.tinte = el.dataset.tinte || ''; } if (aqui) for (const a of signos) a.toggleAttribute('aria-current', a.hash === '#' + (id === 'los-juguetes' ? 'juguetes' : id)); } };
}
