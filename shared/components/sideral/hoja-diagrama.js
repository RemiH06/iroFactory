// sideral · el Diagrama: las estrellas salen de sus galaxias y se acomodan como en el diagrama de Hertzsprung y Russell,
// por actividad y por trabajo acumulado. Se mueven de verdad en el mapa, sobre un plano de frente a la cámara, así que
// apuntar, acercarse y tocar funcionan igual que siempre. Al cerrar regresan a su lugar.
import { V, el, az, clamp, smooth, plural, num, fecha, quieto } from './kit.js';
import { ASTRO } from './mapa.js';
import { clase, tinte, brillo, talla } from './fisica.js';
import { nivelada, EJE_X, EJE_Y } from './camara.js';

const { log, max, min, abs, hypot, PI } = Math, FRIO = 90;
const ZONAS = [['vivas', 'Vivas', 'Tienen commits en los últimos 90 días.', r => r.commits90 > 0], ['tibias', 'Se enfrían', 'Llevan entre tres meses y un año sin cambios.', r => r.dias <= 365], ['frias', 'Frías', 'Llevan entre uno y dos años sin cambios.', r => r.dias <= 730], ['apagadas', 'Apagadas', 'Llevan más de dos años sin cambios. Son las primeras candidatas a archivarse.', () => true]];
export const zonaDe = r => ZONAS.find(z => z[3](r))[0];

export function creaDiagrama(hoja, { mapa, cam, hilos, universoYa, visita, señala, despierta, dirige }) {
  const { astros, mundos, universo, datos } = mapa, puntos = [...astros.filter(s => s.repo), ...mundos.filter(w => w.asteroide)], de = r => puntos.find(n => n.repo === r), caja = hoja.querySelector('[data-pieza="zonas"]'), carta = hoja.querySelector('[data-pieza="carta"]');
  const topeC = max(...datos.repos.map(r => r.commits)), top90 = max(...datos.repos.map(r => r.commits90)), topeD = max(...datos.repos.map(r => r.dias), 900), porZona = Object.fromEntries(ZONAS.map(([z]) => [z, datos.repos.filter(r => zonaDe(r) === z).sort((a, b) => b.commits - a.commits)]));
  const U = r => r.commits90 ? .58 - .54 * log(r.commits90) / log(top90) : uDias(r.dias), uDias = d => .66 + .32 * clamp(log(max(FRIO, d) / FRIO) / log(topeD / FRIO), 0, 1), VV = c => .05 + .88 * log(c) / log(topeC); // de 0 a 1, dentro del cuadro
  let zona = '', elegida = null, h = 0, va = 0, q = null, marco = null, fin = null;

  // ── En el cielo ──
  const casa = new Map(), meta = new Map(), X = V(), Y = V(), t = V(), d = V();
  if (cam) for (const n of [...astros, ...mundos]) casa.set(n, n.pos.clone());
  const enPlano = (x, y, sal = V()) => { const k = fin.d / cam.F1; return sal.set(fin.x, fin.y, 0).addScaledVector(X, (x - marco.cx) * k).addScaledVector(Y, (marco.cy - y) * k); }, en = (u, v) => [marco.x + u * marco.w, marco.y + marco.h - v * marco.h];
  function traza() { fin = cam.final(); // el cuadro mide lo que queda libre en la pantalla, y lo que caería encimado se separa un poco
    const W = cam.W - cam.cubre.x, H = cam.H - cam.cubre.y, chico = W < 560 || H < 480, m = cam.H < 480 ? [44, 74, 16, 52] : chico ? [44, 52, 16, 58] : [74, 96, 44, 88]; marco = { x: m[0], y: m[1], w: W - m[0] - m[2], h: H - m[1] - m[3], cx: W / 2, cy: H / 2, chico }; q = nivelada(cam.acostada ? -PI / 2 : 0, 1.08); X.copy(EJE_X).applyQuaternion(q); Y.copy(EJE_Y).applyQuaternion(q);
    const ps = puntos.map(n => { const [x, y] = en(U(n.repo), VV(n.repo.commits)); return { n, x: x + (az(n.nombre) - .5) * 2, y: y + (az(n.nombre + 'y') - .5) * 2, x0: x, y0: y }; }), lejos = chico ? 9 : 15;
    for (let i = 0; i < 90; i++) { for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) { const A = ps[a], B = ps[b], dx = B.x - A.x, dy = B.y - A.y, l = hypot(dx, dy) || .01; if (l < lejos) { const k = (lejos - l) / l / 2; A.x -= dx * k; A.y -= dy * k; B.x += dx * k; B.y += dy * k; } } for (const p of ps) { p.x += (p.x0 - p.x) * .04; p.y = min(marco.y + marco.h - 5, p.y + (p.y0 - p.y) * .04); } }
    for (const p of ps) meta.set(p.n, enPlano(p.x, p.y, meta.get(p.n)));
  }
  function acomoda() { // cada estrella sale a su tiempo: primero las más activas
    const cerca = cam.nivel.tipo === 'sistema' || cam.nivel.tipo === 'mundo' ? cam.cerca.astro : null; if (cerca) t.copy(cerca.pos);
    const paso = n => { const k = clamp(h * 1.7 - .7 * U(n.repo), 0, 1); return k * k * (3 - 2 * k); };
    for (const s of astros) { if (s.repo) s.pos.lerpVectors(casa.get(s), meta.get(s), paso(s)); d.copy(s.pos).sub(casa.get(s)); for (const w of s.hijos) { w.pos.copy(casa.get(w)).add(d); if (w.asteroide) w.pos.lerp(meta.get(w), paso(w)); } }
    if (cerca) { d.copy(cerca.pos).sub(t); if (d.lengthSq() > 0) cam.F.add(d); } hilos.olvida(); cam.plano = h > .5; cam.ubica();
  }
  const chispas = cam && puntos.filter(n => n.asteroide).map(w => ({ pos: w.pos, r: ASTRO * talla(w.repo), tinte: tinte(w.repo), brillo: brillo(w.repo) })), señas = new Map();
  const EN_X = [[300, '300'], [30, '30'], [3, '3']], EN_D = [[FRIO, '3 meses'], [365, '1 año'], [730, '2 años']], EN_Y = [1, 10, 100, 400];
  if (cam) cam.acomodo = { get h() { return h; }, chispas }; // el cielo dibuja como estrella al repositorio que en el mapa es un asteroide
  const lamina = cam && {
    señas, blancos: puntos, toca(n) { if (!va) return false; elige(n.repo); return true; },
    traza(g) {
      const a = smooth(.55, 1, h) * (1 - smooth(1.04, 2.2, cam.tope / cam.d / 1.12)); if (a <= 0 || !marco) return; const { chico } = marco, P = (u, v) => g.en(enPlano(...en(u, v), t)) || [-99, -99], cuerpo = chico ? 13 : 15, dos = (p, x, y) => [p[0] + x, p[1] + y];
      g.linea([P(0, 1), P(0, 0), P(1, 0)], { alfa: a * .8 }); g.linea([P(.62, 0), P(.62, 1)], { alfa: a * .45 });
      for (const c of EN_Y) { if (c > topeC * 1.02) continue; const p = P(0, VV(c)); g.linea([p, dos(p, -6, 0)], { alfa: a * .8 }); g.texto(num(c), dos(p, -10, 5), { cuerpo, al: 'right', alfa: a, tenue: true }); }
      for (const [c, txt] of EN_X) { if (c > top90) continue; const p = P(U({ commits90: c }), 0); g.linea([p, dos(p, 0, 6)], { alfa: a * .8 }); g.texto(txt, dos(p, 0, 21), { cuerpo, al: 'center', alfa: a, tenue: true }); } for (const [x, txt] of EN_D) { if (chico && x === 365) continue; const p = P(uDias(x), 0); g.linea([p, dos(p, 0, 6)], { alfa: a * .8 }); g.texto(txt, dos(p, 0, 21), { cuerpo, al: 'center', alfa: a, tenue: true }); }
      g.texto(chico ? 'Commits en 90 días' : 'Commits en los últimos 90 días', dos(P(.31, 0), 0, chico ? 40 : 46), { cuerpo: cuerpo + (chico ? 0 : 2), al: 'center', alfa: a }); g.texto('Tiempo sin cambios', dos(P(.81, 0), 0, chico ? 40 : 46), { cuerpo: cuerpo + (chico ? 0 : 2), al: 'center', alfa: a }); g.texto(chico ? 'Commits en total' : 'Commits en total, desde el principio', dos(P(0, 1), chico ? -30 : -46, -14), { cuerpo: cuerpo + (chico ? 0 : 2), alfa: a });
      if (elegida) { const p = g.en(de(elegida).pos); if (p) g.aro(p, 13, { alfa: a }); }
    },
  };
  function marca() { señas.clear(); if (zona) porZona[zona].forEach((r, i) => señas.set(de(r), 200 - i)); else { [...datos.repos].sort((a, b) => b.commits - a.commits).slice(0, 14).forEach((r, i) => señas.set(de(r), 100 - i)); for (const z of ['frias', 'apagadas']) porZona[z].slice(0, 3).forEach((r, i) => señas.set(de(r), 60 - i)); } if (elegida) señas.set(de(elegida), 1e3); despierta(); }

  // ── En la página ──
  function elige(r) {
    elegida = r; carta.hidden = !r; if (r) { carta.replaceChildren(el('h3', { textContent: r.nombre }), el('p', { textContent: r.dice }), el('p', { textContent: `${plural(r.commits, 'commit', 'commits')} en total, ${num(r.commits90)} en los últimos 90 días. El último cambio es del ${fecha(r.ultimo)}. ${clase(r).length > 1 ? 'Es una enana blanca.' : `Es de clase ${clase(r)}.`}` }), ...(cam ? [el('button', { type: 'button', textContent: 'Ir a su sistema', onclick: () => visita(de(r)) })] : [])); carta.scrollIntoView({ block: 'nearest' }); } dirige(r ? r.nombre : zona); marca(); caja.querySelectorAll('[data-repo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.repo === r?.nombre));
  }
  function abreZona(z) { zona = z; caja.querySelectorAll('details').forEach(x => { x.open = x.dataset.zona === z; }); marca(); }
  caja.append(...ZONAS.map(([z, nombre, dice]) => { const rs = porZona[z], x = el('details', { dataset: { zona: z } }, el('summary', {}, el('span', { textContent: nombre }), el('b', { textContent: num(rs.length) })), el('div', {}, el('p', { textContent: dice }), el('ul', { className: 'repos' }, ...rs.map(r => el('li', {}, el('button', { type: 'button', textContent: r.nombre, dataset: { repo: r.nombre }, onclick: () => elige(r), onpointerenter: () => señala(de(r)), onpointerleave: () => señala(null) }), el('span', { textContent: `${plural(r.commits, 'commit', 'commits')}, ${fecha(r.ultimo)}` }))))));
    x.addEventListener('toggle', () => { if (x.open && zona !== z) { abreZona(z); dirige(z); } else if (!x.open && zona === z) { zona = ''; marca(); } }); return x; }));
  return {
    lamina, mide() { if (!cam || !q) return; traza(); if (h > 0) acomoda(); },
    entra(arg, otra) { const r = datos.repos.find(x => x.nombre === arg), z = ZONAS.some(x => x[0] === arg) ? arg : ''; if (otra && cam) { traza(); va = 1; universoYa(); } abreZona(z || (r ? zonaDe(r) : '')); elige(r || null); if (z) dirige(z); },
    sale() { va = 0; señala(null); despierta(); },
    paso(dt) { if (!cam || h === va) return false; h = quieto.matches ? va : clamp(h + (va ? dt / 1.9 : -dt / 1.1), 0, 1); acomoda(); return true; },
    markdown: () => `# Diagrama del ecosistema\n\nEstado al ${fecha(datos.bajado)}.\n${ZONAS.map(([z, nombre, dice]) => `\n## ${nombre} (${porZona[z].length})\n\n${dice}\n\n${porZona[z].map(r => `- [${r.nombre}](https://github.com/${datos.usuario}/${r.nombre}): ${plural(r.commits, 'commit', 'commits')} en total, último cambio el ${fecha(r.ultimo)}.`).join('\n')}\n`).join('')}`,
  };
}
