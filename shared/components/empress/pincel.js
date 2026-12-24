// ══════════════════════════════════════════════════════
// El pincel de cobalto · dibuja en un solo lienzo dos datos, no colores:
//   R = línea (contorno, goubiao) y G = aguada (los tonos de fenshui).
// El color lo pone el material del jarrón: cobalto bajo vidriado de día,
// oro sobre negro espejo de noche. `tapa` borra lo que queda detrás de una
// forma antes de pintarla, para que las hojas y los pétalos se encimen.
// ══════════════════════════════════════════════════════
import { catmull } from './perfil.js';
export const TAU = Math.PI * 2;
export const azar = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// `fondo` es lo que deja `tapa`: el fénix usa azul puro para llevar en B la
// silueta que lo recorta del resto del jarrón.
export function pincel(ctx, rnd, fondo = '#000') {
  const L = a => `rgba(255,0,0,${a})`, A = a => `rgba(0,255,0,${a})`;
  const poli = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
  const tapa = path => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = fondo; ctx.fill(path); ctx.globalCompositeOperation = 'lighter'; };
  const agua = (path, tono, hasta, tono2 = 0) => { // hasta: [x0, y0, x1, y1] para degradar la carga del pincel
    let f = A(tono);
    if (hasta) { f = ctx.createLinearGradient(...hasta); f.addColorStop(0, A(tono)); f.addColorStop(0.45, A(tono * 0.62 + tono2 * 0.38)); f.addColorStop(1, A(tono2)); }
    ctx.fillStyle = f; ctx.fill(path);
  };
  const linea = (path, w, tono = 0.95) => { ctx.strokeStyle = L(tono); ctx.lineWidth = w; ctx.stroke(path); };
  // Trazo con presión: entra fino, carga y sale fino, con pulso de mano.
  const trazo = (pts, w, { entra = 0.25, sale = 0.4, tono = 0.95, suave = true, agua: enAgua = false } = {}) => {
    const q = suave && pts.length > 2 ? catmull(pts, 8) : pts, n = q.length - 1, izq = [], der = [], ph = rnd() * TAU;
    for (let i = 0; i <= n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n;
      const pr = Math.min(1, 0.22 + 0.78 * t / (entra || 1e-3)) * Math.min(1, 0.12 + 0.88 * (1 - t) / (sale || 1e-3)) * (1 + 0.13 * Math.sin(ph + t * 11));
      const nx = -(b[1] - a[1]) / d * w * pr / 2, ny = (b[0] - a[0]) / d * w * pr / 2;
      izq.push([q[i][0] + nx, q[i][1] + ny]); der.unshift([q[i][0] - nx, q[i][1] - ny]);
    }
    ctx.fillStyle = enAgua ? A(tono) : L(tono); ctx.fill(poli([...izq, ...der]));
  };
  const punto = (x, y, r, tono = 0.95) => { ctx.fillStyle = L(tono); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const en = (x, y, ang, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); Array.isArray(s) ? ctx.scale(s[0], s[1]) : ctx.scale(s, s); fn(); ctx.restore(); };
  return { ctx, rnd, poli, tapa, agua, linea, trazo, punto, en };
}
