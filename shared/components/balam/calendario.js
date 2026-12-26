// balam · calendario maya. Correlación 584283 (GMT): el día 0 de la cuenta
// larga es 4 Ajaw 8 Kumk'u. Las fechas entran como { a, m, d } locales.
export const SIGNOS = ['Imix', 'Ik’', 'Ak’bal', 'K’an', 'Chikchan', 'Kimi', 'Manik’', 'Lamat', 'Muluk', 'Ok', 'Chuwen', 'Eb', 'Ben', 'Ix', 'Men', 'Kib', 'Kaban', 'Etz’nab', 'Kawak', 'Ajaw'];
const MESES = ['Pop', 'Wo', 'Sip', 'Sotz’', 'Sek', 'Xul', 'Yaxk’in', 'Mol', 'Ch’en', 'Yax', 'Sak', 'Keh', 'Mak', 'K’ank’in', 'Muwan', 'Pax', 'K’ayab', 'Kumk’u', 'Wayeb'];

// Rumbo y color de cada día. Landa los da para los cuatro cargadores del año
// (K'an sur, Muluk oriente, Ix norte, Kawak poniente); el ciclo se repite.
export const RUMBOS = [
  { id: 'amarillo', rumbo: 'sur', color: 'amarillo' },
  { id: 'rojo', rumbo: 'oriente', color: 'rojo' },
  { id: 'blanco', rumbo: 'norte', color: 'blanco' },
  { id: 'negro', rumbo: 'poniente', color: 'negro' },
];

const mod = (a, n) => ((a % n) + n) % n;

/** Día juliano de una fecha gregoriana. */
export function juliano({ a, m, d }) {
  const k = Math.floor((14 - m) / 12), y = a + 4800 - k, n = m + 12 * k - 3;
  return d + Math.floor((153 * n + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}
export const deTexto = s => { const [a, m, d] = s.split('-').map(Number); return { a, m, d }; };
export const aTexto = ({ a, m, d }) => `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
export const aFecha = ({ a, m, d }) => new Date(a, m - 1, d);
export const deFecha = f => ({ a: f.getFullYear(), m: f.getMonth() + 1, d: f.getDate() });
export const mas = (f, n) => deFecha(new Date(f.a, f.m - 1, f.d + n));

/** Fecha maya completa. `signo` va de 1 (Imix) a 20 (Ajaw). */
export function maya(fecha) {
  const n = juliano(fecha) - 584283, signo = mod(n - 1, 20) + 1, h = mod(n + 348, 365);
  return {
    n, signo, num: mod(n + 3, 13) + 1, nombre: SIGNOS[signo - 1], rumbo: RUMBOS[signo % 4],
    haab: `${h % 20} ${MESES[Math.floor(h / 20)]}`,
    larga: [Math.floor(n / 144000), Math.floor(n / 7200) % 20, Math.floor(n / 360) % 20, Math.floor(n / 20) % 18, n % 20].join('.'),
  };
}

/** Cuenta de días por posición, de arriba abajo: 20 días, 18 veintenas, 20 años. */
export function posiciones(n) {
  const r = [n % 20]; n = Math.floor(n / 20);
  if (n) { r.unshift(n % 18); n = Math.floor(n / 18); }
  while (n) { r.unshift(n % 20); n = Math.floor(n / 20); }
  return r;
}

/** La siguiente fecha (después de `desde`) que cumple la condición. */
export function busca(desde, cumple, tope = 800) {
  for (let i = 1; i <= tope; i++) { const f = mas(desde, i); if (cumple(f, maya(f))) return f; }
  return null;
}
