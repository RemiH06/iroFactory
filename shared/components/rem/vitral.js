// rem · vitral y mosaico a partir de un cartón (SVG de rellenos de assets/img/rem/).
//
// Como en un vitral real, el plomo solo separa los colores grandes: el cartón
// trae pocas regiones (Zootropo) y las muy grandes se parten con una red de
// Voronoi, porque un vidrio no puede ser enorme. El dibujo no depende de los
// cortes: va pintado encima en grisalla (sombreado por tonos y líneas de
// contorno sacadas del proun original), y el vidrio toma algo del color del
// original para no quedar plano.
// El mosaico es el mismo corte con celdas chicas: cada tesela toma el color
// del original en su lugar, y entre teselas va junta.
//
// paint(canvas, carton, { detail, ... }) dibuja en el canvas; detail es el
// proun original (assets/img/rem/<tema>.webp). Determinista por semilla.
// stage detiene el taller a medio camino, para documentar el proceso:
//   1 solo el color (regiones del cartón, o teselas planas), 2 más el plomo o la
//   junta, 3 más la grisalla o el bisel, 4 la obra terminada (luz y vidrio).

export const STYLES = {
  vitral: { cell: 1 / 4, jitter: 0.9, lead: 1 / 300, vary: 0.12, grain: 0.04 },
  mosaico: { cell: 1 / 90, jitter: 0.75, lead: 1 / 1100, vary: 0.08, grain: 0.02 },
};

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function paint(canvas, carton, { detail = null, style = 'vitral', seed = 7, lit = 0, mix = 0.5, line: lineK = 0.82, lift = 0, edges = 0, regionLead = true, edgeKeep = 1, circles = [], cell: cellF, lead: leadF, plomo = [52, 55, 61], junta = [38, 36, 40], stage = 4 } = {}) {
  const S = { ...STYLES[style], ...(style === 'vitral' && cellF ? { cell: cellF } : {}), ...(style === 'vitral' && leadF ? { lead: leadF } : {}) };
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  // Los huecos que el cartón deja entre regiones (y las orillas) son vidrio ahumado.
  ctx.fillStyle = '#1f1b26';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(carton, 0, 0, W, H);
  const src = ctx.getImageData(0, 0, W, H).data;

  // El original: su luminancia da la grisalla; su color, el matiz fino.
  let det = null, lum = null, line = null;
  if (detail) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(detail, 0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    det = ctx.getImageData(0, 0, W, H).data;
    lum = new Float32Array(W * H);
    for (let p = 0, q = 0; p < W * H; p++, q += 4) lum[p] = (0.2126 * det[q] + 0.7152 * det[q + 1] + 0.0722 * det[q + 2]) / 255;
    // Líneas de contorno: Sobel sobre la luminancia, como el trazo del pincel.
    line = new Float32Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      const gx = lum[p - W + 1] + 2 * lum[p + 1] + lum[p + W + 1] - lum[p - W - 1] - 2 * lum[p - 1] - lum[p + W - 1];
      const gy = lum[p + W - 1] + 2 * lum[p + W] + lum[p + W + 1] - lum[p - W - 1] - 2 * lum[p - W] - lum[p - W + 1];
      line[p] = smooth(0.35, 0.9, Math.hypot(gx, gy));
    }
  }

  // Semillas en rejilla con desorden, para que las celdas tengan tamaño parejo.
  const cs = Math.max(4, Math.round(W * S.cell));
  const gx = Math.ceil(W / cs) + 1, gy = Math.ceil(H / cs) + 1;
  const rand = rng(seed * 9973 + (style === 'vitral' ? 1 : 2));
  const sx = new Float32Array(gx * gy), sy = new Float32Array(gx * gy), tone = new Float32Array(gx * gy);
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const k = j * gx + i;
    sx[k] = (i + 0.5 + (rand() - 0.5) * S.jitter) * cs;
    sy[k] = (j + 0.5 + (rand() - 0.5) * S.jitter) * cs;
    tone[k] = (rand() - 0.5) * 2;
  }

  // Celda más cercana de cada pixel (solo hace falta mirar las 3 × 3 vecinas).
  const cell = new Int32Array(W * H);
  for (let y = 0; y < H; y++) {
    const cj = Math.floor(y / cs);
    for (let x = 0; x < W; x++) {
      const ci = Math.floor(x / cs);
      let best = 0, bd = Infinity;
      for (let dj = -1; dj <= 1; dj++) {
        const j = cj + dj; if (j < 0 || j >= gy) continue;
        for (let di = -1; di <= 1; di++) {
          const i = ci + di; if (i < 0 || i >= gx) continue;
          const k = j * gx + i, dx = sx[k] - x, dy = sy[k] - y, d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = k; }
        }
      }
      cell[y * W + x] = best;
    }
  }

  // Bordes: cambio de celda o salto de color entre la región y su vecina.
  const edge = new Uint8Array(W * H);
  const diff = (a, b) => Math.abs(src[a] - src[b]) + Math.abs(src[a + 1] - src[b + 1]) + Math.abs(src[a + 2] - src[b + 2]);
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const p = y * W + x;
    if (cell[p] !== cell[p + 1] || cell[p] !== cell[p + W]) edge[p] = 1;
    else if (style === 'vitral' && regionLead && (diff(p * 4, (p + 1) * 4) > 60 || diff(p * 4, (p + W) * 4) > 60)) edge[p] = 1;
  }
  // Plomo que sigue el dibujo: bordes fuertes del original suavizado (los
  // bloques de elixir, las venas de las alas de odysseus), que las fronteras
  // de color del cartón no ven.
  if (edges && lum && style === 'vitral') {
    const br = Math.max(1, Math.round(W / 220)), a = new Float32Array(W * H), bl = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let acc = 0; for (let x = -br; x < W; x++) { if (x + br < W) acc += lum[y * W + x + br]; if (x - br - 1 >= 0) acc -= lum[y * W + x - br - 1]; if (x >= 0) a[y * W + x] = acc; } }
    for (let x = 0; x < W; x++) { let acc = 0; for (let y = -br; y < H; y++) { if (y + br < H) acc += a[(y + br) * W + x]; if (y - br - 1 >= 0) acc -= a[(y - br - 1) * W + x]; if (y >= 0) bl[y * W + x] = acc / ((2 * br + 1) ** 2); } }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      const gx = bl[p + 1] - bl[p - 1], gy = bl[p + W] - bl[p - W];
      // Solo la cresta: el pixel más fuerte de su vecindad en la dirección del gradiente.
      const m = Math.hypot(gx, gy);
      if (m < edges) continue;
      const nx = Math.abs(gx) > Math.abs(gy) ? 1 : 0, ny = 1 - nx;
      const m1 = Math.hypot(bl[p + 1 + nx] - bl[p - 1 + nx], bl[p + W + ny * W] - bl[p - W + ny * W]);
      const m2 = Math.hypot(bl[p + 1 - nx] - bl[p - 1 - nx], bl[p + W - ny * W] - bl[p - W - ny * W]);
      if (m < m1 || m < m2) continue;
      // Orillas fuera, y con edgeKeep < 1 solo algunos vidrios llevan este plomo:
      // la línea se corta al cambiar de vidrio y nunca cruza la obra entera.
      const mg = Math.round(W * 0.015);
      if (x < mg || y < mg || x >= W - mg || y >= H - mg) continue;
      if (edgeKeep < 1 && (Math.sin(cell[p] * 12.9898 + seed * 78.233) * 43758.5453 % 1 + 1) % 1 > edgeKeep) continue;
      edge[p] = 1;
    }
  }

  // Plomo circular alrededor de las formas redondas del dibujo, declaradas en
  // la receta en coordenadas del original a 1280 × 720.
  if (style === 'vitral') for (const [cx0, cy0, r0] of circles) {
    const k = W / 1280, cx = cx0 * k, cy = cy0 * (H / 720), rr = r0 * k;
    const steps = Math.ceil(2 * Math.PI * rr * 2);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * 2 * Math.PI, x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr);
      if (x >= 0 && y >= 0 && x < W && y < H) edge[y * W + x] = 1;
    }
  }

  // Ancho del plomo: dilatación separable con radio r.
  const r = Math.max(1, Math.round(W * S.lead));
  const tmp = new Uint8Array(W * H), lead = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { let run = -1e9; for (let x = 0; x < W; x++) { if (edge[y * W + x]) run = x; tmp[y * W + x] = x - run <= r ? 1 : 0; } run = 1e9; for (let x = W - 1; x >= 0; x--) { if (edge[y * W + x]) run = x; if (run - x <= r) tmp[y * W + x] = 1; } }
  for (let x = 0; x < W; x++) { let run = -1e9; for (let y = 0; y < H; y++) { if (tmp[y * W + x]) run = y; lead[y * W + x] = y - run <= r ? 1 : 0; } run = 1e9; for (let y = H - 1; y >= 0; y--) { if (tmp[y * W + x]) run = y; if (run - y <= r) lead[y * W + x] = 1; } }

  // Distancia de cada pixel al plomo (chamfer 3-4, dos pasadas): el vidrio
  // brilla en el centro de la pieza y se apaga al llegar al plomo; en el
  // mosaico la misma distancia da el bisel de cada tesela.
  const dist = new Float32Array(W * H);
  for (let p = 0; p < W * H; p++) dist[p] = lead[p] ? 0 : 1e6;
  for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) {
    const p = y * W + x;
    dist[p] = Math.min(dist[p], dist[p - 1] + 3, dist[p - W] + 3, dist[p - W - 1] + 4, dist[p - W + 1] + 4);
  }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) {
    const p = y * W + x;
    dist[p] = Math.min(dist[p], dist[p + 1] + 3, dist[p + W] + 3, dist[p + W + 1] + 4, dist[p + W - 1] + 4);
  }
  const reach = 3 * cs * (style === 'vitral' ? 0.22 : 0.35);

  // Luminancia media de cada pieza (celda × color de región): la grisalla se
  // mide contra ella, para que un vidrio oscuro también enseñe su dibujo y
  // uno claro no se ensucie.
  let pieceMean = null, pieceOf = null;
  if (det && style === 'vitral') {
    const keys = new Map(), sum = [], cnt = [];
    pieceOf = new Int32Array(W * H);
    for (let p = 0, q = 0; p < W * H; p++, q += 4) {
      const key = cell[p] * 16777216 + (src[q] << 16 | src[q + 1] << 8 | src[q + 2]);
      let id = keys.get(key);
      if (id === undefined) { id = sum.length; keys.set(key, id); sum.push(0); cnt.push(0); }
      pieceOf[p] = id; sum[id] += lum[p]; cnt[id]++;
    }
    pieceMean = Float32Array.from(sum, (v, i) => Math.max(0.04, v / cnt[i]));
  }

  // Color de cada tesela del mosaico: el del cartón en su semilla.
  const out = ctx.createImageData(W, H), o = out.data;
  const seedColor = k => { const x = Math.min(W - 1, Math.max(0, sx[k] | 0)), y = Math.min(H - 1, Math.max(0, sy[k] | 0)); return (y * W + x) * 4; };
  const gain = 0.78 + lit * 0.5; // de noche el vidrio está apagado; al alba lo atraviesa el sol
  const grain = rng(seed);
  const lc = style === 'vitral' ? plomo : junta;
  for (let p = 0, q = 0; p < W * H; p++, q += 4) {
    if (lead[p] && stage >= 2) {
      // Plomo con un filo de luz arriba a la izquierda.
      const hi = p > W && !lead[p - W - 1] ? 22 : 0;
      o[q] = lc[0] + hi; o[q + 1] = lc[1] + hi; o[q + 2] = lc[2] + hi; o[q + 3] = 255;
      continue;
    }
    const k = cell[p];
    let r, g, b;
    if (style === 'mosaico') {
      const s = seedColor(k), c = det || src;
      // La tesela es de pasta vítrea: el color del original, un poco más saturado.
      const m0 = (c[s] + c[s + 1] + c[s + 2]) / 3;
      r = m0 + (c[s] - m0) * 1.35; g = m0 + (c[s + 1] - m0) * 1.35; b = m0 + (c[s + 2] - m0) * 1.35;
    } else {
      r = src[q]; g = src[q + 1]; b = src[q + 2];
      if (det && stage >= 3) {
        // El vidrio de la región, con un tercio del color del original encima.
        r = r * (1 - mix) + det[q] * mix; g = g * (1 - mix) + det[q + 1] * mix; b = b * (1 - mix) + det[q + 2] * mix;
        // Grisalla: sombra por tonos (tres capas de pintura) y el trazo del contorno.
        const L = lum[p];
        // Relativa a la pieza, en cuatro capas de pintura como en el taller.
        const rel = L / pieceMean[pieceOf[p]];
        const tone = rel < 0.45 ? 0.32 : rel < 0.8 ? 0.62 : rel < 1.25 ? 1 : 1.3;
        const ink = 1 - Math.min(0.92, lineK * line[p]);
        // Vidrio de color que el original deja casi negro: se aclara sin perder el matiz.
        if (lift) {
          const mean = pieceMean[pieceOf[p]], chroma = Math.max(src[q], src[q + 1], src[q + 2]) - Math.min(src[q], src[q + 1], src[q + 2]);
          if (mean < 0.22 && chroma > 30) { const up = 1 + lift * (0.22 / mean - 1) * 0.6; r *= up; g *= up; b *= up; }
        }
        r *= tone * ink; g *= tone * ink; b *= tone * ink;
      }
    }
    if (stage < 4) {
      // Etapas del taller: sin luz ni variación del vidrio; el bisel entra en la 3.
      const x = p % W, bev = stage >= 3 && style === 'mosaico' && p > W && x > 0 && x < W - 1 ? 1 + Math.max(-0.15, Math.min(0.15, (dist[p] - dist[p - W - 1]) * 0.03)) : 1;
      o[q] = Math.min(250, Math.max(6, r * bev)); o[q + 1] = Math.min(250, Math.max(6, g * bev)); o[q + 2] = Math.min(250, Math.max(6, b * bev)); o[q + 3] = 255;
      continue;
    }
    const f = Math.min(1, dist[p] / reach);
    const glow = 0.62 + 0.55 * f * (2 - f); // sube rápido y se aplana hacia el centro
    // Bisel: el lado que mira arriba a la izquierda recibe luz.
    const x = p % W;
    const bevel = style === 'mosaico' && p > W && x > 0 && x < W - 1 ? Math.max(-0.15, Math.min(0.15, (dist[p] - dist[p - W - 1]) * 0.03)) : 0;
    const t = 1 + tone[k] * S.vary + (grain() - 0.5) * S.grain + bevel;
    const m = gain * glow * t;
    o[q] = Math.min(250, Math.max(6, r * m)); o[q + 1] = Math.min(250, Math.max(6, g * m)); o[q + 2] = Math.min(250, Math.max(6, b * m)); o[q + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
}

export function loadCarton(url) {
  return new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = url; });
}
