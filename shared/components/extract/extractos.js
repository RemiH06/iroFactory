// Los ocho extractos: una parada por libro, con su etiqueta de herbario. La planta de atrás la mueve `herbario.js`.
// Cada etiqueta tiene su ficha y, si los datos los traen, sus arcos (una rama con una hoja por arco, llena si ya hay prosa)
// y su savia (lo que recibe de los libros anteriores y lo que les deja a los siguientes). Un dato ausente no sale; uno en
// `null` sale como «sin escribir».
import { tira, vista, pestanas } from './pestanas.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nada = '<span class="ex-nada">sin escribir</span>', ESTADO = ['sin escribir', 'en notas', 'en prosa'];
// Una hoja de la rama: el peciolo sale del tallo y la nervadura solo se ve cuando ya hay algo escrito.
const hojita = `<svg viewBox="0 0 34 30" aria-hidden="true"><path class="pec" d="M4 27C7 22 10 19.5 13 17.5"/><path class="limbo" d="M13 17.5C13.5 8 21 3.5 31.5 3 32 13 24.5 20 13 17.5Z"/><path class="nervio" d="M13 17.5C18 13.5 23 9.5 28 6M18.6 13.2l-.4-5M22.8 9.8l5 .6"/></svg>`;

export function mount({ host, libros }) {
  const conSavia = libros.some(l => l.deja), VISTAS = l => [['ficha', 'Ficha'], l.arcos && ['arcos', l.partes], conSavia && ['savia', 'Savia']].filter(Boolean);
  const de = c => libros.find(l => l.clave === c), recibe = l => libros.filter(o => o.deja?.[l.clave]).map(o => [o, o.deja[l.clave]]), deja = l => Object.entries(l.deja || {}).map(([c, t]) => [de(c), t]);
  const inicial = l => Math.max(0, l.arcos.findIndex(a => a[2])), nota = ([n, e, t]) => `<span class="ex-sello${e === 2 ? ' listo' : e ? '' : ' vacio'}">${ESTADO[e]}</span><b>${esc(n)}</b>${t ? `<span>${esc(t)}</span>` : ''}`;
  const rama = l => `<div class="ex-brote${l.arcos.length > 7 ? ' doble' : ''}"><ol class="ex-rama" style="--filas:${l.arcos.length > 7 ? Math.ceil(l.arcos.length / 2) : l.arcos.length}">${l.arcos.map((a, i) => `<li><button type="button" data-i="${i}" data-estado="${a[1]}" aria-pressed="${i === inicial(l)}">${hojita}<span>${esc(a[0])}<span class="oculto">, ${ESTADO[a[1]]}</span></span></button></li>`).join('')}</ol><p class="ex-arco" aria-live="polite">${nota(l.arcos[inicial(l)])}</p></div>`;
  const flujo = (t, F) => `<div class="ex-flujo"><h3>${t}</h3>${F.length ? `<ul>${F.map(([o, x]) => `<li><a href="#${o.parte}" data-tinte="${o.id}" data-savia>${o.sabor}</a> ${esc(x)}</li>`).join('')}</ul>` : `<p>${nada}</p>`}</div>`;
  const savia = l => `${l.ironia ? `<blockquote class="ex-ironia">${esc(l.ironia)}</blockquote>` : ''}${l.id === 'te' ? '' : flujo('Recibe', recibe(l))}${l.id === 'me' ? '' : flujo('Deja', deja(l))}`;
  const ficha = l => `<blockquote lang="en">${esc(l.frase)}</blockquote><p class="ex-premisa">${esc(l.premisa)}</p>
      <dl class="ex-datos">${[['Época', l.epoca], ['Empieza en', l.inicio], ['Protagonista', l.prota], ['Escrito', l.escrito]].filter(([, d]) => d !== undefined).map(([t, d]) => `<div><dt>${t}</dt><dd>${d ? esc(d) : nada}</dd></div>`).join('')}</dl>
      ${l.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(l.duda)}</p>` : ''}`;
  host.innerHTML = libros.map(l => `
<section class="ex-parada ex-libro" id="${l.parte}" data-pose="${l.parte}" data-lado="${l.lado}" data-tinte="${l.id}" data-voz aria-labelledby="h-${l.id}">
  <article class="panel">
    <h2 id="h-${l.id}" tabindex="-1"><span class="ex-cien">100%</span> <span class="ex-sabor">${esc(l.sabor)}</span> <span class="ex-cien">Extract</span></h2>
    <p class="ex-organo"><b>${esc(l.organo)}</b>${l.apodo ? ` · ${esc(l.apodo)}` : ''}<span class="ex-clave">${l.clave}</span></p>
    ${VISTAS(l).length > 1 ? `${tira(l.id, VISTAS(l), 'ficha', `Vistas de ${l.sabor}`)}
    <div class="ex-pila">${VISTAS(l).map(([k]) => vista(l.id, k, 'ficha', { ficha, arcos: rama, savia }[k](l))).join('')}</div>` : `<div class="ex-pila"><div class="ex-vista">${ficha(l)}</div></div>`}
  </article>
</section>`).join('');

  let H = null; pestanas(host, () => H?.rehaz());
  host.addEventListener('click', e => { const b = e.target.closest('.ex-rama button'); if (!b) return; const s = b.closest('.ex-libro'), l = libros.find(x => x.parte === s.id); for (const x of s.querySelectorAll('.ex-rama button')) x.setAttribute('aria-pressed', x === b); s.querySelector('.ex-arco').innerHTML = nota(l.arcos[+b.dataset.i]); H?.rehaz(); });
  // Seguir la savia: quien llega por ella cae en la misma vista del otro libro.
  return { une(h) { H = h; }, sube(id, a) { if (a?.dataset.savia === undefined) return; const l = libros.find(x => x.parte === id); if (l) document.getElementById(`${l.id}-t-savia`).click(); } };
}
