// Tus ojos: uno o dos colores de iris dicen raza, capacidad, magia y mandamiento.
import { esc, copia } from './texto.js';
import { ORDEN } from './iris-tipos.js';
// Cada botón es el mismo iris que pinta la escena, tomado de la lámina horneada (iris-botones.webp, una tira en ese orden).
const iris = r => `<i class="ju-ojo" style="--k:${ORDEN.indexOf(r.id)}" aria-hidden="true"></i>`;
const FILAS = [['raza', 'Raza', r => `${r.raza}, ${r.estrato.toLowerCase()}`], ['capacidad', 'Capacidad'], ['atributo', 'Físico'], ['magia', 'Magia', r => (r.id === 'violeta' ? r.magia : `${r.magia}, por ${r.dominio.toLowerCase()}`)], ['dios', 'Deidad'], ['ley', 'Mandato'], ['lugar', 'Lugar']], texto = (r, [k, , f]) => (f ? f(r) : r[k]), falta = (r, F) => (r[F[0]] === null ? 'sin escribir' : 'sin dato');

export function ojos({ host, razas, mezclas, dioses, al, señala }) {
  const de = id => razas.find(r => r.id === id), sel = ['azul', 'roja']; let dos = true, lado = 0;
  const reja = host.querySelector('.ju-iris'), tabla = host.querySelector('.ju-ficha'), modos = [...host.querySelectorAll('[name=ju-dos]')], lados = [...host.querySelectorAll('.ju-lados button')], junto = host.querySelector('.ju-junto');
  reja.innerHTML = razas.map(r => `<button type="button" data-r="${r.id}" aria-pressed="false">${iris(r)}<span>${r.raza}</span></button>`).join('');
  const dato = (r, F) => (!texto(r, F) ? `<i class="ex-nada">${falta(r, F)}</i>` : F[0] === 'dios' && dioses[r.dios] ? `<a href="#${dioses[r.dios]}">${esc(r.dios)}</a>` : esc(texto(r, F)));
  function pinta() {
    const [a, b] = [de(sel[0]), de(dos ? sel[1] : sel[0])], par = dos && a !== b; host.querySelector('.ju-lados').hidden = !dos; lados.forEach((x, i) => { x.setAttribute('aria-pressed', i === lado); x.querySelector('span').innerHTML = iris(de(sel[i])); });
    for (const x of reja.children) x.setAttribute('aria-pressed', x.dataset.r === sel[dos ? lado : 0]);
    tabla.innerHTML = `<table aria-label="Lo que dicen tus ojos"><tbody>${FILAS.map(F => { const x = texto(a, F), y = texto(b, F); return `<tr><th scope="row">${F[1]}</th>${par && x === y ? `<td colspan="2">${dato(a, F)}</td>` : `<td>${dato(a, F)}</td>${par ? `<td>${dato(b, F)}</td>` : ''}`}</tr>`; }).join('')}</tbody></table>`;
    const M = []; if (par) { M.push('Dos colores distintos indican que hay al menos dos razas y que la persona podría tener las dos capacidades.'); const m = mezclas[[a.id, b.id].sort().join(' ')]; if (m) M.push(m); if (a.magia === b.magia) M.push(`Las dos razas usan la misma magia, una por ${a.dominio.toLowerCase()} y la otra por ${b.dominio.toLowerCase()}.`); } else if (a.id === 'violeta') M.push('Es la única raza que junta las seis magias.'); else { const o = razas.find(r => r !== a && r.magia === a.magia); if (o) M.push(`Comparte la magia de ${a.magia.toLowerCase()} con la raza ${o.raza.toLowerCase()}, que la usa por ${o.dominio.toLowerCase()}.`); } junto.textContent = M.join(' ');
    al([a.id, b.id]); }
  reja.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel[dos ? lado : 0] = b.dataset.r; pinta(); } });
  reja.addEventListener('keydown', e => { const B = [...reja.children], i = B.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: B.length - 1 }[e.key]; if (i < 0 || j === undefined) return; e.preventDefault(); B[(j + B.length) % B.length].focus({ preventScroll: true }); });
  for (const m of modos) m.addEventListener('change', () => { dos = m.value === '2'; if (!dos) lado = 0; pinta(); });
  const elige = i => { if (dos) lado = i; pinta(); };
  lados.forEach((b, i) => { b.addEventListener('click', () => elige(i)); for (const [ev, k] of [['pointerenter', i], ['pointerleave', -1], ['focus', i], ['blur', -1]]) b.addEventListener(ev, () => señala(b.matches(':focus-visible, :hover') ? k : -1)); });
  host.querySelector('[data-copia]').addEventListener('click', e => { const R = [de(sel[0]), de(dos ? sel[1] : sel[0])], par = dos && R[0] !== R[1]; copia(e.currentTarget, `## Ojos: ${par ? R.map(r => r.raza.toLowerCase()).join(' y ') : R[0].raza.toLowerCase()}\n\n| | ${par ? 'Izquierdo | Derecho' : 'Los dos'} |\n|---|---|${par ? '---|' : ''}\n${FILAS.map(F => `| ${F[1]} | ${(par ? R : [R[0]]).map(r => texto(r, F) || falta(r, F)).join(' | ')} |`).join('\n')}\n${junto.textContent ? `\n${junto.textContent}\n` : ''}`); });
  pinta(); return { ojo: elige };
}
