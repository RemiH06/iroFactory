// ══════════════════════════════════════════════════════
// Motivos de porcelana azul y blanca: peonía, loto, hojas, nube ruyi,
// roca y olas. Todos en unidades del jarrón y con el rasgo que los hace
// leerse como cobalto: aguada cargada en la base y un filo blanco entre la
// aguada y el contorno.
// ══════════════════════════════════════════════════════
import { TAU } from './pincel.js';

// Pétalo que apunta hacia -y, con borde rizado de `lob` lóbulos
const petalo = (w, h, lob, riz, k = 1) => {
  const p = [], n = 36;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = Math.PI * (1 - t); // de izquierda a derecha por arriba
    const c = 1 + riz * (Math.abs(Math.sin(t * Math.PI * lob)) - 0.6);
    p.push([Math.cos(a) * w * k * c, (-h * 0.42 - Math.sin(a) * h * 0.58 * c) * k + (1 - k) * -h * 0.3]);
  }
  return [[0, 0], [-w * 0.5 * k, -h * 0.14], ...p, [w * 0.5 * k, -h * 0.14]];
};

export function peonia(B, x, y, R, rot = 0) {
  const { en, poli, tapa, agua, linea, trazo, punto, rnd } = B;
  en(x, y, rot, R, () => {
    [[9, 1, 0.36, 0.62, 4], [8, 0.78, 0.31, 0.52, 4], [6, 0.55, 0.26, 0.4, 3], [5, 0.34, 0.18, 0.27, 3]].forEach(([n, r, w, h, lob], capa) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + capa * 0.37 + (rnd() - 0.5) * 0.16, s = 0.93 + rnd() * 0.14;
        en(0, 0, a, 1, () => en(0, -(r - h), 0, s, () => {
          const f = poli(petalo(w, h, lob, 0.13));
          tapa(f); agua(poli(petalo(w, h, lob, 0.13, 0.86)), 0.9 - capa * 0.06, [0, 0, 0, -h * 0.95], 0.1);
          linea(f, 0.017);
          for (let v = -2; v <= 2; v++) trazo([[v * w * 0.1, -h * 0.12], [v * w * 0.2, -h * 0.42], [v * w * 0.3, -h * (0.74 - Math.abs(v) * 0.05)]], 0.012, { sale: 0.8, tono: 0.6 });
        }));
      }
    });
    const c = poli(Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * TAU) * 0.13, Math.sin(i / 20 * TAU) * 0.13]));
    tapa(c); agua(c, 0.45); linea(c, 0.014);
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = i % 2 ? 0.2 : 0.16; trazo([[Math.cos(a) * 0.08, Math.sin(a) * 0.08], [Math.cos(a) * r, Math.sin(a) * r]], 0.012, { suave: false }); punto(Math.cos(a) * r, Math.sin(a) * r, 0.017); }
  });
}

// Loto de perfil, como en los roleos de la dinastía Ming: pétalos con punta
// en abanico, simétricos, y la vaina al centro
const punta = (w, h, k = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([-w * k * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85), -h * t * k - (1 - k) * h * 0.32]); } return [...p, ...p.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };
export function loto(B, x, y, R, rot = 0) {
  const { en, poli, tapa, agua, linea, trazo, punto } = B;
  const uno = (a, w, h, tono) => en(0, 0, a, 1, () => { const f = poli(punta(w, h)); tapa(f); agua(poli(punta(w, h, 0.8)), tono, [0, 0, 0, -h], tono * 0.35); linea(f, 0.022); trazo([[0, -h * 0.25], [0, -h * 0.72]], 0.014, { tono: 0.7 }); });
  en(x, y, rot, R, () => {
    for (const a of [1.95, 1.5, 1.05, 0.6]) { uno(a, 0.19, 1, 0.85); uno(-a, 0.19, 1, 0.85); }
    uno(0.22, 0.17, 1.02, 0.7); uno(-0.22, 0.17, 1.02, 0.7);
    for (const a of [1.65, 1.1, 0.55]) { uno(a, 0.16, 0.68, 0.6); uno(-a, 0.16, 0.68, 0.6); }
    uno(0, 0.2, 0.74, 0.95);
    const v = poli(Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * 0.25, Math.sin(i / 24 * TAU) * 0.17]));
    tapa(v); agua(v, 0.3); linea(v, 0.022);
    for (let i = 0; i < 7; i++) punto(Math.cos(i / 6 * TAU) * (i === 6 ? 0 : 0.14), Math.sin(i / 6 * TAU) * (i === 6 ? 0 : 0.085), 0.024);
  });
}

// Hoja lobulada que crece hacia -y
export function hoja(B, x, y, len, ang, lados = 3) {
  const { en, poli, tapa, agua, linea, trazo } = B;
  const contorno = k => { const p = [], n = 13 * lados; for (let i = 0; i <= n; i++) { const t = i / n; p.push([-0.3 * k * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) * (0.72 + 0.38 * Math.abs(Math.sin(t * Math.PI * lados))), -t * (0.06 + 0.94 * k) - (1 - k) * 0.06]); } return [...p, ...p.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };
  en(x, y, ang, len, () => {
    const f = poli(contorno(1)); tapa(f); agua(poli(contorno(0.88)), 0.92, [0, 0, 0, -1], 0.42); linea(f, 0.022);
    trazo([[0, 0], [0.012, -0.5], [0, -0.96]], 0.03, { sale: 0.7 });
    for (let i = 1; i < 6; i++) for (const s of [-1, 1]) trazo([[0, -i * 0.15], [s * 0.1, -i * 0.15 - 0.07], [s * 0.19 * Math.sin(Math.PI * (i * 0.15 + 0.08)), -i * 0.15 - 0.13]], 0.016, { sale: 0.8, tono: 0.9 });
  });
}

// Espiral de tallo
export const zarcillo = (B, x, y, r, a0, giro, w) => { const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = a0 + giro * t * TAU * 1.15, q = r * (1 - t * 0.86); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } B.trazo(p, w, { suave: false, sale: 0.5 }); return p[0]; };

// Cabeza de ruyi (nube de tres lóbulos con volutas), centro en el origen
export function ruyi(B, x, y, s, rot = 0, tono = 0.7) {
  const { en, poli, tapa, agua, linea } = B;
  const c = k => { const p = []; const arco = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; p.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); } }; arco(-0.52, 0.12, 0.34, 1.9, 4.9); arco(0, -0.26, 0.46, 3.6, 5.83); arco(0.52, 0.12, 0.34, -1.75, 1.25); p.push([0.16, 0.24], [0, 0.42], [-0.16, 0.24]); return p; };
  en(x, y, rot, s, () => {
    const f = poli(c(1)); tapa(f); agua(poli(c(0.78)), tono, [0, 0.4, 0, -0.7], tono * 0.25); linea(f, 0.05);
    for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 20; i++) { const a = 1.6 + i / 20 * 7, r = 0.22 * (1 - i / 26); p.push([d * (0.5 + Math.cos(a) * r), 0.12 + Math.sin(a) * r]); } B.trazo(p, 0.05, { suave: false }); }
  });
}
export function nube(B, x, y, s, dir = 1) {
  B.en(x, y, 0, [s * dir, s], () => {
    for (const [dy, l, w] of [[0.22, 2.3, 0.1], [0.36, 1.7, 0.07], [0.1, 1.5, 0.06]]) { const p = [[-0.3, dy], [-l * 0.4, dy + 0.13], [-l * 0.7, dy - 0.06], [-l, dy + 0.05]]; B.trazo(p, w * 2.1, { entra: 0, sale: 0.95, tono: 0.35, agua: true }); B.trazo(p, w * 0.45, { sale: 0.8 }); }
    ruyi(B, 0, 0, 1); ruyi(B, 0.72, 0.22, 0.55, 0.3); ruyi(B, -0.62, 0.3, 0.5, -0.2);
  });
}

// Olas en escama con cresta de espuma y rocas (海水江崖)
export function olas(B, c, h) {
  const { ctx, poli, tapa, agua, linea, trazo, punto, en } = B, n = 26, w = c / n, filas = 8, m = 4;
  const y0 = h * 0.3, paso = (h - y0) / (filas - 1.4);
  const crestas = () => {
  for (let i = -1; i <= m * 2; i++) { // crestas que rompen a los lados de cada roca
    const s = i % 2 ? 1 : -1, x = (i + 0.5) * c / (m * 2) + s * 0.02;
    en(x, h * 0.36, 0, [s * 0.36, 0.36], () => {
      const p = poli([[-1.1, 0.75], [-0.75, 0.2], [-0.25, -0.25], [0.3, -0.42], [0.72, -0.2], [0.8, 0.14], [0.55, 0.32], [0.35, 0.18], [0.2, 0.34], [0.35, 0.75]]);
      tapa(p); agua(p, 0.75, [0, 0.8, 0, -0.4], 0.06);
      for (let k = 0; k < 5; k++) trazo([[-1.1 + k * 0.24, 0.75], [-0.62 + k * 0.19, 0.22 + k * 0.02], [-0.12 + k * 0.13, -0.12 + k * 0.07], [0.38, -0.24 + k * 0.08], [0.66, -0.02 + k * 0.045]], 0.035);
      for (let k = 0; k < 8; k++) { const t = k / 7, X = -0.5 + t * 1.28, Y = -0.1 - Math.sin(t * 2.6 + 0.2) * 0.36; const q = new Path2D(); q.arc(X, Y, 0.105, 0, TAU); tapa(q); linea(q, 0.03); punto(X, Y, 0.022, 0.7); }
      punto(0.95, -0.42, 0.045); punto(1.1, -0.16, 0.03); punto(0.62, -0.68, 0.03);
    });
  }
  };
  for (let f = 0; f < filas; f++) { if (f === 2) crestas(); for (let i = -1; i <= n; i++) {
    const x = (i + (f % 2) / 2 + 0.5) * w, y = y0 + f * paso + w * 0.42, d = new Path2D(); d.ellipse(x, y, w * 0.54, w * 0.56, 0, Math.PI, TAU); d.closePath();
    tapa(d); agua(d, 0.62, [x, y - w * 0.56, x, y], 0.04);
    for (let k = 0; k < 5; k++) { const e = new Path2D(); e.ellipse(x, y, w * (0.54 - k * 0.1), w * (0.56 - k * 0.1), 0, Math.PI, TAU); linea(e, k ? 0.0085 : 0.015, k ? 0.75 : 0.95); }
  } }
  for (let i = -1; i <= m; i++) {
    const x = (i + 0.5) * c / m;
    for (const [dx, a, r] of [[-0.24, 0.72, 0.1], [0.25, 0.62, 0.1], [-0.11, 0.86, 0.09], [0.13, 0.8, 0.09], [0, 1, 0.1]]) { // roca de cinco picos
      const H = h * 0.93 * a, X = x + dx, izq = [], der = [];
      for (let k = 0; k <= 6; k++) { const t = k / 6, q = r * (0.25 + 1.05 * Math.pow(t, 0.7)) * (k % 2 ? 0.86 : 1.06); izq.push([X - q, h - H + H * t]); der.unshift([X + q, h - H + H * t]); }
      const p = poli([[X, h - H - 0.05], ...izq, ...der]); tapa(p); agua(p, 1, [X - r, 0, X + r, 0], 0.16); linea(p, 0.014);
      for (let k = 1; k < 6; k++) trazo([[X - r * 0.1, h - H + H * k / 6 - 0.04], [X + r * 0.35, h - H + H * k / 6], [X + r * 0.7, h - H + H * k / 6 + 0.1]], 0.012);
    }
  }
  ctx.globalCompositeOperation = 'lighter';
}

// Relleno del roleo: ramitas con hojas, botón y zarcillo en los huecos.
// `ocupado` son círculos [x, y, r] que se respetan; `c` es el periodo, así
// que lo que cruza la orilla se repite del otro lado.
export function relleno(B, c, h, ocupado, { n = 60, sep = 0.3, s = 0.3 } = {}) {
  const { rnd, trazo, poli, tapa, agua, linea, punto } = B, puestos = [];
  for (let k = 0; k < n * 40 && puestos.length < n; k++) {
    const x = rnd() * c, y = h * (0.06 + rnd() * 0.88), d = (a, b) => { const q = Math.abs(a - b) % c; return Math.min(q, c - q); };
    if (ocupado.some(([X, Y, r]) => Math.hypot(d(x, X), y - Y) < r) || puestos.some(p => Math.hypot(d(x, p[0]), y - p[1]) < sep)) continue;
    puestos.push([x, y, rnd() * TAU, rnd() < 0.5 ? 1 : -1, rnd()]);
  }
  for (const [x, y, a, g, q] of puestos) for (const o of [-c, 0, c]) if (x + o > -0.6 && x + o < c + 0.6) B.en(x + o, y, a, [s * g, s], () => {
    trazo([[-0.75, 0.35], [-0.3, 0.12], [0.1, 0.1], [0.42, -0.12]], 0.075, { entra: 0.5, sale: 0.6 });
    zarcillo(B, 0.02, -0.28, 0.24, 1.3, -1, 0.05); zarcillo(B, -0.42, 0.42, 0.18, -1.6, 1, 0.045);
    hoja(B, -0.32, 0.12, 0.62, -0.5, 2); hoja(B, 0.08, 0.1, 0.62, 2.3, 2);
    if (q < 0.55) { const b = poli([[0.42, -0.1], [0.36, -0.3], [0.52, -0.52], [0.68, -0.34], [0.6, -0.14]]); tapa(b); agua(b, 0.9, [0.42, -0.1, 0.55, -0.5], 0.1); linea(b, 0.04); trazo([[0.48, -0.14], [0.5, -0.32], [0.52, -0.46]], 0.03); } else { hoja(B, 0.4, -0.1, 0.5, 0.7, 2); punto(0.62, 0.12, 0.045); punto(0.74, 0.02, 0.03); }
  });
}
