// Lo que da la planta: hoja de menta, mora azul, cereza, pitahaya y flor de vainilla.
import { TAU, azar, sua, mez, ruido, V, base, en, dir, curva } from './malla.js';
import { T, P } from './tipos.js';

// Ramita: pedicelos, espolones, raíces aéreas. e = color (0 verde, 1 leñoso).
export function ramita(M, pts, r0, r1, { parte, id = M.nueva(), sem = 0, s = 6, e = 0, nu = 8, nv = 20, bulto = 0, cara } = {}) {
  const C = curva(pts, nv, cara);
  M.tubo(C, nu, nv, (v, a) => (mez(r0, r1, v) + bulto * sua(.8, 1, v) + bulto * .5 * sua(.12, 0, v)) * (1 + .05 * ruido(v * 14, a, sem)), { tipo: T.RAMITA, parte, id, sem }, { s0: s, e: () => e });
  return C;
}
// Sólido de revolución sobre una base; `def` deforma radio y altura. `media`: solo la mitad de atrás.
function giro(M, b, R, m, { nu, nv, r, y, def = null, media = false, s = 6, e = 0 }) {
  M.rejilla(nu, nv, (u, v, o) => {
    const a = media ? Math.PI / 2 + u * Math.PI : u * TAU; let rr = r(v), yy = y(v), dx = 0, dz = 0; if (def) { const d = def(a, v, rr, yy); rr = d[0]; yy = d[1]; }
    o.p = en(b, Math.sin(a) * rr * R + dx, yy * R, Math.cos(a) * rr * R + dz); o.uv = [a * R, v * R * 3]; o.q = [a, v]; o.s = s + (1 - yy) * R; o.e = e;
  }, m, { cierra: !media, voltea: y(0) > y(1) });
}
// Cara plana de una mitad: el perfil lleno.
function tapa(M, b, R, m, { r, y, nu = 60, nv = 60, s = 6, relieve = null }) {
  M.rejilla(nu, nv, (u, v, o) => { const w = u * 2 - 1, x = w * r(v), yy = y(v); o.p = en(b, x * R, yy * R, (relieve ? relieve(x, yy) : 0) * R); o.uv = [x * R, yy * R]; o.q = [x, yy]; o.e = w; o.s = s; }, m, { voltea: y(0) > y(1) });
}

// ── Hoja: menta ──
// Limbo aovado y aserrado, abollonado entre nervios. `c` (en el shader también) dice en qué nervio cae cada punto.
const contorno = v => Math.pow(Math.max(v, 0), .62) * Math.pow(Math.max(1 - v, 0), .92) / .4437;
export function hoja(M, o, d, { L = 1, W = .27, cara = [0, 0, 1], caida = .9, alza = .25, doblez = .22, onda = .02, giro: tw = 0, s = 6, sem = 0, dientes = 12, nu = 40, tallo = .12, parte = P.HOJA } = {}) {
  const b = base(o, d, cara), id = M.nueva(), nv = dientes * 7, H = 60, cy = [0], cz = [0], ph = sem * 40;
  for (let i = 1; i <= H; i++) { const f = alza - caida * Math.pow(i / H, 1.25); cy.push(cy[i - 1] + Math.cos(f) / H); cz.push(cz[i - 1] + Math.sin(f) / H); }
  const nervio = v => { const f = Math.min(H - 1e-6, v * H), i = Math.floor(f), t = f - i, a = alza - caida * Math.pow(v, 1.25); return [mez(cy[i], cy[i + 1], t) * L, mez(cz[i], cz[i + 1], t) * L, a]; };
  const pt = tallo * L, off = dir(b, 0, pt, 0), b2 = { ...b, o: V.s(o, off) };
  M.con(o, M.tau(s) + .05, () => {
  ramita(M, [o, V.s(o, V.k(off, .5)), V.s(b2.o, dir(b, 0, .02 * L, .004))], .024 * L + .006, .015 * L + .004, { parte, id, s, nv: 6, nu: 7, e: -1 });
  M.rejilla(nu, nv, (u, v, k) => {
    const w = u * 2 - 1, aw = Math.abs(w), dn = v * dientes + .15, f = dn - Math.floor(dn), vivo = sua(0, .07, v) * sua(1, .95, v);
    const sierra = (Math.pow(f, 1.3) - .42) * .17 * vivo * Math.pow(aw, 7), ancho = W * L * contorno(v) * (1 + sierra), x = w * ancho, [y, z, a] = nervio(v);
    const c = v - .15 * Math.pow(aw, 1.35) * (1 - v * .45), g = Math.abs(Math.sin(Math.PI * c * 8)), bom = .03 * L * Math.pow(g, .55) * (1 - aw ** 3) * sua(0, .14, aw) * sua(0, .1, v) * sua(1, .86, v);
    const h = bom - .018 * L * Math.exp(-((w / .07) ** 2)) + doblez * Math.abs(x) + onda * L * Math.sin(v * 11 + ph + Math.sign(w)) * aw * aw + .004 * L * ruido(w * 5, v * 14, sem * 9);
    const t = tw * v, ct = Math.cos(t), st = Math.sin(t), X = x * ct - h * st, Z = x * st + h * ct;
    k.p = en(b2, X, y - Math.sin(a) * Z, z + Math.cos(a) * Z); k.uv = [x, v * L]; k.q = [w, v]; k.s = s + pt + (c + aw * W * 1.1 * contorno(v)) * L; k.e = 8;
  }, { tipo: T.HOJA, parte, id, sem });
  });
}

// ── Baya: mora azul ──
// Una esfera achatada con la corona del cáliz: cinco lóbulos y el disco hundido.
export function mora(M, o, d, R, { s = 8, sem = 0, verde = 0, cara } = {}) {
  const b = base(o, V.k(d, -1), cara), id = M.nueva(); // y apunta hacia el pedicelo; la corona queda en −y
  giro(M, b, R, { tipo: T.BAYA, parte: P.BAYA, id, sem }, {
    nu: 60, nv: 54, s, e: verde, r: v => v, y: v => 1 - v, def: (a, v) => {
      const lob = .5 + .5 * Math.cos(a * 5 + sem * 6), A = .74; // hasta A es el cuerpo; después, la corona y el disco
      if (v < A) { const f = v / A * 2.62, k = 1 + .015 * ruido(Math.cos(a) * 2, Math.sin(a) * 2, f * 2 + sem * 9); return [Math.sin(f) * k * 1.04, Math.cos(f) * .92 - .1 * Math.exp(-((f / .3) ** 2)) + .0]; }
      const t = (v - A) / (1 - A), r0 = Math.sin(2.62) * 1.04, y0 = Math.cos(2.62) * .92;
      if (t < .45) { const q = t / .45; return [r0 + (.03 + .14 * lob) * q, y0 - (.05 + .2 * Math.pow(lob, .8)) * Math.sin(q * Math.PI * .5)]; }
      if (t < .62) { const q = (t - .45) / .17, r1 = r0 + .03 + .14 * lob, y1 = y0 - .05 - .2 * Math.pow(lob, .8); return [mez(r1, r0 * .86, q), mez(y1, y0 + .02, q)]; }
      const q = (t - .62) / .38; return [r0 * .86 * (1 - q), y0 + .02 + .07 * Math.sin(q * Math.PI) - .06 * sua(.75, 1, q)];
    },
  });
}
export function moraCorte(M, o, d, R, { s = 8, sem = 0, cara = [0, 0, 1] } = {}) {
  const b = base(o, V.k(d, -1), cara), id = M.nueva(), r = v => Math.sin(v * Math.PI) * 1.04 + .0, y = v => Math.cos(v * Math.PI) * .92 - .1 * Math.exp(-((v / .1) ** 2)) + .14 * Math.exp(-(((1 - v) / .07) ** 2));
  giro(M, b, R, { tipo: T.BAYA, parte: P.BAYA, id, sem }, { nu: 40, nv: 40, media: true, s, r, y }); tapa(M, b, R, { tipo: T.BAYA_CORTE, parte: P.BAYA, id: M.nueva(), sem }, { r, y, nu: 50, nv: 50, s });
}
// Racimo: un raquis que cuelga con bayas en espiral; las de la punta van verdes.
export function racimo(M, o, pts, { n = 8, R = .2, s = 8, sem = 1, corte = -1 } = {}) {
  const r = azar(sem * 977 + 3), C = ramita(M, [o, ...pts], .03, .014, { parte: P.BAYA, s, e: .35, nv: 24 }), L = C.largo;
  for (let i = 0; i < n; i++) {
    const f = .2 + .8 * i / (n - 1 || 1), F = C.en(f), a = i * 2.4 + sem, h = V.n(V.s(V.k(F.n, Math.cos(a) * 1.15), V.k(F.b, Math.sin(a)))), q = i === n - 1 ? [0, -1, .2] : V.n(V.s(h, [0, -.55, .25])), l = .1 + R * .55 + r() * .06, rr = R * (.82 + r() * .3) * (i > n - 3 ? .74 : 1), p1 = V.s(F.p, V.k(q, l));
    const d = V.n(V.s(q, [0, -.5, .35])), c = V.s(p1, V.k(d, rr * .84)); M.con(F.p, M.tau(s + L * f) + .1 + .012 * i, () => { ramita(M, [F.p, V.s(F.p, V.k(V.n(V.s(q, [0, .25, 0])), l * .55)), V.s(p1, V.k(d, .03))], .012, .02, { parte: P.BAYA, s: s + L * f, e: .2, nv: 6, nu: 6 });
    if (i === corte) moraCorte(M, V.s(c, [0, 0, .08]), V.n([.35, -1, 0]), rr * 1.12, { s: s + L * f + l, sem: r() }); else mora(M, c, d, rr, { s: s + L * f + l, sem: r(), verde: i > n - 3 ? .55 + r() * .45 : i > n - 5 ? r() * .4 : 0 }); });
  }
}

// ── Fruto: cereza ──
const cr = v => Math.sin(v * Math.PI) * (1 + .09 * Math.sin(v * Math.PI) * Math.cos(v * Math.PI)), cy = v => Math.cos(v * Math.PI) * .96 - .3 * Math.exp(-((v / .13) ** 2)) + .035 * Math.exp(-(((1 - v) / .05) ** 2));
export function cereza(M, o, d, R, { s = 9, sem = 0, cara } = {}) {
  const b = base(o, V.k(d, -1), cara);
  giro(M, b, R, { tipo: T.CEREZA, parte: P.FRUTO, id: M.nueva(), sem }, { nu: 64, nv: 48, s, r: cr, y: cy, def: (a, v, r, y) => { const g = Math.min(a, TAU - a), k = Math.exp(-((g / .2) ** 2)) * Math.sin(v * Math.PI); return [r * (1 - .045 * k + .03 * Math.cos(a * 2)), y + .05 * Math.exp(-((g / .5) ** 2)) * sua(.4, 0, v)]; } });
}
export function cerezaCorte(M, o, d, R, { s = 9, sem = 0, cara = [0, 0, 1] } = {}) {
  const b = base(o, V.k(d, -1), cara), id = M.nueva();
  giro(M, b, R, { tipo: T.CEREZA, parte: P.FRUTO, id, sem }, { nu: 40, nv: 48, media: true, s, r: cr, y: cy }); tapa(M, b, R, { tipo: T.CEREZA_CORTE, parte: P.FRUTO, id: M.nueva(), sem }, { r: cr, y: cy, nu: 60, nv: 60, s });
  M.rejilla(44, 26, (u, v, k) => { const a = u * TAU, f = v * Math.PI, r = Math.sin(f), x = Math.sin(a) * r * .4, z = Math.cos(a) * r * .34, y = Math.cos(f) * .5 - .04 + .05 * Math.exp(-((f - Math.PI) ** 2) / .1) * -1; k.p = en(b, x * R, y * R, z * R); k.uv = [a * R * .4, y * R]; k.q = [a, v]; k.s = s + .2; }, { tipo: T.HUESO, parte: P.FRUTO, id: M.nueva(), sem }, { cierra: true, voltea: true });
}
// Espolón: yema leñosa con anillos de donde cuelga el manojo.
export function manojo(M, o, d, { n = 3, R = .32, s = 8, sem = 1, largo = .9, corte = -1, abre = .5 } = {}) {
  const r = azar(sem * 131 + 7), e = V.s(o, V.k(V.n(d), .17)), b = base(o, d);
  M.con(o, M.tau(s) + .04, () => M.rejilla(16, 20, (u, v, k) => { const a = u * TAU, f = v * 5, q = f - Math.floor(f), rr = (.062 + .02 * q) * (1 - .25 * v) * sua(1.01, .93, v); k.p = en(b, Math.sin(a) * rr, v * .2 - .03, Math.cos(a) * rr); k.uv = [a * .06, v * .2]; k.q = [u, f]; k.s = s + v * .2; k.e = 1; }, { tipo: T.RAMITA, parte: P.FRUTO, id: M.nueva(), sem }, { cierra: true }));
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * abre + (r() - .5) * .16, l = largo * (.82 + r() * .36), z = .08 + (i % 2) * .26 + r() * .08, fin = V.s(e, [Math.sin(a) * l * .8, -l * Math.cos(a) * .92, z]), h = V.s(e, [Math.sin(a) * l * .5 + d[0] * .1, -l * .24 + .06, z * .7]);
    const C = M.tarde(.055, () => ramita(M, [e, h, V.m(h, fin, .62), fin], .017, .014, { parte: P.FRUTO, s: s + .2, e: .12, nv: 26, nu: 8, bulto: .012 })), dd = V.n(V.s(C.en(1).t, [0, -.6, .12])), rr = R * (.9 + r() * .2), c = V.s(fin, V.k(dd, rr * .62));
    M.con(fin, M.tau(s) + .15 + i * .015, () => { if (i === corte) cerezaCorte(M, c, V.n([dd[0] * .5, -1, 0]), rr * 1.02, { s: s + .2 + l, sem: r() }); else cereza(M, c, dd, rr, { s: s + .2 + l, sem: r(), cara: [Math.sin(sem + i * 2), .1, Math.cos(sem + i * 1.3) + .3] }); });
  }
}

// ── Cactácea: cladodio de tres alas con festón, areolas y espinas ──
export function cladodio(M, puntos, { W = .3, festones = 5, tw = .5, a0 = .4, s = 5, sem = 0, joven = 0 } = {}) {
  const C = curva(puntos, 90), id = M.nueva(), n = festones, nu = 108, T3 = TAU / 3;
  const ala = v => W * sua(-.03, .1, v) * mez(1, .55, sua(.82, 1.04, v)) * (.77 + .23 * Math.pow(Math.abs(Math.sin(Math.PI * v * n)), .55)) * (v > .996 ? .4 : 1), giroA = v => a0 + tw * v;
  M.rejilla(nu, 128, (u, v, o) => {
    const k = Math.floor(u * 3 * .99999), f = u * 3 - k, w = f * 2 - 1, d = Math.sign(w) * Math.pow(Math.abs(w), 2.1) * T3 / 2, F = C.en(v), g = ala(v), cen = .045 * sua(-.02, .03, v), a = giroA(v) + k * T3 + d, ad = Math.abs(d);
    const r = cen + Math.max(0, g - cen) / (1 + Math.pow(ad / .10, 1.45)) + .014 * Math.exp(-((ad / .05) ** 2)) * g / W;
    o.p = V.s(F.p, V.s(V.k(F.n, Math.cos(a) * r), V.k(F.b, Math.sin(a) * r))); o.uv = [w * W, v * C.largo]; o.q = [w, v * n]; o.c = F.p; o.s = s + v * C.largo; o.e = Math.min(1, r / Math.max(g, .02));
  }, { tipo: T.CLADODIO, parte: P.CACTACEA, id, sem: joven }, { cierra: true });
  const r = azar(Math.floor(sem * 999) + 5);
  for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) {
    const v = i / n, F = C.en(v), a = giroA(v) + k * T3, h = V.s(V.k(F.n, Math.cos(a)), V.k(F.b, Math.sin(a))), p = V.s(F.p, V.k(h, ala(v) + .012)), b = base(p, h, F.t), sv = s + v * C.largo;
    M.con(p, M.tau(sv) + .07, () => {
    giro(M, b, .042, { tipo: T.AREOLA, parte: P.CACTACEA, id: M.nueva(), sem: r() }, { nu: 12, nv: 8, s: sv, r: q => Math.sin(q * Math.PI) * 1, y: q => -Math.cos(q * Math.PI) * .55 });
    for (let e = 0, m = 3 + Math.floor(r() * 2); e < m; e++) { const g = e / m * TAU + r(), D = V.n(V.s(h, V.s(V.k(F.t, Math.cos(g) * .8), V.k(V.x(F.t, h), Math.sin(g) * .8)))), l = .075 + r() * .06; M.tubo(curva([p, V.s(p, V.k(D, l * .5)), V.s(p, V.k(D, l))], 4), 5, 4, q => .0085 * (1 - q * .95), { tipo: T.ESPINA, parte: P.CACTACEA, id, sem: r() }, { s0: sv }); }
    });
  }
  return C;
}
const pr = v => Math.pow(Math.sin(Math.PI * mez(.045, .955, v)), .74), py = v => (v - .5) * 2.5;
function escama(M, b, R, a, t, l, w, { s, sem, abre }) { // bráctea carnosa: nace pegada a la cáscara y se despega hacia la punta
  const r0 = pr(t) * R, y0 = py(t) * R, h = [Math.sin(a), 0, Math.cos(a)], tg = [Math.cos(a), 0, -Math.sin(a)], pend = (pr(Math.min(1, t + .03)) - pr(Math.max(0, t - .03))) / (py(Math.min(1, t + .03)) - py(Math.max(0, t - .03))), f0 = Math.atan(pend); // ángulo de la cáscara respecto a la vertical
  const n = 14, c = [[0, 0]]; let f = f0 - .12; for (let i = 1; i <= n; i++) { f += abre * 2.1 / n * (i / n); c.push([c[i - 1][0] + Math.sin(f) * l / n, c[i - 1][1] + Math.cos(f) * l / n]); }
  M.placa(12, n, (u, v) => { const q = u * 2 - 1, i = Math.round(v * n), an = w * Math.pow(1 - v, .72) * (1 + .5 * sua(0, .25, v)) * (1 - .25 * sua(.12, 0, v)), x = q * an, curv = Math.min(1, Math.abs(x) / Math.max(r0, .05)), hun = x * x / (2 * Math.max(r0, .08)) * (1 - v * .5) - .16 * an * q * q * v, rad = r0 - .012 + c[i][0] - hun; return en(b, h[0] * rad + tg[0] * x, y0 + c[i][1], h[2] * rad + tg[2] * x); }, (u, v) => .05 * R / .4 * (1 - v * .72) * (1 - .55 * Math.abs(u * 2 - 1)), { tipo: T.ESCAMA, parte: P.CACTACEA, id: M.nueva(), sem }, { uv: (u, v) => [(u * 2 - 1) * w, v * l], q: (u, v) => [u * 2 - 1, v], s: (u, v) => s + v * l });
}
export function pitahaya(M, o, d, R, { s = 8, sem = 0, media = false, cara = [0, 0, 1] } = {}) {
  const b = base(o, d, cara), id = M.nueva(), S = v => s + v * R * 2, bulto = (a, v) => 1 + .035 * Math.sin(a * 5 + v * 17 + sem) * Math.sin(v * Math.PI) + .02 * ruido(Math.sin(a) * 3, Math.cos(a) * 3, v * 7);
  M.rejilla(media ? 50 : 84, 64, (u, v, k) => { const a = media ? Math.PI / 2 + u * Math.PI : u * TAU, r = pr(v) * R * bulto(a, v) * (v === 0 || v === 1 ? 0 : 1); k.p = en(b, Math.sin(a) * r, py(v) * R, Math.cos(a) * r); k.uv = [a * R, v * R * 2.5]; k.q = [a, v]; k.s = S(v); }, { tipo: T.PITAYA, parte: P.CACTACEA, id, sem }, { cierra: !media });
  if (media) tapa(M, b, R, { tipo: T.PULPA, parte: P.CACTACEA, id: M.nueva(), sem }, { r: v => pr(v) * bulto(Math.PI / 2, v), y: py, nu: 90, nv: 110, s: s + R, relieve: (x, y) => .02 - .05 * Math.hypot(x, y * .8) });
  const rr = azar(sem * 71 + 13), n = 27; for (let i = 0; i < n; i++) { const t = mez(.07, .93, Math.pow(i / (n - 1), .92)), a = i * 2.39996 + sem, z = Math.cos(a); if (media && z > -.12) continue; const g = sua(.1, 1, t); escama(M, b, R, a, t, R * mez(.5, 1.12, g) * (.88 + rr() * .3), R * mez(.42, .3, g), { s: S(t), sem: rr(), abre: mez(.35, .75, rr()) * mez(.8, 1.15, g) }); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, z = Math.cos(a); if (media && z > .1) continue; escama(M, b, R, a, .965, R * (.95 + rr() * .4), R * .15, { s: S(1), sem: rr(), abre: .3 + rr() * .35 }); }
}

// ── Flor: vainilla ──
// Tres sépalos, dos pétalos y el labelo, que se enrolla alrededor de la columna y termina en olanes.
export function flor(M, o, cara3, { E = 1, arriba = [0, 1, 0], s = 10, sem = 0, abre = 1 } = {}) {
  const z = V.n(cara3), y = V.n(V.r(arriba, V.k(z, V.p(arriba, z)))), b = { o, x: V.x(y, z), y, z }, r = azar(sem * 313 + 11);
  const tepalo = (ang, L, W, petalo, k0) => {
    const id = M.nueva(), H = 40, f0 = 1.02 - .25 * (1 - abre), f1 = petalo ? 1.25 : 1.62 * abre + .1, cr = [[0, 0]]; for (let i = 1; i <= H; i++) { const f = f0 - f1 * Math.pow(i / H, 1.5) + .12 * Math.sin(k0 * 5); cr.push([cr[i - 1][0] + Math.cos(f) / H, cr[i - 1][1] + Math.sin(f) / H]); }
    const ca = Math.cos(ang), sa = Math.sin(ang), lad = (k0 - .5) * .35;
    M.rejilla(22, 56, (u, v, k) => {
      const w = u * 2 - 1, an = W * Math.pow(Math.sin(Math.PI * mez(.055, 1, Math.pow(v, .82))), .72) * sua(1.02, .97, v) + .004, f = v * H, i = Math.min(H - 1, Math.floor(f)), t = f - i, R0 = mez(cr[i][0], cr[i + 1][0], t) * L + .05, Z = mez(cr[i][1], cr[i + 1][1], t) * L, x = w * an;
      const canal = (petalo ? .5 : .32) * Math.abs(w) * an * (1 - .5 * v) + (petalo ? .03 * Math.sin(v * 13 + k0 * 9 + w) * w * w : .012 * Math.sin(v * 9 + k0 * 7) * w * w) - .02 * Math.exp(-((w / .12) ** 2)) * sua(1, .5, v), X = x + lad * v * v * L * .4, Zz = Z + canal;
      k.p = en(b, sa * R0 + ca * X, ca * R0 - sa * X, Zz); k.uv = [w * W, v * L]; k.q = [w, v]; k.s = s + v * L; k.e = petalo ? 1 : 0;
    }, { tipo: T.TEPALO, parte: P.FLOR, id, sem: k0 });
  };
  tepalo(0, 1.04 * E, .152 * E, false, r()); tepalo(2.25, 1.0 * E, .15 * E, false, r()); tepalo(-2.25, 1.0 * E, .15 * E, false, r()); tepalo(1.12, .96 * E, .134 * E, true, r()); tepalo(-1.12, .96 * E, .134 * E, true, r());
  // Labelo
  const lid = M.nueva(), L = .84 * E;
  M.rejilla(130, 52, (u, v, k) => {
    const w = u * 2 - 1, a = w * 2.86, ab = Math.cos(a) * .5 + .5, boca = sua(.6, 1, v), len = L * (1 + .16 * ab + .035 * Math.sin(a * 21 + sem) * boca * boca + .02 * Math.sin(a * 47) * sua(.9, 1, v)), t = v * len;
    const olan = boca * boca * (.05 * Math.sin(a * 9 + sem) + .032 * Math.sin(a * 17 + 2 * sem) + .014 * Math.sin(a * 38)) * E, rd = (.052 + .098 * Math.pow(v, 1.3)) * E + (.035 + .085 * ab) * E * Math.pow(boca, 2.1) + olan * .62, cae = -.07 * E * v - .10 * E * ab * Math.pow(boca, 2), env = .012 * E * Math.max(0, Math.abs(w) - .9) * 10 * (w > 0 ? 1 : 0);
    const zz = t * .9 - .12 * E * ab * Math.pow(boca, 3) + .04 * E, R = rd + env; k.p = en(b, Math.sin(a) * R, -Math.cos(a) * R * .94 + cae + .02 * E, zz); k.uv = [a * .14 * E, t]; k.q = [w, v]; k.s = s + t; k.e = ab;
  }, { tipo: T.LABELO, parte: P.FLOR, id: lid, sem });
  // Columna con su antera
  const co = curva([en(b, 0, .02 * E, .04 * E), en(b, 0, .045 * E, .3 * E), en(b, 0, .02 * E, .56 * E)], 16); M.tubo(co, 14, 20, (v, a) => .036 * E * (1 + .55 * sua(.78, .92, v)) * sua(1.005, .95, v), { tipo: T.COLUMNA, parte: P.FLOR, id: M.nueva(), sem }, { s0: s, e: v => sua(.8, .84, v) });
}
export function boton(M, o, d, L, R, { s = 10, sem = 0, cara } = {}) {
  const b = base(o, d, cara), id = M.nueva(), k0 = .28 * (sem - .5);
  M.rejilla(30, 40, (u, v, k) => { const a = u * TAU, r = R * Math.pow(Math.sin(Math.PI * mez(.09, 1, v)), .82) * (1 + .07 * Math.cos(a * 3)) * sua(1.001, .97, v), x = Math.sin(a) * r + k0 * L * v * v; k.p = en(b, x, v * L, Math.cos(a) * r + .1 * L * v * v); k.uv = [a * R, v * L]; k.q = [u, v]; k.s = s + v * L; }, { tipo: T.BOTON, parte: P.FLOR, id, sem }, { cierra: true });
}
export function bractea(M, o, d, L, W, { s, sem = 0, cara, parte = P.FLOR, tipo = T.BOTON } = {}) {
  const b = base(o, d, cara); M.placa(10, 14, (u, v) => { const w = u * 2 - 1, an = W * Math.pow(1 - v, .7) * (1 + .4 * v); return en(b, w * an, v * L, -.6 * w * w * an + .28 * L * v * v); }, (u, v) => .014 * (1 - v * .6), { tipo, parte, id: M.nueva(), sem }, { uv: (u, v) => [(u * 2 - 1) * W, v * L], s: (u, v) => s + v * L, q: (u, v) => [u, v] });
}
