// ══════════════════════════════════════════════════════
// El biombo de la sala · un paisaje de montaña y agua (山水) pintado con el
// mismo pincel que el jarrón: línea en R y aguada en G, el color lo pone
// sala.js. En unidades de la sala, con y hacia abajo. De lejos a cerca: luna,
// sierras que se pierden en la niebla, peñas con pinos, la pagoda y el
// palacio entre nubes, el lago y las olas. Al centro va poco: lo tapa el jarrón.
//   biombo({ res }) → lienzo ANCHO × ALTURA
//   recortes({ res }) → hoja de 2 × 2 con silueta en B: dos nubes, el cuerpo
//     de la grulla y su ala (con el hombro en el centro de la orilla de abajo)
// ══════════════════════════════════════════════════════
import { catmull } from './perfil.js';
import { pincel, azar, TAU } from './pincel.js';
import { nube, olas, peonia, hoja, ruyi } from './flora.js';

export const ANCHO = 44, ALTURA = 17;
const lienzo = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const caja = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
const via = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };

// Niebla: el papel vuelve a cubrir lo pintado, de nada a todo
function niebla(B, y0, y1, k = 1) {
  const { ctx } = B, g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, y0, ANCHO, y1 - y0); ctx.globalCompositeOperation = 'lighter';
}

function sierra(B, base, alto, tono, ondas) { // cordillera lejana, casi solo aguada
  const { rnd, poli, tapa, agua, linea, trazo } = B, f = Array.from({ length: 4 }, () => rnd() * TAU), pts = [];
  const y = x => base - alto * (0.5 + 0.24 * Math.sin(x * ondas + f[0]) + 0.17 * Math.sin(x * ondas * 2.3 + f[1]) + 0.08 * Math.sin(x * ondas * 5.1 + f[2]) + 0.035 * Math.sin(x * ondas * 13 + f[3]));
  for (let x = -0.5; x <= ANCHO + 0.5; x += 0.12) pts.push([x, y(x)]);
  const p = poli([...pts, [ANCHO + 1, base], [-1, base]]); tapa(p); agua(p, tono, [0, base - alto, 0, base], 0); linea(via(pts), 0.03, tono * 1.1);
  for (let x = 0; x < ANCHO; x += 0.3 + rnd() * 0.3) { const d = rnd() < 0.5 ? -1 : 1, l = alto * (0.12 + rnd() * 0.22); trazo([[x, y(x) + 0.05], [x + d * l * 0.25, y(x) + l * 0.5], [x + d * l * 0.42, y(x) + l]], 0.035, { tono: tono * 0.75, sale: 0.8 }); }
}

function pino(B, x, y, s, dir = 1) {
  B.en(x, y, 0, [s * dir, s], () => {
    B.trazo([[0, 0], [0.1, -0.35], [-0.04, -0.7], [0.2, -1.05], [0.5, -1.3]], 0.13, { entra: 0.02, sale: 0.5 });
    const copa = (cx, cy, r) => {
      const c = B.poli(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [cx + Math.cos(a) * r * (1 + 0.07 * Math.sin(a * 7)), cy + Math.sin(a) * r * 0.36 * (1 + 0.1 * Math.sin(a * 5))]; }));
      B.tapa(c); B.agua(c, 0.75, [0, cy - r * 0.36, 0, cy + r * 0.36], 0.25);
      for (let i = 0; i < 15; i++) { const u = (i / 14 - 0.5) * 1.8, bx = cx + u * r, by = cy + r * 0.2; for (const k of [-0.5, 0, 0.5]) B.trazo([[bx, by], [bx + (u * 0.3 + k * 0.35) * r * 0.6, by - r * 0.5 * (1 - Math.abs(u) * 0.55)]], 0.028, { suave: false }); }
    };
    for (const [ax, ay, bx, by] of [[0.05, -0.55, -0.55, -0.72], [0.12, -0.95, 0.75, -0.9], [0.02, -0.8, -0.35, -1.15]]) B.trazo([[ax, ay], [(ax + bx) / 2, (ay + by) / 2 - 0.05], [bx, by]], 0.06);
    copa(-0.62, -0.78, 0.44); copa(0.86, -0.95, 0.46); copa(-0.35, -1.22, 0.42); copa(0.5, -1.42, 0.54);
  });
}

function pena(B, x, base, w, h, { pinos = 1, tono = 0.8, cae = false } = {}) { // peña alta de caliza
  const { rnd, poli, tapa, agua, linea, trazo, punto, ctx } = B, izq = [], der = [], n = 16;
  for (let i = 0; i <= n; i++) { const t = i / n, q = Math.pow(t, 0.46) * (0.62 + 0.38 * t); izq.push([x - w * q * (0.88 + rnd() * 0.2), base - h * (1 - t)]); der.push([x + w * q * (0.88 + rnd() * 0.2), base - h * (1 - t) + 0.05]); }
  const con = [...izq.slice().reverse(), ...der], p = poli(con); tapa(p);
  agua(p, tono * 0.75, [x - w, base - h, x + w * 0.7, base - h * 0.2], 0.05); linea(via(con), 0.05);
  ctx.save(); ctx.clip(p);
  for (let i = 0; i < 6; i++) { // aristas y el rayado de la roca
    const u = -0.75 + i * 0.3 + rnd() * 0.12, y0 = base - h * (0.96 - Math.abs(u) * 0.42), eje = [];
    for (let k = 0; k <= 5; k++) eje.push([x + u * w * (0.55 + k * 0.11) + (k % 2 ? 0.07 : -0.05) * w, y0 + (base - y0) * k / 5.6]);
    trazo(eje, 0.055, { sale: 0.7 });
    for (let k = 0; k < 13; k++) { const t = k / 13, yy = y0 + (base - y0) * t * 0.9, xx = x + u * w * (0.55 + t * 0.6); trazo([[xx, yy], [xx + w * 0.07, yy + h * 0.03], [xx + w * (0.11 + rnd() * 0.07), yy + h * (0.07 + rnd() * 0.05)]], 0.034, { tono: 0.75, sale: 0.8 }); }
  }
  if (cae) { // cascada, en reserva
    const c = poli([[x + w * 0.1, base - h * 0.62], [x + w * 0.24, base - h * 0.63], [x + w * 0.34, base], [x + w * 0.04, base]]); tapa(c);
    for (let k = 0; k < 7; k++) trazo([[x + w * (0.115 + k * 0.018), base - h * 0.61], [x + w * (0.1 + k * 0.03), base - h * 0.3], [x + w * (0.06 + k * 0.042), base]], 0.02, { tono: 0.7 });
  }
  ctx.restore();
  for (let k = 0; k < 26; k++) { const [a, b] = con[Math.floor(rnd() * con.length)]; punto(a + (rnd() - 0.5) * 0.16, b + (rnd() - 0.5) * 0.12, 0.035 + rnd() * 0.035, 0.85); }
  for (let k = 0; k < pinos; k++) { const j = 2 + k * 3, [a, b] = k % 2 ? izq[j] : der[j]; pino(B, a - (k % 2 ? -0.05 : 0.05), b + 0.06, 0.62 + rnd() * 0.2, k % 2 ? -1 : 1); }
}

// Tejado de aleros levantados; (x, y) es el centro del alero
function tejado(B, x, y, w, h, cumbre = 0.45) {
  const { poli, tapa, agua, linea, punto } = B, lado = d => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x + d * (w * cumbre + (w - w * cumbre) * Math.pow(t, 1.35)), y - h * Math.pow(1 - t, 1.6) - (t > 0.8 ? (t - 0.8) * h * 1.1 : 0)]; });
  const a = lado(-1), b = lado(1), abajo = Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 4; return [x + u * w * 0.97, y + h * 0.1 - Math.pow(Math.abs(u), 5) * h * 0.24]; });
  const p = poli([...a.slice().reverse(), ...b, ...abajo]); tapa(p); agua(p, 0.95, [0, y - h, 0, y + h * 0.1], 0.6); linea(p, 0.04);
  for (let i = -6; i <= 6; i++) { const u = i / 6.6; linea(via([[x + u * w * cumbre, y - h * 0.97], [x + u * w * 0.7, y - h * 0.42], [x + u * w * 0.95, y + h * 0.05]]), 0.018, 0.9); }
  linea(via([[x - w * cumbre * 1.08, y - h], [x + w * cumbre * 1.08, y - h]]), 0.075);
  for (const d of [-1, 1]) { linea(via([[x + d * w, y - h * 0.2], [x + d * w * 0.995, y + h * 0.18]]), 0.018); punto(x + d * w * 0.995, y + h * 0.24, 0.045); }
}

function pagoda(B, x, base, s, pisos = 9) { // la Torre de Porcelana de Nankín tenía nueve
  const { tapa, agua, linea, trazo, punto } = B; let y = base;
  const z = caja(x - 1.25 * s, y - 0.22 * s, 2.5 * s, 0.22 * s); tapa(z); agua(z, 0.5); linea(z, 0.035); y -= 0.22 * s;
  for (let i = 0; i < pisos; i++) {
    const k = 1 - i * 0.068, w = 0.72 * s * k, h = 0.62 * s * k, c = caja(x - w, y - h, w * 2, h); tapa(c); agua(c, 0.14); linea(c, 0.03);
    for (const u of [-0.62, 0, 0.62]) { const ax = x + u * w, r = w * 0.16, p = new Path2D(); p.moveTo(ax - r, y); p.lineTo(ax - r, y - h * 0.42); p.arc(ax, y - h * 0.42, r, Math.PI, 0); p.lineTo(ax + r, y); p.closePath(); agua(p, 0.95); linea(p, 0.02); }
    for (let q = -7; q <= 7; q++) linea(via([[x + q * w / 7.5, y], [x + q * w / 7.5, y - h * 0.15]]), 0.014, 0.8);
    linea(via([[x - w * 1.05, y - h * 0.15], [x + w * 1.05, y - h * 0.15]]), 0.022);
    y -= h; tejado(B, x, y, w * 1.5, 0.24 * s * k, 0.62); y -= 0.2 * s * k;
  }
  trazo([[x, y], [x, y - 1.1 * s]], 0.07 * s, { entra: 0, sale: 0.6, suave: false });
  for (let i = 0; i < 6; i++) { const e = new Path2D(); e.ellipse(x, y - (0.15 + i * 0.13) * s, (0.19 - i * 0.022) * s, 0.04 * s, 0, 0, TAU); linea(e, 0.03); }
  punto(x, y - 1.12 * s, 0.06 * s);
}

function palacio(B, x, base, s) {
  const { poli, tapa, agua, linea, punto } = B;
  for (let i = 0; i < 3; i++) { // terrazas con barandal
    const w = (3.7 - i * 0.36) * s, y = base - i * 0.27 * s, c = caja(x - w, y - 0.27 * s, w * 2, 0.27 * s); tapa(c); agua(c, 0.18 + i * 0.05); linea(c, 0.03);
    for (let u = -w; u <= w; u += 0.26 * s) { linea(via([[u + x, y - 0.27 * s], [u + x, y - 0.43 * s]]), 0.028); punto(u + x, y - 0.45 * s, 0.03 * s); }
    linea(via([[x - w, y - 0.38 * s], [x + w, y - 0.38 * s]]), 0.018);
  }
  const e = poli([[x - 0.75 * s, base], [x - 0.5 * s, base - 0.83 * s], [x + 0.5 * s, base - 0.83 * s], [x + 0.75 * s, base]]); tapa(e); linea(e, 0.03);
  for (let i = 1; i < 11; i++) linea(via([[x - (0.75 - i * 0.022) * s, base - i * 0.075 * s], [x + (0.75 - i * 0.022) * s, base - i * 0.075 * s]]), 0.016, 0.85);
  const y = base - 0.81 * s, w = 2.6 * s, h = 1.05 * s, c = caja(x - w, y - h, w * 2, h); tapa(c); agua(c, 0.1); linea(c, 0.03);
  for (let i = 0; i < 9; i++) { // puertas de celosía entre columnas
    const a = x - w + i * w * 2 / 9, q = caja(a + 0.09 * s, y - h * 0.8, w * 2 / 9 - 0.18 * s, h * 0.8); agua(q, 0.7, [0, y - h, 0, y], 0.35); linea(q, 0.016);
    for (let k = 1; k < 5; k++) { linea(via([[a + 0.09 * s, y - h * 0.8 * k / 5], [a + w * 2 / 9 - 0.09 * s, y - h * 0.8 * k / 5]]), 0.011, 0.8); linea(via([[a + 0.09 * s + k * 0.079 * s, y - h * 0.8], [a + 0.09 * s + k * 0.079 * s, y - h * 0.3]]), 0.011, 0.8); }
  }
  for (let i = 0; i <= 9; i++) agua(caja(x - w + i * w * 2 / 9 - 0.045 * s, y - h, 0.09 * s, h), 1);
  tejado(B, x, y - h, 3.5 * s, 0.62 * s, 0.66);
  const c2 = caja(x - 2.05 * s, y - h - 1.02 * s, 4.1 * s, 0.44 * s); tapa(c2); agua(c2, 0.4); linea(c2, 0.025);
  for (let i = 0; i <= 14; i++) agua(caja(x - 2 * s + i * 0.28 * s, y - h - 1.02 * s, 0.06 * s, 0.44 * s), 0.9);
  tejado(B, x, y - h - 1.0 * s, 2.9 * s, 1.0 * s, 0.5);
  for (const d of [-1, 1]) B.trazo([[x + d * 1.35 * s, y - h - 1.98 * s], [x + d * 1.56 * s, y - h - 2.1 * s], [x + d * 1.5 * s, y - h - 2.35 * s], [x + d * 1.34 * s, y - h - 2.28 * s]], 0.1 * s);
}

function puente(B, x, y, w) {
  const { tapa, agua, linea, poli, ctx } = B, arco = Array.from({ length: 21 }, (_, i) => { const t = i / 10 - 1; return [x + t * w, y - w * 0.36 * (1 - t * t)]; });
  const p = poli([...arco, [x + w, y + 0.12], [x - w, y + 0.12]]); tapa(p); agua(p, 0.22); linea(via(arco), 0.05);
  for (const u of [-0.52, 0, 0.52]) { // cada ojo y su reflejo
    const r = w * (u ? 0.14 : 0.2), o = new Path2D(), v = new Path2D(); o.arc(x + u * w, y + 0.12, r, Math.PI, TAU); o.closePath(); tapa(o); linea(o, 0.04);
    v.arc(x + u * w, y + 0.12, r, 0, Math.PI); ctx.save(); ctx.setLineDash([0.12, 0.09]); linea(v, 0.025, 0.6); ctx.restore();
  }
  linea(via(arco.map(([a, c]) => [a, c - 0.24])), 0.025); arco.forEach(([a, c]) => linea(via([[a, c], [a, c - 0.28]]), 0.026));
}

function barca(B, x, y, s, dir = 1) {
  B.en(x, y, 0, [s * dir, s], () => {
    const v = B.poli([[-0.1, -0.3], [-0.16, -1.9], [0.86, -1.6], [0.98, -0.42]]); B.tapa(v); B.agua(v, 0.5, [-0.1, 0, 0.9, 0], 0.08); B.linea(v, 0.03);
    for (let i = 1; i < 7; i++) B.linea(via([[-0.1 - i * 0.008, -0.3 - i * 0.22], [0.96 - i * 0.014, -0.42 - i * 0.165]]), 0.02, 0.85);
    B.trazo([[-0.1, 0], [-0.17, -2.05]], 0.05, { suave: false });
    const c = B.poli([[-1.25, -0.3], [-0.8, -0.05], [0.8, -0.05], [1.3, -0.36], [1, 0.16], [-0.9, 0.16]]); B.tapa(c); B.agua(c, 0.95, [0, -0.3, 0, 0.2], 0.55); B.linea(c, 0.03);
    B.trazo([[-0.72, -0.1], [-0.7, -0.42], [-0.6, -0.5]], 0.17, { entra: 0, sale: 0.2 }); B.punto(-0.62, -0.6, 0.075); // quien rema, con sombrero
    B.linea(via([[-0.8, -0.63], [-0.62, -0.76], [-0.44, -0.63]]), 0.045); B.linea(via([[-0.6, -0.38], [-1.35, 0.2]]), 0.022);
  });
}

function bambu(B, x, base, h, dir) {
  const { rnd, trazo, linea } = B, n = 9;
  for (let k = 0; k < 5; k++) {
    const X = x + k * 0.42 * dir, H = h * (0.72 + rnd() * 0.3), incl = dir * (0.35 + k * 0.12), en = t => [X + incl * t * t, base - H * t];
    for (let i = 0; i < n; i++) {
      const a = en(i / n); linea(via([a, en((i + 0.9) / n)]), 0.085 - k * 0.008, 0.85 - k * 0.09);
      if (i > 2) for (let j = 0; j < 6; j++) { const s = i % 2 ? 1 : -1, g = s * (0.5 + j * 0.27) + 1.35, l = 0.55 + rnd() * 0.4; trazo([a, [a[0] + Math.cos(g) * l * 0.5 * s, a[1] + Math.sin(g) * l * 0.35 - 0.06], [a[0] + Math.cos(g) * l * s, a[1] + Math.sin(g) * l * 0.75]], 0.115, { entra: 0.45, sale: 0.6, tono: 0.92 - k * 0.1 }); }
    }
  }
}

export function biombo({ res = 4096 } = {}) {
  const s = res / ANCHO, cv = lienzo(res, Math.round(ALTURA * s)), ctx = cv.getContext('2d', { alpha: false, willReadFrequently: true }), W = ANCHO, H = ALTURA;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
  const B = pincel(ctx, azar(686)), { agua, tapa, linea, trazo, rnd } = B;
  // cielo en aguada y la luna en reserva, detrás del cuello
  agua(caja(0, 0, W, 10), 0.34, [0, 0, 0, 10], 0.02);
  const disco = r => { const p = new Path2D(); p.arc(22, 6.1, r, 0, TAU); return p; }; tapa(disco(3.5)); linea(disco(3.5), 0.05); linea(disco(3.32), 0.02, 0.8);
  sierra(B, 10.6, 4.4, 0.3, 0.33); niebla(B, 8.4, 10.6); sierra(B, 12, 4.2, 0.46, 0.45); niebla(B, 9.6, 12);
  for (const n of [[3.2, 2.9, 0.62, 1], [9.4, 2.1, 0.46, -1], [16.4, 3.5, 0.5, 1], [28.6, 2.4, 0.5, -1], [35.4, 3.4, 0.66, 1], [41.2, 2.2, 0.5, -1]]) nube(B, ...n);
  // peñas, en dos planos
  for (const p of [[16.2, 12.6, 1.5, 6.6], [26.6, 12.4, 1.35, 5.4], [37.4, 12.6, 1.5, 7.2], [1.4, 12.6, 1.7, 7.6]]) pena(B, ...p, { tono: 0.55 });
  niebla(B, 10, 12.7);
  pena(B, 7.2, 13.6, 2.1, 8.6, { pinos: 3, cae: true }); pena(B, 4.7, 13.8, 1.5, 5.2, { pinos: 2 }); pena(B, 41.2, 13.7, 2.2, 8.2, { pinos: 3, cae: true }); pena(B, 38.7, 13.8, 1.3, 4.3);
  niebla(B, 11.4, 13.8, 0.9);
  // arquitectura entre nubes
  pagoda(B, 12.4, 12.9, 0.98); palacio(B, 31.8, 13, 0.98); pino(B, 27.6, 13, 1.25); pino(B, 36.2, 13, 1.15, -1); pino(B, 14.5, 13, 1.1); pino(B, 10.2, 13.1, 0.95, -1);
  for (const n of [[10.6, 12.95, 0.62, -1], [14.6, 13.15, 0.55, 1], [28.7, 13.1, 0.62, -1], [35.1, 13.15, 0.66, 1], [32, 13.35, 0.4, 1]]) nube(B, ...n);
  // lago
  for (let i = 0; i < 230; i++) { const y = 13.55 + Math.pow(rnd(), 1.4) * 1.5, x = rnd() * W, l = 0.4 + rnd() * 1.5; trazo([[x, y], [x + l * 0.5, y - 0.035], [x + l, y]], 0.024, { tono: 0.6 }); }
  puente(B, 20.4, 14.1, 2.2); barca(B, 25.4, 14.35, 0.62); barca(B, 7.4, 14.5, 0.55, -1); barca(B, 38.6, 14.45, 0.5);
  // primer plano: olas, rocas, bambú y peonías
  B.en(0, H - 2.55, 0, 4, () => olas(B, W / 4, 0.64));
  bambu(B, 0.5, 14.9, 6.4, 1); bambu(B, 43.5, 14.9, 6.8, -1);
  for (const [x, y, r, a] of [[3.1, 14.7, 0.75, 0.3], [4.5, 15.3, 0.6, 1], [17.6, 15.3, 0.55, 2], [26.9, 15.35, 0.6, 0.5], [40.2, 14.8, 0.72, 1.4], [38.8, 15.35, 0.55, 0.2]]) { for (const g of [-2.3, -1.5, -0.8, 0.7, 1.5, 2.2]) hoja(B, x + Math.sin(g) * r * 0.6, y - Math.cos(g) * r * 0.6, r * 1.1, g); peonia(B, x, y, r, a); }
  // marco: greca y ruyi arriba, greca abajo
  const giro = [[0, 1], [0, 0], [1, 0], [1, 1], [0.26, 1], [0.26, 0.3], [0.74, 0.3], [0.74, 0.7], [0.5, 0.7]], n = 88, w = W / n;
  for (const y of [0, H - 0.62]) {
    tapa(caja(0, y, W, 0.62)); for (const d of [0.05, 0.57]) linea(via([[0, y + d], [W, y + d]]), 0.05);
    for (let i = 0; i < n; i++) linea(via(giro.map(([u, v]) => [(i + 0.08 + 0.84 * u) * w, y + 0.14 + 0.34 * v])), 0.036);
  }
  for (let i = 0; i < W; i++) ruyi(B, i + 0.5, 0.88, 0.36, Math.PI, 0.9);
  return cv;
}

export function recortes({ res = 2048 } = {}) {
  const cv = lienzo(res, res), ctx = cv.getContext('2d', { alpha: false }); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, res, res); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; ctx.scale(res / 2, res / 2);
  const B = pincel(ctx, azar(9), '#00f'), { en, poli, tapa, agua, linea, trazo, punto } = B;
  const banco = (x, y, c) => en(x, y, 0, 0.128, () => c.forEach(([a, b, k, r]) => ruyi(B, a, b, k, r, 0.6)));
  banco(0.5, 0.5, [[-2.9, 0.5, 0.7, -0.3], [2.9, 0.55, 0.72, 0.3], [-1.7, 0.1, 1.05, -0.12], [1.65, 0.05, 1.1, 0.12], [0, -0.35, 1.5, 0], [-0.95, 0.72, 0.85, -0.1], [0.95, 0.72, 0.85, 0.1]]);
  banco(1.5, 0.5, [[-3, 0.3, 0.6, -0.2], [-2.05, 0.05, 0.9, 0], [3, 0.5, 0.55, 0.3], [2, 0.35, 0.85, 0.15], [-0.7, -0.2, 1.25, -0.1], [0.85, 0.1, 1.1, 0.1]]);
  en(0.5, 1.5, 0, 0.44, () => { // cuerpo de la grulla, vuela hacia la derecha
    for (const d of [0, 0.05]) trazo([[-0.4, 0.05 + d], [-0.75, 0.1 + d], [-1.08, 0.13 + d]], 0.03);
    const c = poli(catmull([[-0.5, 0.02], [-0.3, -0.12], [0.05, -0.16], [0.32, -0.1], [0.55, -0.14], [0.8, -0.2], [0.86, -0.15], [0.78, -0.1], [0.56, -0.05], [0.35, 0.05], [0.05, 0.13], [-0.25, 0.1], [-0.5, 0.02]], 6)); tapa(c); agua(c, 0.2, [0, -0.1, 0, 0.12], 0.45); linea(c, 0.018);
    trazo([[0.38, -0.03], [0.58, -0.1], [0.78, -0.15]], 0.07); trazo([[0.84, -0.175], [1.06, -0.2]], 0.035, { suave: false }); punto(0.82, -0.2, 0.03);
    for (let i = 0; i < 4; i++) trazo([[-0.25, -0.03 + i * 0.03], [-0.42, i * 0.03], [-0.6, 0.02 + i * 0.045]], 0.05);
  });
  en(1.5, 1.97, 0, 0.92, () => { // ala: remeras oscuras y coberteras blancas
    for (let i = 0; i < 13; i++) {
      const t = i / 12, a = -0.05 - t * 1.15, l = 0.96 - t * 0.5, bx = 0.05 - t * 0.16, g = 0.042, n = Math.cos(a) * g, q = Math.sin(a) * g, m = [bx + Math.sin(a) * l * 0.55 - 0.03, -Math.cos(a) * l * 0.62], fin = [bx + Math.sin(a) * l, -Math.cos(a) * l];
      const f = poli([[bx - g, 0], [m[0] - n, m[1] - q], fin, [m[0] + n, m[1] + q], [bx + g, 0]]); tapa(f); agua(f, t < 0.75 ? 0.95 : 0.4, [...fin, bx, 0], 0.02); linea(f, 0.009);
    }
    for (let i = 0; i < 9; i++) { const t = i / 8, a = 0.02 - t * 1.1, l = 0.5 - t * 0.17, f = new Path2D(); f.ellipse(Math.sin(a) * l * 0.62, -Math.cos(a) * l * 0.62, 0.05, l * 0.42, a, 0, TAU); tapa(f); agua(f, 0.12); linea(f, 0.009); }
  });
  return cv;
}
