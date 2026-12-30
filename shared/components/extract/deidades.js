// Las deidades en la página: una lámina con sus trece gemas y, debajo, una sola ficha que cambia de deidad. La ficha
// tiene hasta tres vistas: su soneto (si los datos lo traen), los doce dones que recibió de sus hermanos y su Genio. Un dato
// ausente no sale; uno en `null` sale como «sin escribir». La escena la dibuja `herbario.js`.
import { FIGURAS, MESES } from './cuerpos.js';
import { tira, vista, pestanas } from './pestanas.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const signo = k => `<svg viewBox="-1.5 -1.5 3 3" aria-hidden="true">${k > 12 ? '<circle r="1.05"/><circle r=".52" class="lleno"/>' : `<polygon points="${FIGURAS[k - 1].map(([x, y]) => `${x.toFixed(3)},${(-y).toFixed(3)}`).join(' ')}"/>`}</svg>`;
// Un don por hermano, en el orden en que nacieron: la posición dice quién lo da.
const DONES = [['figura', 'Figura'], ['color', 'Color'], ['combate', 'Combate'], ['musica', 'Música'], ['invento', 'Invento'], ['talento', 'Talento'], ['virtud', 'Virtud'], ['gema', 'Gema'], ['animal', 'Animal'], ['oficio', 'Oficio'], ['elixir', 'Elixir'], ['mes', 'Mes']];
const ORD = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Undécimo', 'Duodécimo'], nada = '<span class="ex-nada">sin escribir</span>';

export function mount({ host, deidades, libros }) {
  const de = k => deidades.find(d => d.k === k), orden = [1, 2, 3, 4, 5, 6, 13, 7, 8, 9, 10, 11, 12], uid = 'de', VISTAS = [deidades.some(d => d.soneto) && ['soneto', 'Soneto'], ['dones', 'Dones'], ['genio', 'Genio']].filter(Boolean); let k = 1, ver = VISTAS[0][0], H = null;
  host.innerHTML = `
<article class="ex-parada" id="gemas" data-pose="gemas" data-lado="1" data-voz>
  <div class="panel">
    <h2 id="h-deidades" tabindex="-1">Deidades</h2>
    <p>Son doce deidades, además de Issho, que las creó. Cuando Seshat repartió los meses, cada quien les regaló algo a sus hermanos. Eon les dio las figuras, por ejemplo, y Nuna les dio las gemas.</p>
    <p>Cada gema tiene la figura y el color de su deidad. Toca una para abrir su ficha.</p>
    <p class="de-pie">Cada deidad tiene también un Genio, que nace cuando su virtud llega al extremo y se vuelve pecado.</p>
  </div>
</article>
<article class="ex-parada de-ficha" id="deidad" data-pose="ficha" data-lado="1" data-voz><div class="panel" id="de-hoja"></div></article>
<nav class="co-signos de-signos" data-voz aria-label="Las trece deidades"><ol>${orden.toSorted((a, b) => a - b).map(i => `<li><a href="#deidad-${de(i).id}" data-k="${i}" aria-label="${esc(de(i).nombre)}">${signo(i)}<span aria-hidden="true">${esc(de(i).nombre)}</span></a></li>`).join('')}</ol></nav>
<nav class="de-gemas" id="de-gemas" data-voz aria-label="Las trece gemas">${orden.map(i => `<a href="#deidad-${de(i).id}" data-k="${i}"><b>${esc(de(i).nombre)}</b><i>${esc(de(i).gema)}</i></a>`).join('')}</nav>
<div class="de-rotulos" id="de-rotulos" data-voz aria-hidden="true"><span data-de="figura"></span><span data-de="tesoro"></span><span data-de="gema"></span></div>`;
  const hoja = host.querySelector('#de-hoja'), signos = [...host.querySelectorAll('.de-signos a')], rot = host.querySelector('#de-rotulos');

  const soneto = d => `<p class="de-genero">Soneto a modo de ${esc(d.genero)}</p><div class="de-soneto">${(() => { let n = 0; return d.soneto.map(e => `<p>${e.map(v => { n++; return `<span class="verso" style="--i:${n}"${n % 5 ? '' : ` data-n="${n}"`}>${esc(v)}</span>`; }).join(' ')}</p>`).join(''); })()}</div>`;
  const dones = d => `<dl class="de-dones">${DONES.map(([c, t], i) => { if (d[c] === undefined && !(c === 'mes' && d.k < 13)) return ''; const q = de(i + 1), v = c === 'mes' && d.k < 13 ? MESES[d.k - 1] : c === 'color' ? `<span class="de-color" data-k="${d.k}"></span>${esc(d[c])}` : d[c] ? esc(d[c]) : nada; return `<div><dt>${d.k === 13 || q === d ? `<span class="de-quien" title="${q === d ? 'Lo eligió por su cuenta' : ''}">${signo(i + 1)}</span>` : `<a class="de-quien" href="#deidad-${q.id}" aria-label="Don de ${esc(q.nombre)}" title="Don de ${esc(q.nombre)}">${signo(i + 1)}</a>`}${t}</dt><dd>${v}</dd></div>`; }).join('')}</dl>
    ${d.figuraPor ? `<p class="de-porque"><b>${esc(d.figura)}</b> «${esc(d.figuraPor)}». <b>${esc(d.color)}</b> «${esc(d.colorPor)}».</p>` : ''}
    <p class="de-linea">Su tesoro: <b>${esc(d.tesoro)}</b>. <br>Su regalo a los demás: <b>${esc(d.regalo.toLowerCase())}</b>. <br>Su sentimiento: <b>${esc(d.sentimiento.toLowerCase())}</b>.</p>`;
  const genio = d => `<p class="de-genio">${esc(d.genio)}${d.genioAlt ? ` <small>también ${esc(d.genioAlt)}</small>` : ''}</p>
    <div class="de-extremo" style="--x:1"><span class="de-virtud" aria-hidden="true">${esc(d.virtud)}</span><span class="de-pecado" aria-hidden="true">${esc(d.pecado)}</span><input type="range" min="0" max="100" value="100" aria-label="De ${esc(d.virtud)} a ${esc(d.pecado)}" aria-valuetext="${esc(d.pecado)}"></div>
    ${d.genioNota ? `<p class="de-nota">${esc(d.genioNota)}</p>` : ''}
    <dl class="ex-datos"><div><dt>Su sello</dt><dd>${esc(d.sello.replace(/\.$/, ''))}</dd></div><div><dt>Cráter</dt><dd>${esc(d.crater)}, en ${esc(d.lugar)}</dd></div><div><dt>Planeta</dt><dd>${esc(d.planeta)}, era de ${esc(d.era)}</dd></div>${d.libros ? `<div><dt>Vuelve en</dt><dd>${d.libros.length ? d.libros.map(c => { const l = libros.find(x => x.clave === c); return `<a href="#${l.parte}">${l.sabor}</a>`; }).join(' y ') : nada}</dd></div>` : ''}</dl>`;

  const duda = d => (d.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(d.duda)}</p>` : '');   // va con lo que pone en duda: casi siempre un don

  function pinta(nuevo) {
    const d = de(k); hoja.innerHTML = `<div class="de-cara${nuevo ? ' nace' : ''}" id="deidad-${d.id}">
      <h3 tabindex="-1">${esc(d.nombre)}</h3>
      <p class="co-fuerza" data-k="${k}">${signo(k)}<span>${esc(d.titulo)}</span><a href="#${k > 12 ? 'issho' : 'instante-' + k}">${k > 12 ? 'Su origen' : ORD[k - 1] + ' instante'}</a></p>
      ${tira(uid, VISTAS, ver, 'Vistas de la ficha')}
      <div class="ex-pila">${d.soneto ? vista(uid, 'soneto', ver, soneto(d)) : ''}${vista(uid, 'dones', ver, dones(d) + (k < 13 ? duda(d) : ''))}${vista(uid, 'genio', ver, genio(d) + (k > 12 ? duda(d) : ''))}</div></div>`;
    rot.innerHTML = `<span data-de="figura">${k > 12 ? '' : esc(d.figura)}</span><span data-de="tesoro">${esc(d.tesoro)}${d.sinDibujo ? '<i>sin dibujo</i>' : ''}</span><span data-de="gema">${esc(d.gema)}</span>`;
    for (const a of signos) { if (+a.dataset.k === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); a.tabIndex = +a.dataset.k === k ? 0 : -1; } }
  const elige = id => { const d = id.startsWith('deidad-') && deidades.find(x => 'deidad-' + x.id === id); if (!d) return false; if (d.k !== k) { k = d.k; pinta(true); if (ver === 'genio') H?.genio(1); H?.deidad(k); } return true; };
  pinta(false);

  pestanas(hoja, v => { const antes = ver; ver = v; H?.genio(v === 'genio' ? (hoja.querySelector('.de-extremo input').value / 100) : 0); if (antes !== v) hoja.querySelector('.de-cara').classList.remove('nace'); H?.rehaz(); });
  hoja.addEventListener('input', e => { if (e.target.type !== 'range') return; const x = e.target.value / 100, d = de(k), c = e.target.parentElement; c.style.setProperty('--x', x); e.target.setAttribute('aria-valuetext', x < .15 ? d.virtud : x > .85 ? d.pecado : `${d.virtud}, ya cerca de ${d.pecado}`); H?.genio(x); });
  // Flechas en la tira de signos: se recorren las trece sin perder el lugar.
  host.querySelector('.de-signos').addEventListener('keydown', e => { const i = signos.indexOf(document.activeElement), j = { ArrowRight: (i + 1) % 13, ArrowLeft: (i + 12) % 13, Home: 0, End: 12 }[e.key]; if (i < 0 || j === undefined) return; e.preventDefault(); const id = signos[j].hash.slice(1); elige(id); history.replaceState(null, '', '#' + id); signos[j].focus({ preventScroll: true }); H?.rehaz(); });
  return { elige, une(h) { H = h; if (h) { h.deidad(k); h.rehaz(); } }, lee(el) { document.body.classList.toggle('en-ficha', el.id === 'deidad'); }, placas: { gemas: host.querySelector('#de-gemas'), rotulos: rot } };
}
