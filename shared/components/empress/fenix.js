// ══════════════════════════════════════════════════════
// El fénix (鳳凰), emblema de la emperatriz. En vuelo hacia la derecha, con
// el pecho en el origen: cinco plumas de cola con barbas de llama y ojo,
// dos alas en tres capas de plumas, escamas en el cuerpo y plumas de cuello.
// ══════════════════════════════════════════════════════
import { TAU } from './pincel.js';
import { catmull } from './perfil.js';
import { ruyi } from './flora.js';

const mezcla = (a, b, t) => a + (b - a) * t;
function pluma(B, x, y, ang, len, w, curva, tono, tono2) {
  const { en, poli, tapa, agua, linea, trazo } = B;
  const eje = t => [curva * t * t * len, -t * len];
  const forma = k => { const a = [], b = []; for (let i = 0; i <= 14; i++) { const t = i / 14, q = w * k * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * Math.pow(t, 1.35))), 0.6), [ex, ey] = eje(t * (0.94 + 0.06 * k)); a.push([ex - q, ey]); b.unshift([ex + q, ey]); } return [...a, ...b]; };
  en(x, y, ang, 1, () => {
    const f = poli(forma(1)); tapa(f); agua(poli(forma(0.74)), tono, [0, 0, 0, -len], tono2); linea(f, 0.0085);
    trazo([eje(0), eje(0.5), eje(0.94)], 0.011, { sale: 0.6 });
    const n = Math.round(len / 0.05);
    for (let i = 2; i < n; i++) { const t = i / n, [ex, ey] = eje(t); for (const s of [-1, 1]) trazo([[ex, ey], [ex + s * w * 0.66, ey - w * 0.75]], 0.005, { suave: false, tono: 0.55 }); }
  });
}

function ala(B, x, y, ang, s, espejo) {
  const { en, poli, tapa, agua, linea } = B;
  en(x, y, ang, [s * espejo, s], () => {
    // borde del ala: del hombro a la punta
    const brazo = catmull([[0, 0], [-0.1, -0.34], [-0.02, -0.66], [0.2, -0.9]], 10), sobre = t => brazo[Math.min(brazo.length - 1, Math.round(t * (brazo.length - 1)))];
    const capa = (n, l0, l1, w, a0, a1, c, t0, t1) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), [bx, by] = sobre(t); pluma(B, bx, by, mezcla(a0, a1, t), mezcla(l0, l1, Math.pow(t, 0.8)), w, c * (1 - t * 0.7), t0, t1); } };
    capa(13, 0.62, 1.22, 0.056, -1.4, -0.05, -0.22, 0.95, 0.4);
    capa(12, 0.4, 0.72, 0.052, -1.4, -0.2, -0.16, 0.55, 0.08);
    capa(11, 0.23, 0.38, 0.045, -1.4, -0.35, -0.1, 0.95, 0.5);
    // escamas del brazo
    for (let f = 2; f >= 0; f--) for (let i = 0; i <= 15; i++) { const [bx, by] = sobre(i / 15), p = new Path2D(); p.arc(bx - 0.045 * f + 0.02, by + 0.01 * f, 0.047, 0, TAU); tapa(p); agua(p, 0.2 + f * 0.2); linea(p, 0.0085); }
    B.trazo([[0.03, 0.03], [-0.045, -0.34], [0.035, -0.66], [0.26, -0.93]], 0.03, { sale: 0.3 });
    const h = poli([[0.03, 0.06], [-0.07, 0], [0, -0.09]]); agua(h, 0.5);
  });
}

function cola(B, pts, w) {
  const { trazo, poli, tapa, agua, linea, punto, en } = B, q = catmull(pts, 26), n = q.length - 1;
  const dir = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (let i = 5; i < n - 3; i += 5) { // barbas de llama que se curvan hacia la punta
    const t = i / n, d = dir(i), l = w * (0.6 + 0.95 * Math.sin(Math.PI * Math.pow(t, 0.8)));
    for (const s of [-1, 1]) en(q[i][0], q[i][1], d, [1, s], () => {
      const f = poli(catmull([[-l * 0.12, 0], [l * 0.18, l * 0.62], [l * 0.7, l * 0.98], [l * 1.7, l * 1.12], [l * 1.0, l * 0.66], [l * 0.62, l * 0.3], [l * 0.42, 0]], 5));
      tapa(f); agua(f, 0.95, [0, 0, l * 0.95, l], 0.12); linea(f, 0.0085);
    });
  }
  trazo(q, w * 0.3, { suave: false, sale: 0.3, tono: 0.9 });
  const [x, y] = q[n];
  en(x, y, dir(n) + Math.PI / 2, w * 2, () => { // el ojo
    const gota = k => poli(catmull([[0, 0.55], [-0.42 * k, 0.1], [-0.4 * k, -0.35 * k], [0, -0.8 * k], [0.4 * k, -0.35 * k], [0.42 * k, 0.1], [0, 0.55]], 6));
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55; trazo([[Math.sin(a) * 0.38, -0.1 - Math.cos(a) * 0.45], [Math.sin(a) * 0.62, -0.12 - Math.cos(a) * 0.72], [Math.sin(a + 0.18) * 0.82, -0.12 - Math.cos(a + 0.18) * 0.98]], 0.09); }
    const g = gota(1); tapa(g); agua(g, 0.45); linea(g, 0.06); const h = gota(0.62); tapa(h); agua(h, 0.95); linea(h, 0.05); punto(0, -0.15, 0.1, 0.2);
  });
}

export function fenix(B, x, y, s = 1, dir = 1, rot = 0) {
  const { ctx, en, poli, tapa, agua, linea, trazo, punto } = B;
  en(x, y, rot, [s * dir, s], () => {
    cola(B, [[-0.62, 0.2], [-1.1, -0.02], [-1.7, -0.4], [-2.3, -0.42], [-2.8, -0.1]], 0.1);
    cola(B, [[-0.62, 0.26], [-1.1, 0.62], [-1.7, 0.98], [-2.25, 0.92], [-2.55, 0.62]], 0.1);
    cola(B, [[-0.62, 0.21], [-1.1, 0.2], [-1.7, -0.02], [-2.3, 0], [-2.85, 0.35]], 0.11);
    cola(B, [[-0.6, 0.29], [-0.9, 0.7], [-1.2, 1.05], [-1.6, 1.22], [-2, 1.2]], 0.09);
    cola(B, [[-0.62, 0.24], [-1.1, 0.4], [-1.7, 0.42], [-2.3, 0.4], [-2.75, 0.85]], 0.11);
    ala(B, -0.06, -0.06, 0.02, 0.74, 1);
    // patas recogidas
    for (const d of [0, 0.1]) { trazo([[-0.32 + d, 0.28], [-0.5 + d, 0.48], [-0.78 + d, 0.52]], 0.036, { sale: 0.2 }); for (const a of [-0.35, 0, 0.35]) trazo([[-0.78 + d, 0.52], [-0.9 + d, 0.52 + a * 0.25], [-0.98 + d, 0.57 + a * 0.35]], 0.017); }
    // cuerpo y cuello en un solo contorno
    const lomo = [[-0.78, 0.2], [-0.45, 0.06], [-0.12, -0.05], [0.13, -0.19], [0.28, -0.4], [0.28, -0.66], [0.37, -0.92]];
    const pecho = [[0.52, -0.84], [0.43, -0.7], [0.45, -0.48], [0.4, -0.24], [0.24, 0.02], [-0.04, 0.2], [-0.42, 0.29], [-0.78, 0.26]];
    const cuerpo = poli([...catmull(lomo, 8), ...catmull(pecho, 8)]);
    tapa(cuerpo); ctx.save(); ctx.clip(cuerpo);
    for (let f = 0; f < 21; f++) for (let i = 0; i < 24; i++) { // escamas, de la cola a la cabeza
      const px = -0.82 + i * 0.062 + (f % 2) * 0.031, py = 0.4 - f * 0.066, p = new Path2D();
      p.ellipse(px, py, 0.036, 0.044, 0.7, 0, TAU); tapa(p); agua(p, 0.75, [px + 0.04, py - 0.04, px - 0.04, py + 0.04], 0.02); linea(p, 0.0075, 0.85);
    }
    ctx.restore(); linea(cuerpo, 0.015);
    // plumas del cuello, en llamas hacia atrás
    for (let i = 0; i < 9; i++) { const t = i / 8, px = mezcla(0.08, 0.31, Math.min(1, t * 1.5)), py = mezcla(-0.16, -0.84, t); const f = poli(catmull([[px + 0.06, py], [px - 0.04, py + 0.01], [px - 0.12, py + 0.08], [px - 0.19, py + 0.06], [px - 0.09, py + 0.14], [px + 0.02, py + 0.14], [px + 0.08, py + 0.07]], 5)); tapa(f); agua(f, 0.85, [px + 0.06, py, px - 0.24, py + 0.1], 0.15); linea(f, 0.0085); }
    ala(B, -0.06, 0.06, -0.88, 0.92, 1);
    // cabeza
    for (const [a, l] of [[-0.55, 0.42], [-0.85, 0.5], [-1.15, 0.44]]) { const p = [[0.4, -1.0], [0.4 + Math.sin(a) * l * 0.5, -1.02 - Math.cos(a) * l * 0.5], [0.4 + Math.sin(a - 0.25) * l, -1.0 - Math.cos(a - 0.25) * l]]; trazo(p, 0.022); en(...p[2], a - 0.5, 0.075, () => { const o = poli(catmull([[0, 0.5], [-0.42, 0], [0, -0.7], [0.42, 0], [0, 0.5]], 5)); tapa(o); agua(o, 0.8); linea(o, 0.13); }); }
    const cab = poli(catmull([[0.33, -0.86], [0.31, -0.99], [0.4, -1.09], [0.52, -1.08], [0.6, -1.0], [0.6, -0.92], [0.52, -0.83], [0.33, -0.86]], 7));
    tapa(cab); agua(cab, 0.5, [0.33, -0.86, 0.6, -1.05], 0.04); linea(cab, 0.014);
    const pico = poli(catmull([[0.585, -1.0], [0.67, -0.995], [0.735, -0.945], [0.75, -0.885], [0.69, -0.92], [0.6, -0.92]], 6)); tapa(pico); agua(pico, 0.25); linea(pico, 0.013);
    trazo([[0.585, -0.96], [0.67, -0.955], [0.725, -0.92]], 0.01);
    ruyi(B, 0.47, -1.13, 0.1, 0.25, 0.95); // cresta
    for (const d of [0, 0.05]) { const b = poli(catmull([[0.56 - d, -0.88], [0.6 - d, -0.78], [0.55 - d, -0.69], [0.5 - d, -0.78], [0.56 - d, -0.88]], 5)); tapa(b); agua(b, 0.8); linea(b, 0.0095); }
    trazo([[0.42, -0.975], [0.49, -1.02], [0.57, -0.975]], 0.015, { sale: 0.3 }); trazo([[0.42, -0.975], [0.5, -0.94], [0.57, -0.975]], 0.012); punto(0.5, -0.98, 0.021);
  });
}
