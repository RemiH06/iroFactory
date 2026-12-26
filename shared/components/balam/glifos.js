// balam · números y signos de día con las piezas calcadas del códice.
// Cada punto y cada barra sale de una muestra distinta, para que no se repitan.
import { posiciones, SIGNOS } from './calendario.js';

const PUNTOS = 12, BARRAS = 8, CONCHAS = 4;
let vuelta = 0;
const pz = (clase, i, n) => `<i class="${clase}" style="--i:${i};--n:${n}"></i>`;

// una barra: la muestra decide columna y renglón en la imagen
const barra = (i, n) => `<i class="barra" style="--x:${(i % 2) * 100}%;--y:${((96 + Math.floor(i / 2) * 96) / 512 * 100).toFixed(2)}%;--n:${n}"></i>`;

function cifra(n, orden) {
  if (!n) return `<span class="fila">${pz('concha', vuelta++ % CONCHAS, orden)}</span>`;
  const p = n % 5, b = Math.floor(n / 5); let h = '', o = orden;
  if (p) h += `<span class="fila puntos">${Array.from({ length: p }, () => pz('punto', (vuelta += 5) % PUNTOS, o++)).join('')}</span>`;
  for (let k = 0; k < b; k++) h += `<span class="fila">${barra((vuelta += 3) % BARRAS, o++)}</span>`;
  return h;
}

/** Cantidad de días, en tinta y por posición (arriba, las veintenas). */
export function cantidad(n, orden = 0) {
  const p = posiciones(n);
  return `<span class="cantidad" role="img" aria-label="${n}">${p.map((x, i) => `<span class="nivel">${cifra(x, orden + i * 2)}</span>`).join('')}</span>`;
}

/** Fecha del tzolk'in: coeficiente rojo de pie, a la izquierda del signo. */
export function dia({ num, signo }, orden = 0) {
  const filas = (num % 5 ? 1 : 0) + Math.floor(num / 5) * 0.8;
  return `<span class="dia" role="img" aria-label="${num} ${SIGNOS[signo - 1]}"><span class="coef" style="--f:${filas}"><span class="nivel">${cifra(num, orden)}</span></span>${signoDe(signo, orden + 3)}</span>`;
}

export const signoDe = (s, orden = 0) => `<span class="signo" style="--c:${(s - 1) % 5};--r:${Math.floor((s - 1) / 5)};--n:${orden}" aria-hidden="true"></span>`;

/** Clave de lectura: un punto, una barra y una concha. */
export const clave = () => `<li>${pz('punto', 2, 0)} uno</li><li>${barra(1, 0)} cinco</li><li>${pz('concha', 2, 0)} cero</li>`;
