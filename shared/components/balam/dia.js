// balam · «El día»: la tabla del tzolk'in con el camino hasta la fiesta y un buscador de
// fechas que evita los cinco días sin nombre y los puentes.
import { maya, mas, aTexto, aFecha, deFecha, juliano, SIGNOS } from './calendario.js';
import { dia, signoDe } from './glifos.js';
import { alCambiar, largo, corto, dias } from './fiesta.js';
import { mount as tzolkin } from './tzolkin.js';

// descansos obligatorios de la Ley Federal del Trabajo, artículo 74 (sin los de elecciones)
const lunes = (a, m, n) => { const d = new Date(a, m - 1, 1).getDay(); return { a, m, d: 1 + (8 - d) % 7 + (n - 1) * 7 }; };
export const descansos = a => [[{ a, m: 1, d: 1 }, 'Año Nuevo'], [lunes(a, 2, 1), 'el puente de febrero'], [lunes(a, 3, 3), 'el puente de marzo'], [{ a, m: 5, d: 1 }, 'el 1 de mayo'], [{ a, m: 9, d: 16 }, 'el 16 de septiembre'], ...((a - 2024) % 6 === 0 ? [[{ a, m: 10, d: 1 }, 'el cambio de gobierno']] : []), [lunes(a, 11, 3), 'el puente de noviembre'], [{ a, m: 12, d: 25 }, 'Navidad']];
/** Descanso que cae ese día o que hace puente con él (viernes a lunes). */
export function descanso(f) {
  const n = juliano(f), s = aFecha(f).getDay(); for (const [d, q] of [f.a, f.a + 1].flatMap(descansos)) { const k = juliano(d) - n, w = aFecha(d).getDay(); if (!k) return { q, justo: true }; if (w === 1 && ((s === 6 && k === 2) || (s === 0 && k === 1) || (s === 5 && k === 3))) return { q }; if (w === 5 && ((s === 6 && k === -1) || (s === 0 && k === -2))) return { q }; } return null;
}
export const sinNombre = m => m.haab.endsWith('Wayeb');

export function mount({ raiz, base, colores, alAnotar }) {
  const $ = s => raiz.querySelector(s), forma = $('.busca-dia'), F = forma.elements, dice = $('.tz-dice'), sale = $('.candidatos'); const hoy = deFecha(new Date());
  F.num.innerHTML = Array.from({ length: 13 }, (_, i) => `<option>${i + 1}</option>`).join(''); F.signo.innerHTML = SIGNOS.map((s, i) => `<option value="${i + 1}">${s}</option>`).join('');
  const T = tzolkin({ el: $('.tz'), base, colores, alElegir: (d, firme) => { dice.innerHTML = `<b>${d.m.num} ${d.m.nombre}</b> cae ${d.faltan ? `en ${dias(d.faltan)}` : 'hoy'}: ${largo(d.f)}. Vuelve cada 260 días.`; if (firme) { F.num.value = d.m.num; F.signo.value = d.m.signo; } } });
  [F.num, F.signo].forEach(e => e.addEventListener('change', () => T.mira(+F.num.value, +F.signo.value)));
  const busca = () => {
    const w = F.semana.value, o = [], de = F.aviso.checked ? 45 : 1; for (let i = de; i < 1200 && o.length < 5; i++) { const f = mas(hoy, i), m = maya(f); if (w !== '' && aFecha(f).getDay() !== +w) continue; if (F.rumbo.value && m.rumbo.id !== F.rumbo.value) continue; const d = descanso(f), s = sinNombre(m); if ((F.puente.checked && d) || (F.wayeb.checked && s)) continue; o.push({ f, m, d, s, i }); }
    sale.innerHTML = o.map(({ f, m, d, s, i }) => `<li>${dia(m)}<p><b>${largo(f)}</b><br>${m.num} ${m.nombre}, día del ${m.rumbo.rumbo}, en ${dias(i)}${d ? `; ${d.justo ? 'es' : 'cae en'} ${d.q}` : ''}${s ? '; es día sin nombre' : ''}</p><button type="button" class="boton chico" data-f="${aTexto(f)}" aria-label="Anotar el ${corto(f)}">Anotar</button></li>`).join('') || '<li><p>Ningún día de los próximos tres años cumple todo eso.</p></li>';
  };
  forma.addEventListener('change', busca); forma.addEventListener('submit', e => e.preventDefault()); sale.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) alAnotar(b.dataset.f); }); busca();
  alCambiar(e => { T.ruta(hoy, e.faltan); F.num.value = e.m.num; F.signo.value = e.m.signo; const d = descanso(e.f); dice.innerHTML = `De hoy a la fiesta hay ${dias(e.faltan)}: el camino llega a <b>${e.m.num} ${e.m.nombre}</b>${e.faltan > 260 ? ', después de dar la vuelta completa' : ''}.${d ? ` Ojo: ${d.justo ? 'es' : 'cae en'} ${d.q}.` : ''}${sinNombre(e.m) ? ' Ojo: es uno de los cinco días sin nombre.' : ''}`; });
  return { tema: T.tema, signoDe };
}
