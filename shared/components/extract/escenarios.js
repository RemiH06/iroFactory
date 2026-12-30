// Los escenarios en la página: los seis frascos colgando y una parada por lugar. En cada una, bajar es un año; la tira de
// estaciones dice en cuál va y salta a cualquiera. Los frascos los dibuja `herbario.js`.
import { reduceMotion as calma } from '../../core/core.js';
import { ANO, DESCANSO } from './anio.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// La silueta de cada frasco: esfera, geoda, campana, farol, botella y gota.
const SILUETA = ['<circle r="1"/><path d="M-.62.1Q0-.2.62.1Q.2.5 0 .75Q-.2.5-.62.1Z"/>', '<path d="M-1.1.1L-.8-.7L-.1-1L.7-.8L1.1 0L.8.75L0 .95L-.8.7Z"/><circle cx="0" cy="-.1" r=".42"/>', '<path d="M-.8.8V-.2C-.8-1.2.8-1.2.8-.2V.8ZM-1 .8H1M-.8.3H.8"/>', '<path d="M-.75.8V-.4L0-1.05L.75-.4V.8ZM-.75-.4H.75M-.25.8V-.4M.25.8V-.4"/>', '<path d="M-1.1-.45Q-1.2 0-1.1.45H.35Q.6.45.7.2H1.1V-.2H.7Q.6-.45.35-.45ZM-1.1.1Q-.7-.15-.3.1T.45.1"/>', '<path d="M0-1.15C.1-.5.85-.1.85.35S.4 1 0 1S-.85.8-.85.35S-.1-.5 0-1.15ZM0-.2L-.4.6H.4Z"/>'];
export const silueta = k => `<svg viewBox="-1.4 -1.4 2.8 2.8" aria-hidden="true">${SILUETA[k]}</svg>`;

export function mount({ host, escenarios, epocas, duda = '' }) {
  let H = null;
  host.innerHTML = `
<article class="ex-parada" id="los-seis" data-pose="frascos" data-lado="1" data-voz>
  <div class="panel">
    <h2 id="h-escenarios" tabindex="-1">Escenarios</h2>
    <p>Estos son seis lugares de Oliviria. Cada uno está dentro de un frasco que cuelga de la planta, y conforme bajas la página pasa por las cuatro estaciones.</p>
    <p>Toca un frasco para ver el lugar de cerca.</p>
    ${duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(duda)}</p>` : ''}
  </div>
</article>
${escenarios.map((e, k) => `<article class="ex-parada es-parada" id="${e.id}" data-pose="frasco" data-n="${k}" data-lado="1" data-voz aria-labelledby="h-${e.id}">
  <div class="panel">
    <h3 id="h-${e.id}" tabindex="-1">${esc(e.nombre)}</h3>
    <p>${esc(e.texto)}</p>
    <div class="es-anio" role="group" aria-label="Estación">
      <div class="es-riel" aria-hidden="true"><i></i></div>
      ${epocas.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${t}</button>`).join('')}
    </div>
    <div class="es-epocas">${e.epocas.map((t, i) => `<p data-i="${i}"${i ? '' : ' class="va"'}><b>${epocas[i]}.</b> ${esc(t)}</p>`).join('')}</div>
    ${e.duda ? `<p class="ex-duda"><b>Por confirmar.</b> ${esc(e.duda)}</p>` : ''}
  </div>
</article>`).join('')}
<nav class="co-signos es-tira" data-voz aria-label="Los seis escenarios"><ol>${escenarios.map((e, k) => `<li><a href="#${e.id}" aria-label="${esc(e.nombre)}">${silueta(k)}<span aria-hidden="true">${esc(e.nombre)}</span></a></li>`).join('')}</ol></nav>
<nav class="es-frascos" data-voz aria-label="Los seis frascos">${escenarios.map((e, k) => `<a href="#${e.id}" data-k="${k}">${esc(e.nombre)}</a>`).join('')}</nav>`;

  const paradas = [...host.querySelectorAll('.es-parada')].map(el => ({ el, riel: el.querySelector('.es-riel'), botones: [...el.querySelectorAll('button')], textos: [...el.querySelectorAll('.es-epocas p')], i: 0 })), signos = [...host.querySelectorAll('.es-tira a')];
  // En qué momento del año va la parada que se lee.
  function mira() { for (const p of paradas) { const r = p.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const a = ANO(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))), i = Math.round(a); p.riel.style.setProperty('--a', (a / 3).toFixed(4)); if (i === p.i) continue; p.i = i; p.botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); p.textos.forEach((t, k) => t.classList.toggle('va', k === i)); } }
  addEventListener('scroll', mira, { passive: true }); addEventListener('resize', mira); mira();
  host.addEventListener('click', e => { const b = e.target.closest('.es-anio button'); if (!b) return; const el = b.closest('.es-parada'), r = el.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + DESCANSO[+b.dataset.i] * (r.height - innerHeight), behavior: calma.matches ? 'instant' : 'smooth' }); });
  return { une(h) { H = h; }, lee(el) { const en = host.contains(el); document.body.classList.toggle('en-escenarios', en); if (en) for (const a of signos) a.toggleAttribute('aria-current', a.hash === '#' + el.id); }, placas: host.querySelector('.es-frascos') };
}
