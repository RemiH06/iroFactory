// ══════════════════════════════════════════════════════
// El paño de Helios · pintor de la placa en relieve (relief-plate) para
// apolo. Un cuarto de las Cícladas, de arriba abajo, cada cosa con la
// técnica de su material (nada de vector parejo: todo trazo pasa por un
// pincel que adelgaza, tiembla y deja el pigmento acumulado al final):
//  · cornisa de mosaico: teselas de distinto tamaño que siguen el meandro
//    y las hiladas del fondo, con una hilada de teselas de oro,
//  · el muro de cal con las marcas de la llana,
//  · al centro el óculo de Helios con rayos de estuco dorado y laurel;
//    dentro no hay muro, se ve el cielo de la hora (helios-3d.js),
//  · dos nichos pintados al fresco como el de la primavera de Akrotiri
//    (rocas en franjas, lirios, golondrinas), con lagunas donde se cayó
//    la pintura; sobre cada arco, la lira o el trípode en oro,
//  · zócalo de azulejo de talavera pintado a mano (contorno de cobalto,
//    aguada, registro corrido, cuarteado del esmalte) con una cenefa, y al
//    centro un panel de azulejos con Oia sobre la caldera, pintado de corrido
//    por encima de las juntas; de atardecer, sus ventanas en oro.
// La máscara: el oro alto y metálico, la cal a media altura, las teselas y
// los azulejos un poco más altos con la junta hundida, el nicho hundido con
// su marco en relieve y el óculo vacío.
//   paint({ w, h, plaster, shade, glaze, grout, cobalt, wash, ochre, umber,
//           fresco, gold, lit }) → { color, mask }
// ══════════════════════════════════════════════════════
import { TAU, canvas, mix, pen } from '../relief-plate/pen.js';

const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = seed => { const r = rng(seed), T = Array.from({ length: 256 }, r); return x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return T[i & 255] + (T[(i + 1) & 255] - T[i & 255]) * s; }; };

export function paint({
  w = 2048, h = 1152,
  plaster = '#EEEFEA', shade = '#CBD2D8', glaze = '#F4F3EC', grout = '#C9C6BC',
  cobalt = ['#17337A', '#2D57A8'], wash = '#7F9BD0', ochre = '#C8963A', umber = '#4A4250',
  fresco = ['#C9A25A', '#8FA3B8', '#E6DCC6', '#5E7FA6'], gold = ['#6E5014', '#D8AE4E'], lit = false
}) {
  const color = canvas(w, h), mask = canvas(w, h);
  const C = color.getContext('2d'), M = mask.getContext('2d');
  const u = h / 100, cx = w / 2, cy = 50 * u, rand = rng(23), nz = noise(7);
  C.lineCap = M.lineCap = 'round'; C.lineJoin = M.lineJoin = 'round';
  const G = pen(C, M, { u, w, h, gold }), { P, line, solid, mirror, ring } = G;
  const R = (a, b) => a + rand() * (b - a);
  const hgt = v => `rgb(${v | 0},0,0)`;
  const fillM = (path, v) => { M.fillStyle = hgt(v); M.fill(path); };
  const poly = pts => { const p = P(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
  const circle = (x, y, r) => { const p = P(); p.arc(x, y, r, 0, TAU); return p; };
  const clip = (path, fn) => { C.save(); M.save(); C.clip(path); M.clip(path); fn(); C.restore(); M.restore(); };

  // ── el pincel: la línea se vuelve una cinta de ancho variable que tiembla
  // un poco, adelgaza al entrar y al salir y deja una gota al final
  const along = (pts, step) => { const out = []; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / step)); for (let k = i > 1 ? 1 : 0; k <= n; k++) out.push([a + (c - a) * k / n, b + (d - b) * k / n]); } return out; };
  const bez = (p0, p1, p2, p3, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0], s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]; });
  const arcPts = (x, y, r, a0, a1, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const brush = (pts, wd, col, { alpha = 0.92, taper = 0.25, wob = 0.06, pool = 0.3, ht = 0 } = {}) => {
    const q = along(pts, 0.25 * u), n = q.length; if (n < 2) return;
    const s0 = rand() * 900, L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const t = i / (n - 1), prof = Math.pow(Math.min(1, t / taper, (1 - t) / taper), 0.55);
      const off = (nz(s0 + i * 0.09) - 0.5) * wob * u * 2, hw = wd * (0.3 + 0.7 * prof) * (0.8 + 0.4 * nz(s0 + 50 + i * 0.13)) / 2;
      const x = q[i][0] + nx * off, y = q[i][1] + ny * off; L.push([x + nx * hw, y + ny * hw]); Rr.push([x - nx * hw, y - ny * hw]);
    }
    const rib = poly(L.concat(Rr.reverse()));
    C.globalAlpha = alpha; C.fillStyle = col; C.fill(rib);
    if (pool) { const [ex, ey] = q[n - 1]; C.globalAlpha = pool; C.fill(circle(ex, ey, wd * 0.5)); C.globalAlpha = pool * 0.5; C.fill(circle(q[0][0], q[0][1], wd * 0.35)); }
    C.globalAlpha = 1; if (ht) fillM(rib, ht);
  };
  // aguada: un relleno que no es parejo (manchas, pinceladas y el borde más cargado)
  const washFill = (path, col, { alpha = 0.8, dark = cobalt[0], strokes = 6, box } = {}) => {
    C.globalAlpha = alpha; C.fillStyle = col; C.fill(path);
    clip(path, () => {
      const [x0, y0, x1, y1] = box;
      for (let i = 0; i < strokes; i++) { const y = R(y0, y1), x = R(x0, x1), l = R(0.3, 0.9) * (x1 - x0); brush([[x - l / 2, y], [x + l / 2, y + R(-1, 1) * 0.2 * (y1 - y0)]], R(0.15, 0.35) * (y1 - y0), rand() < 0.6 ? dark : glaze, { alpha: R(0.08, 0.18), pool: 0, wob: 0.1 }); }
      C.globalAlpha = 0.35; C.strokeStyle = dark; C.lineWidth = Math.max(0.12 * u, 0.06 * (x1 - x0)); C.stroke(path);
    });
    C.globalAlpha = 1;
  };
  // forma blanda: contorno de un círculo deformado por ruido (lagunas, rocas, nubes)
  const blob = (x, y, rx, ry, rough = 0.3, n = 28) => { const s = rand() * 99; return poly(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + (nz(s + Math.cos(a) * 1.5 + 2) - 0.5) * 2 * rough; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; })); };

  // ── 0 · la cal con las marcas de la llana
  C.fillStyle = plaster; C.fillRect(0, 0, w, h); M.fillStyle = hgt(128); M.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) {
    const x = R(-5, 180) * u, y = R(-2, 100) * u, l = R(4, 16) * u, a = R(-0.5, 0.5) + (rand() < 0.5 ? 0 : Math.PI / 2.4), bend = R(-1, 1) * l * 0.25;
    const pts = bez([x, y], [x + Math.cos(a) * l * 0.33 - Math.sin(a) * bend, y + Math.sin(a) * l * 0.33 + Math.cos(a) * bend], [x + Math.cos(a) * l * 0.66 - Math.sin(a) * bend, y + Math.sin(a) * l * 0.66 + Math.cos(a) * bend], [x + Math.cos(a) * l, y + Math.sin(a) * l], 10);
    brush(pts, R(1.2, 4) * u, rand() < 0.55 ? shade : glaze, { alpha: R(0.04, 0.1), pool: 0, wob: 0.3, taper: 0.4 });
    M.globalAlpha = 0.12; M.strokeStyle = hgt(rand() < 0.5 ? 140 : 116); M.lineWidth = R(0.2, 0.8) * u; M.beginPath(); pts.forEach(([px, py], k) => (k ? M.lineTo(px, py) : M.moveTo(px, py))); M.stroke(); M.globalAlpha = 1;
  }
  for (let i = 0; i < 14000; i++) { const x = rand() * w, y = rand() * h, s = R(0.03, 0.09) * u; C.fillStyle = rand() < 0.5 ? shade : glaze; C.globalAlpha = 0.35; C.fillRect(x, y, s, s); }
  C.globalAlpha = 1;

  // ── 1 · la cornisa de mosaico: el meandro con teselas a lo largo de la línea, el fondo en hiladas
  { const y0 = 1.5 * u, st = 0.66 * u, top = y0, bot = y0 + 10 * st, ts = 0.58 * u;
    const key = [[0, 10], [0, 0], [8, 0], [8, 6], [4, 6], [4, 4], [6, 4], [6, 2], [2, 2], [2, 8], [10, 8], [10, 10]];
    const segs = []; for (let x0 = cx % (10 * st) - 20 * st; x0 < w + 10 * st; x0 += 10 * st) for (let i = 1; i < key.length; i++) segs.push([x0 + key[i - 1][0] * st, top + key[i - 1][1] * st, x0 + key[i][0] * st, top + key[i][1] * st]);
    const dist = (x, y) => { let d = 1e9; for (const [a, b, c, e] of segs) { if (Math.abs(x - (a + c) / 2) > 7 * st) continue; const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / (((c - a) ** 2 + (e - b) ** 2) || 1))); d = Math.min(d, Math.hypot(x - a - t * (c - a), y - b - t * (e - b))); } return d; };
    const band = P(); band.rect(0, top - 1.6 * ts, w, bot - top + 3.2 * ts); C.fillStyle = grout; C.fill(band); fillM(band, 104);
    const tess = (x, y, s, a, col, ht, metal) => { const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const k = s / 2 * R(0.82, 1); const px = i * k + R(-0.07, 0.07) * s, py = j * k + R(-0.07, 0.07) * s; return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]; }); const p = poly(pts); C.fillStyle = col; C.fill(p); M.fillStyle = metal ? `rgb(${ht},255,0)` : hgt(ht); M.fill(p); };
    for (const [a, b, c, e] of segs) { const L = Math.hypot(c - a, e - b), n = Math.max(1, Math.round(L / ts)), ang = Math.atan2(e - b, c - a); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; tess(a + (c - a) * t, b + (e - b) * t, ts * R(0.86, 1.04), ang + R(-0.12, 0.12), mix(cobalt[0], cobalt[1], R(0, 0.8)), 150); } }
    for (let y = top - 1.1 * ts, row = 0; y < bot + 1.2 * ts; y += ts * 1.02, row++) {
      const edge = y < top - 0.5 * ts || y > bot + 0.5 * ts;
      for (let x = (row % 2) * ts * 0.5 + R(0, 0.3) * ts; x < w; x += ts * R(0.92, 1.12)) {
        if (!edge && dist(x, y) < ts * 0.95) continue;
        if (edge) tess(x, y, ts * R(0.8, 1), R(-0.08, 0.08), mix(gold[0], gold[1], R(0.3, 1)), 175, true);
        else tess(x, y, ts * R(0.78, 0.98), R(-0.1, 0.1), mix(glaze, rand() < 0.5 ? shade : '#FFFDF6', R(0, 0.5)), 146);
      }
    }
    // la moldura de cal bajo la cornisa: relieve y su sombra
    const mold = P(); mold.rect(0, bot + 2 * ts, w, 1.1 * u); fillM(mold, 172);
    C.globalAlpha = 0.25; C.fillStyle = shade; C.fillRect(0, bot + 2 * ts + 1.1 * u, w, 0.7 * u); C.globalAlpha = 1; }

  // ── 2 · los nichos al fresco
  const lyre = (x, y, s) => { const box = P(); box.ellipse(x, y + s * 0.3, s * 0.24, s * 0.12, 0, 0, TAU); solid(box);
    const arms = P(); mirror(k => { arms.moveTo(x + k * s * 0.16, y + s * 0.26); arms.bezierCurveTo(x + k * s * 0.42, y + s * 0.05, x + k * s * 0.08, y - s * 0.2, x + k * s * 0.3, y - s * 0.42); }); line(arms, 0.32 * u);
    const bar = P(); bar.moveTo(x - s * 0.32, y - s * 0.31); bar.lineTo(x + s * 0.32, y - s * 0.31); line(bar, 0.24 * u);
    const str = P(); for (let i = -2; i <= 2; i++) { str.moveTo(x + i * s * 0.06, y - s * 0.31); str.lineTo(x + i * s * 0.06, y + s * 0.26); } line(str, 0.07 * u); };
  const tripod = (x, y, s) => { const bowl = P(); bowl.moveTo(x - s * 0.32, y - s * 0.18); bowl.quadraticCurveTo(x, y + s * 0.22, x + s * 0.32, y - s * 0.18); bowl.closePath(); solid(bowl);
    const legs = P(); [-1, 0, 1].forEach(k => { legs.moveTo(x + k * s * 0.22, y); legs.lineTo(x + k * s * 0.36, y + s * 0.46); }); line(legs, 0.24 * u);
    mirror(k => ring(x + k * s * 0.2, y - s * 0.3, s * 0.09, 0, TAU, 0.12 * u)); };
  const archPts = (x, yb, aw, ah, n = 40) => { const r = aw / 2; return [[x - r, yb], ...arcPts(x, yb - ah + r, r, Math.PI, TAU, n), [x + r, yb]]; };
  const lily = (x, y, len, lean, s) => {
    const tip = [x + lean * len * 0.3, y - len];
    brush(bez([x, y], [x + lean * len * 0.05, y - len * 0.4], [tip[0] - lean * len * 0.1, y - len * 0.75], tip, 16), 0.32 * u, umber, { alpha: 0.75, wob: 0.03 });
    brush(bez([x, y - len * 0.3], [x - lean * len * 0.25, y - len * 0.45], [x - lean * len * 0.4, y - len * 0.55], [x - lean * len * 0.5, y - len * 0.7], 10), 0.5 * u, fresco[3], { alpha: 0.7, pool: 0 });
    for (const k of [-1, 1]) brush(bez(tip, [tip[0] + k * s * 0.6, tip[1] - s * 0.15], [tip[0] + k * s * 0.95, tip[1] - s * 0.8], [tip[0] + k * s * 0.55, tip[1] - s * 1.2], 14), 0.55 * s, fresco[3], { alpha: 0.82, taper: 0.45, pool: 0.15 });
    for (const k of [-0.22, 0, 0.22]) brush([[tip[0], tip[1] - s * 0.15], [tip[0] + k * s, tip[1] - s * 1.05]], 0.08 * u, ochre, { alpha: 0.9, pool: 0.6 });
  };
  const swallow = (x, y, s, dir, tilt) => {
    const T = (px, py) => [x + (px * Math.cos(tilt) - py * Math.sin(tilt)) * dir * s, y + px * Math.sin(tilt) * dir * s + py * Math.cos(tilt) * s];
    brush([T(0.5, 0), T(0.1, -0.05), T(-0.35, 0.02)], 0.2 * s, umber, { alpha: 0.85, taper: 0.4 });
    brush(bez(T(0.05, -0.02), T(-0.05, -0.4), T(-0.3, -0.6), T(-0.7, -0.75), 12), 0.16 * s, umber, { alpha: 0.85, taper: 0.5 });
    brush(bez(T(0.08, 0.02), T(0.15, 0.35), T(0.35, 0.5), T(0.7, 0.6), 12), 0.14 * s, umber, { alpha: 0.8, taper: 0.5 });
    for (const k of [-1, 1]) brush([T(-0.3, 0.02), T(-0.75, 0.02 + k * 0.16)], 0.06 * s, umber, { alpha: 0.85, taper: 0.6 });
    brush([T(0.35, 0.04), T(0.05, 0.06)], 0.08 * s, fresco[2], { alpha: 0.7, pool: 0 });
  };
  mirror(s => {
    const x = cx + s * 61 * u, nb = 71.5 * u, nw = 23 * u, nh = 50 * u;
    const outer = poly(archPts(x, nb + 0.6 * u, nw + 2.6 * u, nh + 2 * u)), inner = poly(archPts(x, nb, nw, nh));
    C.fillStyle = mix(plaster, glaze, 0.5); C.fill(outer); fillM(outer, 162);
    C.fillStyle = mix(plaster, fresco[2], 0.35); C.fill(inner); fillM(inner, 104);
    clip(inner, () => {
      // las rocas en franjas onduladas que suben del piso, cada franja de un color, con el contorno oscuro
      const x0 = x - nw / 2, x1 = x + nw / 2;
      for (const [rx, rw, rh] of [[x0 + nw * R(0.15, 0.25), nw * 0.42, 15], [x1 - nw * R(0.15, 0.25), nw * 0.4, 11], [x + R(-1, 1) * u, nw * 0.3, 7.5]]) {
        for (let k = 0; k < 4; k++) {
          const hh = (rh - k * 2.6) * u, ww = rw * (1 - k * 0.14), sd = rand() * 50;
          const pts = [[rx - ww, nb + 2 * u], ...Array.from({ length: 25 }, (_, i) => { const t = i / 24, xx = rx - ww + 2 * ww * t; return [xx, nb - hh * Math.pow(Math.sin(t * Math.PI), 0.8) + (nz(sd + t * 6) - 0.5) * 2.2 * u]; }), [rx + ww, nb + 2 * u]];
          const p = poly(pts); C.globalAlpha = 0.85; C.fillStyle = fresco[k % 3 === 0 ? 0 : k % 3 === 1 ? 1 : 2]; C.fill(p); C.globalAlpha = 1;
          brush(pts.slice(1, -1), 0.22 * u, umber, { alpha: 0.55, pool: 0, wob: 0.08 });
          if (k === 0) { const tops = [0.3, 0.5, 0.7].map(t => pts[1 + Math.round(t * 24)]); tops.forEach(([lx, ly], j) => lily(lx, ly + 0.6 * u, R(4.5, 7) * u, (j - 1) * 0.8 + R(-0.2, 0.2), 1.1 * u)); }
        }
      }
      swallow(x - s * 4 * u, 33 * u, 3.2 * u, s, -0.25); swallow(x + s * 3 * u, 30 * u, 3 * u, -s, 0.2);
      // lagunas: donde se cayó la pintura queda el mortero de abajo, áspero, más bajo y con el canto
      // marcado; salen sobre todo en el piso y en los costados, donde pega la humedad
      const mortar = mix(fresco[2], shade, 0.45); // mix() solo lee hexadecimal: no anidarlo
      for (const [lx, ly, rx, ry] of [[x0 + R(0, 2) * u, nb - R(2, 6) * u, R(3, 5), R(3, 5)], [x + s * R(3, 8) * u, nb - R(0, 2) * u, R(4, 6), R(1.5, 3)], [s > 0 ? x1 : x0, nb - nh * R(0.35, 0.6), R(1.5, 2.5), R(3, 6)]]) {
        const b = blob(lx, ly, rx * u, ry * u, 0.55, 11);
        C.fillStyle = mortar; C.fill(b);
        clip(b, () => { for (let k = 0; k < 140; k++) { const px = lx + R(-rx, rx) * u, py = ly + R(-ry, ry) * u, sz = R(0.05, 0.22) * u; C.globalAlpha = R(0.1, 0.25); C.fillStyle = rand() < 0.35 ? umber : glaze; C.fillRect(px, py, sz, sz); } C.globalAlpha = 1; });
        C.globalAlpha = 0.55; C.strokeStyle = mix(umber, fresco[0], 0.3); C.lineWidth = 0.12 * u; C.stroke(b); C.globalAlpha = 1; fillM(b, 92);
      }
      // la sombra del arco hacia dentro del nicho, tibia y corta
      const g = C.createLinearGradient(0, nb - nh, 0, nb - nh + 9 * u); g.addColorStop(0, 'rgba(70,72,90,0.14)'); g.addColorStop(1, 'rgba(70,72,90,0)'); C.fillStyle = g; C.fillRect(x0, nb - nh, nw, 9 * u);
    });
    (s < 0 ? lyre : tripod)(x, nb - nh - 4.4 * u, 6.5 * u);
  });

  // ── 3 · el zócalo de talavera: cenefa, azulejos pintados a mano y el panel de Oia
  const zt = 74.5 * u, T = 6.4 * u, gr = 0.14 * u, ct = zt + T / 2, pw = 8, px0 = cx - pw / 2 * T, px1 = cx + pw / 2 * T;
  { const z = P(); z.rect(0, zt - 0.5 * u, w, h - zt + 0.5 * u); C.fillStyle = grout; C.fill(z); fillM(z, 100);
    C.globalAlpha = 0.3; C.fillStyle = shade; C.fillRect(0, zt - 1.4 * u, w, 0.9 * u); C.globalAlpha = 1; }
  const tileBody = (x, y, tw, th) => { const p = P(); p.roundRect(x + gr + R(-0.03, 0.03) * u, y + gr + R(-0.03, 0.03) * u, tw - 2 * gr, th - 2 * gr, 0.35 * u); C.fillStyle = mix(glaze, rand() < 0.5 ? shade : '#FFFDF4', R(0, 0.35)); C.fill(p); fillM(p, R(138, 146)); return p; };
  const x0t = cx % T - T;
  // la cenefa: un roleo de cobalto con hojas de ocre, media pieza de alto
  for (let x = x0t; x < w; x += T) clip(tileBody(x, zt, T, T / 2), () => {
    const y = zt + T / 4, o = R(-0.08, 0.08) * u;
    brush(bez([x, y], [x + T * 0.25, y - T * 0.22], [x + T * 0.25, y + T * 0.22], [x + T * 0.5, y], 14), 0.22 * u, cobalt[0], { taper: 0.1 });
    brush(bez([x + T * 0.5, y], [x + T * 0.75, y - T * 0.22], [x + T * 0.75, y + T * 0.22], [x + T, y], 14), 0.22 * u, cobalt[0], { taper: 0.1 });
    for (const [lx, d] of [[0.25, -1], [0.75, 1]]) { const p = blob(x + T * lx + o, y + d * T * 0.1 + o, T * 0.07, T * 0.045, 0.2, 14); washFill(p, ochre, { alpha: 0.85, dark: '#8A5E1C', strokes: 2, box: [x + T * (lx - 0.1), y - T * 0.2, x + T * (lx + 0.1), y + T * 0.2] }); }
    brush([[x, zt + 0.35 * u], [x + T, zt + 0.35 * u]], 0.16 * u, cobalt[1], { taper: 0.05, pool: 0 });
    brush([[x, ct - 0.35 * u], [x + T, ct - 0.35 * u]], 0.16 * u, cobalt[1], { taper: 0.05, pool: 0 });
  });
  // las piezas del campo: roseta de ocho pétalos, hojas en las esquinas que forman otra flor entre cuatro
  const tile = (x, y) => clip(tileBody(x, y, T, T), () => {
    const X = x + T / 2 + R(-0.1, 0.1) * u, Y = y + T / 2 + R(-0.1, 0.1) * u, o = [R(-0.12, 0.12) * u, R(-0.12, 0.12) * u], rot = R(-0.06, 0.06);
    for (let k = 0; k < 8; k++) { const a = rot + k * TAU / 8, L = T * (k % 2 ? 0.2 : 0.29), bw = T * (k % 2 ? 0.05 : 0.075);
      const tipP = [X + Math.cos(a) * L, Y + Math.sin(a) * L], m = [X + Math.cos(a) * L * 0.5, Y + Math.sin(a) * L * 0.5], n = [-Math.sin(a) * bw, Math.cos(a) * bw];
      const pts = [...bez([X, Y], [m[0] + n[0], m[1] + n[1]], [tipP[0] + n[0] * 0.5, tipP[1] + n[1] * 0.5], tipP, 8), ...bez(tipP, [tipP[0] - n[0] * 0.5, tipP[1] - n[1] * 0.5], [m[0] - n[0], m[1] - n[1]], [X, Y], 8)];
      washFill(poly(pts.map(([a1, b1]) => [a1 + o[0], b1 + o[1]])), k % 2 ? wash : cobalt[1], { alpha: 0.78, strokes: 2, box: [X - L, Y - L, X + L, Y + L] });
      brush(pts, 0.1 * u, cobalt[0], { alpha: 0.9, pool: 0.25, taper: 0.15 }); }
    washFill(circle(X + o[0], Y + o[1], T * 0.07), ochre, { alpha: 0.9, dark: '#8A5E1C', strokes: 1, box: [X - T * 0.07, Y - T * 0.07, X + T * 0.07, Y + T * 0.07] });
    brush(arcPts(X, Y, T * 0.075, 0, TAU, 18), 0.09 * u, cobalt[0], { taper: 0.05 });
    for (const [ax, ay] of [[x, y], [x + T, y], [x, y + T], [x + T, y + T]]) {
      const a0 = Math.atan2(Y - ay, X - ax);
      brush(arcPts(ax, ay, T * 0.31, a0 - 0.8, a0 + 0.8, 14), 0.14 * u, cobalt[0], { pool: 0.2 });
      for (const d of [-0.42, 0, 0.42]) { const a = a0 + d, l = T * (d ? 0.17 : 0.22); brush([[ax + Math.cos(a) * T * 0.04, ay + Math.sin(a) * T * 0.04], [ax + Math.cos(a) * l, ay + Math.sin(a) * l]], T * 0.07, cobalt[1], { alpha: 0.8, taper: 0.5, pool: 0.2 }); }
    }
    // el cuarteado del esmalte
    for (let k = 0; k < 3; k++) { let cxk = x + R(0, T), cyk = y + R(0, T), a = R(0, TAU); const pts = [[cxk, cyk]]; for (let j = 0; j < 8; j++) { a += R(-0.9, 0.9); cxk += Math.cos(a) * 0.5 * u; cyk += Math.sin(a) * 0.5 * u; pts.push([cxk, cyk]); } C.globalAlpha = 0.1; C.strokeStyle = umber; C.lineWidth = 0.04 * u; C.beginPath(); pts.forEach(([a1, b1], j) => (j ? C.lineTo(a1, b1) : C.moveTo(a1, b1))); C.stroke(); C.globalAlpha = 1; }
  });
  const rows = Math.ceil((h - ct) / T);
  for (let r = 0; r < rows; r++) for (let x = x0t; x < w; x += T) { const y = ct + r * T; if (x >= px0 - 1 && x < px1 - 1) tileBody(x, y, T, T); else tile(x, y); }

  // el panel de Oia: una escena pintada en cobalto de corrido sobre ocho por cuatro piezas
  { const py0 = ct, py1 = Math.min(h, ct + rows * T), PW = px1 - px0, PH = py1 - py0, X = t => px0 + t * PW, Y = t => py0 + t * PH;
    const panel = P(); panel.rect(px0, py0, PW, PH);
    clip(panel, () => {
      const hz = 0.5;
      // cielo: pinceladas horizontales de aguada, más cargadas arriba
      for (let i = 0; i < 26; i++) { const t = Math.pow(rand(), 1.6) * hz * 0.92, x = X(R(-0.1, 1)), l = R(0.15, 0.5) * PW; brush([[x, Y(t)], [x + l * 0.5, Y(t) + R(-0.4, 0.4) * u], [x + l, Y(t) + R(-0.3, 0.3) * u]], R(0.4, 1.2) * u, rand() < 0.3 ? cobalt[1] : wash, { alpha: R(0.25, 0.55) * (1 - t * 1.2), pool: 0, wob: 0.1, taper: 0.35 }); }
      // nubes: el blanco del esmalte reservado con un borde de aguada debajo
      for (const [t, l] of [[0.18, 0.55], [0.3, 0.8]]) brush(bez([X(l - 0.14), Y(t)], [X(l - 0.05), Y(t) - 1.2 * u], [X(l + 0.05), Y(t) - 1 * u], [X(l + 0.14), Y(t)], 16), 0.5 * u, cobalt[1], { alpha: 0.45, pool: 0 });
      // la isla al fondo, Thirasia, baja y clara
      { const pts = [[X(0.55), Y(hz)], ...Array.from({ length: 20 }, (_, i) => { const t = i / 19; return [X(0.55 + t * 0.45), Y(hz) - (Math.sin(t * Math.PI) * 2.2 + nz(t * 5 + 3) * 1.2) * u]; }), [X(1.02), Y(hz)]]; washFill(poly(pts), wash, { alpha: 0.85, strokes: 3, box: [X(0.55), Y(hz) - 4 * u, X(1), Y(hz)] }); brush(pts.slice(1, -1), 0.14 * u, cobalt[1], { alpha: 0.8, pool: 0 }); }
      // el mar: pinceladas cortas y apretadas, más oscuras hacia abajo
      for (let i = 0; i < 120; i++) { const t = hz + Math.pow(rand(), 0.8) * (1 - hz), x = X(R(0.25, 1.05)), l = R(0.6, 3) * u * (0.6 + (t - hz) * 2); brush([[x, Y(t)], [x + l, Y(t) + R(-0.1, 0.1) * u]], R(0.18, 0.4) * u, rand() < (t - hz) * 1.6 ? cobalt[0] : cobalt[1], { alpha: R(0.5, 0.9), pool: 0.2, taper: 0.4 }); }
      brush([[X(0.25), Y(hz)], [X(1.02), Y(hz)]], 0.12 * u, cobalt[1], { alpha: 0.6, pool: 0 });
      // la caldera: el risco a la izquierda, plano arriba, que se corta casi a plomo y se abre en talud al mar
      const edge = t => { const k = t < 0.27 ? 0.36 + 0.03 * t / 0.27 : 0.39 + 0.61 * Math.pow(Math.min(1, (t - 0.27) / 0.15), 0.45); return Y(k) + (nz(t * 23 + 11) - 0.5) * 1.3 * u + (nz(t * 70 + 4) - 0.5) * 0.5 * u; };
      const cliff = [[X(-0.02), Y(1.02)], ...Array.from({ length: 48 }, (_, i) => { const t = -0.02 + i / 47 * 0.46; return [X(t), edge(Math.max(0, t))]; }), [X(0.44), Y(1.02)]];
      washFill(poly(cliff), cobalt[0], { alpha: 0.88, dark: '#0E214F', strokes: 10, box: [X(0), Y(0.3), X(0.44), Y(1)] });
      for (let k = 0; k < 9; k++) { const t = R(0.42, 0.97); brush([[X(-0.02), Y(t)], [X(R(0.1, 0.3)), Y(t + R(-0.04, 0.04))]], R(0.2, 0.6) * u, rand() < 0.5 ? wash : '#0E214F', { alpha: R(0.25, 0.45), pool: 0, wob: 0.2 }); }
      // Oia: casas reservadas en blanco, apretadas en tres filas arriba del risco y unas cuantas que se
      // derraman por la pared; cúpulas, un campanario y el molino del cabo
      const houses = [];
      for (let j = 2; j >= 0; j--) for (let t = R(0, 0.02) + j * 0.012; t < 0.25 - j * 0.02; t += R(0.03, 0.05)) houses.push([t, j + R(-0.25, 0.25), 1]);
      for (const t of [0.262, 0.285, 0.3]) houses.push([t + R(-0.004, 0.004), R(-1.6, -0.6), R(0.6, 0.75)]);
      for (const [t, j, sc] of houses) {
        const hw = R(2, 3.3) * u * sc, hh = R(1.5, 2.6) * u * sc, x = X(t), base = (j < 0 ? edge(t + hw / PW) : edge(Math.min(0.26, t))) + 0.6 * u - j * R(1.5, 2) * u, top = base - hh;
        const body = poly([[x, base], [x + R(-0.05, 0.05) * u, top], [x + hw, top + R(-0.08, 0.08) * u], [x + hw + R(-0.05, 0.05) * u, base]]);
        C.fillStyle = mix(glaze, '#FFFDF4', 0.4); C.fill(body);
        brush([[x + hw, top], [x + hw, base]], 0.45 * u, wash, { alpha: 0.6, pool: 0, taper: 0.1 });
        brush([[x, top], [x + hw, top]], 0.1 * u, cobalt[1], { alpha: 0.75, pool: 0 });
        const nW = Math.max(1, Math.round(hw / (1.1 * u)));
        for (let k = 0; k < nW; k++) { const wx = x + (k + 0.5) * hw / nW, wy = top + hh * R(0.45, 0.6), on = lit && rand() < 0.65; brush([[wx, wy], [wx, wy + 0.5 * u]], 0.32 * u, on ? gold[1] : cobalt[0], { alpha: 0.95, pool: 0.3 }); if (on) { const d = circle(wx, wy + 0.25 * u, 0.22 * u); M.fillStyle = 'rgb(170,255,0)'; M.fill(d); } }
        const r = rand();
        if (r < 0.14) washFill(poly(arcPts(x + hw / 2, top, hw * 0.34, Math.PI, TAU, 14)), cobalt[1], { alpha: 0.95, strokes: 1, box: [x, top - hw * 0.34, x + hw, top] });
        else if (r < 0.2) { const bx = x + hw * 0.3, bw2 = hw * 0.4; C.fillStyle = mix(glaze, '#FFFDF4', 0.4); C.fill(poly([[bx, top], [bx, top - 1.6 * u], [bx + bw2 / 2, top - 2.1 * u], [bx + bw2, top - 1.6 * u], [bx + bw2, top]])); brush([[bx + bw2 / 2, top - 1.4 * u], [bx + bw2 / 2, top - 0.8 * u]], 0.28 * u, cobalt[0], { pool: 0.3 }); }
      }
      { const t = 0.06, mx = X(t), mb = edge(t) - 4.6 * u; C.fillStyle = mix(glaze, '#FFFDF4', 0.4); C.fill(poly([[mx - 0.8 * u, mb], [mx - 0.6 * u, mb - 3 * u], [mx + 0.6 * u, mb - 3 * u], [mx + 0.8 * u, mb]])); brush([[mx + 0.6 * u, mb - 3 * u], [mx + 0.8 * u, mb]], 0.25 * u, wash, { alpha: 0.6, pool: 0 });
        for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; brush([[mx, mb - 3.2 * u], [mx + Math.cos(a) * 2.4 * u, mb - 3.2 * u + Math.sin(a) * 2.4 * u]], 0.12 * u, cobalt[0], { pool: 0.2 }); } }
      // una barca de vela en la caldera
      { const bx = X(0.7), by = Y(0.72); brush([[bx - 1.1 * u, by], [bx + 1.1 * u, by]], 0.4 * u, cobalt[0], { pool: 0.3 }); C.fillStyle = mix(glaze, '#FFFDF4', 0.5); C.fill(poly([[bx, by - 0.3 * u], [bx, by - 2.6 * u], [bx + 1.3 * u, by - 0.4 * u]])); brush([[bx, by - 0.2 * u], [bx, by - 2.7 * u]], 0.08 * u, cobalt[0], { pool: 0 }); }
      // el marco pintado del panel
      for (const [ins, wd, col] of [[0.35, 0.3, cobalt[0]], [0.9, 0.5, ochre], [1.45, 0.14, cobalt[0]]]) { const i = ins * u, c = [[px0 + i, py0 + i], [px1 - i, py0 + i], [px1 - i, py1 - i], [px0 + i, py1 - i]]; for (let k = 0; k < 4; k++) brush([c[k], c[(k + 1) % 4]], wd * u, col, { alpha: 0.85, pool: 0, taper: 0.02 }); }
    });
  }
  // las juntas, por encima de la pintura: el panel se pinta de corrido y la junta lo corta
  { C.strokeStyle = grout; M.strokeStyle = hgt(100); C.lineWidth = M.lineWidth = 2 * gr; const g = P();
    for (let x = px0; x <= px1 + 1; x += T) { g.moveTo(x, ct); g.lineTo(x, h); }
    for (let y = ct; y < h; y += T) { g.moveTo(px0, y); g.lineTo(px1, y); }
    C.stroke(g); M.stroke(g); }

  // ── 4 · el óculo de Helios: rayos de estuco dorado y laurel sobre la cal; dentro, el cielo
  { const Rr = 21 * u;
    const ringP = circle(cx, cy, Rr + 3.4 * u); fillM(ringP, 168);
    C.globalAlpha = 0.5; C.strokeStyle = shade; C.lineWidth = 0.5 * u; C.stroke(circle(cx, cy, Rr + 3.6 * u)); C.globalAlpha = 1;
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24 + R(-0.01, 0.01), len = Rr + (k % 2 ? R(9.5, 10.5) : R(14, 15.2)) * u, r0 = Rr + 3.8 * u, bw = (k % 2 ? 0.7 : 1.05) * u, n = [-Math.sin(a), Math.cos(a)];
      if (cy + Math.sin(a) * len > zt - 1.5 * u) continue; // el zócalo tapa los de abajo
      const p = P(); p.moveTo(cx + Math.cos(a) * r0 + n[0] * bw, cy + Math.sin(a) * r0 + n[1] * bw); p.quadraticCurveTo(cx + Math.cos(a) * (r0 + len) / 2 + n[0] * bw * 0.4, cy + Math.sin(a) * (r0 + len) / 2 + n[1] * bw * 0.4, cx + Math.cos(a) * len, cy + Math.sin(a) * len); p.quadraticCurveTo(cx + Math.cos(a) * (r0 + len) / 2 - n[0] * bw * 0.4, cy + Math.sin(a) * (r0 + len) / 2 - n[1] * bw * 0.4, cx + Math.cos(a) * r0 - n[0] * bw, cy + Math.sin(a) * r0 - n[1] * bw); p.closePath(); solid(p);
    }
    // laurel: hojas sueltas de oro, cada una un poco distinta
    { const lr = Rr + 1.9 * u; ring(cx, cy, lr, -Math.PI / 2 + 0.2, Math.PI * 1.5 - 0.2, 0.12 * u);
      for (let i = 0; i <= 52; i++) { const a = -Math.PI / 2 + 0.2 + (TAU - 0.4) * i / 52; for (const k of [-1, 1]) { const leaf = P(); leaf.ellipse(cx + Math.cos(a) * (lr + k * 0.5 * u), cy + Math.sin(a) * (lr + k * 0.5 * u), R(0.6, 0.85) * u, R(0.22, 0.3) * u, a + Math.PI / 2 + k * R(0.4, 0.6), 0, TAU); solid(leaf); } } }
    C.save(); C.globalCompositeOperation = 'destination-out'; C.fill(circle(cx, cy, Rr)); C.restore();
    M.fillStyle = 'rgb(0,0,0)'; M.fill(circle(cx, cy, Rr));
    ring(cx, cy, Rr, 0, TAU, 0.8 * u); }

  return { color, mask };
}
