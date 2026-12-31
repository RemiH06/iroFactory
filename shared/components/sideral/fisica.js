// sideral · qué significa cada cosa que se ve. Todo sale de los datos del repositorio: cuánto se trabaja en él, hace
// cuánto no se toca, de qué está hecho y qué tiene adentro.
import { clamp, lerp, smooth, num, plural, fecha } from './kit.js';

const DIA = 864e5, { log, max } = Math;
export const APAGADA = 730; // días sin cambios para que una estrella se apague
export const diasDe = (r, bajado) => max(0, (new Date(bajado) - new Date(r.ultimo)) / DIA);
// Temperatura: los commits de los últimos 90 días la calientan; sin ellos se enfría con el tiempo.
export const calor = r => r.marron ? 1100 : r.dias > APAGADA ? 12000 : r.commits90 ? 6100 + 25000 * clamp(log(1 + r.commits90) / log(200), 0, 1) ** 1.25 : lerp(5400, 3000, smooth(log(90), log(720), log(max(90, r.dias))));
export const clase = r => { const t = calor(r); return r.marron ? 'enana marrón' : r.dias > APAGADA ? 'enana blanca' : t >= 25000 ? 'O' : t >= 11000 ? 'B' : t >= 7500 ? 'A' : t >= 6000 ? 'F' : t >= 5100 ? 'G' : t >= 3700 ? 'K' : 'M'; };
const TINTE = [[1100, 1, .20, .07], [3000, 1, .40, .15], [3700, 1, .56, .26], [5000, 1, .78, .50], [6000, 1, .92, .78], [7500, .88, .92, 1], [10000, .66, .78, 1], [16000, .48, .65, 1], [31000, .36, .53, 1]];
export const tinte = r => { if (r.dias > APAGADA && !r.marron) return [.80, .90, 1]; const t = calor(r); let i = 1; while (i < TINTE.length - 1 && t > TINTE[i][0]) i++; const a = TINTE[i - 1], b = TINTE[i], k = clamp(log(t / a[0]) / log(b[0] / a[0]), 0, 1); return [1, 2, 3].map(j => lerp(a[j], b[j], k)); };
export const brillo = r => r.marron ? .03 : r.dias > APAGADA ? .05 : r.commits90 ? .24 + .72 * clamp(log(1 + r.commits90) / log(370), 0, 1) : .12 + .14 * clamp(log(1 + r.kb) / 12, 0, 1);
export const talla = r => { const t = calor(r); return r.marron ? .8 : r.dias > APAGADA ? .5 : t < 3700 ? 1.45 : t < 5000 ? 1.15 : 1; };

// De qué es un mundo: lo que más tiene adentro. `tipo` es el número con que lo reconoce el sombreador.
const TIPO = { agua: 1, roca: 2, gas: 3, hielo: 4, asteroide: 5 }, AIRE = { agua: 1, roca: 0, gas: .3, hielo: .12, asteroide: 0 };
export const mundoEs = (m, asteroide) => { const que = asteroide ? 'asteroide' : m.que; return { que, tipo: TIPO[que], subs: m.subs, archivos: m.archivos, anillo: !asteroide && m.ruta && m.subs >= 4 ? 1 : 0, aire: AIRE[que] }; };

// ── Lo mismo, en palabras ──
export const ESTADOS = { Concluded: 'Concluido', 'In progress': 'En curso', 'Stand by': 'En pausa', Discontinued: 'Descontinuado', Archived: 'Archivado' };
export const FORMA = { barrada: ['Galaxia espiral barrada', 'La barra indica que un solo repositorio ocupa más de tres cuartas partes del tamaño del área.'], espiral: ['Galaxia espiral', 'El tamaño del área se reparte entre varios repositorios.'], vieja: ['Galaxia vieja con anillo de polvo', 'Más de la mitad de sus repositorios lleva más de 90 días sin cambios.'], irregular: ['Galaxia irregular', 'Es la forma de las áreas con tres repositorios o menos.'] };
export const MUNDO = { agua: 'Mundo de agua: es la raíz del repositorio y aquí está su README.', roca: 'Mundo de roca: contiene sobre todo código.', gas: 'Gigante de gas: contiene sobre todo datos.', hielo: 'Mundo de hielo: contiene sobre todo documentos e imágenes.' };
const cuenta = e => [e.archivos && plural(e.archivos, 'archivo', 'archivos'), e.subs && plural(e.subs, 'carpeta', 'carpetas')].filter(Boolean).join(' y ');
const ritmo = (r, en) => en ? `${en.commits90 >= .5 ? `${plural(Math.round(en.commits90), 'commit', 'commits')} en los 90 días anteriores.` : en.dias > APAGADA ? '' : 'Sin commits en los 90 días anteriores.'}`.trim() : `${r.commits90 ? `${plural(r.commits90, 'commit', 'commits')} en los últimos 90 días.` : r.dias > APAGADA ? '' : 'Sin commits en los últimos 90 días.'} El último cambio es del ${fecha(r.ultimo)}.`.trim();
// Qué es el lugar (`dice`) y cómo se lee lo que se ve (`lee`).
export function texto(n, cuando = null) { // cuando: una fecha de la máquina del tiempo, o nada si es hoy
  if (cuando !== null && n.nac === 0) return { dice: n.tipo === 'area' ? 'A esta fecha todavía no tenía repositorios.' : `Todavía no existía. ${n.repo ? `Nació el ${fecha(n.repo.primero)}.` : ''}`, lee: '' };
  if (n.tipo === 'universo') return { dice: cuando === null ? `${num(n.cuantos)} repositorios públicos en ${n.hijos.length} áreas.` : 'Así estaba el ecosistema en esa fecha.', lee: 'Cada galaxia es un área y cada estrella con nombre es un repositorio.' };
  if (n.tipo === 'area' && cuando !== null) return { dice: n.dice, lee: `Tenía ${plural(n.repos.filter(r => r.nace <= cuando).length, 'repositorio', 'repositorios')} de los ${n.repos.length} que tiene hoy.` };
  if (n.tipo === 'area') { const [a, b] = FORMA[n.forma.tipo], v = n.repos.filter(r => r.commits90).length; return { dice: n.dice, lee: `${a} con ${plural(n.repos.length, 'repositorio', 'repositorios')}. ${v} ${v === 1 ? 'tiene' : 'tienen'} cambios en los últimos 90 días. ${b}` }; }
  if (n.cinturon) return { dice: n.cinturon.dice, lee: `Enana marrón: el curso no tiene repositorio propio, así que no brilla. Cada asteroide es una de sus ${n.hijos.length} entregas.` };
  const r = n.repo;
  if (n.tipo === 'sistema') { const en = n.ahora, c = clase(en || r); return { dice: r.dice, lee: `${c === 'enana blanca' ? 'Enana blanca: lleva más de dos años sin cambios.' : `Estrella de clase ${c}.`} ${ritmo(r, en)}` }; }
  if (n.asteroide) return { dice: r.dice, lee: `Asteroide: es una parte de ${n.padre.nombre} con repositorio propio. ${ritmo(r)}` };
  const e = n.es, c = cuenta(e); return { dice: `${MUNDO[e.que]}${c ? ` Tiene ${c}${e.anillo ? '; las carpetas forman sus anillos' : ''}.` : ''}`, lee: '' };
}
