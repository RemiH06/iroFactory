// Pinta un iris fibra por fibra y lo deja en tres grises: tinta (rojo), fibra (verde) y tono (azul). El color lo pone quien lo usa.
// Solo corre al hornear (assets/data/extract/hornear-iris.mjs). Referencia: los iris grabados de Soemmerring y Demours, 1804 a 1818.
import { azar, ruido, sua, mez, TAU } from './malla.js';
import { IRIS, PUPILA, ANCHO_IRIS } from './iris-tipos.js';

const vuelta = a => a - TAU * Math.round(a / TAU), lienzo = N => { const c = document.createElement('canvas'); c.width = c.height = N; return c.getContext('2d', { willReadFrequently: true }); };

export function pinta(id, N) {
  const T = IRIS[id], r = azar(T.s), R = N / 2 * ANCHO_IRIS, K = N / 1024, z = T.s * 3.7;
  const [I, L, B] = [lienzo(N), lienzo(N), lienzo(N)]; for (const g of [I, L, B]) { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.translate(N / 2, N / 2); g.lineCap = g.lineJoin = 'round'; }
  const gris = (v, a = 1) => `rgba(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)},${a})`;
  // Ruido que cierra al dar la vuelta.
  const giro = (a, k, w = 0) => ruido(Math.cos(a) * k + z, Math.sin(a) * k + z * .3, w);
  const cole = a => T.col + T.pic * (giro(a, 3.2) * .9 + giro(a, 8.5, 4) * .8);

  // Criptas: huecos en forma de hoja. Las fibras las rodean, no las cruzan.
  const C = []; for (const [n, rc, dr] of [[T.cri[0], T.col + .13, .085], [T.cri[1], .81, .055]]) for (let i = 0; i < n; i++) { const g = .35 + .65 * r() ** 1.6; C.push({ a: (i + .1 + r() * .8) / n * TAU, p: rc + (r() - .5) * .11, da: (.030 + .085 * g) * (rc < .7 ? 1 : .55), dp: dr * (.55 + 1.0 * g), g, la: (r() - .5) * .5 }); }
  const rodea = (a, p) => { for (const c of C) { const u = (p - c.p) / (c.dp * 1.35); if (Math.abs(u) >= 1) continue; const w = c.da * (1 - u * u) * 1.12, d = vuelta(a - c.a), m = w * 3.4; if (Math.abs(d) < m) a = c.a + Math.sign(d || 1) * (w + Math.abs(d) * (1 - w / m)); } return a; };
  const curso = (a, p) => { const fu = sua(T.col - .04, T.col + .22, p); return rodea(a + T.on * fu * (giro(a, 2.6, p * 2.4) * .75 + giro(a, 7, p * 4.2 + 9) * .38), p); };
  const xy = (a, p) => [Math.cos(a) * p * R, Math.sin(a) * p * R];

  // Tono: claro a media anchura, hondo en la orilla y junto a la pupila, con manchas por sectores.
  { const im = B.getImageData(0, 0, N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5 - N / 2) / R, y = (j + .5 - N / 2) / R, p = Math.hypot(x, y); if (p > 1.05) continue; const a = Math.atan2(y, x), co = cole(a), se = giro(a, 1.7, p * 1.2), fi = giro(a, 5.5, p * 2 + 3);
      let v = .60 + .30 * se + .16 * fi + .10 * Math.exp(-(((p - co - .10) / .16) ** 2)) - .20 * Math.exp(-(((p - co - .015) / .035) ** 2)); v -= T.lim * .52 * sua(.80, 1.0, p + .02 * fi); v -= .30 * sua(PUPILA + .06, PUPILA - .01, p); v = mez(v, .46 + .10 * se - .12 * sua(.6, 1, p), T.ter * .55); d[(j * N + i) * 4 + 2] = d[(j * N + i) * 4] = d[(j * N + i) * 4 + 1] = Math.max(0, Math.min(1, v)) * 255; } B.putImageData(im, 0, 0); }

  // Un cordón: orilla de tinta a los dos lados y el cuerpo claro encima. Los que van después tapan a los de antes.
  const cordon = (P, w, luz, orilla) => { for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1], u = k / (P.length - 1), g = w * (.35 + .65 * Math.sin(Math.min(1, .12 + u * .92) * Math.PI) ** .7) * K; const li = (c, st, an, op) => { c.globalCompositeOperation = op || 'source-over'; c.strokeStyle = st; c.lineWidth = an; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
      li(I, gris(1, orilla), g + 4.6 * K); li(L, gris(0, .75), g + 4.6 * K); } for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1], u = k / (P.length - 1), g = w * (.35 + .65 * Math.sin(Math.min(1, .12 + u * .92) * Math.PI) ** .7) * K; for (const [c, st] of [[I, gris(0, .95)], [L, gris(luz, .95)]]) { c.strokeStyle = st; c.lineWidth = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } } };
  const fibra = (a, p0, p1, w, luz, orilla, abre = 0) => { const n = Math.ceil((p1 - p0) / .016), P = []; for (let k = 0; k <= n; k++) { const p = mez(p0, p1, k / n); P.push(xy(curso(a + abre * (k / n) ** 1.3, p), p)); } cordon(P, w, luz, orilla); };

  // Fondo de fibras finas, y luego los cordones: del collarete a la orilla, algunos con ramas.
  const vis = 1 - T.ter * .72; for (let i = 0; i < T.fib * 2.2; i++) { const a = r() * TAU, p0 = T.col - .02 + r() * .22; fibra(a, p0, Math.min(.985, p0 + .18 + r() * .34), 2.2 + r() * 2.4, (.24 + r() * .26) * vis, .20 * vis); }
  const orden = Array.from({ length: T.fib }, (_, i) => (i + (r() - .5) * .7) / T.fib * TAU).sort(() => r() - .5);
  for (const a of orden) { const g = (5.2 + r() * 6.4) * T.gr, l = (.50 + r() * .42) * vis, p1 = r() < .62 ? .985 : .72 + r() * .2; fibra(a, cole(a) - .015, p1, g, l, .62 * vis); if (r() < T.ram) for (const s of r() < .4 ? [1, -1] : [r() < .5 ? 1 : -1]) fibra(a, mez(T.col, .75, r()), Math.min(.985, .82 + r() * .17), g * .62, l * .92, .55 * vis, s * (.07 + r() * .12)); }
  // Zona de la pupila: fibras cortas y derechas.
  const n1 = Math.round(T.fib * 1.25); for (let i = 0; i < n1; i++) { const a = (i + (r() - .5) * .6) / n1 * TAU; fibra(a, PUPILA - .02, cole(a) + .012 * (r() - .3), (3.4 + r() * 3) * (.75 + T.gr * .25), (.36 + r() * .34) * vis, .50 * vis); }
  // El collarete: arcos que amarran unas fibras con otras.
  const nc = Math.round(26 + T.fib * .16); for (let i = 0; i < nc; i++) { const a0 = (i + (r() - .5) * .5) / nc * TAU, an = TAU / nc * (.95 + r() * .7), P = []; for (let k = 0; k <= 12; k++) { const u = k / 12, a = a0 + an * u; P.push(xy(a, cole(a) + .030 * Math.sin(u * Math.PI) * (r() * .1 + .95))); } cordon(P, (5.4 + r() * 4) * (.6 + .4 * T.gr), (.70 + r() * .22) * mez(1, .62, T.ter), .62 * mez(1, .7, T.ter)); }

  // Criptas: fondo hondo con su rayado.
  for (const c of C) { const hoja = k => { const P = []; for (let i = 0; i <= 32; i++) { const u = i / 16, d = u < 1 ? 1 : -1, v = u < 1 ? u * 2 - 1 : 3 - u * 2; P.push(xy(c.a + c.la * v * c.da + d * c.da * k * (1 - v * v) ** 1.15 * (1 + .25 * d * c.la), c.p + v * c.dp * k)); } return P; }, llena = (g, P, st) => { g.fillStyle = st; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
    const f = mez(1, .6, T.ter) * mez(.55, 1, c.g); for (const [k, q] of [[.92, .16], [.74, .18], [.52, .20]]) { const P = hoja(k); llena(I, P, gris(1, q * f)); llena(L, P, gris(0, .55)); llena(B, P, gris(.22, .24 * f)); }
    I.strokeStyle = gris(1, .8 * f); for (let q = -2; q <= 2; q++) { I.lineWidth = (1.4 + r() * 1.2) * K; I.beginPath(); const l = .55 + r() * .35; for (let i = 0; i <= 8; i++) { const v = (i / 4 - 1) * l, [x, y] = xy(c.a + c.la * v * c.da + q / 2.7 * c.da * .8 * (1 - v * v), c.p + v * c.dp * .85); i ? I.lineTo(x, y) : I.moveTo(x, y); } I.stroke(); } }

  // Surcos: pliegues de la contracción, arcos que se cortan.
  for (let k = 0; k < T.sur; k++) { const p0 = .70 + (k + .5) / Math.max(3, T.sur) * .26; for (let q = 0; q < 8; q++) { const a0 = r() * TAU, an = .22 + r() * .55, dp = (r() - .5) * .05; for (let i = 0; i < 60; i++) { const u = i / 60, a = a0 + an * u, w = Math.sin(u * Math.PI) * 3.2 * K; const [x0, y0] = xy(a, p0 + dp + .030 * giro(a, 5, k)), [x1, y1] = xy(a + an / 60, p0 + dp + .030 * giro(a + an / 60, 5, k)); for (const [g, st] of [[I, gris(1, .55)], [L, gris(0, .6)]]) { g.strokeStyle = st; g.lineWidth = w + .4 * K; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } } } }
  // Terciopelo: el pigmento, a puntos de buril.
  const np = Math.round(T.ter * 15000 + 900); for (let i = 0; i < np; i++) { const a = r() * TAU, p = Math.sqrt(mez(.13, .97, r())), k = r(); if (giro(a, 3, p * 3 + 5) + r() * .9 < .05) continue; const [x, y] = xy(a, p), w = (1.2 + k * 1.8) * K; I.fillStyle = gris(1, .40 + .35 * r()); I.beginPath(); I.arc(x, y, w, 0, TAU); I.fill(); if (k > .72) { L.fillStyle = gris(.8, .45 * T.ter); const [x2, y2] = xy(a + .012, p); L.beginPath(); L.arc(x2, y2, w * .9, 0, TAU); L.fill(); } }
  // La orilla: rayitas que entran desde el limbo, desparejas.
  for (let i = 0; i < 230; i++) { const a = (i + (r() - .5) * .8) / 230 * TAU, l = (.05 + .10 * r() * T.lim) * (.7 + .5 * giro(a, 2)), [x0, y0] = xy(a, .995), [x1, y1] = xy(a + (r() - .5) * .02, .995 - Math.max(.03, l)); I.strokeStyle = gris(1, .55 + .3 * T.lim); I.lineWidth = (1.6 + r() * 2.4) * K; I.beginPath(); I.moveTo(x0, y0); I.lineTo(x1, y1); I.stroke(); }
  for (const [g, st, w, p] of [[I, gris(1, .9), 9, .985], [L, gris(0, 1), 12, .985]]) { g.strokeStyle = st; g.lineWidth = w * K; g.beginPath(); g.arc(0, 0, p * R, 0, TAU); g.stroke(); }
  // El borde de la pupila: un festón de pigmento.
  for (let i = 0; i < 46; i++) { const a = (i + (r() - .5) * .5) / 46 * TAU, [x, y] = xy(a, PUPILA + .004); I.fillStyle = gris(1, .95); I.beginPath(); I.arc(x, y, (5 + r() * 4.5) * K, 0, TAU); I.fill(); L.fillStyle = gris(0, 1); L.beginPath(); L.arc(x, y, 9 * K, 0, TAU); L.fill(); }

  const a = I.getImageData(0, 0, N, N), b = L.getImageData(0, 0, N, N).data, c = B.getImageData(0, 0, N, N).data, d = a.data; for (let k = 0; k < d.length; k += 4) { d[k + 1] = b[k]; d[k + 2] = c[k]; d[k + 3] = 255; } return a;
}

// El mismo iris ya entintado, para los botones: color de la raza, pupila y el reflejo de una ventana.
// Una ventana vista en la curva de la córnea: angosta arriba, con las esquinas suaves.
export const reflejo = (x, y) => { const p = Math.hypot(x, y), a = vuelta(Math.atan2(y, x) + 2.18), u = Math.abs(a) / .25, v = Math.abs(p - .49) / .10; return sua(1.06, .94, (u ** 4 + v ** 4) ** .25); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export function entinta(im, id, color, { raya = false, pupila = .37 } = {}) {
  const N = im.width, T = IRIS[id], t = rgb(color), ce = rgb(T.centro[0]), o = new ImageData(N, N), d = im.data, f = o.data, R = N / 2 * ANCHO_IRIS;
  const lee = (x, y, q) => { const X = Math.min(N - 1.01, Math.max(0, x)), Y = Math.min(N - 1.01, Math.max(0, y)), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = (j * N + i) * 4 + q; return mez(mez(d[k], d[k + 4], u), mez(d[k + N * 4], d[k + N * 4 + 4], u), v) / 255; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5 - N / 2) / R, y = (j + .5 - N / 2) / R, p = Math.hypot(x, y), k = (j * N + i) * 4, al = sua(1.006, .990, p); if (!al) continue;
    const rs = raya ? 1 / Math.hypot(x / (p || 1) / .17, y / (p || 1) / .78) : pupila, q = p < rs ? PUPILA * p / rs : mez(PUPILA, 1, (p - rs) / (1 - rs)), X = N / 2 + x / (p || 1) * q * R, Y = N / 2 + y / (p || 1) * q * R, ti = lee(X, Y, 0), fi = lee(X, Y, 1), to = lee(X, Y, 2);
    const adentro = sua(T.col + .10, T.col - .06, q) * T.centro[1], P = sua(rs + .012, rs - .012, p), v = reflejo(x, y), lu = 1 + .13 * sua(-.2, .9, x * .5 + y * .85) - .20 * sua(-.1, -.9, y), me = t[0] * .3 + t[1] * .59 + t[2] * .11;
    for (let c = 0; c < 3; c++) { let g = mez(mez(t[c], me, .10), ce[c], adentro); g *= (.40 + .95 * to) * lu; g = mez(g, mez(g, 1, .62), fi * .85); g = mez(g, g * .20 + (c === 2 ? .035 : .02), ti * .80); g = mez(g, [.07, .05, .09][c], P); g = mez(g, .975, v); f[k + c] = Math.max(0, Math.min(1, g)) * 255; } f[k + 3] = al * 255; }
  return o;
}
