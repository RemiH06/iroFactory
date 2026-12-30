// El bestiario y el herbario en la página: la pirámide de estratos, una parada por bicho con dibujo, las fichas completas
// y la corona de las 21 plantas. Los dibujos los hace `herbario.js`; aquí se mueve lo que cada bicho está haciendo. Un dato
// ausente no sale; uno en `null` sale como «sin escribir».
import { tira, vista, pestanas } from './pestanas.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), nada = '<span class="ex-nada">sin escribir</span>', sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
// Pirámide, mosquito, camaleón, ballena, ficha y corona.
const SILUETA = ['<path d="M0-1.05L1.15.9H-1.15ZM-.74.2H.74M-.37-.42H.37"/>', '<path d="M0 .35C-1-.35-.8-1.2 0-1.2S1-.35 0 .35ZM0 .35L-.15.6H.3M-.1.55L-.45 1.15M.05.6V1.2M.2.58L.5 1.12"/>', '<path d="M-1.2.75Q-.5.9-.35.1Q-.1-.55.45-.45L1.2-.95L.95-.2L.6.2Q.3.3.1.15L.25.85M-.35.1Q-.9-.5-1.1.05Q-1.1.4-.8.3"/>', '<path d="M-1.2-.35Q-.75-.4-.55-.05Q.2-.35 1.2-.75Q1.1.1.4.45Q-.3.65-.7.15Q-.95.2-1.15.35Q-.95 0-1.2-.35ZM.15-.3L-.05-1.1L-.25-.2M.25.5L-.15 1.15L0 .52"/>', '<path d="M-.8-1.1H.45L.8-.75V1.1H-.8ZM-.45-.35H.45M-.45.1H.45M-.45.55H.15"/>', '<circle r=".78"/><path d="M0-.78L.3-1.2M.68-.4L1.15-.5M.68.4L1.05.75M0 .78L-.3 1.2M-.68.4L-1.15.5M-.68-.4L-1.05-.75"/>'];
const silueta = k => `<svg viewBox="-1.4 -1.4 2.8 2.8" aria-hidden="true">${SILUETA[k]}</svg>`;

export function mount({ host, estratos, bichos, fichas, otras, plantas, organos }) {
  let H = null; const uid = 'be', VISTAS = [...fichas.map(f => [f.id, f.corto]), ['otras', 'Otras']], sinEstrato = bichos.filter(b => b.datos.some(([t, v]) => t === 'Estrato' && v === null));
  const quienes = e => (!e.quien ? '' : e.quien.length ? e.quien.map(([t, a]) => (a ? `<a href="#${a}">${esc(t)}</a>` : esc(t))).join(' · ') : nada);
  const dato = (t, v) => (v === undefined ? '' : `<div><dt>${t}</dt><dd>${v ? esc(v) : nada}</dd></div>`);
  host.innerHTML = `
<article class="ex-parada be-indice" id="estratos" data-pose="bichos" data-lado="1" data-voz>
  <div class="panel">
    <h2 id="h-bestiario" tabindex="-1">Bestiario</h2>
    <p>Las criaturas del mundo se clasifican en diez estratos. El más bajo es el de las proteínas y el más alto es el de las bestias que cazan a otras bestias.</p>
    <ol class="be-piramide" reversed>${estratos.toReversed().map(e => `<li><button type="button" data-n="${e.n}" aria-pressed="${e.n === 6}"><i style="--w:${(1 - e.n * .092).toFixed(3)}" aria-hidden="true"></i><b>${e.n}</b><span>${esc(e.nombre)}${e.caza ? `<small>${esc(e.caza)}</small>` : ''}</span></button></li>`).join('')}</ol>
    <p class="be-quien" aria-live="polite"></p>
    ${sinEstrato.length ? `<p class="be-sin">Sin estrato todavía: ${sinEstrato.map(b => `<a href="#${b.id}"><i>${esc(b.nombre)}</i></a>`).join(', ').replace(/,([^,]*)$/, ' y$1')}.</p>` : ''}
  </div>
</article>
${bichos.map((b, k) => `<article class="ex-parada be-bicho" id="${b.id}" data-pose="bicho" data-n="${k}" data-lado="1" data-voz aria-labelledby="h-${b.id}">
  <div class="panel">
    <h3 id="h-${b.id}" tabindex="-1">${esc(b.nombre)}</h3>
    <p class="be-comun">${esc(b.comun)}</p>
    <div class="de-extremo be-control" style="--x:0"><span aria-hidden="true">${esc(b.control[0])}</span><span aria-hidden="true">${esc(b.control[1])}</span><input type="range" min="0" max="100" value="0" aria-label="${esc(b.nombre)}: de ${esc(b.control[0].toLowerCase())} a ${esc(b.control[1].toLowerCase())}" aria-valuetext="${esc(b.pasos[0])}"></div>
    <div class="es-epocas">${b.pasos.map((t, i) => `<p${i ? '' : ' class="va"'}>${esc(t)}</p>`).join('')}</div>
    <dl class="ex-datos">${b.datos.map(([t, v]) => dato(t, v)).join('')}</dl>
    ${b.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(b.duda)}</p>` : ''}
  </div>
</article>`).join('')}
<article class="ex-parada be-fichas" id="fichas" data-pose="bichos" data-lado="1" data-voz aria-labelledby="h-fichas">
  <div class="panel">
    <h3 id="h-fichas" tabindex="-1">Fichas</h3>
    ${tira(uid, VISTAS, fichas[0].id, 'Fichas del bestiario')}
    <div class="ex-pila">${fichas.map((f, i) => vista(uid, f.id, fichas[0].id, `<p class="be-comun" id="ficha-${f.id}">${esc(f.nombre)}<small>${esc(f.otros)}</small></p><dl class="ex-datos">${dato('Estrato', f.estrato)}${dato('Catalogado por', f.cataloga)}${dato('Hábitat', f.vive)}${dato('Alimento', f.come)}${dato('Amenazas', f.teme)}${dato('Con el humano', f.humano)}</dl><blockquote>${esc(f.cita)}</blockquote>`)).join('')}
      ${vista(uid, 'otras', fichas[0].id, `<dl class="be-otras">${otras.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`)}</div>
  </div>
</article>
<article class="ex-parada be-corona" id="herbario" data-pose="corona" data-lado="1" data-voz aria-labelledby="h-herbario">
  <div class="panel">
    <h3 id="h-herbario" tabindex="-1">Herbario</h3>
    <p>La corona tiene veintiuna plantas, ordenadas de la más antigua a la más compleja. Ocho de ellas le dan nombre a un libro.</p>
    <ol class="be-plantas">${plantas.map((p, i) => `<li><button type="button" data-i="${i}" aria-pressed="${!i}"${p[3] ? ` data-parte="${p[3]}"` : ''}>${esc(p[0])}</button></li>`).join('')}</ol>
    <p class="be-planta" aria-live="polite"></p>
  </div>
</article>
<nav class="co-signos es-tira be-tira" data-voz aria-label="Bestiario y herbario"><ol>${[['estratos', 'Estratos'], ...bichos.map(b => [b.id, b.comun]), ['fichas', 'Fichas'], ['herbario', 'Herbario']].map(([id, t], k) => `<li><a href="#${id}" aria-label="${esc(t)}">${silueta(k)}<span aria-hidden="true">${esc(t)}</span></a></li>`).join('')}</ol></nav>
<nav class="es-frascos be-bichos" data-voz aria-label="Las tres criaturas con dibujo">${bichos.map((b, k) => `<a href="#${b.id}" data-k="${k}">${esc(b.comun)}</a>`).join('')}</nav>`;

  // ── Pirámide ──
  const pira = host.querySelector('.be-piramide'), quien = host.querySelector('.be-quien'), ponE = n => { for (const b of pira.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.n === n); quien.innerHTML = `<b>Estrato ${n}${estratos[n].caza ? `, ${esc(estratos[n].caza)}` : ''}.</b> ${quienes(estratos[n])}`; }; ponE(6);
  pira.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ponE(+b.dataset.n); H?.rehaz(); } });

  // ── Bichos ── Bajar por la parada mueve el control; en cuanto alguien lo toma, manda la mano hasta salir de ahí.
  const paradas = [...host.querySelectorAll('.be-bicho')].map((el, k) => ({ el, k, ent: el.querySelector('input'), caja: el.querySelector('.be-control'), textos: [...el.querySelectorAll('.es-epocas p')], mano: false, x: 0, i: 0 }));
  function pon(p, x) { p.x = x; p.caja.style.setProperty('--x', x.toFixed(3)); const i = x < .22 ? 0 : x < .80 ? 1 : 2; if (i !== p.i) { p.i = i; p.textos.forEach((t, k) => t.classList.toggle('va', k === i)); p.ent.setAttribute('aria-valuetext', p.textos[i].textContent); } H?.bicho(p.k, x); }
  function mira() { for (const p of paradas) { const r = p.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { p.mano = false; continue; } if (p.mano) continue; const x = sua(.10, .86, -r.top / Math.max(1, r.height - innerHeight)); if (Math.abs(x - p.x) > .0005) { p.ent.value = Math.round(x * 100); pon(p, x); } } }
  addEventListener('scroll', mira, { passive: true }); addEventListener('resize', mira);
  for (const p of paradas) p.ent.addEventListener('input', () => { p.mano = true; pon(p, p.ent.value / 100); });

  // ── Fichas ──
  const hoja = host.querySelector('.be-fichas'); pestanas(hoja, () => H?.rehaz());
  const elige = id => { const f = id.startsWith('ficha-') && fichas.find(x => 'ficha-' + x.id === id); if (!f) return false; const b = hoja.querySelector(`[data-vista="${f.id}"]`); if (b.getAttribute('aria-selected') !== 'true') b.click(); return true; };

  // ── Corona ──
  const lista = host.querySelector('.be-plantas'), planta = host.querySelector('.be-planta'), botones = [...lista.querySelectorAll('button')]; let fija = 0;
  const ponP = (i, manda = true) => { const [n, sp, ep, parte] = plantas[i]; botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); planta.innerHTML = `<b>${esc(n)}</b> <i>${esc(sp)}</i><span>${esc(ep)}${parte ? `. <a href="#${parte}" data-tinte="${organos[parte].id}">100% ${esc(organos[parte].sabor)} Extract</a>` : ''}</span>`; if (manda) H?.ramo(i); }; ponP(0);
  lista.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponP(fija = +b.dataset.i); }); lista.addEventListener('pointerover', e => { const b = e.target.closest('button'); H?.señalaRamo(b && e.pointerType === 'mouse' ? +b.dataset.i : -1); }); lista.addEventListener('pointerleave', () => H?.señalaRamo(-1));
  lista.addEventListener('keydown', e => { const i = botones.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: 20 }[e.key]; if (i < 0 || j === undefined) return; e.preventDefault(); const k = (j + 21) % 21; ponP(fija = k); botones[k].focus({ preventScroll: true }); });

  const signos = [...host.querySelectorAll('.be-tira a')];
  return { elige, une(h) { H = h; if (h) { h.ramo(fija); h.toca(i => ponP(fija = i, false)); mira(); } }, lee(el) { const en = host.contains(el); document.body.classList.toggle('en-bestiario', en); if (en) for (const a of signos) a.toggleAttribute('aria-current', a.hash === '#' + el.id); }, placas: host.querySelector('.be-bichos') };
}
