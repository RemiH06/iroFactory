// ══════════════════════════════════════════════════════
// El biombo de la sala · un paisaje de montaña y agua (山水). El monte es un
// relieve pintado a pinceladas (monte.js); aquí van la composición y lo que lo
// habita: arboledas donde ningún árbol se repite, la pagoda y el palacio a
// medio esconder, el lago casi en blanco y un pino viejo en primer plano.
// Línea en R y aguada en G, como el jarrón; el color lo pone sala.js. En
// unidades de la sala, con y hacia abajo. Al centro va poco: lo tapa el jarrón.
//   biombo({ res }) → lienzo ANCHO × ALTURA
//   recortes({ res }) → el ala de la grulla vista desde arriba, silueta en B:
//     del hombro (izquierda) a la punta, con el filo de ataque arriba
// Corre en el horno (assets/data/empress/hornear.mjs), no en la página.
// ══════════════════════════════════════════════════════
import { ALTURA, ANCHO } from './perfil.js';
import { pincel, azar, TAU } from './pincel.js';
import { monte, suave } from './monte.js';

const lienzo = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const caja = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
const via = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };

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

// Mancha de papel limpio con orilla difusa: la niebla que se come el pie de las cosas
function vaho(B, x, y, rx, ry, k = 1) {
  const { ctx } = B; ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.translate(x, y); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.45, `rgba(0,0,0,${k * 0.72})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); ctx.globalCompositeOperation = 'lighter';
}

// Rama que se tuerce y se bifurca. `hoja(x, y, ángulo, nivel)` se llama en las puntas.
function rama(B, x, y, ang, largo, w, nivel, o) {
  const { rnd } = B, pts = [[x, y]], n = 7; let a = ang; const giro = (rnd() - 0.5) * o.tuerce;
  for (let i = 1; i <= n; i++) { a += giro / n + (rnd() - 0.5) * o.tuerce * 0.55; a += (o.sube - a) * o.jala; x += Math.cos(a) * largo / n; y += Math.sin(a) * largo / n; pts.push([x, y]); }
  B.trazo(pts, w, { entra: 0.01, sale: nivel ? 2.2 : 0.8, tono: o.tono });
  if (nivel <= 0) { o.hoja(x, y, a, pts); return; }
  const hijos = 2 + (rnd() < o.denso ? 1 : 0);
  for (let i = 0; i < hijos; i++) { const k = i ? 3 + Math.floor(rnd() * 4) : n, d = (i % 2 ? -1 : 1) * (0.35 + rnd() * 0.75) * (i ? 1 : 0.5); rama(B, ...pts[k], a + d, largo * (0.58 + rnd() * 0.22), w * (i ? 0.5 : 0.66), nivel - 1, o); }
}

// Pino: agujas en abanico (松針), encimadas en capas planas
function agujas(B, x, y, r, tono, n = 17) {
  const { rnd } = B, g = new Path2D(); g.ellipse(x, y - r * 0.18, r * 1.05, r * 0.5, 0, 0, TAU); B.agua(g, tono * 0.3, [0, y - r * 0.7, 0, y + r * 0.3], tono * 0.12);
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.02 + 0.96 * (i + rnd() * 0.7) / n), l = r * (0.78 + rnd() * 0.36); B.trazo([[x, y], [x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.42], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.62]], r * 0.034, { suave: false, entra: 0.2, sale: 0.6, tono: tono * (0.55 + rnd() * 0.3) }); }
}
function pinoViejo(B, x, y, alto, dir, tono) { // tronco con escamas, ramas que caen hacia el agua
  const { rnd, trazo, linea } = B, t = [], n = 22; let a = -Math.PI / 2 + dir * 0.3, X = x, Y = y;
  for (let i = 0; i <= n; i++) { t.push([X, Y]); a += dir * 0.075 * Math.sin(i * 0.62 + 0.4) * 2.1 + (rnd() - 0.5) * 0.12; X += Math.cos(a) * alto / n; Y += Math.sin(a) * alto / n; }
  const g = i => alto * 0.075 * Math.pow(1 - i / (n + 3), 0.8), izq = t.map(([p, q], i) => [p - g(i) / 2, q + (rnd() - 0.5) * 0.05]), der = t.map(([p, q], i) => [p + g(i) / 2, q + (rnd() - 0.5) * 0.05]), cuerpo = B.poli([...izq, ...der.slice().reverse()]);
  // ramas de atrás, luego el tronco, luego las de enfrente
  const brazo = (i, d, largo) => {
    const [bx, by] = t[i], p = [[bx, by]]; let q = d > 0 ? -0.35 : Math.PI + 0.35, u = bx, v = by; const m = 9;
    for (let k = 1; k <= m; k++) { q += (rnd() - 0.5) * 0.55 + d * 0.06; u += Math.cos(q) * largo / m; v += Math.sin(q) * largo / m; p.push([u, v]); }
    trazo(p, g(i) * 0.5, { entra: 0.01, sale: 0.9, tono });
    for (let k = 3; k <= m; k++) for (let c = 0; c < (k % 2 ? 1 : 2); c++) { const r = alto * (0.05 + rnd() * 0.036), ex = p[k][0] + (rnd() - 0.5) * largo * 0.2, ey = p[k][1] - alto * (0.005 + rnd() * 0.05); trazo([p[k], [ex, ey]], g(i) * 0.14, { tono, suave: false }); agujas(B, ex, ey, r, tono * (0.72 + rnd() * 0.28)); }
  };
  brazo(9, -dir, alto * 0.34); brazo(13, dir, alto * 0.36); brazo(17, -dir, alto * 0.24);
  B.tapa(cuerpo); B.agua(cuerpo, tono * 0.6, [x - g(0), 0, x + g(0), 0], tono * 0.2); trazo(izq, 0.05, { tono, suave: false, entra: 0.05 }); trazo(der, 0.075, { tono, suave: false, entra: 0.05 });
  B.ctx.save(); B.ctx.clip(cuerpo); for (let i = 0; i < 130; i++) { const k = rnd() * (n - 2), j = Math.floor(k), [p, q] = t[j], r = g(j) * (0.09 + rnd() * 0.09), e = new Path2D(); e.ellipse(p + (rnd() - 0.5) * g(j), q - rnd() * alto / n, r, r * 1.5, (rnd() - 0.5) * 0.6, 0.4, 5.2); linea(e, 0.014, tono * 0.8); } B.ctx.restore();
  brazo(7, dir, alto * 0.46); brazo(11, -dir, alto * 0.36); brazo(15, dir, alto * 0.32); brazo(19, dir, alto * 0.22); brazo(21, -dir, alto * 0.16);
  for (let k = 0; k < 5; k++) agujas(B, X + (rnd() - 0.5) * alto * 0.12, Y - rnd() * alto * 0.05, alto * 0.06, tono);
}

// Árboles chicos: cuatro maneras de hoja, y ninguno sale igual a otro
const HOJAS = {
  punto: (B, x, y, r, t) => { for (let i = 0; i < 9; i++) B.punto(x + (B.rnd() - 0.5) * r * 2.2, y + (B.rnd() - 0.5) * r * 1.5, r * (0.1 + B.rnd() * 0.13), t * (0.5 + B.rnd() * 0.5)); },
  raya: (B, x, y, r, t) => { for (let i = 0; i < 8; i++) { const a = (B.rnd() - 0.5) * r * 2.1, b = (B.rnd() - 0.6) * r * 1.3; B.trazo([[x + a - r * 0.28, y + b], [x + a + r * 0.28, y + b + r * 0.05]], r * 0.17, { suave: false, tono: t * (0.5 + B.rnd() * 0.5) }); } },
  cae: (B, x, y, r, t) => { for (let i = 0; i < 5; i++) { const a = (B.rnd() - 0.5) * r * 1.6, l = r * (1.1 + B.rnd() * 1.5); B.trazo([[x, y], [x + a * 0.7, y + l * 0.25], [x + a, y + l]], r * 0.08, { tono: t * 0.8, sale: 0.7 }); } },
  pino: (B, x, y, r, t) => agujas(B, x, y, r * 1.05, t, 9)
};
function arbol(B, x, y, alto, tipo, tono) {
  const { rnd } = B, r = alto * 0.17, copa = tipo === 'cae' ? 0.5 : 0.62;
  const m = new Path2D(); m.ellipse(x, y - alto * 0.8, alto * 0.42, alto * 0.36, 0, 0, TAU); if (tipo !== 'pino') B.agua(m, tono * 0.16, [0, y - alto * 1.2, 0, y - alto * 0.4], tono * 0.05);
  rama(B, x, y, -Math.PI / 2 + (rnd() - 0.5) * 0.5, alto * copa * 0.72, alto * 0.06, alto > 0.75 ? 3 : 2, { tuerce: 0.75, sube: tipo === 'pino' ? (rnd() < 0.5 ? -0.3 : -2.8) : -Math.PI / 2, jala: 0.05, denso: 0.45, tono, hoja: (a, b) => HOJAS[tipo](B, a, b, r, tono) });
}
function arboleda(B, x0, x1, y, alto, n, tono, tipos) { // de atrás hacia adelante, más altos al centro
  const { rnd } = B, l = Array.from({ length: n }, () => { const u = rnd(); return [x0 + (x1 - x0) * u, y + (rnd() - 0.6) * alto * 0.5, alto * (0.55 + rnd() * 0.5) * (0.72 + 0.4 * Math.sin(Math.PI * u))]; }).sort((a, b) => a[1] - b[1]);
  l.forEach(([x, b, h], i) => arbol(B, x, b, h, tipos[Math.floor(rnd() * tipos.length)], tono * (0.62 + 0.38 * i / n)));
}

// Ribera: lengua de tierra baja, con su orilla rota y su sombra en el agua
function ribera(B, x0, x1, y, tono) {
  const { rnd, agua, trazo, ctx } = B, n = 40, w = x1 - x0, arr = [], aba = [];
  for (let i = 0; i <= n; i++) { const t = i / n, e = Math.sin(Math.PI * t); arr.push([x0 + w * t, y - 0.16 * e - rnd() * 0.05]); aba.push([x0 + w * t, y + 0.07 * e + rnd() * 0.05]); }
  const p = B.poli([...arr, ...aba.slice().reverse()]); ctx.globalCompositeOperation = 'source-over'; B.tapa(p); agua(p, tono * 0.42, [0, y - 0.2, 0, y + 0.1], tono * 0.12);
  for (let i = 0; i < n; i += 5) if (rnd() < 0.86) trazo(aba.slice(i, i + 5 + Math.floor(rnd() * 4)), 0.05, { tono, sale: 0.6 });
  for (let i = 0; i < w * 9; i++) { const a = x0 + w * (0.06 + rnd() * 0.88), l = 0.15 + rnd() * 0.5; trazo([[a, y - 0.1 + rnd() * 0.14], [a + l, y - 0.1 + rnd() * 0.14]], 0.02, { suave: false, tono: tono * 0.5 }); }
  for (let i = 0; i < w * 7; i++) { const a = x0 + w * (0.04 + rnd() * 0.86), l = 0.25 + rnd() * 0.8, b = y + 0.14 + rnd() * rnd() * 0.42; trazo([[a, b], [a + l * 0.5, b + 0.012], [a + l, b]], 0.026, { tono: tono * 0.42 }); }
}

// Cumbres: [x, z, altura, radio, filo]. Un macizo a la izquierda que domina, la sierra
// que se aleja detrás del jarrón y otro grupo, más bajo y más lejos, a la derecha.
const CUMBRES = [
  [10.2, 15, 7.1, 3.0, 0.72], [7.0, 13, 5.0, 2.7, 0.8], [13.2, 17, 5.6, 2.1, 0.7], [15.6, 20, 4.1, 2.2, 0.8], [3.4, 12, 6.5, 2.9, 0.75], [0.4, 16, 7.4, 3.2, 0.8], [11.8, 11, 3.2, 2.2, 0.9], [5.2, 9, 2.7, 2.2, 1],
  [19, 38, 3.8, 4.2, 1.0], [24, 40, 3.6, 4.6, 1.1], [28.6, 36, 4.3, 3.6, 0.95], [15, 36, 4.7, 3.6, 0.95],
  [32.4, 26, 5.3, 2.5, 0.75], [34.6, 24, 6.5, 2.2, 0.7], [37.2, 22, 5.5, 2.6, 0.8], [30.4, 29, 3.6, 2.4, 0.85], [41.4, 17, 7.0, 3.1, 0.75], [44, 14, 5.3, 2.8, 0.85], [39.4, 12, 2.9, 2.4, 1],
  [4.4, 1.7, 1.25, 2.5, 0.8], [1.6, 2.4, 1.9, 2.2, 0.8], [7.3, 1.3, 0.6, 1.4, 0.8], [41.8, 1.8, 1.35, 2.3, 0.8], [39.2, 1.3, 0.6, 1.5, 0.8], [43.8, 2.6, 2.0, 1.8, 0.8] // las rocas de enfrente
];
// Tierra firme (más de 0) o lago: la orilla entra por los dos lados y deja abierto el centro
const orilla = (x, z) => {
  const izq = suave(17.5, 11, x + Math.sin(z * 0.8) * 1.3) * suave(3.2, 7.5, z), der = suave(27, 33, x + Math.sin(z * 0.7 + 2) * 1.2) * suave(4, 8, z), fondo = suave(28, 34, z);
  return Math.max(izq, der, fondo) * 1.15 - 0.5;
};

export function biombo({ res = 4096 } = {}) {
  const s = res / ANCHO, cv = lienzo(res, Math.round(ALTURA * s)), ctx = cv.getContext('2d', { alpha: false, willReadFrequently: true }), W = ANCHO, H = ALTURA;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
  const M = monte({ W, H, res, rnd: azar(1117), cumbres: CUMBRES, orilla }); M.aguada(ctx);
  ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
  const B = pincel(ctx, azar(686)), { tapa, linea, trazo, rnd } = B;
  M.tinta(B);

  // Pinos y matas agarrados a las crestas, donde la pendiente los deja
  for (const { pts } of M.bordes) for (let i = 20; i < pts.length - 20; i += 10 + Math.floor(rnd() * 34)) {
    const [x, y, z] = pts[i], h = M.suelo(z) - y, k = M.aire(z) * M.niebla(x, z, h); if (h < 1 || k < 0.2 || M.n(x * 0.8, z + 50) < 0.02) continue;
    const e = 0.62 * (1 - z / 62) * (0.7 + rnd() * 0.5); if (Math.abs(pts[i + 12][1] - pts[i - 12][1]) < 0.75) arbol(B, x, y + 0.05, e, rnd() < 0.8 ? 'pino' : 'punto', Math.min(0.9, k));
  }
  // La pagoda en su ladera y el palacio al otro lado del lago, entre árboles y con el pie en la niebla
  arboleda(B, 13, 18.4, 13.2, 0.95, 12, 0.5, ['punto', 'raya', 'pino']); pagoda(B, 15.9, 13.0, 0.5); vaho(B, 15.9, 13.25, 2.6, 0.75, 0.85);
  ribera(B, 10.4, 19.2, 13.82, 0.75); arboleda(B, 11.2, 18.6, 13.8, 0.95, 20, 0.82, ['punto', 'raya', 'pino', 'cae']);
  arboleda(B, 27, 36.4, 12.75, 1.25, 17, 0.45, ['punto', 'raya', 'pino']); palacio(B, 31.6, 13.15, 0.56); palacio(B, 35, 12.85, 0.3); vaho(B, 32.4, 13.4, 4.4, 0.55, 0.9);
  ribera(B, 26, 39.6, 13.84, 0.75); arboleda(B, 26.8, 30.2, 13.8, 1.15, 13, 0.85, ['punto', 'raya', 'pino', 'cae']); arboleda(B, 33.4, 38.6, 13.8, 1.2, 16, 0.85, ['punto', 'raya', 'pino', 'cae']);
  // Lago: casi todo papel. Rizos cortos junto a las orillas y las barcas, y nada más
  for (let i = 0; i < 520; i++) { const y = 13.95 + Math.pow(rnd(), 1.2) * 2.1, x = rnd() * W, c = M.fbm(x * 0.2, y * 1.6 + 12, 3); if (c < 0.06 || M.alto(x, Math.max(0, (14.7 - y) / 0.105)) > 0) continue; const l = (0.25 + rnd() * 0.9) * (0.6 + (y - 13.9) * 0.4); trazo([[x, y], [x + l * 0.3, y - 0.022], [x + l * 0.65, y + 0.014], [x + l, y - 0.006]], 0.022 + (y - 13.9) * 0.006, { tono: 0.3 + c * 0.9 }); }
  ribera(B, 20.7, 23.4, 13.98, 0.7); puente(B, 19.9, 13.9, 1.05); arboleda(B, 21.2, 22.9, 13.95, 0.7, 4, 0.7, ['cae', 'punto']); barca(B, 25.2, 14.55, 0.42); barca(B, 23.9, 14.22, 0.26, -1); barca(B, 9.9, 14.95, 0.5, -1);
  // Primer plano: el pino viejo sobre su orilla, juncos, y la otra ribera con sauces
  pinoViejo(B, 5.4, 13.75, 6.6, 1, 0.95); pinoViejo(B, 41.6, 13.6, 4.6, -1, 0.9); arboleda(B, 38.6, 43.4, 14.5, 1.7, 7, 0.95, ['cae', 'raya', 'punto']);
  for (const [a, b] of [[1, 9.6], [37, 43.6]]) for (let i = 0; i < 90; i++) { const x = a + (b - a) * rnd(), y = 14.9 + rnd() * 0.9, l = 0.25 + rnd() * 0.75, d = (rnd() - 0.4) * 0.5; trazo([[x, y], [x + d * 0.3, y - l * 0.6], [x + d, y - l]], 0.035, { tono: 0.55 + rnd() * 0.4, sale: 0.8 }); }
  // marco: greca arriba y abajo
  const giro = [[0, 1], [0, 0], [1, 0], [1, 1], [0.26, 1], [0.26, 0.3], [0.74, 0.3], [0.74, 0.7], [0.5, 0.7]], n = 88, w = W / n;
  for (const y of [0, H - 0.62]) {
    tapa(caja(0, y, W, 0.62)); for (const d of [0.05, 0.57]) linea(via([[0, y + d], [W, y + d]]), 0.05);
    for (let i = 0; i < n; i++) linea(via(giro.map(([u, v]) => [(i + 0.08 + 0.84 * u) * w, y + 0.14 + 0.34 * v])), 0.036);
  }
  return cv;
}

// Ala de grulla de Manchuria desde arriba: blanca, con las secundarias negras.
// La hoja mide 1.25 × 0.75 (envergadura de un lado × cuerda), hombro en x = 0.
export function recortes({ res = 2048 } = {}) {
  const s = res / 1.25, cv = lienzo(res, Math.round(0.75 * s)), ctx = cv.getContext('2d', { alpha: false }); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; ctx.scale(s, s);
  const B = pincel(ctx, azar(9), '#00f'), { poli, tapa, agua, linea, trazo, rnd } = B, mez = (a, b, t) => a + (b - a) * t;
  // Una pluma: nace en (x, y), se curva hacia la punta del ala y termina redonda
  const pluma = (x, y, a, l, w, tono, curva = 0.12, barbas = 14) => {
    const eje = t => { const b = a - curva * t; return [x + Math.cos(b) * l * t, y + Math.sin(b) * l * t]; }, n = 22, p = [], q = [];
    for (let i = 0; i <= n; i++) { const t = Math.sin(i / n * Math.PI / 2), [X, Y] = eje(t), g = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.62)), 0.7) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 9))), b = a - curva * t; p.push([X - Math.sin(b) * g * 0.42, Y + Math.cos(b) * g * 0.42]); q.unshift([X + Math.sin(b) * g * 0.58, Y - Math.cos(b) * g * 0.58]); }
    const f = poli([...p, ...q]); tapa(f); agua(f, tono, [...eje(1), ...eje(0)], tono * 0.55); if (tono > 0.8) { ctx.fillStyle = 'rgba(255,0,0,.5)'; ctx.fill(f); } linea(f, 0.0032, 0.85); trazo([eje(0), eje(0.5), eje(0.97)], 0.005, { tono: 0.8 });
    for (let i = 2; i < barbas; i++) { const t = i / barbas, [X, Y] = eje(t); for (const d of [-1, 1]) { const b = a - curva * t + d * 0.62, m = w * 0.42; trazo([[X, Y], [X + Math.cos(b) * m, Y + Math.sin(b) * m]], 0.0018, { suave: false, tono: 0.38 }); } }
  };
  const filo = u => 0.17 - 0.115 * Math.sin(Math.PI * Math.min(1, u / 0.98)) + 0.05 * u * u; // borde de ataque, con la muñeca adelantada
  for (let i = 0; i < 11; i++) { const t = i / 10; pluma(mez(0.8, 0.56, t), filo(0.6) + 0.045 + t * 0.03, mez(0.06, 1.12, Math.pow(t, 0.9)), mez(0.43, 0.4, t), mez(0.05, 0.066, t), 0.1 + 0.12 * (1 - t), 0.16); } // primarias, separadas como dedos
  for (let i = 0; i < 15; i++) { const t = i / 14; pluma(mez(0.55, 0.05, t), filo(0.4) + 0.075 + t * 0.03, mez(1.18, 1.62, t), mez(0.4, 0.46, Math.sin(t * Math.PI * 0.8)), 0.068, 0.95, 0.1); } // secundarias, negras
  for (const [n, l, w, y0] of [[17, 0.2, 0.062, 0.07], [19, 0.13, 0.05, 0.04], [21, 0.08, 0.04, 0.018]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), x = mez(0.86, 0.03, t); pluma(x, filo(x / 1.25) + y0 * mez(0.5, 1, Math.min(1, t * 3)), mez(0.45, 1.5, Math.min(1, t * 1.7)), l * mez(0.8, 1, t), w, 0.06 + rnd() * 0.08, 0.1, 9); } // coberteras
  const borde = Array.from({ length: 30 }, (_, i) => { const x = i / 29 * 0.92; return [x, filo(x / 1.25) + 0.012]; }), brazo = poli([...borde, ...borde.slice().reverse().map(([x, y]) => [x, y + 0.042 * (1 - x * 0.75)])]); tapa(brazo); agua(brazo, 0.12); trazo(borde, 0.013, { entra: 0.05, sale: 0.3 });
  return cv;
}
