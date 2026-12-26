// balam · «Las cuentas»: quién puso qué y con cuántos pagos queda parejo. El número de
// pagos es el mínimo exacto: se busca en cuántos grupos que ya suman cero se parte la gente
// (un grupo de n personas se arregla con n - 1 pagos). Con más de 14 saldos, se aproxima.
import { cantidad } from './glifos.js';
import { alCambiar, fiesta, lee, guarda, esc, pesos, copia } from './fiesta.js';

/** Saldos en centavos por persona: lo que puso menos lo que le toca. */
export function saldos(gente, gastos) { const s = Object.fromEntries(gente.map(g => [g, 0])); gastos.forEach(({ quien, monto, entre }) => { const E = entre.filter(g => g in s); if (!E.length || !(quien in s)) return; const c = Math.round(monto * 100), b = Math.floor(c / E.length); let r = c - b * E.length; s[quien] += c; E.forEach(g => { s[g] -= b + (r-- > 0 ? 1 : 0); }); }); return s; }
/** Mínimo de pagos para saldar: [{ de, a, monto }] en centavos. */
export function pagos(S) {
  const L = Object.entries(S).filter(([, v]) => v), n = L.length, o = []; if (!n) return o;
  const salda = g => { const D = g.filter(q => q[1] < 0).map(q => [...q]).sort((a, b) => a[1] - b[1]), A = g.filter(q => q[1] > 0).map(q => [...q]).sort((a, b) => b[1] - a[1]); let i = 0, j = 0; while (i < D.length && j < A.length) { const m = Math.min(-D[i][1], A[j][1]); o.push({ de: D[i][0], a: A[j][0], monto: m }); D[i][1] += m; A[j][1] -= m; if (!D[i][1]) i++; if (!A[j][1]) j++; } };
  if (n > 14) { salda(L); return o; }
  const T = 1 << n, sum = new Float64Array(T), cu = new Int8Array(T), de = new Int8Array(T).fill(-1); for (let m = 1; m < T; m++) { const b = 31 - Math.clz32(m & -m); sum[m] = sum[m & (m - 1)] + L[b][1]; let x = -1; for (let i = 0; i < n; i++) if (m >> i & 1) { const p = m ^ (1 << i); if (cu[p] > x) { x = cu[p]; de[m] = i; } } cu[m] = x + (sum[m] === 0 ? 1 : 0); }
  let m = T - 1, g = []; while (m) { const i = de[m]; g.push(L[i]); m ^= 1 << i; if (sum[m] === 0) { salda(g); g = []; } } return o;
}

export function mount({ raiz, ejemplo }) {
  const $ = s => raiz.querySelector(s), D = lee('cuentas', null), E = D?.gente?.length ? D : structuredClone(ejemplo), lista = $('.gastos'), forma = $('.gasto'), F = forma.elements, entre = $('.entre'), sale = $('.pagos'); let uid = 1; E.gastos.forEach(g => { g.id = uid++; });
  const quienes = () => { const v = F.quien.value; F.quien.innerHTML = E.gente.map(g => `<option>${esc(g)}</option>`).join(''); if (E.gente.includes(v)) F.quien.value = v; entre.innerHTML = E.gente.map(g => `<label><input type="checkbox" value="${esc(g)}" checked><span>${esc(g)}</span></label>`).join(''); $('.gente-c').innerHTML = E.gente.map(g => `<li>${esc(g)}${E.gastos.some(x => x.quien === g || x.entre.includes(g)) ? '' : `<button type="button" class="borra" data-g="${esc(g)}" aria-label="Quitar a ${esc(g)}">×</button>`}</li>`).join(''); };
  let P = []; const suma = () => {
    lista.innerHTML = E.gastos.map(g => `<li><span><b>${esc(g.que)}</b><small>${esc(g.quien)} puso ${pesos(g.monto)}, entre ${g.entre.length === E.gente.length ? 'todos' : g.entre.map(esc).join(', ')}</small></span><button type="button" class="borra" data-id="${g.id}" aria-label="Quitar ${esc(g.que)}">×</button></li>`).join('') || '<li>Sin gastos todavía.</li>';
    const S = saldos(E.gente, E.gastos); P = pagos(S); $('.p-cuantos').innerHTML = `${P.length ? cantidad(P.length) : ''}<span>${P.length ? `${P.length === 1 ? '<b>1</b> pago basta' : `<b>${P.length}</b> pagos bastan`} para quedar en cero` : 'Nadie le debe a nadie.'}</span>`;
    sale.innerHTML = P.map((p, i) => `<li style="--i:${i}"><b>${esc(p.de)}</b><span class="soga" aria-label="le paga a"></span><b>${esc(p.a)}</b><strong>${pesos(p.monto / 100)}</strong></li>`).join(''); const t = E.gastos.reduce((a, g) => a + g.monto, 0); $('.p-total').textContent = `Se gastaron ${pesos(t)} entre ${E.gente.length}.`; guarda('cuentas', E);
  };
  lista.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; E.gastos = E.gastos.filter(g => g.id !== +b.dataset.id); quienes(); suma(); (lista.querySelector('.borra') || F.que).focus(); });
  $('.gente-c').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; E.gente = E.gente.filter(g => g !== b.dataset.g); quienes(); suma(); $('.suma-gente input').focus(); });
  $('.suma-gente').addEventListener('submit', e => { e.preventDefault(); const f = e.target.elements.nombre, n = f.value.trim(); if (!n || E.gente.some(g => g.toLowerCase() === n.toLowerCase())) { f.select(); return; } E.gente.push(n); f.value = ''; quienes(); suma(); f.focus(); });
  forma.addEventListener('submit', e => { e.preventDefault(); const en = [...entre.querySelectorAll(':checked')].map(i => i.value), m = Math.round(+F.monto.value * 100) / 100, av = $('.gasto-dice'); if (!(m > 0)) { av.textContent = 'Falta cuánto costó.'; F.monto.focus(); return; } if (!en.length) { av.textContent = 'Marca al menos a una persona.'; return; } av.textContent = ''; E.gastos.push({ id: uid++, que: F.que.value.trim() || 'Gasto', quien: F.quien.value, monto: m, entre: en }); F.que.value = F.monto.value = ''; quienes(); suma(); F.que.focus(); });
  $('[data-copia]').addEventListener('click', () => copia(`Cuentas de ${fiesta().nombre}\n` + (P.map(p => `${p.de} le paga ${pesos(p.monto / 100)} a ${p.a}`).join('\n') || 'Nadie le debe a nadie.'), $('.cuentas-dice'), 'Copiado para mandarlo por mensaje.'));
  quienes(); suma(); alCambiar(() => {});
}
