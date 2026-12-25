// ══════════════════════════════════════════════════════
// La pintura del jarrón · desenrollada en un lienzo (x = vuelta completa,
// y = de la boca al pie). Cada franja se dibuja en unidades del jarrón, con
// la escala corregida por su circunferencia: un círculo sale redondo
// aunque el cuello sea la mitad de ancho que el hombro. Todo motivo se
// repite un número entero de veces, así que la vuelta no tiene costura.
//   paint({ res }) → lienzo con línea en R y aguada en G
//   ave({ res }) → el fénix solo, con su silueta en B: el esmalte lo pone
//     encima de las peonías y lo mueve
//   cenefas(lienzo) → { franja: blob } una vuelta de cada franja en chico, como
//     máscara para la orilla de las tarjetas (cenefa.js)
// Corre en el horno (assets/data/empress/hornear.mjs), no en la página: si algo
// cambia aquí, hay que volver a hornear.
// ══════════════════════════════════════════════════════
import { ARCO, AVE, FRANJAS, catmull } from './perfil.js';
import { pincel, azar, TAU } from './pincel.js';
import { peonia, loto, hoja, zarcillo, ruyi, nube, olas, relleno } from './flora.js';
import { fenix } from './fenix.js';

const recta = (B, c, y, w, t) => { const p = new Path2D(); p.moveTo(-1, y); p.lineTo(c + 1, y); B.linea(p, w, t); };

function greca(B, c, h) { // leiwen: espirales cuadradas
  const n = Math.round(c / (h * 0.95)), w = c / n, m = h * 0.2, a = h - m * 2;
  for (let i = 0; i < n; i++) {
    const x = i * w + w * 0.08, k = w * 0.84, p = new Path2D(), X = t => x + k * t, Y = t => m + a * t;
    [[0, 1], [0, 0], [1, 0], [1, 1], [0.26, 1], [0.26, 0.3], [0.74, 0.3], [0.74, 0.7], [0.5, 0.7]].forEach(([u, v], j) => (j ? p.lineTo(X(u), Y(v)) : p.moveTo(X(u), Y(v))));
    B.linea(p, h * 0.085);
  }
}

function hojas(B, c, h) { // hojas de plátano, erguidas
  const n = 12, w = c / n;
  const una = (x, H, W, tono) => B.en(x, h, 0, 1, () => {
    const f = k => { const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([-W * k * Math.pow(1 - t, 0.62) * (0.86 + 0.2 * Math.sin(Math.PI * t)), -H * t * (0.9 + 0.1 * k)]); } return [...p, ...p.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };
    const g = B.poli(f(1)); B.tapa(g); B.agua(B.poli(f(0.84)), tono, [0, 0, 0, -H], tono * 0.3); B.linea(g, 0.016); B.linea(B.poli(f(0.84)), 0.007, 0.8);
    B.ctx.save(); B.ctx.clip(B.poli(f(0.84)));
    const nervio = B.poli([[-W * 0.13, 0], [0, -H * 0.9], [W * 0.13, 0]]); B.tapa(nervio); B.linea(nervio, 0.01);
    for (let i = 0; i < 34; i++) { const y = -H * i / 32; for (const s of [-1, 1]) B.trazo([[s * W * 0.13 * (1 - i / 32), y], [s * W * 0.5, y - H * 0.055], [s * W, y - H * 0.15]], 0.0075, { sale: 0.7, tono: 0.85 }); }
    B.ctx.restore();
  });
  for (let i = -1; i <= n; i++) una((i + 1) * w, h * 0.74, w * 0.4, 0.4);
  for (let i = 0; i <= n; i++) una((i + 0.5) * w, h * 0.93, w * 0.47, 0.85);
  for (let i = 0; i <= n; i++) { const x = i * w; B.punto(x, h * 0.13, 0.02); for (let k = 0; k < 6; k++) B.punto(x + Math.cos(k / 6 * TAU) * 0.055, h * 0.13 + Math.sin(k / 6 * TAU) * 0.055, 0.015, 0.8); }
}

// Roleo: tallo que ondula, una flor en cada valle y hojas y zarcillos alrededor
function roleo(B, c, h, n, flor, R) {
  const w = c / n, my = h / 2, am = h * 0.27, onda = x => my + Math.cos(x / w * Math.PI) * am;
  const p = []; for (let i = -10; i <= n * 20 + 10; i++) p.push([i * w / 20, onda(i * w / 20)]);
  relleno(B, c, h, [...Array.from({ length: n }, (_, i) => [i * w, my - (i % 2 ? -1 : 1) * h * 0.1, R * 0.95]), ...p.map(([x, y]) => [x, y, 0.07])], { n: 60, sep: 0.19, s: 0.15 });
  B.trazo(p, 0.034, { suave: false, entra: 0, sale: 0 });
  for (let i = -1; i <= n; i++) {
    const s = i % 2 ? -1 : 1, x = i * w, fy = my - s * h * 0.1;
    for (const d of [-1, 1]) {
      const bx = x + d * w * 0.47; zarcillo(B, x + d * w * 0.4, my + s * h * 0.29, h * 0.1, s > 0 ? -1.2 : 1.2, d * s, 0.02);
      hoja(B, bx, onda(bx), h * 0.25, (s > 0 ? Math.PI : 0) + d * 0.75); hoja(B, x + d * w * 0.3, onda(x + d * w * 0.3), h * 0.19, (s > 0 ? 0 : Math.PI) + d * s * 1.15);
      hoja(B, x + d * w * 0.2, onda(x + d * w * 0.2), h * 0.16, (s > 0 ? Math.PI : 0) - d * s * 1.1);
    }
    flor(B, x, fy, R, s > 0 ? 0 : Math.PI);
  }
}

function anillo(B, c, h) { // brocado: rombos con flor
  const n = Math.round(c / (h * 0.8)), w = c / n;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * w, r = B.poli([[x - w / 2, h / 2], [x, h * 0.1], [x + w / 2, h / 2], [x, h * 0.9]]); B.linea(r, 0.011); for (const k of [0.18, 0.82]) B.agua(B.poli([[x + w * 0.1, h * (k < 0.5 ? 0.1 : 0.9)], [x + w * 0.9, h * (k < 0.5 ? 0.1 : 0.9)], [x + w / 2, h * (k < 0.5 ? 0.42 : 0.58)]]), 0.95); for (let q = 0; q < 4; q++) B.punto(x + Math.cos(q / 4 * TAU) * w * 0.11, h / 2 + Math.sin(q / 4 * TAU) * w * 0.11, w * 0.065); }
}

function hombro(B, c, h) { // collar de nubes sobre fondo de escamas
  const e = 0.13, n0 = Math.round(c / e), e1 = c / n0;
  for (let f = 0; f < h * 0.97 / (e1 * 0.5); f++) for (let i = -1; i <= n0; i++) { const x = (i + (f % 2) / 2) * e1, y = f * e1 * 0.5, p = new Path2D(); p.arc(x, y, e1 * 0.5, 0, Math.PI); B.linea(p, 0.0075, 0.8); const q = new Path2D(); q.arc(x, y, e1 * 0.27, 0, Math.PI); B.linea(q, 0.006, 0.6); }
  const n = 8, w = c / n;
  const lob = (x, k) => { const p = new Path2D(), W = w * 0.5 * k, H = h * 0.9 * (0.55 + 0.45 * k); p.moveTo(x - W, -0.02); p.bezierCurveTo(x - W * 1.02, H * 0.3, x - W * 0.98, H * 0.52, x - W * 0.62, H * 0.56); p.bezierCurveTo(x - W * 0.36, H * 0.58, x - W * 0.34, H * 0.7, x - W * 0.3, H * 0.76); p.quadraticCurveTo(x - W * 0.14, H * 0.84, x, H); p.quadraticCurveTo(x + W * 0.14, H * 0.84, x + W * 0.3, H * 0.76); p.bezierCurveTo(x + W * 0.34, H * 0.7, x + W * 0.36, H * 0.58, x + W * 0.62, H * 0.56); p.bezierCurveTo(x + W * 0.98, H * 0.52, x + W * 1.02, H * 0.3, x + W, -0.02); p.closePath(); return p; };
  for (let i = 0; i <= n; i++) {
    const x = i * w; const a = lob(x, 1); B.tapa(a); B.linea(a, 0.026);
    const b = lob(x, 0.88); B.agua(b, 0.92); B.linea(b, 0.01); // la flor queda en reserva sobre azul lleno
    for (const d of [-1, 1]) { hoja(B, x + d * w * 0.1, h * 0.36, h * 0.27, d * 1.9); hoja(B, x + d * w * 0.1, h * 0.26, h * 0.27, d * 1.15); }
    peonia(B, x, h * 0.32, h * 0.22, i * 0.4); hoja(B, x, h * 0.53, h * 0.2, Math.PI);
    if (i < n) { ruyi(B, x + w / 2, h * 0.74, 0.11, Math.PI, 0.8); B.punto(x + w / 2, h * 0.9, 0.02); }
  }
}

function vientre(B, c, h) { // peonías, dos veces por vuelta; el fénix va aparte (`ave`)
  const w = c / 2, tallo = (p, g = 0.045) => B.trazo(p, g, { entra: 0.1, sale: 0.25 });
  const flores = [[0.04, 0.68, 0.4], [0.42, 0.85, 0.36], [0.86, 0.83, 0.4], [0.3, 0.15, 0.31], [0.965, 0.2, 0.34]].map(([x, y, r]) => [x * w, y * h, r * 1.12]);
  for (let i = 0; i < 2; i++) { B.rnd = azar(40); B.en(i * w, 0, 0, 1, () => relleno(B, w, h, flores, { n: 70, sep: 0.33, s: 0.27 })); }
  for (let i = -1; i <= 2; i++) B.en(i * w, 0, 0, 1, () => {
    B.rnd = azar(40 + ((i + 2) % 2));
    const F = (x, y) => [x * w, y * h];
    tallo([F(0.02, 1), F(0.06, 0.8), F(0.16, 0.7), F(0.12, 0.45), F(0.2, 0.25), F(0.34, 0.14)]);
    tallo([F(0.15, 0.72), F(0.3, 0.86), F(0.48, 0.84), F(0.62, 0.92)]); tallo([F(0.62, 0.92), F(0.8, 0.86), F(0.92, 0.7), F(0.96, 0.5)]);
    tallo([F(0.96, 0.55), F(1.0, 0.3), F(0.92, 0.14), F(0.8, 0.1)]);
    [[0.12, 0.5, 0.3, -1.3], [0.13, 0.56, 0.32, 1.5], [0.17, 0.28, 0.3, -0.7], [0.22, 0.22, 0.28, 2.3], [0.3, 0.86, 0.3, 0.1], [0.36, 0.87, 0.28, 2.6], [0.5, 0.84, 0.3, -0.5], [0.56, 0.88, 0.26, 2.9], [0.72, 0.9, 0.32, 0.6], [0.78, 0.87, 0.28, -0.6], [0.94, 0.62, 0.3, -1.2], [0.96, 0.5, 0.3, 1.0], [0.97, 0.24, 0.28, 1.2], [0.86, 0.11, 0.26, 2.7], [0.07, 0.8, 0.3, 1.9], [0.05, 0.84, 0.28, -1.1]].forEach(([x, y, l, a]) => hoja(B, ...F(x, y), l, a));
    peonia(B, ...F(0.04, 0.68), 0.4, 0.3); peonia(B, ...F(0.42, 0.85), 0.36, 1.1); peonia(B, ...F(0.86, 0.83), 0.4, 2); peonia(B, ...F(0.3, 0.15), 0.31, 0.7); peonia(B, ...F(0.965, 0.2), 0.34, 1.7);
    nube(B, ...F(0.6, 0.12), 0.13, 1); nube(B, ...F(0.13, 0.12), 0.1, -1); nube(B, ...F(0.63, 0.7), 0.1, -1);
  });
}

function petalos(B, c, h) { // pétalos de loto erguidos, con joya y perlas
  const n = 14, w = c / n;
  const f = k => catmull([[-0.47 * w * k, 0], [-0.48 * w * k, -h * 0.5 * k], [-0.4 * w * k, -h * 0.72 * k], [-0.16 * w * k, -h * 0.84 * k], [0, -h * 0.95 * k], [0.16 * w * k, -h * 0.84 * k], [0.4 * w * k, -h * 0.72 * k], [0.48 * w * k, -h * 0.5 * k], [0.47 * w * k, 0]], 6);
  for (let i = 0; i <= n; i++) B.en((i + 0.5) * w, h, 0, 1, () => {
    B.linea(B.poli(f(1)), 0.024); const d = B.poli(f(0.84)); B.agua(d, 0.9, [0, 0, 0, -h * 0.9], 0.55); B.linea(d, 0.011);
    const g = B.poli(f(0.62)); B.tapa(g); B.linea(g, 0.011); ruyi(B, 0, -h * 0.32, w * 0.19, 0, 0.85);
    for (let k = 0; k < 3; k++) B.punto(0, -h * (0.14 - k * 0.045), 0.02 - k * 0.004);
  });
}

const PINTA = { greca, hojas, cuello: (B, c, h) => roleo(B, c, h, 6, loto, h * 0.37), anillo, hombro, vientre, mar: olas, petalos, base: greca };

const lienzo = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

export function ave({ res = 2048 } = {}) {
  const [x0, y0, x1, y1] = AVE, s = res / (x1 - x0), cv = lienzo(res, Math.round((y1 - y0) * s)), ctx = cv.getContext('2d', { alpha: false });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
  ctx.scale(s, s); ctx.translate(-x0, -y0); fenix(pincel(ctx, azar(40), '#00f'), 0, 0);
  return cv;
}

export function paint({ res = 4096 } = {}) {
  const cv = lienzo(res, res);
  const ctx = cv.getContext('2d', { alpha: false, willReadFrequently: true }); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, res, res);
  ctx.lineJoin = ctx.lineCap = 'round';
  FRANJAS.forEach((f, i) => {
    ctx.save(); ctx.scale(res / f.c, res / ARCO); ctx.translate(0, f.s0);
    ctx.beginPath(); ctx.rect(0, 0, f.c, f.h); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    const B = pincel(ctx, azar(7 + i)); PINTA[f.id](B, f.c, f.h);
    // filetes dobles entre franjas
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, -0.01, f.c, 0.045); ctx.globalCompositeOperation = 'lighter';
    recta(B, f.c, 0.006, 0.02); recta(B, f.c, 0.033, 0.009);
    ctx.restore();
  });
  return cv;
}

export async function cenefas(cv) {
  const out = {}, borde = 0.05; // sin los filetes
  // una sola copia de la GPU a memoria; de ahí salen todas
  const m = lienzo(2048, 3072), k = m.height / ARCO; m.getContext('2d', { alpha: false, willReadFrequently: true }).drawImage(cv, 0, 0, m.width, m.height);
  for (const f of FRANJAS) {
    const h = Math.round(Math.min(150, 2100 * f.h / f.c)), w = Math.round(h * f.c / f.h), c = lienzo(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(m, 0, (f.s0 + borde) * k, m.width, (f.h - borde * 1.4) * k, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i + 3] = Math.round(Math.max(p[i], p[i + 1] * 0.62) / 17) * 17; p[i] = p[i + 1] = p[i + 2] = 0; } x.putImageData(d, 0, 0); // 16 niveles, para que pese poco
    out[f.id] = await c.convertToBlob({ type: 'image/webp', quality: 1 });
  }
  return out;
}
