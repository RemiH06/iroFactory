// ══════════════════════════════════════════════════════
// Doc Route · recorridos con nombre: una lista ordenada de paradas, cada
// una con su frase, para enseñar un conjunto grande por partes. Trae
// recorridos hechos, deja trazar otros (se guardan en el navegador) y los
// comparte en un enlace que lleva el recorrido completo, sin servidor.
// Lo que llega en un enlace se trata como texto, con largo y número de
// paradas limitados. Vive dentro de `.doc` con las variables de doc-prose.
//   mount({
//     el, stops: [{ id, name, url? }], presets: [{ id, name, text, stops: [[id, frase]] }],
//     store: 'clave de localStorage', word: { one, many, new }, hint: 'cómo se agrega una parada',
//     onShow(route, { editing, at }), onGo(id, index), onPoint(id | null), onAddress(arg), linkTo(arg) → URL,
//   }) → { open(arg), toggle(id), markdown(), route }
// ══════════════════════════════════════════════════════
const MAX = 12, NAME = 80, TEXT = 240, enc = s => encodeURIComponent(s).replace(/~/g, '%7E'), dec = s => { try { return decodeURIComponent(s); } catch { return ''; } };
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const encode = r => ['r', enc(r.name), ...r.stops.map(([id, t]) => `${enc(id)}~${enc(t)}`)].join('/');
export function decode(arg, known) { // null si no trae ninguna parada que exista
  const [r, name, ...rest] = String(arg || '').split('/'); if (r !== 'r') return null;
  const seen = new Set(), stops = rest.map(x => x.split('~').map(dec)).filter(([id]) => known(id) && !seen.has(id) && seen.add(id)).slice(0, MAX).map(([id, t = '']) => [id, t.slice(0, TEXT)]); return stops.length ? { name: dec(name).slice(0, NAME).trim() || 'Sin nombre', stops } : null;
}

export function mount({ el, stops, presets = [], store, word = { one: 'recorrido', many: 'recorridos', new: 'Trazar otro' }, hint = '', onShow = () => {}, onGo = () => {}, onPoint = () => {}, onAddress = () => {}, linkTo = a => '#' + a }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el, by = new Map(stops.map(s => [s.id, s])), known = id => by.has(id); let mine = [], route = null, editing = false, at = -1, foreign = false;
  try { mine = (JSON.parse(localStorage.getItem(store)) || []).filter(r => typeof r?.name === 'string' && Array.isArray(r.stops)).map(r => ({ name: r.name.slice(0, NAME), stops: r.stops.filter(s => known(s?.[0])).slice(0, MAX).map(([id, t]) => [id, String(t ?? '').slice(0, TEXT)]) })).filter(r => r.stops.length); } catch { /* sin permiso de guardar, duran lo que la visita */ }
  const save = () => { try { localStorage.setItem(store, JSON.stringify(mine)); } catch { /* igual */ } }, same = (a, b) => encode(a) === encode(b), address = () => route?.id || (route?.stops.length ? encode(route) : '');
  root.classList.add('doc-route'); const menu = root.appendChild(make('ul', { className: 'doc-route-menu' })), view = root.appendChild(make('div', { className: 'doc-route-view' })), status = root.appendChild(make('p', { className: 'doc-route-status', role: 'status' }));
  const say = t => { status.textContent = t; }, button = (textContent, onclick, more) => make('button', { type: 'button', textContent, onclick, ...more });
  function drawMenu() { menu.replaceChildren(...[...presets, ...mine].map(r => { const b = button(r.name || 'Sin nombre', () => show(r)); b.setAttribute('aria-pressed', r === route); return make('li', {}, b); }), make('li', {}, button(word.new, () => { const r = { name: '', stops: [] }; mine.push(r); show(r, true); view.querySelector('input').focus(); }))); }
  function show(r, edit = false, quiet = false) { route = r; editing = edit; foreign = false; at = -1; say(''); draw(); if (!quiet) onAddress(address()); }
  function tell() { onShow(route, { editing, at }); }
  function go(i) { at = Math.max(0, Math.min(route.stops.length - 1, i)); draw(); onGo(route.stops[at][0], at); view.querySelector('.is-at')?.scrollIntoView({ block: 'nearest' }); }
  function read() {
    const { stops: ss } = route, own = mine.includes(route);
    return [make('h2', { textContent: route.name || 'Sin nombre' }), ...(route.text ? [make('p', { textContent: route.text })] : []), ...(foreign ? [make('p', { className: 'doc-route-note', textContent: `Este recorrido llegó en un enlace. Los textos son de quien lo compartió.` })] : []),
      make('div', { className: 'doc-route-bar' }, button('Anterior', () => go(at - 1), { disabled: at <= 0 }), make('span', { textContent: at < 0 ? `${ss.length} ${ss.length === 1 ? 'parada' : 'paradas'}` : `${at + 1} de ${ss.length}` }), button(at < 0 ? 'Empezar' : 'Siguiente', () => go(at + 1), { disabled: at === ss.length - 1 })),
      make('ol', { className: 'doc-route-stops' }, ...ss.map(([id, t], i) => { const li = make('li', { className: i === at ? 'is-at' : '' }, button(by.get(id).name, () => go(i)), make('p', { textContent: t })); li.dataset.id = id; if (i === at) li.setAttribute('aria-current', 'step'); return li; })),
      make('div', { className: 'doc-route-bar' }, button('Copiar el enlace', share), button(own ? 'Editar' : 'Editar una copia', () => { if (own) return show(route, true); const r = { name: route.name, stops: route.stops.map(s => [...s]) }; mine.push(r); save(); show(r, true); }), ...(own ? [button('Borrar', () => { mine = mine.filter(r => r !== route); save(); show(presets[0] || null); })] : []))];
  }
  function edit() {
    const { stops: ss } = route, name = make('input', { type: 'text', value: route.name, maxLength: NAME, placeholder: 'Sin nombre', oninput: () => { route.name = name.value; keep(); } }), left = stops.filter(s => !ss.some(([id]) => id === s.id)), pick = make('select', { ariaLabel: 'Agregar una parada', disabled: ss.length >= MAX }, make('option', { value: '', textContent: ss.length >= MAX ? `Ya tiene ${MAX} paradas` : 'Agregar una parada…' }), ...left.map(s => make('option', { value: s.id, textContent: s.name })));
    pick.onchange = () => { if (pick.value) toggle(pick.value); }; const move = (i, d) => { const [s] = ss.splice(i, 1); ss.splice(i + d, 0, s); keep(); draw(); view.querySelectorAll('.doc-route-stops li')[i + d].querySelector(`[data-d="${d}"]:not(:disabled), button:not(:disabled)`)?.focus(); }, arrow = (t, i, d) => { const b = button(t, () => move(i, d), { disabled: !ss[i + d], ariaLabel: `${t} ${by.get(ss[i][0]).name}` }); b.dataset.d = d; return b; };
    return [make('label', { className: 'doc-route-name' }, 'Nombre', name), ...(hint ? [make('p', { textContent: hint })] : []),
      make('ol', { className: 'doc-route-stops' }, ...ss.map((s, i) => { const t = make('textarea', { value: s[1], maxLength: TEXT, rows: 2, placeholder: 'Una frase para esta parada', ariaLabel: `Frase para ${by.get(s[0]).name}`, oninput: () => { s[1] = t.value.replace(/\s*\n\s*/g, ' '); keep(); } }), li = make('li', {}, make('b', { textContent: by.get(s[0]).name }), t, make('div', { className: 'doc-route-bar' }, arrow('Subir', i, -1), arrow('Bajar', i, 1), button('Quitar', () => toggle(s[0]), { ariaLabel: `Quitar ${by.get(s[0]).name}` }))); li.dataset.id = s[0]; return li; })), pick,
      make('div', { className: 'doc-route-bar' }, button('Terminar', () => { if (!ss.length) { mine = mine.filter(r => r !== route); save(); return show(presets[0] || null); } route.name = route.name.trim() || 'Sin nombre'; save(); show(route); }))];
  }
  const keep = () => { save(); tell(); };
  function draw() { drawMenu(); view.replaceChildren(...(!route ? [] : editing ? edit() : read())); tell(); }
  function toggle(id) { // una parada nueva, o quitar la que ya estaba
    if (!editing || !known(id)) return false; const i = route.stops.findIndex(s => s[0] === id); if (i >= 0) { route.stops.splice(i, 1); say(`${by.get(id).name} ya no está en la lista.`); } else if (route.stops.length >= MAX) { say(`Caben ${MAX} paradas.`); return true; } else { route.stops.push([id, '']); say(`${by.get(id).name} es la parada ${route.stops.length}.`); } save(); draw(); return true;
  }
  async function share() { const u = linkTo(address()); try { await navigator.clipboard.writeText(u); say('El enlace ya está en el portapapeles.'); } catch { say(u); } }
  function open(arg) {
    const r = presets.find(p => p.id === arg) || decode(arg, known); if (!r) return show(route || presets[0] || null, false, true); const own = mine.find(m => !r.id && same(m, r)); if (route && address() === (r.id || encode(r))) return tell(); show(own || r, false, true); foreign = !r.id && !own; if (foreign) draw();
  }
  function markdown() { if (!route) return ''; return `# ${route.name || 'Sin nombre'}\n\n${route.text ? route.text + '\n\n' : ''}${route.stops.map(([id, t], i) => { const s = by.get(id); return `${i + 1}. ${s.url ? `[${s.name}](${s.url})` : s.name}${t ? ': ' + t : ''}`; }).join('\n')}\n`; }
  for (const t of ['pointerover', 'focusin']) view.addEventListener(t, e => onPoint(e.target.closest?.('[data-id]')?.dataset.id || null)); for (const t of ['pointerleave', 'focusout']) view.addEventListener(t, () => onPoint(null));
  return { open, toggle, markdown, get route() { return route; }, get editing() { return editing; } };
}
