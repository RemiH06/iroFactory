// sideral · de los datos al mapa: cada área es una galaxia; cada repositorio, un sistema con su estrella; cada carpeta,
// un mundo. Un repositorio que es parte de otro es un asteroide en el cinturón de su sistema.
import { V, az } from './kit.js';
import { APAGADA, diasDe, calor, tinte, brillo, talla, mundoEs } from './fisica.js';

// ── Proporciones: cada escala es unas 60 veces la siguiente, en radios de sistema ──
export const ASTRO = .034, MUNDO = 1 / 44, GALAXIA = 60;
const { min, max, log, sqrt, cos, sin, PI } = Math, ANG = PI * (3 - sqrt(5));

export function trazaMapa(datos, formas) {
  const universo = { tipo: 'universo', nombre: datos.usuario, cuantos: datos.repos.length, pos: V(), r: 0, hijos: [] }, astros = [], mundos = [], puestas = [];
  for (const r of datos.repos) r.dias = diasDe(r, datos.bajado);
  const dentroDe = id => datos.repos.filter(r => r.dentro === id).sort((a, b) => a.primero.localeCompare(b.primero));
  const sistemasDe = id => [...datos.repos.filter(r => r.area === id && !r.dentro).map(r => ({ id: r.nombre, nombre: r.nombre, repo: r, luz: r, trozos: dentroDe(r.nombre) })), ...datos.cinturones.filter(c => c.area === id).map(c => { const t = dentroDe(c.id), u = t.map(r => r.ultimo).sort().at(-1); return { id: c.id, nombre: c.nombre, cinturon: c, luz: { marron: true, ultimo: u, dias: diasDe({ ultimo: u }, datos.bajado) }, trozos: t }; })].sort((x, y) => y.luz.ultimo.localeCompare(x.luz.ultimo) || x.nombre.localeCompare(y.nombre));

  // la primera al centro y luego de mayor a menor, para que el conjunto quede compacto
  const de = Object.fromEntries(datos.areas.map(a => [a.id, sistemasDe(a.id)])), orden = [datos.areas[0], ...datos.areas.slice(1).sort((a, b) => de[b.id].length - de[a.id].length)];
  for (const a of orden) {
    const dom = GALAXIA * sqrt(max(de[a.id].length, 3) / 8), area = { tipo: 'area', id: a.id, nombre: a.nombre, dice: a.dice, repos: datos.repos.filter(r => r.area === a.id), dom, r: 0, padre: universo, hijos: [], forma: formas[a.id] }, semilla = a.semilla || a.id;
    for (let i = 0; ; i++) { // espiral hasta encontrar lugar libre
      const g = sqrt(i) * GALAXIA * .2, t = i * .37; area.pos = V(cos(t) * g * 1.6, sin(t) * g * .85, 0); // a lo ancho, como la pantalla
      if (!(area.pos.x < -GALAXIA * 1.5 && area.pos.y < -GALAXIA * .35) && puestas.every(p => p.pos.distanceTo(area.pos) > (p.dom + dom) * 1.22)) break;
    }
    area.pos.z = (az(semilla) - .5) * dom * .9; puestas.push(area); universo.hijos.push(area);
    const hacia = az(semilla + 'x') * 2 * PI, cae = .16 + .36 * az(semilla + 'y'); area.n = V(sin(cae) * cos(hacia), sin(cae) * sin(hacia), cos(cae)); area.u = V(1).addScaledVector(area.n, -area.n.x).normalize(); area.v = area.n.clone().cross(area.u); // cada galaxia, con su inclinación
    for (const s of de[a.id]) {
      const [lx, ly] = formas[a.id].lugares[s.id], astro = { tipo: 'sistema', id: s.id, nombre: s.nombre, repo: s.repo, cinturon: s.cinturon, pos: area.pos.clone().addScaledVector(area.u, lx * dom).addScaledVector(area.v, ly * dom), r: ASTRO * talla(s.luz), padre: area, hijos: [], luz: s.luz, calor: calor(s.luz), tinte: tinte(s.luz), brillo: brillo(s.luz), viva: !!s.cinturon || s.luz.dias <= APAGADA };
      const pon = (w, o, u, extra) => { const mundo = { tipo: 'mundo', dato: w, orbita: o, pos: V(astro.pos.x + cos(u) * o, astro.pos.y + sin(u) * o, astro.pos.z), padre: astro, hijos: [], ...extra }; mundo.sol = astro.pos.clone().sub(mundo.pos).normalize(); astro.hijos.push(mundo); mundos.push(mundo); };
      const ms = s.repo?.mundos || [], paso = ms.length > 1 ? min(1.36, (1 / .3) ** (1 / (ms.length - 1))) : 1;
      ms.forEach((w, j) => { const nombre = j ? w.ruta : w.doc || w.motivo ? 'README' : 'raíz'; pon(w, .3 * paso ** j, j * ANG + az(s.nombre + '·') * 6.28, { nombre, repo: s.repo, r: MUNDO * min(1, j ? .5 + .5 * log(1 + w.archivos + w.subs) / log(30) : 1), es: mundoEs(w), semilla: az(s.nombre + '/' + nombre), tono: az(nombre + s.nombre) }); });
      if (s.trozos.length) { // el cinturón: pasa por fuera de los mundos y sus asteroides se reparten en él
        const n = s.trozos.length, c = astro.polvo = ms.length ? { de: astro.hijos.at(-1).orbita * 1.22, a: astro.hijos.at(-1).orbita * 1.22 + .22 } : { de: .52, a: .98 };
        s.trozos.forEach((r, i) => pon(r.mundos[0], c.de + (c.a - c.de) * (.22 + .56 * az(r.nombre + 'o')), 2 * PI * (i + .55 * (az(r.nombre + 'g') - .5)) / n + az(s.nombre + 'c') * 6.28, { nombre: r.nombre, repo: r, asteroide: true, r: MUNDO * (.42 + .26 * min(1, log(1 + r.kb) / 11)), es: mundoEs(r.mundos[0], true), semilla: az(r.nombre), tono: az(r.nombre + 't') }));
      }
      astro.dom = (astro.polvo?.a || astro.hijos.at(-1).orbita) * 1.06; area.hijos.push(astro); astros.push(astro);
    }
  }
  const c = V(); let peso = 0; for (const a of universo.hijos) { c.addScaledVector(a.pos, a.dom); peso += a.dom; } c.divideScalar(peso); // al centro del conjunto
  for (const n of [...universo.hijos, ...astros, ...mundos]) n.pos.sub(c);
  universo.dom = max(...universo.hijos.map(a => a.pos.length() + a.dom));

  // ── Direcciones: cada lugar tiene la suya y se escribe igual que en GitHub ──
  const nodos = [universo, ...universo.hijos, ...astros, ...mundos];
  const direccion = n => n.tipo === 'universo' ? '' : n.tipo === 'area' ? 'area/' + n.id : n.tipo === 'sistema' ? n.id : n.asteroide ? n.nombre : `${n.repo.nombre}/${n.dato.ruta || 'README'}`;
  const por = new Map(nodos.map(n => [direccion(n).toLowerCase(), n])); for (const m of mundos) if (m.asteroide) por.set(`${m.nombre}/README`.toLowerCase(), m);
  const busca = d => { try { return por.get(decodeURIComponent(d).toLowerCase()); } catch { return undefined; } };
  const tipos = Object.keys(datos.verbos), lazos = n => { const yo = n.repo?.nombre; return yo && (n.tipo === 'sistema' || n.asteroide) ? datos.relaciones.filter(([a, , b]) => a === yo || b === yo).map(([a, tipo, b, nota]) => ({ tipo, sale: a === yo, otro: busca(a === yo ? b : a), nota })).sort((x, y) => tipos.indexOf(x.tipo) - tipos.indexOf(y.tipo) || y.sale - x.sale) : []; };
  return { datos, universo, astros, mundos, nodos, direccion, busca, lazos };
}
