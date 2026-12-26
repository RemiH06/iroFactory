// balam · los muros: papel con sus fibras, campos pintados con la brocha medio seca, la tira de
// los días, las cenefas y la tarima de la lucha. Se pintan una sola vez por tamaño, en un
// lienzo 2D, con el mismo pincel de las figuras. Todo va en pixeles de la página, salvo lo que
// dice «en unidades»: eso se dibuja dentro de `en(P, x, y, u, fn)` y mide como las figuras.
import { pintor, curva, ovalo, mez, ruido, loc } from './pincel.js';
import { G, grupo, linea, puntos, cuenta, disco, pluma, colgante, voluta, nudo } from './arreos.js';
import { mas, maya } from './calendario.js';

export const PIGMENTO = {
  dia: { tinta: ['#2b2624', '#544b46'], halo: ['#efe6d2', '#efe6d2'], estuco: ['#e3d6ba', '#cdbb99'], papel: ['#e8dcc4', '#d9bfa8'], hueso: ['#f0e7d3', '#dccab0'], rojo: ['#96332a', '#b05546'], rojoh: ['#74271d', '#8b3a2d'], ocre: ['#cb8f42', '#dfb271'], azul: ['#468b9b', '#7fb2b7'], azulh: ['#2b6172', '#437d8b'], verde: ['#86a594', '#adc0ae'], negro: ['#38322f', '#665c56'] },
  noche: { tinta: ['#1a1514', '#3b322d'], halo: ['#dccba2', '#dccba2'], estuco: ['#bfae8b', '#a8946f'], papel: ['#cdbb98', '#b89c7e'], hueso: ['#d9cbab', '#bfab87'], rojo: ['#77281e', '#8f3f31'], rojoh: ['#511a12', '#67281d'], ocre: ['#ad772f', '#c2924f'], azul: ['#235a68', '#3d7985'], azulh: ['#153f4b', '#25596a'], verde: ['#5f7d6d', '#7d9685'], negro: ['#231e1d', '#463e39'] },
};
export const TONO = { dia: [1, 1, 1], noche: [.93, .9, .86] };
// lo que tapa la tira de navegación, a la derecha
export const orilla = () => parseFloat(getComputedStyle(document.body).getPropertyValue('--orilla')) || 0;
export function lienzo(l, w, h, dpr, modo) { l.width = Math.round(w * dpr); l.height = Math.round(h * dpr); const x = l.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return pintor(x, PIGMENTO[modo]); }
export const en = (P, x, y, u, fn) => { P.x.save(); P.x.translate(x, y); P.x.scale(u, u); fn(P.x); P.x.restore(); };
// azar con semilla: el mismo muro sale siempre igual
const dado = s => { let a = (s * 7919 + 17) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pasada = (x, a, b, l, g, c, t = 0) => { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b + t); x.stroke(); };

/* ── papel y pintura ── */
// fibras a lo ancho y manchas de roce
export function papel(P, x0, y0, w, h, { s = 1, pig = 'estuco' } = {}) {
  const { x } = P, d = dado(s); x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.fillStyle = P.col(pig, 0); x.fillRect(x0, y0, w, h);
  for (let i = 0, n = Math.min(2600, w * h / 90); i < n; i++) { const k = d(); pasada(x, x0 + d() * w - 20, y0 + d() * h, 8 + d() * 60, .5 + d() * 1.1, k < .5 ? P.col(pig, 1, .28) : k < .8 ? P.col('halo', 0, .4) : P.col('rojo', 1, .07), d() - .5); } x.restore();
}
// lo que se despinta: rayitas de papel juntas, tendidas a lo ancho
function gasta(P, d, cx, cy, sx, sy, n) { const { x } = P, g = () => (d() + d() + d() - 1.5) / 1.5; for (let i = 0; i < n; i++) { const u = g(), v = g(), l = (3 + sx * .55 * d()) * (1 - Math.abs(u) * .6); pasada(x, cx + u * sx - l / 2, cy + v * sy, l, .5 + 2 * d() * d(), P.col(d() < .7 ? 'estuco' : 'halo', 0, .35 + .6 * d()), d() - .5); } }
// el campo: pintura corrida a lo ancho. `libre` son cajas [x, y, w, h] donde va letra y no se despinta
export function campo(P, W, H, pig, { s = 1, cae = 1, libre = [], y0 = 0 } = {}) {
  const { x } = P, d = dado(s), A = H - y0, cabe = (a, b, r) => !libre.some(([X, Y, w, h]) => a > X - r && a < X + w + r && b > Y - 14 && b < Y + h + 14); x.save(); x.beginPath(); x.rect(0, y0, W, A); x.clip(); x.lineCap = 'butt'; x.fillStyle = P.col(pig, 0); x.fillRect(0, y0, W, A);
  for (let i = 0, n = W * A / 1300; i < n; i++) { const k = i % 4, l = 30 + 260 * d() ** 2, c = k === 0 ? P.col(pig, 1, .1 + .1 * d()) : k === 1 ? P.col('tinta', 0, .05) : k === 2 ? P.col(pig, 1, .16) : P.col('negro', 0, .045); pasada(x, d() * (W + 200) - 200, y0 + d() * A, l, .7 + 10 * d() ** 3, c, (d() - .5) * 2.4); }
  for (let i = 0, n = cae * W * A / 30000; i < n; i++) { const g = d() < .2, a = d() * W, b = y0 + d() * A, sx = 12 + (g ? 130 : 46) * d(), sy = 2 + (g ? 13 : 5) * d(), m = (g ? 80 : 22) * (.4 + d()); if (cabe(a, b, sx)) gasta(P, d, a, b, sx, sy, m); else for (let j = 0; j < m; j++) { d(); } }
  for (let i = 0; i < W * A / 1500; i++) { const a = d() * W, b = y0 + d() * A, r = .4 + d() * .9; x.fillStyle = d() < .4 && cabe(a, b, 4) ? P.col('halo', 0, .5) : P.col('tinta', 0, .22); x.fillRect(a, b, r * 1.6, r); }
  x.restore();
}
// el mismo barrido encima de un campo que ya está pintado (el del cartel); `u` es la escala
export const desgaste = (P, W, H, tono, { s = 1, u = 1, desde = .3 } = {}) => en(P, 0, 0, u, x => { const w = W / u, h = H / u, d = dado(s); x.lineCap = 'butt'; for (let i = 0; i < w * h / 900; i++) pasada(x, d() * (w + 200) - 200, d() * h, 30 + 240 * d() ** 2, .7 + 9 * d() ** 3, i % 3 ? P.col(tono, 0, .22) : P.col('halo', 0, .07), (d() - .5) * 2.4); for (let i = 0; i < w * h / 22000; i++) { const g = d() < .25; gasta(P, d, d() * w, h * (desde + (1 - desde) * d()), 12 + (g ? 120 : 44) * d(), 2 + (g ? 12 : 5) * d(), (g ? 80 : 22) * (.4 + d())); } });
// la pintura no acaba en regla: a lo largo de y se mete y se queda corta
export function borde(P, x0, x1, y, pig, { s = 1, alto = 5, arriba = false } = {}) { const { x } = P, d = dado(s), m = arriba ? -1 : 1; x.lineCap = 'butt'; for (let a = x0 - 20; a < x1; a += 5 + d() * 9) { const e = d() ** 1.7 * alto; pasada(x, a, y + m * e * .5, 14 + d() * 60, Math.max(1, e), P.col(pig, 0, .75 + .25 * d()), (d() - .5) * 1.5); if (d() < .3) pasada(x, a, y + m * (e + 2 + d() * alto), 8 + d() * 40, .6 + d(), P.col(pig, 0, .7)); } }
// una franja pintada a mano: orilla que tiembla, barrido y tinta opcional
const caja = (x, y, w, h, t = 1.2, s = 0) => { const P = [], n = (a, b, k) => { const m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 26)); for (let i = 0; i < m; i++) { const p = mez(a, b, i / m), q = s + k * 40 + i * .9; P.push(k % 2 ? [p[0] + ruido(q) * t, p[1]] : [p[0], p[1] + ruido(q) * t]); } }; n([x, y], [x + w, y], 0); n([x + w, y], [x + w, y + h], 1); n([x + w, y + h], [x, y + h], 2); n([x, y + h], [x, y], 3); return P; };
export const franja = (P, x, y, w, h, pig, s = 0, g = 0) => {
  const c = caja(x, y, w, h, Math.min(2, h * .1), s), d = dado(s + 3), X = P.x; P.plano(c, pig); X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.lineCap = 'butt';
  for (let i = 0, n = Math.min(900, w * h / 260); i < n; i++) { const k = d(); pasada(X, x + d() * w - 20, y + d() * h, 10 + d() * 90, .5 + d() * d() * 5, k < .55 ? P.col(pig, 1, .18) : k < .84 ? P.col('tinta', 0, .06) : P.col('halo', 0, .16 + .4 * d()), d() - .5); } X.restore();
  if (g) { P.tinta(c.slice(0, Math.round(c.length / 2) - 1).filter(p => p[1] < y + h / 2), { g, s }); P.tinta(c.filter(p => p[1] > y + h / 2).reverse(), { g, s: s + 1 }); }
};

/* ── cenefas ── */
// los días que corren hacia la fiesta: cada signo con su número rojo de pie, como en los
// almanaques del códice; el último, sobre ocre, es el de la fiesta. I = { signos, num }
const rojos = new Map(); const enRojo = (im, c) => { if (!rojos.has(c)) { const l = document.createElement('canvas'); l.width = im.width; l.height = im.height; const x = l.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, l.width, l.height); rojos.set(c, l); } return rojos.get(c); };
// un día: el número de pie (rayas y puntos, en rojo) y su signo de lado `a`, con el centro en `cy`
function dia(P, X, cy, D, a, { num, signo }, I, i = 0) {
  const { x } = P, R = enRojo(I.num, P.col('rojo', 0)), p = num % 5, b = Math.floor(num / 5), L = D * 4.3, c = (signo - 1) % 5, r = Math.floor((signo - 1) / 5), q = X - b * D * .82;
  for (let j = 0; j < b; j++) { const k = (i * 3 + j) % 8; x.save(); x.translate(q + j * D * .84, cy + L / 2); x.rotate(-Math.PI / 2); x.drawImage(R, k % 2 * 576, 96 + (k >> 1) * 96, 576, 81, 0, 0, L, D * .84); x.restore(); }
  for (let j = 0; j < p; j++) { const k = (i * 5 + j * 7) % 12; x.drawImage(R, k * 96, 0, 96, 96, q - D * 1.02, cy + (j - (p - 1) / 2) * (p > 1 ? L / Math.max(3.4, p) : 0) - D / 2, D, D); } x.drawImage(I.signos, c * 256, r * 256, 256, 256, X, cy - a / 2, a, a);
}
export function dias(P, x1, h, fecha, I) {
  papel(P, 0, 0, x1 + 200, h, { s: 5 }); if (!I || !fecha) return; const paso = h * 1.34;
  for (let i = 0, n = Math.ceil(x1 / paso) + 1; i < n; i++) { const X = x1 - (i + 1) * paso + h * .1; if (!i) franja(P, X - h * .16, h * .03, paso + h * .3, h * .94, 'ocre', 4); dia(P, X + h * .3, h * .5, h * .17, h * .84, maya(mas(fecha, -i)), I, i); }
}
// la greca escalonada de las fachadas del Puuc, pintada a pulso
export function greca(P, x0, x1, y, h, [fondo, figura, otra] = ['azul', 'papel', 'ocre']) {
  franja(P, x0, y, x1 - x0, h, 'rojoh', 1); franja(P, x0, y + h * .12, x1 - x0, h * .76, fondo, 3, 1.1); const a = h * .7, d = dado(9); let X = x0 - a;
  for (let i = 0; X < x1; i++) { const w = a * (1.95 + .3 * d()), Y = y + h * (.14 + .02 * d()), e = a / 6, k = w / (a * 2.1), q = d() < .5 ? otra : figura, f = p => p.map(([u, v], j) => [X + u * e * k + ruido(i * 3.3 + j) * e * .16, Y + v * e + ruido(i * 5.1 + j * 1.7) * e * .16, 1]); const c = curva(f([[0, 6], [0, 5], [1, 5], [1, 4], [2, 4], [2, 3], [3, 3], [3, 2], [4, 2], [4, 1], [5, 1], [5, 0], [11, 0], [11, 4.6], [6.4, 4.6], [6.4, 2], [9.4, 2], [9.4, 3.2], [7.8, 3.2], [7.8, 3.6], [10, 3.6], [10, 1], [6, 1], [6, 6]]), true, 3); P.agua(c, q, { orilla: 0 }); P.tinta(c, { g: Math.max(.9, h * .034), cerrada: true, s: i }); X += w; }
}
// una hilera de plumas de la lámina 60 bajo la cenefa: largas y cortas, algunas faltan
export function flecos(P, x0, x1, y, h, pigs = ['verde', 'papel', 'rojo', 'papel']) { const u = h / 11, d = dado(4), f = (p, c) => curva(p, !!c, .5); en(P, x0, y, u, () => { for (let a = 0, i = 0; a < (x1 - x0) / u; a += 3.2 + d() * .8, i++) { if (d() < .05) continue; pluma(P, f, [a, -1], Math.PI / 2 + (d() - .5) * .16, 9.4 + d() * 3, 1.75, pigs[i % pigs.length], i); } }); }
// un escalón, con su canto claro
export const escalon = (P, W, y, h, pig, s) => { franja(P, -4, y, W + 8, h, pig, s); franja(P, -4, y, W + 8, Math.max(4, h * .13), 'papel', s + 2); const L = k => Array.from({ length: Math.ceil(W / 60) + 2 }, (_, i) => [i * 60 - 20, y + k + ruido(i * 1.3 + s + k) * 1.4]); P.tinta(curva(L(0), false, 9), { g: 2, s }); P.tinta(curva(L(Math.max(4, h * .13)), false, 9), { g: 1.2, s: s + 1 }); };

/* ── en unidades ── */
// el brasero de copal, con el humo en ganchos
export function brasero(P) {
  for (const [q, g, pig, s] of [['0,-19 3,-30 -2,-42 3,-54 10,-57 12,-50 7,-48', 2.2, 'azul', 1], ['-4,-19 -8,-27 -5,-35 -10,-43 -16,-42 -15,-36', 1.7, 'papel', 2], ['4,-19 9,-26 7,-33 12,-38 16,-34', 1.4, 'papel', 3]]) voluta(P, curva(q.split(' ').map(p => p.split(',').map(Number)), false, .6), g, pig, s);
  const c = curva([[-8, 0, 1], [-5.8, -4], [-3.2, -9.6], [-6.4, -14.6], [-9.6, -18.6, 1], [9.8, -19, 1], [6.4, -14.6], [3.4, -9.8], [5.8, -4], [8.4, 0, 1]], true, .7); grupo(P, [[c, 'papel', () => { P.agua(caja(-12, -20, 24, 4.4, .3, 1), 'rojo', { orilla: 0 }); P.agua(caja(-12, -3.4, 24, 5, .3, 3), 'ocre', { orilla: 0 }); }]], G, 2); linea(P, [[-9, -15.4], [0, -14.9], [9, -15.5]], .5, 1); linea(P, [[-7, -3.6], [0, -3.2], [7, -3.6]], .5, 2); const o = [.2, -12]; P.tinta(ovalo(o, 1.5), { g: .55, cerrada: true, s: 1 }); P.punto(o, .5); for (const x of [-3.6, 3.8]) P.punto([x, -13], .5, 'tinta', x);
}
// el estandarte: vara con nudos, puntas en trapecio y su remate de plumas
export function estandarte(P) {
  const f = (p, c) => curva(p, !!c, .6); for (const [i, a] of [-2.2, -1.85, -1.5, -1.15].entries()) pluma(P, f, [0, -70], a, 13 + (i % 2) * 2, 2.3, ['azul', 'rojo', 'ocre', 'azul'][i], i);
  P.tinta([[-.6, 0], [.4, -24], [-.4, -48], [.2, -71]], { g: 3.3, s: 2, ini: .1, fin: .1 }); P.tinta([[-.6, 0], [.4, -24], [-.4, -48], [.2, -71]], { g: 2.1, s: 2, c: 'ocre', ini: .1, fin: .1 }); for (let y = -6; y > -66; y -= 7.4) linea(P, [[-1.2, y], [1.2, y - .8]], .5, y);
  for (const [y, a, l, w, s] of [[-62, .38, 19, 5, 1], [-58, 2.62, 16, 4.4, 2], [-42, .55, 15, 4.2, 3], [-38, 2.5, 18, 4.8, 4]]) colgante(P, loc([0, y], a), l, w, s % 2 ? ['rojo', 'ocre', 'azul'] : ['azul', 'rojo', 'ocre'], s); nudo(P, loc([0, -61], 0), 3.4, 'rojo', 2); nudo(P, loc([0, -40.6], .2), 3, 'azul', 5);
}
// una cuerda torcida: cuelga, y las vueltas no miden lo mismo
export function cuerda(P, a, b, g, cae = 0, s = 0) {
  const c = curva(Array.from({ length: 13 }, (_, i) => { const u = i / 12, p = mez(a, b, u); return [p[0], p[1] + Math.sin(u * Math.PI) * cae + ruido(i * 1.1 + s) * .35]; }), false, .7); P.tinta(c, { g: g + G * 1.7, ini: .05, fin: .05, tiembla: .5, s }); P.tinta(c, { g, c: 'papel', ini: .05, fin: .05, tiembla: .5, s });
  for (let i = 2, k = 0; i < c.length - 3; k++) { const p = c[i]; linea(P, [[p[0] - g * .55, p[1] + g * .46], [p[0] + g * .1, p[1] + g * .06], [p[0] + g * .5, p[1] - g * .5]], .4, k + s); i += 3 + Math.round(1.4 + 1.4 * ruido(k * 1.9 + s)); }
}
// el poste de cada esquina: el de los técnicos lleva plumas; el de los rudos, ojos de muerto
export function poste(P, x, bando) {
  const tec = bando === 'tecnico', f = (p, c) => curva(p, !!c, .6), e = tec ? .8 : -1.1, X = y => x + e * (y / -54), c = curva([[X(0) - 3, 1, 1], [X(-20) - 2.6, -20], [X(-52) - 2.8, -52, 1], [X(-52) + 2.7, -52.4, 1], [X(-26) + 2.5, -26], [X(0) + 3.1, 1, 1]], true, .8);
  if (tec) for (const [i, a] of [-2.05, -1.6, -1.1].entries()) pluma(P, f, [X(-54), -54], a, 12 + (i === 1 ? 2.6 : 0), 2.2, ['rojo', 'ocre', 'rojo'][i], i); else voluta(P, curva([[X(-53), -53], [x - 3, -60], [x + 2, -66], [x + 8, -65], [x + 8, -60], [x + 4.6, -60.6]], false, .6), 1.8, 'rojo', 2);
  grupo(P, [[c, tec ? 'papel' : 'negro', () => { if (tec) for (const [y, h, p] of [[-49, 5, 'azul'], [-39, 3, 'rojo'], [-30, 6.4, 'azul'], [-17, 3.4, 'ocre'], [-9, 5.6, 'azul']]) { const b = caja(x - 6, y, 12, h, .3, y); P.agua(b, p, { orilla: 0 }); linea(P, [[x - 5, y], [x + 5, y + .3]], .45, y); linea(P, [[x - 5, y + h], [x + 5, y + h - .2]], .45, y + 1); } else for (const y of [-43, -29.6, -14.4, -4]) { const o = [X(y) + .1, y]; P.agua(ovalo(o, 2, 2.1), 'hueso', { orilla: 0 }); P.agua(ovalo(o, 1.15), 'rojo', { orilla: 0 }); P.punto(o, .5); } }]], G, x);
  const t = curva([[-4.6, -51], [-4.2, -54.8], [0, -56], [4.4, -55], [4.8, -51.2], [0, -50]].map(([a, b]) => [X(b) + a, b]), true, .6); grupo(P, [[t, tec ? 'ocre' : 'papel']], G, 3); if (tec) disco(P, [X(-53), -53.2], 1.7, ['azul', 'papel'], 1); else for (const a of [-2.4, 0, 2.4]) linea(P, [[X(-53) + a, -55], [X(-53) + a, -51]], .42, a);
}
// la tarima de la lámina 60: un cajón de papel con el animal echado y su bloque de glifos. A la
// derecha, el día de la fiesta, la escalera y una charola con las ofrendas de las láminas 25 a 28. I = { tarima, cosas }
export function tarima(P, I, fecha, { medio = 172, alto = 34 } = {}) {
  const { x } = P, m = medio, L = (a, b, y, g, s) => { const n = Math.max(3, Math.ceil((b - a) / 16)); P.tinta(curva(Array.from({ length: n + 1 }, (_, i) => [a + (b - a) * i / n, y + ruido(i * 1.7 + s) * .5]), false, 1), { g, s, ini: .6, fin: 1.4 }); }, V = (X, a, b, g, s, c) => P.tinta([[X, a], [X + .3 * ruido(s), (a + b) / 2], [X - .2, b]], { g, s, c, ini: .3, fin: .5 });
  x.save(); x.scale(.25, .25); papel(P, -m * 4, 0, m * 8, alto * 4, { s: 8, pig: 'papel' }); x.restore(); P.agua(caja(66, 3, m - 66, alto, .4, 5), 'ocre', { orilla: 0 }); P.agua(caja(-m - 1, alto - 3, m * 2 + 2, 6, .4, 7), 'rojo', { orilla: 0 });
  if (I) { x.globalAlpha = .94; x.drawImage(I.tarima, 0, 0, 876, 294, -m + 5, 6, 74, 24.8); x.drawImage(I.tarima, 900, 0, 328, 269, -m + 88, 6, 28.4, 23.3); [[0, 1], [3, 0], [2, 1], [1, 1]].forEach(([c, r], i) => x.drawImage(I.cosas, c * 400, r * 400, 400, 400, 71 + i * 25, 5 + (i % 2) * 1.2, 24, 24)); if (fecha) dia(P, -34, 18, 4.6, 24, maya(fecha), I, 2); x.globalAlpha = 1; }
  // la escalera, corrida del centro
  const e = 16, h = [0, 7, 14.4, 21.4, 28.6, alto + 2]; for (let i = 0; i < 5; i++) { P.agua(caja(18 - i * 1.3, h[i] + .4, e * 2 + i * 2.6, h[i + 1] - h[i], .3, i), i % 2 ? 'hueso' : 'papel', { orilla: 0 }); L(18 - i * 1.3, 18 + e * 2 + i * 1.3, h[i] + .5, .75, i * 3 + 1); } for (const [a, b] of [[17, 11], [50.5, 57]]) { const c = [[a - 1.6, 0], [a + 1.6, 0], [b + 1.8, alto + 2], [b - 1.8, alto + 2]].map(p => [...p, 1]); grupo(P, [[curva(c, true, .8), 'rojo']], G, a); }
  V(-m + 122, 3, alto - 2, 1.5, 3, 'rojo'); V(64.6, 3, alto - 2, 1.5, 4, 'rojo'); L(-m - 2, m + 2, .2, 1.5, 2); L(-m + 1, 10, 3.4, .8, 5); L(62, m - 6, 3, .8, 6); V(-m - 1, 0, alto, 1.2, 1); V(m + 1.2, -.4, alto, 1.5, 2); V(m - 1.4, 3, alto - 6, .7, 6); L(-m, m, alto - 2.6, .8, 9);
}
