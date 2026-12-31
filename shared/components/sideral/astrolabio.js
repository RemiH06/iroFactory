// sideral · el astrolabio: un mapa chico del ecosistema visto desde arriba, armado como el instrumento. La lámina fija
// trae los círculos de altura para Padua, donde Galileo miró por su telescopio; encima gira la red, con una punta por
// área y un punto por repositorio, y arriba siempre queda hacia donde se mira. Girar la red gira la cámara.
import { clamp } from './kit.js';
import { angulos } from './camara.js';

const { cos, sin, tan, sqrt, atan2, hypot, max, min, abs, PI } = Math, G = PI / 180, LAT = 45.4 * G, OBL = 23.44 * G, R = 84, REQ = R * tan((PI / 2 - OBL) / 2), RC = REQ * tan((PI / 2 - OBL) / 2), f1 = n => n.toFixed(1); // trópicos y ecuador en proyección estereográfica
export function creaAstrolabio(caja, { mapa, cam, viaje, vuela, despierta }) {
  const { universo, astros } = mapa, u = R * .9 / universo.dom, xy = p => [p.x * u, -p.y * u], oy = (R - RC) / 2, re = (R + RC) / 2; // la eclíptica toca los dos trópicos
  const marcas = Array.from({ length: 72 }, (_, i) => { const a = i * 5 * G, r = i % 6 ? i % 3 ? 91.5 : 89.5 : 87; return `M${f1(sin(a) * r)} ${f1(-cos(a) * r)}L${f1(sin(a) * 95)} ${f1(-cos(a) * 95)}`; }).join('');
  const alturas = [0, 15, 30, 45, 60, 75].map(h => { const d = sin(LAT) + sin(h * G); return `<circle cy="${f1(-REQ * cos(LAT) / d)}" r="${f1(REQ * cos(h * G) / d)}"${h ? '' : ' class="horizonte"'}/>`; }).join('');
  const punta = a => { // una llama: sale del aro más cercano y su punta marca el lugar exacto
    const [x, y] = xy(a.pos), dx = x, dy = y + oy, l = hypot(dx, dy) || 1, bx = dx / l * re, by = dy / l * re - oy, tx = -dy / l, ty = dx / l, w = 3.4, L = max(5, hypot(bx - x, by - y)), c = min(9, L * .4) * (a.pos.x > 0 ? 1 : -1);
    return `<path class="llama" d="M${f1(bx + tx * w)} ${f1(by + ty * w)}Q${f1((bx + x) / 2 + tx * (w * .7 + c))} ${f1((by + y) / 2 + ty * (w * .7 + c))} ${f1(x)} ${f1(y)}Q${f1((bx + x) / 2 + tx * (c - w * .7))} ${f1((by + y) / 2 + ty * (c - w * .7))} ${f1(bx - tx * w)} ${f1(by - ty * w)}Z"/>`; };
  caja.innerHTML = `<svg viewBox="-100 -124 200 224" aria-hidden="true"><defs><clipPath id="astro-lamina"><circle r="${R}"/></clipPath></defs>
    <path class="trono" d="M-20-93.5C-16-101-7-99-6-105 -9-110-5-114 0-114 5-114 9-110 6-105 7-99 16-101 20-93.5"/><circle class="trono" cy="-118" r="4.6"/><circle class="mater" r="96"/><circle class="limbo" r="86"/><path class="limbo" d="${marcas}"/>
    <g class="lamina" clip-path="url(#astro-lamina)">${alturas}<circle r="${f1(REQ)}"/><circle r="${f1(RC)}"/><path d="M0-84V84M-84 0H84"/></g>
    <g class="red"><circle class="ecliptica" cy="${f1(-oy)}" r="${f1(re)}"/><circle class="ecliptica fina" cy="${f1(-oy)}" r="${f1(re - 3.4)}"/>${universo.hijos.map(punta).join('')}
      <g class="repos">${astros.map(s => { const [x, y] = xy(s.pos); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.1"/>`; }).join('')}</g><g class="aqui"><circle r="7"/><circle r="1.6"/></g></g>
    <path class="regla-fija" d="M0-86L3-78V78L0 86-3 78V-78Z"/><circle class="eje" r="3"/></svg><output></output>`;
  const svg = caja.firstElementChild, red = svg.querySelector('.red'), llamas = [...red.querySelectorAll('.llama')], puntos = [...red.querySelectorAll('.repos circle')], aqui = red.querySelector('.aqui'), nombre = caja.querySelector('output'); let giro = null, sobre = null, jala = null, area = null, cuando, lx = 1e9, ly = 1e9;
  const enSvg = e => { const b = svg.getBoundingClientRect(), k = 200 / b.width; return [(e.clientX - b.left) * k - 100, (e.clientY - b.top) * k - 124]; }, enRed = ([x, y]) => { const c = cos(-giro), s = sin(-giro); return [x * c - y * s, x * s + y * c]; };
  const cercana = e => { const [x, y] = enRed(enSvg(e)); let m = null, dm = 15; for (const a of universo.hijos) { if (a.nac === 0) continue; const [ax, ay] = xy(a.pos), d = hypot(ax - x, ay - y); if (d < dm) { dm = d; m = a; } } return m; };
  const apunta = a => { if (a === sobre) return; sobre = a; llamas.forEach((l, i) => l.classList.toggle('sobre', universo.hijos[i] === a)); nombre.textContent = a ? a.nombre : ''; svg.style.cursor = a ? 'pointer' : ''; };
  svg.addEventListener('pointerdown', e => { const [x, y] = enSvg(e); if (hypot(x, y) > 98) return; svg.setPointerCapture(e.pointerId); viaje.suelta(); jala = { a: atan2(y, x), x: e.clientX, y: e.clientY, t: e.timeStamp, movio: false, v: 0 }; });
  svg.addEventListener('pointermove', e => {
    if (!jala) return apunta(cercana(e)); if (!jala.movio && hypot(e.clientX - jala.x, e.clientY - jala.y) < 4) return; jala.movio = true; const [x, y] = enSvg(e), a = atan2(y, x), d = atan2(sin(a - jala.a), cos(a - jala.a)), dt = max(8, e.timeStamp - jala.t) / 1000;
    viaje.gira(-d, 0); jala.v += (-d / dt - jala.v) * .4; jala.a = a; jala.t = e.timeStamp; despierta();
  });
  const suelta = e => { if (!jala) return; const { movio, v, t } = jala; jala = null; if (movio) { if (e.timeStamp - t < 60) { viaje.giro.x = clamp(v, -6, 6); despierta(); } } else if (e.type === 'pointerup') { const a = cercana(e); if (a) vuela(a); } };
  svg.addEventListener('pointerup', suelta); svg.addEventListener('pointercancel', suelta); svg.addEventListener('pointerleave', () => { if (!jala) apunta(null); });
  return {
    pinta() {
      const [g] = angulos(cam.q), t = g + PI / 2, n = cam.nivel, F = n.tipo === 'mundo' ? n.padre.pos : cam.F, [x, y] = n === universo && F.distanceTo(universo.pos) < 1 ? [0, 0] : xy(F); if (giro === null || abs(t - giro) > 1e-4) { giro = t; red.style.transform = `rotate(${(t / G).toFixed(2)}deg)`; }
      if (hypot(x - lx, y - ly) > .05) { lx = x; ly = y; aqui.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); }
      const a = n.tipo === 'area' ? n : n.tipo === 'sistema' ? n.padre : n.tipo === 'mundo' ? n.padre.padre : null; if (a !== area) { area = a; llamas.forEach((l, i) => l.classList.toggle('es', universo.hijos[i] === a)); }
      if (mapa.cuando !== cuando) { cuando = mapa.cuando; llamas.forEach((l, i) => l.style.opacity = universo.hijos[i].nac ?? 1); puntos.forEach((c, i) => c.style.opacity = astros[i].nac ?? 1); }
    },
  };
}
