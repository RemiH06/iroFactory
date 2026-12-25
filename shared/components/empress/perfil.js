// ══════════════════════════════════════════════════════
// Perfil del jarrón · un fengweizun (鳳尾尊, «jarrón de cola de fénix»):
// boca de trompeta, cuello angosto, hombro lleno y pie que abre. De aquí
// salen la geometría (torno), las franjas que pinta cobalto.js y las
// alturas a las que se detiene la cámara. Sin dependencias: también corre
// dentro del Worker que pinta.
// ══════════════════════════════════════════════════════
export const ALTO = 10;
export const ANCHO = 44, ALTURA = 17; // el biombo de la sala
// radio y altura, del pie a la boca
const CONTROL = [[1.42, 0], [1.4, 0.25], [1.23, 0.9], [1.2, 1.5], [1.42, 2.6], [1.78, 3.9], [1.98, 5], [1.9, 5.65], [1.55, 6.15], [1.18, 6.5], [1.06, 7.1], [1.08, 7.9], [1.24, 8.8], [1.6, 9.55], [2.02, 9.95], [2.1, 10]];

const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const catmull = (p, per = 12) => {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < per; k++) out.push([cr(a[0], b[0], c[0], d[0], k / per), cr(a[1], b[1], c[1], d[1], k / per)]);
  }
  out.push(p[p.length - 1]);
  return out;
};

// Puntos a la misma distancia sobre la curva: así la coordenada v del torno
// es longitud real y el dibujo no se estira donde el perfil se inclina.
const fino = catmull(CONTROL, 40);
const largo = [0];
for (let i = 1; i < fino.length; i++) largo.push(largo[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]));
export const ARCO = largo[largo.length - 1];
export const puntos = n => Array.from({ length: n + 1 }, (_, k) => {
  const s = ARCO * k / n; let i = 1; while (i < largo.length - 1 && largo[i] < s) i++;
  const t = (s - largo[i - 1]) / (largo[i] - largo[i - 1]);
  return [fino[i - 1][0] + (fino[i][0] - fino[i - 1][0]) * t, fino[i - 1][1] + (fino[i][1] - fino[i - 1][1]) * t];
});
const enY = y => { let i = 1; while (i < fino.length - 1 && fino[i][1] < y) i++; const t = (y - fino[i - 1][1]) / (fino[i][1] - fino[i - 1][1]); return { r: fino[i - 1][0] + (fino[i][0] - fino[i - 1][0]) * t, s: largo[i - 1] + (largo[i] - largo[i - 1]) * t }; };
export const radio = y => enY(y).r;

// Franjas, de la boca al pie. `s0` y `h` son longitud sobre la curva desde
// la boca; `c`, la circunferencia media.
export const FRANJAS = [['greca', 10, 9.72], ['hojas', 9.72, 7.95], ['cuello', 7.95, 6.6], ['anillo', 6.6, 6.32], ['hombro', 6.32, 5.2], ['vientre', 5.2, 2.5], ['mar', 2.5, 1.4], ['petalos', 1.4, 0.32], ['base', 0.32, 0]].map(([id, y0, y1]) => {
  const a = enY(y0), b = enY(y1); let r = 0; for (let i = 0; i <= 8; i++) r += radio(y0 + (y1 - y0) * i / 8) / 9;
  return { id, y0, y1, s0: ARCO - a.s, h: a.s - b.s, c: Math.PI * 2 * r };
});

// El fénix: la caja de su dibujo [x0, y0, x1, y1] y dónde descansan los dos
// (vuelta de 0 a 1 y arco de la boca al pie).
export const AVE = [-3.1, -1.95, 1, 1.5];
const vientre = FRANJAS.find(f => f.id === 'vientre');
export const NIDOS = [0.34, 0.84].map(u => ({ u, v: (vientre.s0 + vientre.h * 0.545) / ARCO }));
