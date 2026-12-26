// balam · «La mesa»: cuánto hace falta de cada cosa para la gente que viene.
import { cantidad } from './glifos.js';
import { alContar } from './invitados.js';
import { alCambiar, fiesta, lee, guarda, pesos, copia, enDias, corto } from './fiesta.js';

const num = (n, u) => `${new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 }).format(n)} ${u}`;
export function mount({ raiz, cosas }) {
  const D = lee('mesa', {}), C = cosas.map(c => ({ ...c, ...(D[c.id] || {}) })), $ = s => raiz.querySelector(s), fila = $('.ofrendas'), otra = $('[name=gente]'), sobra = $('[name=sobra]'), dice = $('.gente-dice'); let deLista = true, n = 0;
  fila.innerHTML = C.map(c => `<li data-id="${c.id}"><span class="cosa" style="--c:${c.cel % 4};--r:${Math.floor(c.cel / 4)}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><h3>${c.nombre}</h3><p class="toca"></p><p class="total"></p><div class="reglas"><label>${c.fijo ? 'Cuántos' : 'Por persona'} <span><input type="number" name="por" inputmode="decimal" min="0" max="9999" step="${c.paso}" value="${c.por}"> ${c.chica || c.unidad}</span></label><label>Cuesta <span>$ <input type="number" name="cuesta" inputmode="decimal" min="0" max="999999" step="1" value="${c.cuesta}"> ${c.fijo ? '' : `por ${c.una}`}</span></label></div></li>`).join('');
  // se compra completo: siempre se redondea hacia arriba
  const pide = c => { if (c.fijo) return c.por; const q = c.por * n * (1 + sobra.value / 100) / (c.entre || 1); return Math.ceil(q - 1e-9); };
  const suma = () => { let t = 0; C.forEach(c => { const li = fila.querySelector(`[data-id="${c.id}"]`), q = pide(c), m = q * c.cuesta; t += m; li.querySelector('.toca').innerHTML = `${cantidad(Math.min(Math.ceil(q), 143999))}<b>${num(q, c.unidad)}</b>`; li.querySelector('.total').textContent = pesos(m); }); $('.m-total').textContent = pesos(t); $('.m-cada').textContent = n ? pesos(Math.ceil(t / n)) : pesos(0); $('.m-gente').innerHTML = cantidad(n); $('.sobra-dice').textContent = `${sobra.value} %`; };
  fila.addEventListener('input', e => { const c = C.find(x => x.id === e.target.closest('li').dataset.id), v = Math.max(0, +e.target.value || 0); c[e.target.name] = v; suma(); guarda('mesa', Object.fromEntries(C.map(x => [x.id, { por: x.por, cuesta: x.cuesta }]))); });
  otra.addEventListener('input', () => { deLista = false; n = Math.min(5000, Math.max(0, Math.round(+otra.value || 0))); dice.textContent = 'Número puesto a mano.'; $('[data-lista]').hidden = false; suma(); }); sobra.addEventListener('input', suma);
  let ult = null; const usa = c => { ult = c; if (!deLista) return; n = c.si + Math.ceil(c.quiza / 2); otra.value = n; dice.textContent = `De la lista: ${c.si} que vienen y la mitad de ${c.quiza} «quizá».`; $('[data-lista]').hidden = true; suma(); };
  $('[data-lista]').addEventListener('click', () => { deLista = true; usa(ult); otra.focus(); });
  $('[data-copia]').addEventListener('click', () => copia(`## Compras · ${fiesta().nombre}\n\nPara ${n} personas, a más tardar el ${corto(enDias(7))}.\n\n| Qué | Cuánto | Costo |\n|---|---|---|\n` + C.map(c => `| ${c.nombre} | ${num(pide(c), c.unidad)} | ${pesos(pide(c) * c.cuesta)} |`).join('\n') + `\n| **Total** | | **${$('.m-total').textContent}** |\n`, $('.mesa-dice'), 'Lista de compras copiada en Markdown.'));
  alContar(usa); alCambiar(suma);
}
