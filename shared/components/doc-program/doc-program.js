// Doc Program · programa de un evento por foros. Plantilla compartida: solo se escribe
// cuánto dura cada acto; las horas de llegada salen de la suma. Avisa si alguien quedó en
// dos foros a la vez y exporta a calendario (ICS) y Markdown.
//
//   mount({ el, title, date, start, stages, acts, minutes, onChange }) → { update(), acts, end }
//     title()    nombre del evento             date()  { a, m, d }
//     start      'HH:MM' en que abre           stages  ['Patio', 'Salón']
//     acts       [{ id, name, who, stage, min }]   stage: índice en `stages`
//     minutes(n) HTML opcional para la duración (el tema puede dibujarla)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dos = n => String(n).padStart(2, '0');
export const hour = m => `${dos(Math.floor(m / 60) % 24)}:${dos(m % 60)}`;
const aMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/** Horas de llegada: cada foro corre por su cuenta desde la misma apertura. */
export function schedule(acts, start) { const t = {}; return acts.map(a => { const i = t[a.stage] ?? start, f = i + a.min; t[a.stage] = f; return { ...a, from: i, to: f }; }); }
/** Pares de actos en foros distintos que comparten a alguien y se enciman. */
export function clashes(list) { const o = [], g = a => a.who.split(/,| y /).map(sinTildes).filter(Boolean); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (a.stage === b.stage || a.from >= b.to || b.from >= a.to) continue; const c = g(a).find(q => g(b).includes(q)); if (c) o.push({ a, b, who: a.who.split(/,| y /).find(q => sinTildes(q) === c).trim() }); } return o; }
const icsTexto = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
const dobla = l => { const o = [], cod = new TextEncoder(); let r = ''; for (const c of l) { if (cod.encode(r + c).length > 73) { o.push(r); r = ' '; } r += c; } o.push(r); return o.join('\r\n'); };
export function toICS({ title, date, stages, list }) {
  const f = m => { const d = new Date(date.a, date.m - 1, date.d, 0, m); return `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}T${dos(d.getHours())}${dos(d.getMinutes())}00`; }, s = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  // horas sin zona: valen en el lugar de la fiesta
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//iroFactory//doc-program//ES', ...list.flatMap(a => ['BEGIN:VEVENT', `UID:${a.id}-${date.a}${dos(date.m)}${dos(date.d)}@doc-program`, `DTSTAMP:${s}`, `DTSTART:${f(a.from)}`, `DTEND:${f(a.to)}`, `SUMMARY:${icsTexto(a.name)}`, `LOCATION:${icsTexto(stages[a.stage])}`, `DESCRIPTION:${icsTexto([title, a.who].filter(Boolean).join(' · '))}`, 'END:VEVENT']), 'END:VCALENDAR'].map(dobla).join('\r\n') + '\r\n';
}
export const toMarkdown = ({ title, when, stages, list }) => `## ${title}\n\n${when}\n` + stages.map((n, k) => { const L = list.filter(a => a.stage === k); return L.length ? `\n### ${n}\n\n| Hora | Acto | Quién | Dura |\n|---|---|---|---|\n` + L.map(a => `| ${hour(a.from)} | ${a.name.replace(/\|/g, '\\|')} | ${a.who.replace(/\|/g, '\\|')} | ${a.min} min |`).join('\n') + '\n' : ''; }).join('');

export function mount({ el, title, date, when = () => '', start = '20:00', stages, acts, minutes = n => `${n} min`, onChange = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; let ini = aMin(start), lista = [], serie = Date.now(); root.classList.add('doc-program');
  root.innerHTML = `<div class="dp-tope"><label>Abre a las <input type="time" name="abre" value="${start}" required></label><p class="dp-fin" role="status"></p></div><div class="dp-linea" role="img"></div><div class="dp-foros"></div>
    <form class="dp-nuevo"><label><span>Acto</span><input name="name" maxlength="48" required autocomplete="off"></label><label><span>Quién</span><input name="who" maxlength="60" autocomplete="off"></label><label><span>Minutos</span><input name="min" type="number" min="5" max="480" step="5" value="30" required></label><label><span>Foro</span><select name="stage">${stages.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('')}</select></label><button type="submit">Agregar acto</button></form>
    <p class="dp-choque" role="status"></p><div class="dp-salidas"><button type="button" data-ics>Descargar para el calendario</button><button type="button" data-md>Copiar en Markdown</button><span class="dp-aviso" role="status"></span></div>`;
  const $ = s => root.querySelector(s), foros = $('.dp-foros'), linea = $('.dp-linea');
  foros.innerHTML = stages.map((s, i) => `<section class="dp-foro" data-foro="${i}"><h4>${esc(s)}</h4><ol></ol></section>`).join('');
  const fila = a => `<li data-id="${a.id}"><span class="dp-hora"></span><span class="dp-que"><b></b><small></small></span><span class="dp-dura"></span><span class="dp-mueve"><button type="button" data-d="-5" aria-label="Quitar 5 minutos">−</button><button type="button" data-d="5" aria-label="Agregar 5 minutos">+</button><button type="button" data-m="-1" aria-label="Antes">↑</button><button type="button" data-m="1" aria-label="Después">↓</button><button type="button" data-x aria-label="Quitar acto">×</button></span></li>`;
  function pinta() {
    lista = schedule(acts, ini); const C = clashes(lista), mal = new Set(C.flatMap(c => [c.a.id, c.b.id])), fin = Math.max(ini + 30, ...lista.map(a => a.to)), T = fin - ini;
    stages.forEach((_, k) => {
      const ol = foros.children[k].querySelector('ol'), L = lista.filter(a => a.stage === k), ya = new Map([...ol.children].map(li => [li.dataset.id, li])); ya.forEach((li, id) => { if (!L.some(a => String(a.id) === id)) li.remove(); });
      L.forEach((a, i) => { let li = ya.get(String(a.id)); if (!li) { ol.insertAdjacentHTML('beforeend', fila(a)); li = ol.lastElementChild; } if (ol.children[i] !== li) ol.insertBefore(li, ol.children[i] || null); const [h, q, d, m] = li.children; h.textContent = hour(a.from); q.firstChild.textContent = a.name; q.lastChild.textContent = a.who; if (d.dataset.n !== String(a.min)) { d.dataset.n = a.min; d.innerHTML = minutes(a.min); } m.querySelector('[data-m="-1"]').disabled = !i; m.querySelector('[data-m="1"]').disabled = i === L.length - 1; m.querySelector('[data-d="-5"]').disabled = a.min <= 5; li.classList.toggle('is-clash', mal.has(a.id)); });
    });
    const paso = T > 420 ? 120 : T > 150 ? 60 : 30, marcas = []; for (let t = Math.ceil(ini / paso) * paso; t < fin - T * .06; t += paso) marcas.push(t);
    linea.innerHTML = `<div class="dp-horas">${marcas.map(t => `<i style="left:${((t - ini) / T * 100).toFixed(2)}%">${hour(t)}</i>`).join('')}</div>` + stages.map((s, k) => `<div class="dp-carril"><span>${esc(s)}</span><div>${lista.filter(a => a.stage === k).map(a => `<b class="${mal.has(a.id) ? 'is-clash' : ''}" data-de="${a.id}" style="left:${((a.from - ini) / T * 100).toFixed(2)}%;width:${(a.min / T * 100).toFixed(2)}%"><span>${esc(a.name)}</span></b>`).join('')}</div></div>`).join('');
    linea.setAttribute('aria-label', stages.map((s, k) => `${s}: ` + (lista.filter(a => a.stage === k).map(a => `${a.name} de ${hour(a.from)} a ${hour(a.to)}`).join(', ') || 'sin actos')).join('. '));
    $('.dp-fin').textContent = `Termina a las ${hour(fin)}${fin >= 1440 ? ' del día siguiente' : ''}: ${Math.floor(T / 60)} h ${T % 60 ? `${T % 60} min` : ''}`.trim() + '.';
    $('.dp-choque').textContent = C.map(c => `${c.who} quedó en dos foros a la vez: «${c.a.name}» (${hour(c.a.from)}) y «${c.b.name}» (${hour(c.b.from)}).`).join('\n');
  }
  const cambia = () => { pinta(); onChange(acts, hour(ini)); };
  foros.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const id = b.closest('li').dataset.id, i = acts.findIndex(a => String(a.id) === id), a = acts[i]; if (b.dataset.d) a.min = Math.min(480, Math.max(5, a.min + +b.dataset.d)); if ('x' in b.dataset) { const li = b.closest('li'), v = li.nextElementSibling || li.previousElementSibling; acts.splice(i, 1); cambia(); (v?.querySelector('[data-x]') || root.querySelector('.dp-nuevo input')).focus(); return; } if (b.dataset.m) { const s = +b.dataset.m; let j = i + s; while (acts[j] && acts[j].stage !== a.stage) j += s; if (acts[j]) [acts[i], acts[j]] = [acts[j], acts[i]]; } cambia(); if (b.disabled) b.parentNode.querySelector('button:not(:disabled)').focus(); else b.focus(); });
  root.querySelector('[name=abre]').addEventListener('input', e => { if (/^\d\d:\d\d/.test(e.target.value)) { ini = aMin(e.target.value); cambia(); } });
  $('.dp-nuevo').addEventListener('submit', e => { e.preventDefault(); const f = e.target.elements, n = f.name.value.trim(); if (!n) return; acts.push({ id: `a${++serie}`, name: n, who: f.who.value.trim(), stage: +f.stage.value, min: Math.min(480, Math.max(5, Math.round(+f.min.value) || 30)) }); f.name.value = f.who.value = ''; cambia(); f.name.focus(); });
  $('[data-ics]').addEventListener('click', () => { const u = URL.createObjectURL(new Blob([toICS({ title: title(), date: date(), stages, list: lista })], { type: 'text/calendar' })), a = document.createElement('a'); a.href = u; a.download = 'programa.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); $('.dp-aviso').textContent = 'Listo: programa.ics.'; });
  $('[data-md]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(toMarkdown({ title: title(), when: when(), stages, list: lista })); $('.dp-aviso').textContent = 'Copiado como Markdown.'; } catch { $('.dp-aviso').textContent = 'No se pudo copiar: el navegador no dio permiso.'; } });
  pinta();
  return { update: pinta, get list() { return lista; } };
}
