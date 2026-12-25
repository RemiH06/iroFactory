// ══════════════════════════════════════════════════════
// El monte · relieve que se pinta con tinta. No dibuja montañas: levanta un
// terreno (x a lo ancho, z hacia el fondo) y lo mira en proyección paralela,
// como los rollos 山水. De ahí sale todo lo demás:
//   aguada    · la luz en cada ladera, cargada en la cima y perdida en la niebla
//   contorno  · donde un monte tapa a otro, con pincel que se seca a ratos
//   皴 (cun)  · miles de pinceladas que bajan por la pendiente, como el agua
// Solo corre en el horno: tarda segundos.
//   monte({ W, H, res, rnd, cumbres }) → { alto(x, z), pantalla(x, z),
//     visto(x, y) → z o -1, aguada(ctx), tinta(B) }
//   cumbres: [[x, z, altura, radio, filo]]
// ══════════════════════════════════════════════════════
const mezcla = (a, b, t) => a + (b - a) * t, tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function ruido(rnd) { // ruido de gradiente en 2D, de -1 a 1
  const P = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; const a = rnd() * Math.PI * 2; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const n = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10), X = i & 255, Y = j & 255;
    const q = (k, l, p, r) => { const g = P[P[X + k] + Y + l]; return gx[g] * p + gy[g] * r; };
    return mezcla(mezcla(q(0, 0, u, v), q(1, 0, u - 1, v), a), mezcla(q(0, 1, u, v - 1), q(1, 1, u - 1, v - 1), a), b) * 1.5;
  };
  const fbm = (x, y, o = 5) => { let s = 0, k = 0.5; for (let i = 0; i < o; i++) { s += n(x, y) * k; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; k *= 0.5; } return s; };
  const cresta = (x, y, o = 4) => { let s = 0, k = 0.5, w = 1; for (let i = 0; i < o; i++) { const v = 1 - Math.abs(n(x, y)); s += v * v * k * w; w = tope(v * v * 1.4); x = x * 2.1 + 5.3; y = y * 2.1 + 31.7; k *= 0.5; } return s; };
  return { n, fbm, cresta };
}

const ZMAX = 46;
export function monte({ W, H, res, rnd, cumbres, orilla }) {
  const { n, fbm, cresta } = ruido(rnd), s = res / W, ancho = res, largo = Math.round(H * s);
  const suelo = z => 14.7 - z * 0.105; // dónde pisa cada profundidad
  const cota = (x, z) => {
    const wx = fbm(x * 0.42, z * 0.42, 3) * 1.5, wz = fbm(x * 0.42 + 40, z * 0.42 + 11, 3) * 1.5; let h = orilla(x, z) + fbm(x * 0.35 + 3, z * 0.35, 4) * 0.55;
    for (const [px, pz, A, R, filo] of cumbres) {
      const dx = x - px + wx * R * 0.3, dz = (z - pz + wz * R * 0.3) * 0.8, d = Math.hypot(dx, dz) / R; if (d > 1.25) continue;
      // estrías: las paredes se parten en columnas que bajan desde la cima
      const col = cresta(x * 0.95 + px, z * 0.95 + pz * 3, 3), q = tope(1 - d * (0.8 + 0.42 * (1 - col)));
      const v = A * (Math.pow(q, filo) * 0.86 + 0.14 * suave(0, 0.35, q)) * (0.86 + 0.24 * col), k = 0.35, m = tope(0.5 + 0.5 * (v - h) / k); h = mezcla(h, v, m) + k * m * (1 - m);
    }
    h = mezcla(-0.1, h, suave(0, 1.1, z)); // la orilla de enfrente cierra antes del borde
    return h + (h > 0.4 ? (cresta(x * 2.1, z * 2.1, 3) - 0.4) * Math.min(0.5, h * 0.1) : 0);
  };
  // El relieve se calcula una vez en una malla; lo demás la consulta interpolando
  const DX = 0.022, DZ = 0.07, nx = Math.ceil(W / DX) + 60, nz = Math.ceil(ZMAX / DZ) + 12, malla = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) malla[j * nx + i] = cota((i - 25) * DX, (j - 5) * DZ);
  const alto = (x, z) => { const a = tope(x / DX + 25, 0, nx - 2), b = tope(z / DZ + 5, 0, nz - 2), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * nx + i; return mezcla(mezcla(malla[q], malla[q + 1], u), mezcla(malla[q + nx], malla[q + nx + 1], u), v); };
  const pantalla = (x, z, h = alto(x, z)) => [x, suelo(z) - Math.max(0, h)];

  // Se recorre cada columna de cerca a lejos: lo que sube por encima de lo ya visto, se ve.
  const prof = new Float32Array(ancho * largo).fill(-1), PASO = 0.07, N = Math.ceil(ZMAX / PASO), bordes = [];
  let previos = [];
  for (let i = 0; i < ancho; i++) {
    const x = i / s, aqui = []; let cima = largo, zv = 0;
    for (let k = 0; k < N; k++) {
      const z = k * PASO, y = Math.round(pantalla(x, z)[1] * s); if (y >= cima) continue;
      if (z - zv > 0.55 && cima < largo) aqui.push([x, cima / s, zv]); // salto de profundidad: contorno del que está enfrente
      for (let j = Math.max(0, y); j < cima; j++) prof[j * ancho + i] = z; cima = Math.max(0, y); zv = z;
    }
    if (zv < ZMAX - 1) aqui.push([x, cima / s, zv]);
    for (const b of aqui) { let mejor = null, dm = 0.5; for (const p of previos) { const d = Math.abs(p.fin[1] - b[1]) + Math.abs(p.fin[2] - b[2]) * 0.12; if (d < dm && !p.usado) { dm = d; mejor = p; } } if (mejor) { mejor.pts.push(b); mejor.fin = b; mejor.usado = true; } else { const l = { pts: [b], fin: b, usado: true }; bordes.push(l); previos.push(l); } }
    previos = previos.filter(p => p.usado); previos.forEach(p => { p.usado = false; });
  }
  const visto = (x, y) => { const i = Math.round(x * s), j = Math.round(y * s); return i < 0 || j < 0 || i >= ancho || j >= largo ? -1 : prof[j * ancho + i]; };

  // Cuánta tinta le toca a un punto: menos con la distancia y nada donde se asienta la niebla
  const aire = z => mezcla(1, 0.3, Math.pow(tope(z / 40), 0.75));
  const niebla = (x, z, h) => { const b = z < 5 ? 0 : mezcla(0.3, 1.9, suave(5, 24, z)) + fbm(x * 0.22, z * 0.5 + 70, 3) * 1.5; return z < 5 ? suave(-0.05, 0.35, h) : suave(b - 0.3, b + 3.1, h); };
  const pend = (x, z, e = 0.09) => [(alto(x + e, z) - alto(x - e, z)) / (2 * e), (alto(x, z + e) - alto(x, z - e)) / (2 * e)];

  function aguada(ctx) { // escribe el canal G completo: cielo, luna y monte
    const img = ctx.getImageData(0, 0, ancho, largo), d = img.data;
    for (let i = 0; i < ancho; i++) {
      const x = i / s;
      for (let j = 0; j < largo; j++) {
        const z = prof[j * ancho + i], y = j / s, mancha = fbm(x * 0.5, y * 0.8 + 90, 4), grano = n(x * 21, y * 21) * 0.5 + n(x * 47, y * 47) * 0.5; let g;
        if (z < 0) { // cielo: nubes de aguada, y la luna se queda en blanco porque lo de alrededor se oscurece
          const l = Math.hypot(x - 26.1, y - 6.7), banda = fbm(x * 0.13, y * 0.62 + 30, 5);
          g = (0.2 + 0.42 * banda + 0.05 * mancha) * suave(12, 2, y) + 0.22 * Math.exp(-Math.pow(Math.max(0, l - 2.15) / 2.6, 2)); g *= suave(1.7, 1.78, l + n(x * 3, y * 3) * 0.02);
        } else {
          const h = suelo(z) - y; // lo visible en ese pixel
          if (h < 0.06) g = (0.03 + 0.12 * suave(0.05, 0.5, mancha)) * suave(12, 14.4, y); // agua
          else {
            const [gx, gz] = pend(x, z), m = Math.hypot(gx, gz) + 1e-3, sombra = 0.5 + 0.42 * (-gx * 0.85 + gz * 0.12) / m, hueco = tope((alto(x + 0.32, z) + alto(x - 0.32, z) - 2 * alto(x, z)) * 0.75, -0.4, 0.6);
            g = (0.14 + 0.78 * suave(0.2, 0.95, sombra) + 0.6 * hueco + 0.25 * mancha) * aire(z) * niebla(x, z, h);
          }
        }
        d[(j * ancho + i) * 4 + 1] = 255 * tope(g * (1 + 0.1 * grano));
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function tinta(B, { trazos = 34000 } = {}) {
    // contornos: gruesos donde carga, rotos donde el pincel se seca
    for (const { pts } of bordes) {
      if (pts.length < 14) continue; let tramo = [], w0 = 0, t0 = 0; const suelta = () => { if (tramo.length > 5) B.trazo(tramo, w0, { suave: false, entra: 0.2, sale: 0.35, tono: t0 }); tramo = []; };
      pts.forEach(([x, y, z], i) => {
        if (i % 3 && i < pts.length - 1) return; const h = suelo(z) - y, seco = n(x * 0.9 + z, y * 0.9), k = aire(z) * niebla(x, z, h);
        if (seco < -0.52 || k < 0.05 || h < 0.1 || tramo.length > 60) { const u = tramo.at(-1); suelta(); if (u && seco >= -0.52 && k >= 0.05 && h >= 0.1) tramo.push(u); else return; }
        if (tramo.length < 2) { w0 = mezcla(0.095, 0.035, tope(z / 34)) * (1 + 0.5 * n(x * 0.7, z)); t0 = tope(k * 1.05, 0, 0.95); } tramo.push([x, y + n(x * 5, y * 5) * 0.012]);
      }); suelta();
    }
    // cun: de cada punto visible, cuesta abajo hasta que algo lo tape
    for (let t = 0; t < trazos; t++) {
      const x = rnd() * W, y = rnd() * 14.8, z = visto(x, y); if (z < 0) continue; const h = suelo(z) - y; if (h < 0.16) continue;
      const k = aire(z) * niebla(x, z, h); if (k < 0.07) continue; const [gx, gz] = pend(x, z), m = Math.hypot(gx, gz); if (m < 0.35) continue;
      const lado = 0.5 - 0.45 * gx / m, hueco = tope((alto(x + 0.2, z) + alto(x - 0.2, z) - 2 * alto(x, z)) * 2.2, -0.3, 1); if (rnd() > 0.16 + 0.6 * lado * lado + 0.7 * hueco) continue;
      const pts = []; let a = x, c = z; const pasos = 5 + Math.floor(rnd() * 10 * mezcla(1, 0.6, z / 40));
      for (let i = 0; i < pasos; i++) { const [px, py] = pantalla(a, c), v = visto(px, py); if (v >= 0 && c - v > 0.4) break; pts.push([px, py]); const [ux, uz] = pend(a, c), l = Math.hypot(ux, uz) + 1e-3, e = Math.min(0.09, 0.13 / l); a -= ux / l * e + (rnd() - 0.5) * 0.012; c -= uz / l * e; if (c < 0) break; }
      if (pts.length > 3) B.trazo(pts, mezcla(0.05, 0.026, z / 40) * (0.6 + rnd() * 0.8), { entra: 0.15, sale: 0.75, tono: tope(k * (0.34 + 0.5 * rnd() + 0.25 * hueco), 0, 0.92) });
    }
    // 點苔: musgo y matas en las orillas, en grupos
    for (const { pts } of bordes) for (let i = 0; i < pts.length; i += 9) {
      const [x, y, z] = pts[i], h = suelo(z) - y, k = aire(z) * niebla(x, z, h); if (h < 0.3 || k < 0.12 || n(x * 1.3, z * 1.3 + 8) < 0.12) continue;
      for (let q = 0; q < 3; q++) { const e = mezcla(0.055, 0.025, z / 36) * (0.6 + rnd()), X = x + (rnd() - 0.5) * 0.22, Y = y + (rnd() - 0.3) * 0.16; B.trazo([[X - e * 1.3, Y], [X, Y - e * 0.3], [X + e * 1.3, Y + e * 0.2]], e * 1.5, { suave: false, tono: tope(k * 0.95) }); }
    }
  }
  return { alto, suelo, pantalla, visto, aguada, tinta, bordes, aire, niebla, pend, n, fbm };
}
