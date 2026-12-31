// sideral · el espectro: el color de fondo es la luz de la estrella y cada herramienta absorbe siempre las mismas
// líneas, como un elemento. La principal lleva su símbolo; su lugar viene en los datos para que no se encime con las
// de las herramientas que suelen acompañarla.
import { az, el, clamp, smooth, cssVar } from './kit.js';

const { exp, min, max } = Math, DE = 388, ANCHO = 355; // nanómetros
const lineasDe = (x, e) => { const n = 3 + az(x + 'n') * 4 | 0; return Array.from({ length: n }, (_, i) => ({ l: i ? 398 + 330 * az(x + 'λ' + i) : DE + (.03 + .94 * e.x) * ANCHO, h: i ? .30 + .5 * az(x + 'h' + i) : .95, a: .8 + 1.5 * az(x + 'a' + i) })); };
const visible = l => { const g = (m, a, b) => exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2); return [min(1, g(610, 44, 40) + .34 * g(412, 18, 26)), .86 * g(540, 38, 46), .98 * g(452, 28, 26)].map(v => v * (.35 + .65 * smooth(385, 425, l)) * (1 - .8 * smooth(690, 745, l))); };
// El color de la línea principal de un elemento.
export const colorDe = e => `rgb(${visible(DE + (.03 + .94 * e.x) * ANCHO).map(v => Math.round(255 * min(1, .22 + v * 1.15))).join(' ')})`;
export function pintaEspectro(lienzo, pie, { hecho, elementos, T, dia }) {
  const g = lienzo.getContext('2d', { willReadFrequently: true }), W = lienzo.width, H = lienzo.height, y0 = 40, y1 = H - 2; g.clearRect(0, 0, W, H);
  const aX = l => (l - DE) / ANCHO * W, B = l => (l / 550) ** -5 / (exp(1.4388e7 / l / T) - 1), top = max(...[390, 450, 500, 560, 620, 700, 740].map(B)), ls = hecho.flatMap((x, i) => lineasDe(x, elementos[x]).map((o, j) => ({ x: aX(o.l), h: o.h * (i ? .9 : 1), a: o.a * (i ? 1 : 1.5) * (j ? 1 : 1.25) }))), img = g.createImageData(W, 1);
  const rgb = v => { g.fillStyle = v; const h = g.fillStyle; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }, P = rgb(cssVar('--bg')), K = rgb(cssVar('--text'));
  for (let x = 0; x < W; x++) {
    const l = DE + x / W * ANCHO, k = ls.reduce((s, o) => s * (1 - o.h * exp(-(((x - o.x) / o.a / 1.25) ** 2))), 1), b = (B(l) / top) ** .55 * k; let c;
    if (dia) { const D = min(.93, 1.25 * b * (.25 + .75 * exp(-(((l - 440) / 95) ** 2)))) * (.94 + .06 * az('g' + x)); c = P.map((p, i) => p + (K[i] - p) * D); } else c = visible(l).map(v => 255 * min(.97, (v * b * 1.25) ** .8 + .02)); // la placa casi solo ve el azul
    img.data.set([...c, 255], x * 4);
  }
  const f = new OffscreenCanvas(W, 1); f.getContext('2d').putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, W, 1, 0, y0, W, y1 - y0);
  g.font = `28px ${cssVar('--letra')}`; g.textAlign = 'center'; g.strokeStyle = g.fillStyle = cssVar('--text'); g.lineWidth = 1.6;
  for (const x of hecho) { const e = elementos[x], X = aX(DE + (.03 + .94 * e.x) * ANCHO); g.fillText(e.s, clamp(X, 16, W - 16), 24); g.beginPath(); g.moveTo(X, 30); g.lineTo(X, y0); g.stroke(); }
  pie.replaceChildren(...hecho.flatMap(x => [el('span', {}, el('b', { textContent: elementos[x].s }), x), ' ']));
}
