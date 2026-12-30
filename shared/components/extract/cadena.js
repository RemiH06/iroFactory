// La física de la guadaña: seis varas (dos puntos cada una) y cinco cadenas de puntos sueltos, resueltas por posiciones
// (Verlet con restricciones). Solo números: ni Three ni página. Unidades: las del dibujo de la guadaña.
export const CADENA = .235, JUNTO = .052;   // lo que mide una cadena floja y lo que queda entre varas con la cadena apretada
const N = 4, PASO = 1 / 120;                 // puntos intermedios por cadena · paso fijo

// Dónde descansa cada pieza cuando están sueltas: [x, y, giro]. Alternadas, para que no se note el orden.
const MESA = [[-.40, .56, .10], [.47, .55, -.12], [-.30, .03, -.05], [.44, .06, .14], [-.32, -.43, .08], [.48, -.50, -.06]];
export function cadena(largo) { // `largo`: medio largo de cada empuñadura
  const H = largo.map(h => h + .038), P = [], vara = k => [P[k * 2], P[k * 2 + 1]], eslabon = j => P.slice(12 + j * N, 12 + (j + 1) * N);
  for (let i = 0; i < 12 + 5 * N; i++) P.push({ x: 0, y: 0, px: 0, py: 0 });
  const une = [false, false, false, false, false]; let modo = 'sueltos', toma = null, resto = 0, calma = 1, ganchos = null, acum = 0;
  const pon = (k, x, y, a) => { const [A, B] = vara(k), s = Math.sin(a) * H[k], c = Math.cos(a) * H[k]; A.x = A.px = x - s; A.y = A.py = y + c; B.x = B.px = x + s; B.y = B.py = y - c; };
  // A dónde va cada vara en el modo que toca; en el encadenado no hay lugar fijo: mandan la gravedad y los dos ganchos.
  const total = H.reduce((a, h) => a + 2 * h, 0) + 5 * JUNTO, meta = k => { if (modo === 'sueltos') return MESA[k]; let y = total / 2; for (let i = 0; i < k; i++) y -= 2 * H[i] + JUNTO; return [.10, y - H[k], 0]; };
  const siembra = j => { const [, A] = vara(j), [B] = vara(j + 1); eslabon(j).forEach((q, i) => { const u = (i + 1) / (N + 1); q.x = q.px = A.x + (B.x - A.x) * u; q.y = q.py = A.y + (B.y - A.y) * u - .02 * Math.sin(u * Math.PI); }); };
  for (let k = 0; k < 6; k++) pon(k, ...MESA[k]);

  function limite(a, b, d, minimo = false, wa = .5, wb = .5) { const x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1e-6; if (minimo ? l <= d : false) return; const k = (l - d) / l; a.x += x * k * wa; a.y += y * k * wa; b.x -= x * k * wb; b.y -= y * k * wb; }
  function paso() {
    const cuelga = modo === 'encadenada', g = cuelga ? -3.1 * PASO * PASO : 0, fr = cuelga ? .9965 : .90;
    for (const q of P) { const vx = (q.x - q.px) * fr, vy = (q.y - q.py) * fr; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + g; }
    if (modo === 'apretada' || (modo === 'sueltos' && resto > 0)) for (let k = 0; k < 6; k++) { if (toma?.k === k) continue; const [x, y, a] = meta(k), [A, B] = vara(k), s = Math.sin(a) * H[k], c = Math.cos(a) * H[k], w = .055; A.x += (x - s - A.x) * w; A.y += (y + c - A.y) * w; B.x += (x + s - B.x) * w; B.y += (y - c - B.y) * w; }
    const largoC = modo === 'apretada' ? JUNTO : CADENA;
    for (let it = 0; it < 14; it++) {
      if (toma) { const [A, B] = vara(toma.k), dx = toma.x - (A.x + B.x) / 2, dy = toma.y - (A.y + B.y) / 2; for (const q of [A, B]) { q.x += dx * .6; q.y += dy * .6; } }
      for (let k = 0; k < 6; k++) limite(...vara(k), 2 * H[k]);
      for (let j = 0; j < 5; j++) if (une[j]) { const L = [vara(j)[1], ...eslabon(j), vara(j + 1)[0]], d = largoC / (N + 1); for (let i = 0; i <= N; i++) limite(L[i], L[i + 1], d, true, i === 0 ? .12 : .5, i === N ? .12 : .5); limite(L[0], L[N + 1], largoC, true); }
      if (cuelga) for (const [k, i] of [[0, 0], [5, 1]]) { const A = vara(k)[i]; A.x = ganchos[i][0]; A.y = ganchos[i][1]; } }   // cuelga de los dos extremos: la hoz por su punta de arriba y el martillo volteado, para que no tape a los demás
    if (cuelga) for (let k = 0; k < 6; k++) { const [A, B] = vara(k); if (toma?.k !== k) { A.px += (A.x - A.px) * .004; B.px += (B.x - B.px) * .004; } }
  }
  const velo = () => P.reduce((m, q) => Math.max(m, Math.abs(q.x - q.px), Math.abs(q.y - q.py)), 0);
  return {
    une, vara, get modo() { return modo; }, get toma() { return toma?.k ?? -1; }, meta,
    // `golpe`: sin animación, todo aparece ya en su sitio (o ya colgado y quieto).
    pasa(m, golpe = false, guarda = false) { modo = m; toma = null; resto = m === 'sueltos' ? 240 : 0; if (m === 'sueltos') { if (!guarda) une.fill(false); } else for (let j = 0; j < 5; j++) if (!une[j]) { une[j] = true; siembra(j); } ganchos = [[-.52, .58], [.66, .44]]; calma = 0; if (golpe) { for (let k = 0; k < 6; k++) { if (m !== 'encadenada') pon(k, ...meta(k)); } for (let j = 0; j < 5; j++) if (une[j]) siembra(j); if (m === 'encadenada') for (let i = 0; i < 1500; i++) paso(); for (const q of P) { q.px = q.x; q.py = q.y; } resto = 0; calma = 1; } },
    engancha(j, si) { if (une[j] === si) return; une[j] = si; if (si) siembra(j); calma = 0; },
    toca(x, y) { let m = .16, r = -1; for (let k = 0; k < 6; k++) { const [A, B] = vara(k), X = B.x - A.x, Y = B.y - A.y, u = Math.max(0, Math.min(1, ((x - A.x) * X + (y - A.y) * Y) / (X * X + Y * Y))), d = Math.hypot(A.x + X * u - x, A.y + Y * u - y), hx = -Y * .9, hy = X * .9, d2 = Math.hypot((A.x + B.x) / 2 + hx - x, (A.y + B.y) / 2 + hy - y) * .62, q = Math.min(d, d2); if (q < m) { m = q; r = k; } } return r; },
    agarra(k, x, y) { const [A, B] = vara(k); toma = { k, dx: (A.x + B.x) / 2 - x, dy: (A.y + B.y) / 2 - y, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }; resto = 0; calma = 0; }, lleva(x, y) { if (toma) { toma.x = x + toma.dx; toma.y = y + toma.dy; calma = 0; } },
    // Al soltar, si quedó cerca de su vecina (la anterior o la siguiente en el orden), se engancha. Devuelve qué cadenas nuevas hubo.
    suelta() { const k = toma?.k; toma = null; if (k === undefined || modo !== 'sueltos') return []; const R = []; for (const j of [k - 1, k]) if (j >= 0 && j < 5 && !une[j]) { const [, A] = vara(j), [B] = vara(j + 1); if (Math.hypot(A.x - B.x, A.y - B.y) < .20) { une[j] = true; siembra(j); R.push(j); } } calma = 0; return R; },
    avanza(dt) { if (calma >= 1 && !toma) return false; acum += Math.min(dt, .05); while (acum >= PASO) { paso(); acum -= PASO; if (resto > 0) resto--; } calma = velo() < (modo === 'encadenada' ? 3.2e-5 : 2e-5) && resto <= 0 ? calma + dt * 3 : 0; return true; },
    // Los puntos por donde pasa la cadena j, para poner sus argollas.
    curva: j => [vara(j)[1], ...eslabon(j), vara(j + 1)[0]],
  };
}
