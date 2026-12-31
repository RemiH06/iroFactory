// sideral · «Cómo leer este cielo»: las tablas que explican qué significa cada cosa. Los límites de cada clase de
// estrella se miden con la misma cuenta que las dibuja, y cada renglón vuela a un ejemplo que existe.
import { el, plural, num, fecha } from './kit.js';
import { clase, tinte, FORMA, MUNDO, APAGADA } from './fisica.js';
import { mount as especimen } from '../doc-specimen/doc-specimen.js';

const CLASES = ['O', 'B', 'A', 'F', 'G', 'K', 'M', 'enana blanca', 'enana marrón'];
export function creaLeer(hoja, { mapa, indice, orbita, cam }) {
  const { datos, astros, mundos, universo } = mapa, pieza = q => hoja.querySelector(`[data-pieza="${q}"]`), ver = (n, de) => cam && n ? el('button', { type: 'button', textContent: 'Ver una', ariaLabel: `Ver ${de}: ${n.nombre}`, onclick: () => orbita(n) }) : '';
  // Qué clase toca a cada cantidad de commits, o a cada tiempo sin ellos.
  const dice = {}; const junta = (c, v, que) => { const o = dice[c] ||= { que, de: v, a: v }; o.a = v; };
  for (let c = 1; c <= 500; c++) junta(clase({ commits90: c, dias: 0 }), c, 'commits'); for (let d = 90; d <= APAGADA; d += 5) junta(clase({ commits90: 0, dias: d }), d, 'dias');
  const enMeses = d => Math.round(d / 30.4), lee = c => { const o = dice[c]; return c === 'enana marrón' ? 'Un curso sin repositorio propio.' : c === 'enana blanca' ? 'Más de dos años sin cambios.' : o.que === 'commits' ? o.a >= 500 ? `${o.de} commits o más en los últimos 90 días.` : o.de === o.a ? `${o.de} commit en los últimos 90 días.` : `De ${o.de} a ${o.a} commits en los últimos 90 días.` : o.de <= 90 ? `Sin commits en 90 días, y hasta ${enMeses(o.a)} meses sin cambios.` : `De ${enMeses(o.de)} a ${enMeses(o.a)} meses sin cambios.`; };
  const de = c => indice.repos.filter(e => e.clase === c), muestra = c => tinte(c === 'enana marrón' ? { marron: true } : c === 'enana blanca' ? { dias: 999, commits90: 0 } : dice[c].que === 'commits' ? { commits90: Math.min(dice[c].a, 200), dias: 0 } : { commits90: 0, dias: (dice[c].de + dice[c].a) / 2 }).map(v => Math.round(70 + 185 * v));
  pieza('estrellas').append(el('table', {}, el('thead', {}, el('tr', {}, ...['Clase', 'Qué dice', 'Hoy', ''].map(textContent => el('th', { scope: 'col', textContent })))), el('tbody', {}, ...CLASES.filter(c => dice[c] || c.startsWith('enana')).map(c => {
    const marron = c === 'enana marrón', n = marron ? astros.find(s => s.cinturon) : de(c).map(e => e.n).find(x => x.tipo === 'sistema'), i = el('i', { ariaHidden: 'true' }); i.style.setProperty('--luz', `rgb(${muestra(c).join(' ')})`);
    return el('tr', {}, el('th', { scope: 'row' }, i, c[0].toUpperCase() + c.slice(1)), el('td', { textContent: lee(c) }), el('td', { textContent: num(marron ? datos.cinturones.length : de(c).length) }), el('td', {}, ver(n, `una estrella de clase ${c}`)));
  }))));
  const renglones = xs => el('dl', { className: 'significa' }, ...xs.flatMap(([t, d, n]) => [el('dt', { textContent: t }), el('dd', {}, d, ' ', ver(n, t.toLowerCase()))]));
  pieza('galaxias').append(renglones(['espiral', 'barrada', 'vieja', 'irregular'].map(f => { const n = universo.hijos.filter(a => a.forma.tipo === f).sort((a, b) => b.repos.length - a.repos.length)[0]; return n && [FORMA[f][0], FORMA[f][1], n]; }).filter(Boolean)));
  const mayor = q => mundos.filter(w => q === 'asteroide' ? w.asteroide : q === 'anillo' ? w.es.anillo : w.es.que === q && !w.es.anillo).sort((a, b) => b.dato.archivos - a.dato.archivos)[0];
  pieza('planetas').append(renglones([...Object.entries(MUNDO).map(([q, d]) => { const [t, r] = d.split(':'), s = r.trim(); return [t, s[0].toUpperCase() + s.slice(1), mayor(q)]; }), ['Con anillos', 'La carpeta tiene cuatro subcarpetas o más.', mayor('anillo')], ['Asteroide', 'Es un repositorio que forma parte de otro. Vive en el cinturón de su sistema y también se puede aterrizar en él.', mayor('asteroide')]]));
  pieza('verbos').append(el('dl', {}, ...Object.entries(datos.verbos).flatMap(([k, [ida, vuelta]]) => { const n = datos.relaciones.filter(r => r[1] === k).length; return [el('dt', { textContent: ida }), el('dd', { textContent: `${plural(n, 'relación', 'relaciones')}. Del otro lado se lee «${vuelta.toLowerCase()}».` })]; })));
  hoja.querySelectorAll('[data-dato]').forEach(e => { e.textContent = { fecha: fecha(datos.bajado), repos: num(datos.repos.length), relaciones: num(datos.relaciones.length), elementos: num(Object.keys(datos.elementos).length) }[e.dataset.dato]; });
  especimen({ type: { el: pieza('letra'), fonts: [{ name: 'Old Standard TT', family: 'var(--letra)', use: 'Títulos, nombres en el cielo e instrumentos. Es el corte de los libros de ciencia de 1900.', size: 34 }, { name: 'STIX Two Text', family: 'var(--texto)', use: 'Texto para leer.', size: 24 }, { name: 'Fira Code', family: 'var(--mono)', use: 'Código.', size: 20 }] }, contrast: { el: pieza('contraste'), pairs: [['--text', '--suelo', 'Texto'], ['--dim', '--suelo', 'Texto secundario'], ['--accent', '--suelo', 'Tinta de las anotaciones'], ['--text', '--papel2', 'Texto en cajas y código']] } });
  return {};
}
