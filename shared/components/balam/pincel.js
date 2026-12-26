// balam · el pincel de los murales. Pinta como el Códice de Dresde (láminas 46 a 50 y 60):
// la piel es el papel, el color va plano y con la brocha medio seca, el contorno es fino,
// engorda y se seca, y el campo se pinta rodeando la figura sin llegar siempre a la línea.
//
//   T('x,y x,y! …')            puntos escritos a mano; con ! hay esquina
//   curva(P, cerrada)          los une con una curva suave y devuelve puntos parejos
//   loc(o, an, m)              marco local: origen, ángulo y hacia dónde mira (1 o -1)
//   P = pintor(x, pal)         P.agua(pts, pigmento) · P.tinta(pts, { g }) · P.halo(lista)
const RU = Float32Array.from({ length: 1024 }, (_, i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; });
export const ruido = s => { const i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f); return RU[i & 1023] * (1 - u) + RU[(i + 1) & 1023] * u; };

export const T = s => s.trim().split(/\s+/).map(v => { const c = v.endsWith('!'), [a, b] = v.replace('!', '').split(','); return [+a, +b, c ? 1 : 0]; });
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mez = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const loc = (o, an, m = 1, k = 1) => { const c = Math.cos(an), s = Math.sin(an); return p => { const x = p[0] * k * m, y = p[1] * k; return [o[0] + x * c - y * s, o[1] + x * s + y * c, p[2]]; }; };

export function curva(P, cerrada = false, paso = .8) {
  const n = P.length, R = [], en = i => (cerrada ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), fin = cerrada ? n : n - 1;
  for (let i = 0; i < fin; i++) {
    const b = en(i), c = en(i + 1), a = b[2] ? b : en(i - 1), d = c[2] ? c : en(i + 2), l = dist(b, c); if (l < 1e-4) continue;
    const la = dist(a, b), ld = dist(c, d), t = k => { const u = (c[k] - a[k]) / (la + l || 1) * l, v = (d[k] - b[k]) / (l + ld || 1) * l; return [u, v]; }, [ux, vx] = t(0), [uy, vy] = t(1), m = Math.max(2, Math.ceil(l / paso));
    for (let j = 0; j < m; j++) { const s = j / m, s2 = s * s, s3 = s2 * s, h1 = 2 * s3 - 3 * s2 + 1, h2 = s3 - 2 * s2 + s, h3 = 3 * s2 - 2 * s3, h4 = s3 - s2; R.push([b[0] * h1 + ux * h2 + c[0] * h3 + vx * h4, b[1] * h1 + uy * h2 + c[1] * h3 + vy * h4]); }
  }
  if (!cerrada) R.push([P[n - 1][0], P[n - 1][1]]); return R;
}
export const ruta = (L, cerrada = true) => { const p = new Path2D(); for (const P of L) { P.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (cerrada) p.closePath(); } return p; };
export const ovalo = (c, a, b = a, an = 0, n = 26) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, x = Math.cos(t) * a, y = Math.sin(t) * b; return [c[0] + x * Math.cos(an) - y * Math.sin(an), c[1] + x * Math.sin(an) + y * Math.cos(an)]; });

const PIEL = new Set(['piel', 'pielc', 'pielo', 'papel', 'hueso', 'halo', 'estuco']);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), css = (c, a = 1) => `rgba(${c.map(v => Math.round(v)).join(',')},${a})`;

// un pintor que no pinta: junta los contornos de lo que se le pide, para el halo
export const calco = L => ({ tinta: (P, { g = 1, cerrada } = {}) => { if (cerrada ? g > .98 : g > 2) L.push(cerrada ? P : Object.assign(P.slice(), { ab: g })); }, agua() {}, plano() {}, punto() {}, halo() {} });

// pal: { nombre: [cargado, claro] , tinta, halo } en hexadecimal
export function pintor(x, pal) {
  const C = new Map(), col = (n, i, a = 1) => { const k = n + i + a; if (!C.has(k)) C.set(k, css(rgb(pal[n]?.[i] || n), a)); return C.get(k); };
  // la tinta va y viene: más cargada donde el pincel se apoya, más seca hacia la punta
  // un contorno no se cierra de una pasada: son varios trazos que se levantan en las vueltas y se enciman un poco, cada uno con su carga
  const trazos = (P, o) => {
    const { g, s } = o, n = P.length, D = P.map((p, i) => dist(p, P[(i + 1) % n])), tot = D.reduce((u, v) => u + v, 0), paso = tot / n, r = Math.max(1, Math.round(g * 1.6 / paso)), vuelta = i => { const p = P[(i + n) % n], u = P[(i - r + n * 9) % n], v = P[(i + r) % n]; return -((p[0] - u[0]) * (v[0] - p[0]) + (p[1] - u[1]) * (v[1] - p[1])) / ((dist(p, u) * dist(p, v)) || 1); };
    const busca = (i, r) => { let m = i, k = -9; for (let j = i - r; j <= i + r; j++) { const q = vuelta(j); if (q > k) { k = q; m = j; } } return m; }, i0 = busca(Math.floor(n / 2), Math.floor(n / 2)), C = [i0]; let i = i0, q = 0;
    while (true) { const l = Math.round(g * (15 + 11 * (ruido(s * 3.1 + q * 1.7) + 1)) / paso); if (i + l * 1.5 >= i0 + n) break; i = Math.max(i + 2, busca(i + l, Math.floor(l * .3))); C.push(i); q++; } C.push(i0 + n);
    const e = Math.max(1, Math.round(g * .5 / paso)); for (let j = 0; j + 1 < C.length; j++) { const L = []; for (let k = C[j] - e; k <= C[j + 1] + e; k++) L.push(P[((k % n) + n) % n]); const z = ruido(s * 5.3 + j * 2.9); tinta(L, { ...o, cerrada: false, g: g * (1 + .16 * z), ini: .22, fin: .4, s: s + j * 1.7, a: o.a * (.86 + .14 * ruido(s + j * 4.1)) }); }
  };
  const tinta = (P, { g = 1, ini = 1, fin = 1, cerrada = false, s = 0, c = 'tinta', a = 1, tiembla = 1, corrido = false } = {}) => {
    if (cerrada && !corrido && P.length > 24) { let l = 0; for (let i = 1; i < P.length; i++) l += dist(P[i], P[i - 1]); if (l > g * 34) return trazos(P, { g, s, c, a, tiembla }); }
    const n = P.length; if (n < 2) return; const A = [], B = []; let l = 0, tot = 0; for (let i = 1; i < n; i++) tot += dist(P[i], P[i - 1]); if (cerrada) tot += dist(P[0], P[n - 1]); const semilla = s * 17.3 + P[0][0] * .01, m = cerrada ? n + 1 : n;
    for (let i = 0; i < m; i++) {
      const p = P[i % n], u = P[cerrada ? (i + n - 1) % n : Math.max(0, i - 1)], v = P[cerrada ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], h = Math.hypot(dx, dy) || 1; if (i) l += dist(p, P[(i - 1) % n]);
      const q = l * .085 + semilla, cae = cerrada ? 1 : Math.min(1, (l + .15 * g) / (ini * g * 2.6 + .01)) ** .7 * Math.min(1, (tot - l + .1 * g) / (fin * g * 4.2 + .01)) ** .8, w = g * .5 * cae * (1 + .5 * ruido(q * .7) + .26 * ruido(q * 1.9 + 9) + .12 * ruido(q * 6.1)), e = tiembla * g * .16 * ruido(q * 2.3 + 40);
      const nx = -dy / h, ny = dx / h; A.push([p[0] + nx * (w + e), p[1] + ny * (w + e)]); B.push([p[0] - nx * (w - e), p[1] - ny * (w - e)]);
    }
    x.fillStyle = typeof c === 'string' ? col(c, 0, a) : c; x.beginPath(); A.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (cerrada) x.closePath(); for (let i = B.length - 1; i >= 0; i--) (cerrada && i === B.length - 1 ? x.moveTo(B[i][0], B[i][1]) : x.lineTo(B[i][0], B[i][1])); x.closePath(); x.fill();
  };
  // el pigmento va plano y con la brocha medio seca: deja papel en rayitas y no siempre llega a la línea. Por dentro, una segunda pasada de tinta diluida
  const agua = (R, pig, { orilla = 1, det, sombra = true } = {}) => {
    const arr = !(R instanceof Path2D) && (Array.isArray(R[0][0]) ? R : [R]), p = arr ? ruta(arr) : R, claro = PIEL.has(pig); x.save(); x.clip(p); x.fillStyle = col('halo', 0); x.fill(p);
    let X = 0, Y = 0, w = 0, h = 0; if (arr) { const q = arr.flat(), xs = q.map(p => p[0]), ys = q.map(p => p[1]); X = Math.min(...xs); Y = Math.min(...ys); w = Math.max(...xs) - X; h = Math.max(...ys) - Y; } const area = w * h, s0 = X * 1.37 + Y * 2.11 + area * .013;
    const corre = claro || area < 14 ? 0 : .32; x.translate(corre * ruido(s0), corre * ruido(s0 + 7)); x.fillStyle = col(pig, 0); x.fill(p); x.translate(-corre * ruido(s0), -corre * ruido(s0 + 7));
    if (area > 10) {
      const n = Math.min(420, area * (claro ? .1 : .3)); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = X + (ruido(i * 7.31 + s0) * .5 + .5) * w, b = Y + (ruido(i * 3.17 + s0 * 1.7 + 5) * .5 + .5) * h, nube = ruido(a * .16 + s0) + ruido(b * .21 + 9) + .5 * ruido(a * .5 - b * .6); if (nube < (claro ? .1 : .34)) continue; const l = .15 + 1.1 * (ruido(i * 1.9 + 3) * .5 + .5) ** 2, g = .08 + .26 * (ruido(i * 2.7) * .5 + .5) ** 2; x.strokeStyle = claro ? col(pig, 1, .42) : col('halo', 0, .35 + .4 * Math.min(1, nube)); x.lineWidth = g * (claro ? 2.6 : 1); x.beginPath(); x.moveTo(a - l, b + .1 * ruido(i)); x.lineTo(a + l, b + .1 * ruido(i + 4)); x.stroke(); }
      if (!claro) for (let i = 0; i < Math.min(12, area * .03); i++) { const a = X + (ruido(i * 5.3 + s0) * .5 + .5) * w, b = Y + (ruido(i * 9.1 + s0) * .5 + .5) * h; x.strokeStyle = col(pig, 1, .24); x.lineWidth = .8 + 1.4 * (ruido(i * 3.3) * .5 + .5); x.beginPath(); x.moveTo(a - 3.4, b); x.quadraticCurveTo(a, b + ruido(i) * .8, a + 3.4, b + ruido(i + 2) * .6); x.stroke(); }
    }
    det?.();
    if (sombra && orilla && arr && area > 20) for (const q of arr) tinta(q, { g: 1.15, cerrada: true, s: s0, a: .3 });
    x.restore();
  };
  const plano = (R, c, a = 1) => { x.fillStyle = col(c, 0, a); x.fill(R instanceof Path2D ? R : ruta(Array.isArray(R[0][0]) ? R : [R])); };
  const punto = (c, r, pig = 'tinta', s = 0) => { x.fillStyle = col(pig, 0); x.beginPath(); x.ellipse(c[0], c[1], r * (1 + .15 * ruido(s + 3)), r * (1 + .15 * ruido(s + 9)), s, 0, 7); x.fill(); };
  // el papel que asoma alrededor de cada cuerpo, disparejo: aquí toca la tinta y allá se separa, como cuando se rodea la figura a mano alzada
  const halo = (L, g = .62) => { for (const c of L) { const o = c.map((p, i) => { const u = c[(i + c.length - 1) % c.length], v = c[(i + 1) % c.length], h = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, e = g * (.45 + .75 * ruido(p[0] * .13 + p[1] * .09) + .4 * ruido(p[0] * .4 - p[1] * .31)); return [p[0], p[1], Math.max(0, e) + .3 + (c.ab || 0) / 2]; }); x.fillStyle = col('halo', 0); x.strokeStyle = x.fillStyle; x.lineCap = 'round'; const m = c.ab ? o.length - 1 : o.length; for (let i = 0; i < m; i++) { const u = o[i], v = o[(i + 1) % o.length]; x.lineWidth = u[2] + v[2]; x.beginPath(); x.moveTo(u[0], u[1]); x.lineTo(v[0], v[1]); x.stroke(); } if (!c.ab) x.fill(ruta([c])); } };
  return { x, pal, col, tinta, agua, plano, punto, halo };
}
