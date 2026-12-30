// Gea y lo que se le va sumando: relieve, costuras, estatuas, bosque; y los doce pilares de Yata.
import { TAU, azar, V, sua, en, ruido } from './malla.js';
import { marco, prisma, barra, hilo, torno, galleta, FIGURAS } from './cuerpos.js';
import { C, RG, INICIO, DIRES, caida } from './cosmos-tipos.js';

const N = INICIO, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, V.p(a, b)))), fr = (x, y, z, f0 = 1.7) => { let s = 0, a = 1, f = f0; for (let k = 0; k < 5; k++) { s += a * ruido(x * f + k * 7.3, y * f, z * f + k * 3.1); a *= .5; f *= 2.05; } return s; };
const r0 = azar(808), PLACAS = Array.from({ length: 19 }, (_, i) => { const y = 1 - 2 * (i + .5) / 19, r = Math.sqrt(1 - y * y), a = i * 2.39996 + .7; return V.n(V.s([Math.cos(a) * r, Math.sin(a) * r, y], [(r0() - .5) * .35, (r0() - .5) * .35, (r0() - .5) * .35])); });
// Distancia angular a la capital más cercana: ahí el suelo es parejo para que el pilar se asiente.
const capital = d => { let m = -1; for (let k = 1; k <= 12; k++) m = Math.max(m, V.p(d, DIRES[k])); return Math.acos(Math.min(1, m)); };
const placa = d => { let a = -2, b = -2; for (const p of PLACAS) { const c = V.p(p, d); if (c > a) { b = a; a = c; } else if (c > b) b = c; } return Math.acos(Math.min(1, b)) - Math.acos(Math.min(1, a)); };
const estatuas = d => { const a = Math.atan2(d[0], d[1]), h = ((a / (Math.PI / 6)) % 12 + 12) % 12; return sua(8.0, 8.25, h) * sua(9.0, 8.75, h) * sua(.05, .14, d[2]) * sua(.88, .80, d[2]); };   // el campo entre los pilares 8 y 9
export function altura(d) {
  const c = fr(...d, 1.25), cr = 1 - Math.abs(fr(d[0] + 5, d[1], d[2], 2.6)), h = .30 * sua(-.10, .55, c + .12) * (.35 + .65 * cr * cr) + .06 * fr(d[0], d[1] + 9, d[2], 6) * sua(-.1, .2, c), e = estatuas(d), K = capital(d);
  return { h: Math.max(0, h) * (.12 + .88 * sua(.10, .22, K) * (1 - e)), c: c + .30 * sua(.26, .1, K) + .5 * e };
}
export function gea(M) {
  M.rejilla(380, 150, (u, v, o) => {
    const a = u * TAU, p = 1.86 * (v < .5 ? v * 1.04 : .52 + (v - .5) * .96), s = Math.sin(p), d = [Math.sin(a) * s, Math.cos(a) * s, Math.cos(p)], { h, c } = altura(d), lejos = ang(d, DIRES[8]);
    o.p = V.k(d, RG + h); o.c = V.k(d, RG); o.b = N + 7.62 + .3 * sua(0, 1.6, lejos); o.uv = [a, p * RG + h * .9]; o.q = [placa(d), c]; o.s = h; o.e = lejos; }, { tipo: C.GEA, parte: 0, id: M.nueva() }, { cierra: true });
}
// Costuras: puntadas que cruzan cada borde entre placas, a paso parejo.
export function costuras(M) {
  const L = PLACAS.length; for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
    const n = V.n(V.r(PLACAS[i], PLACAS[j])), a = V.n(V.x(n, [.3, .8, .5])), b = V.x(n, a);
    for (let k = 0; k < 170; k++) {
      const t = k / 170 * TAU, d = V.s(V.k(a, Math.cos(t)), V.k(b, Math.sin(t))); if (d[2] < -.05) continue; const c = V.p(d, PLACAS[i]); if (PLACAS.some((p, q) => q !== i && q !== j && V.p(p, d) > c + .004) || capital(d) < .13) continue;
      const m = V.n(V.s(n, V.k(V.x(n, d), .35))), w = .018 + .005 * Math.sin(k * 1.7), Q = [-1, -.5, 0, .5, 1].map(s => { const e = V.n(V.s(d, V.k(m, s * w))); return V.k(e, RG + altura(e).h + .022 * (1 - s * s * 1.5)); });
      M.con(V.k(d, RG), N + 7.86 + .22 * sua(0, 2, ang(d, DIRES[8])), () => hilo(M, Q, .0125, { tipo: C.HILO, parte: 8 }, { n: 7, nu: 5 })); } }
}
// Las 384 estatuas de los primeros humanos. `sem` es su raza: se tiñen en el noveno instante.
export function humanos(M) {
  const r = azar(384), RR = [.0, .017, .013, .017, .021, .008, .0145, .012, .0], YY = [0, 0, .30, .52, .66, .73, .82, .93, 1]; let n = 0;
  for (let j = 0; j < 24; j++) for (let i = 0; i < 16; i++) {
    const a = (8.19 + (i + (j % 2) * .5) / 16 * .64) * Math.PI / 6, s = .990 - j * .0165, z = Math.sqrt(1 - s * s), d = [Math.sin(a) * s, Math.cos(a) * s, z], p = V.k(d, RG + altura(d).h - .004), f = marco(p, V.s(d, [0, 0, .12])), H = .112 + r() * .016;
    M.con(p, N + 7.90 + n / 384 * .08, () => M.rejilla(7, 8, (u, v, o) => { const w = u * TAU, q = Math.round(v * 8); o.p = en(f, Math.sin(w) * RR[q] * 1.05, YY[q] * H, Math.cos(w) * RR[q]); o.uv = [w * .02, YY[q] * H]; o.q = [u, YY[q]]; o.s = YY[q]; }, { tipo: C.ESTATUA, parte: 0, id: M.nueva(), sem: n % 5 }, { cierra: true })); n++; }
  return n;
}
// El bosque del noveno instante, que se extiende desde el pilar de Cerunnos.
export function bosque(M) {
  const r = azar(99), Q = []; for (let k = 0; k < 2600 && Q.length < 330; k++) { const a = r() * TAU, z = r() ** 1.5 * .86 - .03, s = Math.sqrt(1 - z * z), d = [Math.sin(a) * s, Math.cos(a) * s, z], { h, c } = altura(d); if (c < .0 || capital(d) < .125 || estatuas(d) > .02 || h > .24 || Q.some(q => V.l(V.r(q.d, d)) < .052)) continue; Q.push({ d, h, z }); }
  for (const { d, h, z } of Q) {
    const p = V.k(d, RG + h - .01), H = (.17 + r() * .17) * (1 - z * .25), f = marco(p, V.s(d, [(r() - .5) * .14, (r() - .5) * .14, .10])), m = { tipo: C.ARBOL, parte: 0, sem: r() }, k = r();
    M.con(p, N + 8.62 + .42 * sua(0, 2.4, ang(d, DIRES[9])) + r() * .05, () => {
      barra(M, [0, 0, 0], [0, H * .42, 0], H * .045, { ...m, sem: -1 }, { f, nu: 5, tapas: false });
      if (k < .42) for (let i = 0; i < 3; i++) torno(M, [[H * (.24 - i * .055), H * (.24 + i * .21)], [0, H * (.56 + i * .22)]], m, { f, nu: 9 });
      else if (k < .8) for (const [x, y, q] of [[0, .70, .23], [.17, .56, .16], [-.16, .60, .17], [.05, .52, .17]]) M.rejilla(12, 8, (u, v, o) => { const w = u * TAU, b = v * Math.PI, R = H * q * (1 + .10 * Math.sin(w * 4 + b * 5 + x * 20) + .09 * Math.sin(w * 7 - b * 6 + k * 40)); o.p = en(f, x * H + Math.sin(w) * Math.sin(b) * R, y * H - Math.cos(b) * R, Math.cos(w) * Math.sin(b) * R); o.uv = [w * R, b * R]; o.q = [u, v]; o.e = 1; }, { ...m, id: M.nueva() }, { cierra: true });
      else torno(M, [[H * .02, H * .36], [H * .17, H * .56], [H * .13, H * .80], [0, H * 1.08]], m, { f, nu: 9, nv: 2 }); }); }
}
// Yata: un pilar por deidad. La planta de cada uno es la figura que Eon le dio a su dueña o dueño.
export function pilares(M) {
  for (let k = 1; k <= 12; k++) { const d = DIRES[k], F = FIGURAS[k - 1], f = marco(V.k(d, RG - .07), d), m = { tipo: C.PILAR, parte: k, sem: k }, liso = k === 1; M.con(V.k(d, RG - 1.3), N + k - .46, () => {
    prisma(M, F, -.1, .12, .50, m, { f, liso }); prisma(M, F, .12, .19, .42, m, { f, liso }); prisma(M, F, .19, .82, .30, m, { f, liso, k: .90, n: 4 }); prisma(M, F, .82, .92, .275, m, { f, liso, k: 1.55 }); prisma(M, F, .92, 1.05, .46, m, { f, liso });
    galleta(M, a => borde(F.map(([x, y]) => [x * .33, y * .33]), a), .02, { tipo: C.SIGNO, parte: k }, { f: { o: en(f, 0, 1.055, 0), x: f.x, y: f.z, z: f.y }, n: 72, anillos: 3 }); }); }
}
// Hasta dónde llega un polígono en la dirección `a`.
export function borde(P, a) { const x = Math.sin(a), y = Math.cos(a); let r = 0; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, D = x * dy - y * dx; if (Math.abs(D) < 1e-9) continue; const t = (ax * dy - ay * dx) / D, s = (ax * y - ay * x) / D; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) r = Math.max(r, t); } return [x * r, y * r]; }
// Los seis gases nobles, comprimidos en su ampolla: helio, neón, argón, kriptón, xenón y radón.
export function ampollas(M) {
  const d = DIRES[4]; for (let k = 0; k < 6; k++) { const a = Math.atan2(d[0], d[1]) + (k - 2.5) * .040 + (k < 3 ? -.10 : .10), e = V.n([Math.sin(a), Math.cos(a), .30]), p = V.k(e, RG + altura(e).h * 0 - .01), f = marco(p, V.s(e, [0, 0, .06])); M.con(p, N + 3.82 + k * .035, () => { torno(M, [[.035, 0], [.050, .02], [.050, .04]], { tipo: C.METAL, parte: 4 }, { f, nu: 16, e: 0, nv: 2 }); torno(M, [[.038, .04], [.046, .10], [.046, .30], [.030, .36], [.010, .40], [0, .42]], { tipo: C.VIAL, parte: 4, sem: k }, { f, nu: 20, nv: 3 }); }); }
}
// La estela de cada pedazo de Luna, de una sola pieza: el sombreador enseña nada más el tramo que va cayendo.
export function estelas(M) { for (let k = 1; k <= 12; k++) { const [a, b, c] = caida(k), P = t => [0, 1, 2].map(j => (1 - t) ** 2 * a[j] + 2 * (1 - t) * t * b[j] + t * t * c[j]), D = t => V.n([0, 1, 2].map(j => (1 - t) * (b[j] - a[j]) + t * (c[j] - b[j]))); M.rejilla(12, 110, (u, v, o) => { const p = P(v), T = D(Math.min(.999, Math.max(.001, v))), n = V.n(V.x(T, [0, 0, 1])), e = V.x(T, n), w = u * TAU, r = .34 * (1 + .22 * Math.sin(w * 3 + v * 46)); o.p = V.s(p, V.s(V.k(n, Math.cos(w) * r), V.k(e, Math.sin(w) * r))); o.c = V.k(p, .5); o.b = 0; o.uv = [w * .34, v * 14]; o.q = [u, v]; o.s = v; }, { tipo: C.ESTELA, parte: k, id: M.nueva() }, { cierra: true }); } }
