// ══════════════════════════════════════════════════════
// Doc Impact · qué pasa con los demás si se apaga una pieza de un
// sistema. Cada dependencia dice su efecto: se detiene, pierde una
// función o no le pasa nada. La caída solo sigue por lo que se detiene,
// así la lista no exagera. Termina en un plan de retiro que se copia en
// Markdown. Vive dentro de `.doc` con las variables de doc-prose.
//   mount({
//     el,
//     nodes: [{ id, name, group?, url? }],
//     links: [{ from, to, effect: 'stops' | 'loses' | 'none', note, host? }],   // `from` depende de `to`
//     words: { one: 'proyecto', many: 'proyectos' },
//     also(id) → texto,                                                         // algo más que se pierde y no es una dependencia
//     onPick(id | null, result), onPoint(id | null),                            // para que el tema lo dibuje
//   }) → { pick(id | null), result, markdown() }
// ══════════════════════════════════════════════════════
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const EFFECTS = { stops: 'Se detienen', loses: 'Pierden una función', none: 'Siguen igual' };

// De una pieza apagada a todo lo que alcanza, por niveles.
export function impact(links, id) {
  const hit = new Map(), none = new Map(), queue = [[id, 0]];
  while (queue.length) {
    const [off, level] = queue.shift();
    for (const l of links) {
      if (l.to !== off || l.from === id) continue;
      if (l.effect === 'none') { if (!none.has(l.from)) none.set(l.from, { id: l.from, level: level + 1, effect: 'none', why: [l] }); continue; }
      const h = hit.get(l.from);
      if (!h) { hit.set(l.from, { id: l.from, level: level + 1, effect: l.effect, why: [l] }); if (l.effect === 'stops') queue.push([l.from, level + 1]); }
      else if (l.effect === 'stops' && h.effect !== 'stops') { h.effect = 'stops'; h.level = level + 1; h.why = [l]; queue.push([l.from, level + 1]); }
      else if (l.effect === h.effect) h.why.push(l);
    }
  }
  for (const k of hit.keys()) none.delete(k);
  const by = e => [...hit.values()].filter(h => h.effect === e);
  return { id, stops: by('stops'), loses: by('loses'), none: [...none.values()], levels: Math.max(0, ...[...hit.values()].map(h => h.level)) };
}

export function mount({ el, nodes, links, words = { one: 'pieza', many: 'piezas' }, also = () => '', onPick = () => {}, onPoint = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el, name = Object.fromEntries(nodes.map(n => [n.id, n.name])), url = Object.fromEntries(nodes.map(n => [n.id, n.url])), needed = new Set(links.map(l => l.to));
  const n = (k, [one, many]) => `${k} ${k === 1 ? one : many}`, W = [words.one, words.many], opts = ns => ns.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
  root.classList.add('doc-imp');
  root.innerHTML = `<form class="doc-imp-pick"><label>Se apaga <select><option value="">Elegir…</option><optgroup label="Alguien depende de ellos">${opts(nodes.filter(x => needed.has(x.id)))}</optgroup><optgroup label="Nadie depende de ellos">${opts(nodes.filter(x => !needed.has(x.id)))}</optgroup></select></label><button type="reset" hidden>Volver a encender</button></form><p class="doc-imp-sum" role="status"></p><p class="doc-imp-also" hidden></p><div class="doc-imp-out"></div>`;
  const form = root.querySelector('form'), select = form.querySelector('select'), reset = form.querySelector('button'), sum = root.querySelector('.doc-imp-sum'), out = root.querySelector('.doc-imp-out'), extra = root.querySelector('.doc-imp-also'); let result = null;

  const via = h => h.why.some(l => l.to !== result.id) && h.effect !== 'none' ? ` Depende de ${esc([...new Set(h.why.map(l => name[l.to]))].join(' y de '))}.` : '';
  const list = (key, hs) => !hs.length ? '' : `<h3>${EFFECTS[key]}</h3><ul class="doc-imp-list is-${key}">${hs.map(h => `<li><button type="button" data-id="${esc(h.id)}">${esc(name[h.id])}</button><span>${esc([...new Set(h.why.map(l => l.note))].join(' '))}${via(h)}</span></li>`).join('')}</ul>`;
  const count = ({ stops, loses }) => [stops.length && `${n(stops.length, W)} ${stops.length === 1 ? 'se detiene' : 'se detienen'}`, loses.length && `${stops.length ? loses.length : n(loses.length, W)} ${loses.length === 1 ? 'pierde' : 'pierden'} una función`].filter(Boolean).join(' y ');
  const top = [...needed].map(id => impact(links, id)).filter(r => r.stops.length + r.loses.length).sort((a, b) => b.stops.length - a.stops.length || b.loses.length - a.loses.length).slice(0, 8); // por dónde empezar
  const start = () => { out.innerHTML = top.length ? `<h3>Los que alcanzan a más</h3><ul class="doc-imp-list is-start">${top.map(r => `<li><button type="button" data-id="${esc(r.id)}">${esc(name[r.id])}</button><span>${esc(count(r))}</span></li>`).join('')}</ul>` : ''; };
  function plan() { // qué hacer, en orden
    const { stops, loses, none } = result, me = name[result.id], steps = [];
    for (const h of stops) steps.push(h.why.some(l => l.to === result.id && l.host) ? `Mudar ${name[h.id]} a otro servidor, o decidir que también se retira.` : `Reemplazar lo que ${name[h.id]} toma de ${h.why.map(l => name[l.to]).join(' y ')}.`);
    for (const h of loses) steps.push(`Reemplazar o quitar en ${name[h.id]} la parte que se pierde. ${h.why.map(l => l.note).join(' ')}`);
    if (stops.length + loses.length) steps.push(`Comprobar cada cambio con ${me} apagado durante unos días, antes de borrar algo.`);
    if (none.length) steps.push(`Revisar los enlaces a ${me} en ${none.map(h => name[h.id]).join(', ')}.`);
    steps.push(`Escribir en el README de ${me} la fecha del retiro y qué lo reemplaza.`, `Guardar un respaldo de sus datos y archivar el repositorio, sin borrarlo.`); return steps;
  }
  function markdown() {
    if (!result) return ''; const link = id => url[id] ? `[${name[id]}](${url[id]})` : name[id], me = name[result.id], part = (key, hs) => hs.length ? `\n## ${EFFECTS[key]}\n\n${hs.map(h => `- ${link(h.id)}: ${[...new Set(h.why.map(l => l.note))].join(' ')}`).join('\n')}\n` : '';
    return `# Plan de retiro de ${me}\n\n${sum.textContent}\n${extra.hidden ? '' : `\n${extra.textContent}\n`}${part('stops', result.stops)}${part('loses', result.loses)}${part('none', result.none)}\n## Pasos\n\n${plan().map(s => `- [ ] ${s}`).join('\n')}\n`;
  }
  function pick(id) {
    id = name[id] ? id : null; select.value = id || ''; reset.hidden = !id; result = id ? impact(links, id) : null; extra.textContent = id && also(id) || ''; extra.hidden = !extra.textContent;
    if (!id) { sum.textContent = ''; start(); }
    else {
      const { stops, loses, none, levels } = result, reach = count(result);
      sum.textContent = reach ? `Si se apaga ${name[id]}, ${reach}.${levels > 1 ? ` La caída llega ${levels} niveles abajo.` : ''}` : none.length ? `Si se apaga ${name[id]}, ningún otro ${words.one} deja de funcionar.` : `Ningún otro ${words.one} depende de ${name[id]}.`;
      out.innerHTML = list('stops', stops) + list('loses', loses) + (none.length ? `<details><summary>${EFFECTS.none} (${none.length})</summary><div>${list('none', none).replace(/^<h3>.*?<\/h3>/, '')}</div></details>` : '') + `<h3>Plan de retiro</h3><ol class="doc-imp-plan">${plan().map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
    }
    onPick(id, result);
  }
  select.addEventListener('change', () => pick(select.value)); form.addEventListener('submit', e => e.preventDefault()); form.addEventListener('reset', e => { e.preventDefault(); pick(null); select.focus(); });
  const point = e => { const b = e.target.closest?.('[data-id]'); onPoint(e.type === 'pointerleave' || e.type === 'focusout' || !b ? null : b.dataset.id); };
  for (const t of ['pointerover', 'focusin', 'focusout']) out.addEventListener(t, point); out.addEventListener('pointerleave', point); out.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { pick(b.dataset.id); select.focus(); } });
  start();
  return { pick, get result() { return result; }, markdown };
}
