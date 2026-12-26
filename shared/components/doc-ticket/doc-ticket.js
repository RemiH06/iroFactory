// Doc Ticket · boletos con folio y su revisión en la puerta. Plantilla compartida: el tema
// dibuja el frente y el talón, y pone la piel con variables.
//
//   mount({ el, prefix, tickets, front, stub, state, onChange }) → { update(), show(id), code(t) }
//     prefix()   letras del evento (A-Z y números), para que un folio de otra fiesta no pase
//     tickets()  [{ id, n, name, passes }]   n: número de boleto, fijo para esa persona
//     front(t), stub(t)   HTML del frente y del talón; reciben el boleto con su `code`
//     state      { [id]: 'HH:MM' } quién ya entró; onChange(state) cuando cambia
//
// El último carácter del folio es un verificador (Luhn módulo 36): si alguien lo dicta con
// un carácter mal o con dos vecinos cambiados (salvo 0 y Z), la puerta lo sabe sin la lista.
const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const clean = s => String(s).toUpperCase().replace(/[^0-9A-Z]/g, '');
const suma = (s, dos) => { let t = 0; for (let i = s.length - 1; i >= 0; i--) { let v = AB.indexOf(s[i]) * (dos ? 2 : 1); dos = !dos; t += Math.floor(v / 36) + v % 36; } return t % 36; };
export const digit = s => AB[(36 - suma(clean(s), true)) % 36];
export const valid = s => { const c = clean(s); return c.length > 5 && suma(c, false) === 0; };
export const folio = (prefix, n) => { const p = clean(prefix).slice(0, 4), k = String(n).padStart(4, '0'); return `${p}-${k}-${digit(p + k)}`; };

export function mount({ el, prefix, tickets, front, stub, state = {}, onChange = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; let actual = null;
  root.classList.add('doc-ticket');
  root.innerHTML = `<div class="dt-pieza"><div class="dt-frente"></div><div class="dt-talon"></div></div>
    <form class="dt-puerta" novalidate><label><span>Folio en la puerta</span><input name="folio" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14"></label><button type="submit">Revisar</button><button type="button" data-este>Usar el de este boleto</button><p class="dt-dice" role="status"></p></form>`;
  const pieza = root.querySelector('.dt-pieza'), F = root.querySelector('.dt-frente'), S = root.querySelector('.dt-talon'), forma = root.querySelector('form'), caja = forma.elements.folio, dice = root.querySelector('.dt-dice');
  const code = t => folio(prefix(), t.n), todos = () => tickets().map(t => ({ ...t, code: code(t) }));
  const pinta = () => { const L = todos(), t = L.find(q => q.id === actual) || L[0]; pieza.hidden = !t; if (!t) return; actual = t.id; F.innerHTML = front(t); S.innerHTML = stub(t); pieza.classList.toggle('is-used', !!state[t.id]); };
  const revisa = v => {
    const c = clean(v), di = (k, h) => { dice.dataset.es = k; dice.innerHTML = h; }; if (!c) return di('falta', 'Escribe el folio que viene en el talón.');
    if (!valid(c)) return di('mal', 'Ese folio está mal escrito: el verificador no cuadra. Pide que lo lean otra vez.');
    const t = todos().find(q => clean(q.code) === c); if (!t) return di('no', c.startsWith(clean(prefix()).slice(0, 4)) ? 'El folio está bien escrito, pero no está en la lista de quienes confirmaron.' : 'Es un folio de otra fiesta.');
    if (state[t.id]) { actual = t.id; pinta(); return di('ya', `Repetido: ${esc(t.name)} ya entró a las ${state[t.id]}.`); }
    if (actual !== t.id) { actual = t.id; pinta(); void pieza.offsetWidth; } const d = new Date(); state[t.id] = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; pieza.classList.add('is-used'); onChange(state);
    return di('pasa', `Pasa: ${esc(t.name)}, ${t.passes === 1 ? '1 persona' : `${t.passes} personas`}.`);
  };
  forma.addEventListener('submit', e => { e.preventDefault(); revisa(caja.value); caja.select(); });
  root.querySelector('[data-este]').addEventListener('click', () => { const t = todos().find(q => q.id === actual); if (t) { caja.value = t.code; caja.focus(); } });
  pinta();
  return { update: pinta, show(id) { actual = id; dice.textContent = ''; pinta(); }, code, reset() { Object.keys(state).forEach(k => delete state[k]); onChange(state); dice.textContent = ''; pinta(); }, get current() { return actual; } };
}
