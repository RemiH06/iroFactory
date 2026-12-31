// ══════════════════════════════════════════════════════
// Doc Norm · qué debe tener cada pieza de un conjunto y cuánto se
// cumple. Las reglas y sus excepciones se declaran; la cuenta sale de los
// datos. `detail: false` enseña solo los totales, sin decir a quién le
// falta qué. Vive dentro de `.doc` con las variables de doc-prose.
//   mount({
//     el,
//     rules: [{ id, name, asks, skip: [grupos que no la necesitan] }],
//     items: [{ id, name, group, url?, has: { [regla]: boolean } }],
//     groups: [{ id, name }], detail: true,
//     words: { one, many }, onPick(rule | null, missing[]), onPoint(id | null), onGo(id),
//   }) → { pick(rule | null), markdown() }
// ══════════════════════════════════════════════════════
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ el, rules, items, groups, detail = true, words = { one: 'pieza', many: 'piezas' }, onPick = () => {}, onPoint = () => {}, onGo = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el, asked = (r, i) => !r.skip?.includes(i.group), lacks = i => rules.filter(r => asked(r, i) && !i.has[r.id]);
  const count = (r, xs) => { const a = xs.filter(i => asked(r, i)); return { of: a.length, ok: a.filter(i => i.has[r.id]).length }; }, all = items.filter(i => rules.some(r => asked(r, i))), full = all.filter(i => !lacks(i).length); let rule = null;
  const status = () => `${full.length} de ${all.length} ${words.many} cumplen con todo lo que se les pide.`;
  const cell = c => !c.of ? '<td class="is-na"><span aria-label="No se pide">·</span></td>' : `<td${c.ok === c.of ? ' class="is-ok"' : ''}>${c.ok} de ${c.of}</td>`;
  root.classList.add('doc-norm');
  root.innerHTML = `<p class="doc-norm-sum">${esc(status())}</p><dl class="doc-norm-rules">${rules.map(r => { const c = count(r, items); return `<dt><button type="button" data-rule="${esc(r.id)}" aria-pressed="false">${esc(r.name)}</button></dt><dd>${esc(r.asks)}${r.skip?.length ? ` No se pide en ${esc(r.skip.map(g => groups.find(x => x.id === g)?.name || g).join(' ni en '))}.` : ''}<span class="doc-norm-bar" style="--k:${(c.ok / c.of).toFixed(4)}"><i></i><b>${c.ok} de ${c.of}</b></span></dd>`; }).join('')}</dl>
    <div class="doc-norm-scroll"><table><thead><tr><th scope="col">Área</th>${rules.map(r => `<th scope="col">${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${groups.map(g => { const xs = items.filter(i => i.group === g.id); return xs.length ? `<tr><th scope="row">${esc(g.name)}</th>${rules.map(r => cell(count(r, xs))).join('')}</tr>` : ''; }).join('')}</tbody></table></div>${detail ? '<h3>Pendientes</h3><p class="doc-norm-n" role="status"></p><ul class="doc-norm-list"></ul>' : ''}`;
  const list = root.querySelector('.doc-norm-list'), n = root.querySelector('.doc-norm-n'), missing = () => items.filter(i => { const l = lacks(i); return rule ? l.some(r => r.id === rule) : l.length; }), names = l => l.map(r => r.name === r.name.toUpperCase() ? r.name : r.name.toLowerCase()).join(', ');
  function pick(id, quiet) {
    rule = rules.some(r => r.id === id) ? id : null; root.querySelectorAll('[data-rule]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rule === rule)); const xs = missing();
    if (detail) { n.textContent = xs.length ? `${xs.length} ${xs.length === 1 ? words.one : words.many}${rule ? ` sin ${names([rules.find(r => r.id === rule)])}` : ' con algo pendiente'}.` : 'No hay pendientes.'; list.innerHTML = xs.map(i => `<li><button type="button" data-id="${esc(i.id)}">${esc(i.name)}</button><span>${esc(names(lacks(i)))}</span></li>`).join(''); }
    if (!quiet) onPick(rule, detail ? xs.map(i => i.id) : []);
  }
  function markdown() {
    let t = `# Norma\n\n${status()}\n\n| Regla | Qué se pide | Cumplen |\n|---|---|---|\n${rules.map(r => { const c = count(r, items); return `| ${r.name} | ${r.asks} | ${c.ok} de ${c.of} |`; }).join('\n')}\n`; if (!detail) return t;
    for (const g of groups) { const xs = missing().filter(i => i.group === g.id); if (xs.length) t += `\n## ${g.name}\n\n${xs.map(i => `- [ ] ${i.url ? `[${i.name}](${i.url})` : i.name}: ${names(lacks(i))}`).join('\n')}\n`; } return t;
  }
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.rule) pick(b.dataset.rule === rule ? null : b.dataset.rule); else if (b?.dataset.id) onGo(b.dataset.id); });
  if (list) { for (const t of ['pointerover', 'focusin']) list.addEventListener(t, e => onPoint(e.target.closest('[data-id]')?.dataset.id || null)); for (const t of ['pointerleave', 'focusout']) list.addEventListener(t, () => onPoint(null)); }
  pick(null, true); return { pick, markdown };
}
