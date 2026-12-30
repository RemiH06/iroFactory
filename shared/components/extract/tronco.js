// Lo que sostiene a la planta: el cormo de taro con sus raíces, los tallos de ruibarbo y la corteza de canela.
import { TAU, azar, sua, mez, ruido, V, base, en, dir, curva } from './malla.js';
import { T, P } from './tipos.js';

// ── Raíz: cormo de taro ──
// Un cormo es un tallo hinchado: cada anillo es la cicatriz de una hoja que se cayó.
const perfil = (t, g) => { // radio por altura (0 arriba, 1 abajo)
  const c = .44, r = t < c ? 1 - (1 - g) * ((c - t) / c) ** 2 : Math.sqrt(Math.max(0, 1 - ((t - c) / (1 - c)) ** 2.3));
  return r;
};
const anillo = (t, a, an, sem) => an * (t + .022 * Math.sin(t * 19 + sem) + .014 * Math.sin(t * 43 + sem * 2)) + .34 * ruido(Math.cos(a) * 1.6 + sem, Math.sin(a) * 1.6, t * 3) + .12 * Math.sin(a * 2 + sem);
function radioCormo(t, a, R, an, cuello, sem, terso = 1) {
  const w = anillo(t, a, an, sem), f = w - Math.floor(w);
  const labio = .052 * Math.pow(f, 2.2) - .03 * sua(0, .12, f) * (1 - f), vivo = sua(0, .06, t) * sua(1, .9, t);
  return R * (perfil(t, cuello) * (1 + .035 * ruido(Math.cos(a) * 2.2, Math.sin(a) * 2.2, t * 4 + sem)) + (labio * terso * (.75 + .5 * ruido(Math.floor(w) * 3.7, a * 1.5, sem)) + .012 * ruido(a * 9, t * 6, sem)) * vivo);
}
function cormo(M, b, { largo, R, anillos, cuello = .62, sem = 0, id, s0, s1, nu = 120, nv = 190, corte = null }) {
  const pared = (t, a) => { const r = radioCormo(t, a, R, anillos, cuello, sem); return [Math.sin(a) * r + .06 * R * Math.sin(t * 3 + sem), -t * largo, Math.cos(a) * r]; };
  M.rejilla(nu, nv, (u, v, o) => {
    const a = u * TAU, t = v; let p = pared(t, a);
    if (corte) { const d = V.p(V.r(p, corte.c), corte.n) - corte.d; if (d > 0) p = V.r(p, V.k(corte.n, d + .006)); }
    o.p = en(b, ...p); o.uv = [a * R * .8, t * largo]; o.q = [a, anillo(t, a, anillos, sem)]; o.s = mez(s1, s0, t); o.e = t;
  }, { tipo: T.CORMO, parte: P.RAIZ, id, sem }, { cierra: true, voltea: true });
  if (corte) { // la rebanada: se busca el borde del cormo sobre el plano, ángulo por ángulo
    const q = base([0, 0, 0], V.k(corte.n, 1), [0, 1, 0]), c = V.s(corte.c, V.k(corte.n, corte.d));
    const dentro = p => { const t = -p[1] / largo; if (t <= 0 || t >= 1) return false; const x = p[0] - .06 * R * Math.sin(t * 3 + sem); return Math.hypot(x, p[2]) < radioCormo(t, Math.atan2(x, p[2]), R, anillos, cuello, sem, .12) * .985; };
    const N = 150, borde = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * TAU, d = V.s(V.k(q.x, Math.cos(a)), V.k(q.z, Math.sin(a))); let lo = 0, hi = R * 1.6; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (dentro(V.s(c, V.k(d, m)))) lo = m; else hi = m; } return [d, lo]; });
    M.rejilla(N, 26, (u, v, o) => { const [d, r] = borde[Math.round(u * N)], a = u * TAU; o.p = en(b, ...V.s(c, V.k(d, r * v))); o.uv = [Math.cos(a) * r * v, Math.sin(a) * r * v]; o.q = [a, v]; o.s = mez(s0, s1, .4) - r * v; o.e = r; }, { tipo: T.CORMO_CORTE, parte: P.RAIZ, id: M.nueva(), sem }, { cierra: true });
  }
  return { pared: (t, a) => en(b, ...pared(t, a)), fuera: (t, a) => { const p = pared(t, a); return !corte || V.p(V.r(p, corte.c), corte.n) - corte.d < -.02; } };
}
// Yema: cono de escamas envolventes, como las que salen en cada nudo del taro.
export function yema(M, o, d, L, R, { sem = 0, s = 3, parte = P.RAIZ, capas = 4, cara } = {}) {
  const b = base(o, d, cara), id = M.nueva();
  M.rejilla(26, 40, (u, v, k) => { const a = u * TAU, w = v * capas + a / TAU * 2 + .12 * Math.sin(a * 3 + sem * 7), f = w - Math.floor(w), r = R * 1.62 * Math.pow(v + .05, .34) * Math.pow(1 - v, .92) * (1 + .13 * Math.pow(f, 1.6) * sua(1, .75, v) + .03 * Math.sin(a * 5 + v * 9)); k.p = en(b, Math.sin(a) * r, v * L - .03, Math.cos(a) * r); k.uv = [a * R, v * L]; k.q = [u, w]; k.s = s + v * L; k.e = v; }, { tipo: T.YEMA, parte, id, sem }, { cierra: true });
}

export function raiz(M) {
  const r = azar(41), b = base([0, .12, 0], [-.05, 1, 0]), id = M.nueva(), S = 3;
  const corte = { c: [0, -.98, 0], n: V.n([-.46, -.2, .86]), d: .47 };
  const c = M.con([0, -.8, 0], -1, () => cormo(M, b, { largo: 1.85, R: .86, anillos: 12, id, s0: S - 1.2, s1: S + .5, sem: 1.7, corte, nu: 170, nv: 260 }));
  // Fibras que cuelgan de cada anillo.
  for (let k = 0; k < 520; k++) {
    const t = (Math.floor(1 + r() * 10) + .93) / 12.2, a = r() * TAU; if (!c.fuera(t, a) || !c.fuera(t + .06, a)) continue;
    const p = c.pared(t, a), h = [Math.sin(a), 0, Math.cos(a)], l = .07 + r() * .17, z = [(r() - .5) * .05, 0, (r() - .5) * .05];
    M.con(p, .03 + t * .05, () => M.tubo(curva([p, V.s(V.s(p, V.k(h, .035)), [z[0], -l * .45, z[2]]), V.s(V.s(p, V.k(h, .02 + r() * .03)), [z[0] * 2, -l, z[2] * 2])], 5), 4, 5, v => .0065 * (1 - v * .8), { tipo: T.RAICILLA, parte: P.RAIZ, id, sem: r(), e: 1 }, { s0: S - .5, e: () => 1 }));
  }
  // Hijuelos: cormos pequeños con su brote.
  for (const [t, a, d, L, R, br] of [[.46, 1.22, [.95, -.42, .22], .74, .27, .34], [.3, 1.75, [.9, .2, -.3], .5, .2, .3], [.62, 4.35, [-.95, -.5, -.25], .5, .2, .24]]) {
    const p = c.pared(t, a), o = V.s(p, V.k(V.n(d), L * .92)), bb = base(o, V.k(d, 1)), hid = M.nueva();
    M.con(p, .09 + t * .05, () => {
    cormo(M, { o, x: bb.x, y: bb.y, z: bb.z }, { largo: L, R, anillos: 7, cuello: .5, id: hid, sem: a * 3, s0: S - .3, s1: S + .2, nu: 60, nv: 90 });
    yema(M, V.r(o, V.k(V.n(d), .05)), V.s(V.n(d), [0, .75, 0]), br, R * .46, { sem: a, s: S + .2 });
    });
  }
  for (const [t, a] of [[.2, .5], [.33, -.35], [.27, 2.3], [.4, 5.1], [.52, .95]]) { const p = c.pared(t, a); if (c.fuera(t, a)) M.con(p, .1 + t * .06, () => yema(M, p, [Math.sin(a), .55, Math.cos(a)], .24 + r() * .08, .085, { sem: a, s: S })); }

  // Raíces: salen de los anillos bajos, caen con peso propio y se ramifican dos veces.
  const camino = (o, d, L, gr, rz) => { const pts = [o]; let q = V.n(d), p = o; const N = 9, f = r() * 50; for (let i = 1; i <= N; i++) { q = V.n(V.s(q, [rz * ruido(f, i * .8, 0), -gr * .16 + rz * .5 * ruido(f, i * .8, 9), rz * .7 * ruido(f, i * .8, 5)])); p = V.s(p, V.k(q, L / N)); pts.push(p); } return pts; };
  const N = 46;
  for (let k = 0; k < N; k++) {
    const a = (k * 2.39996) % TAU, t = .3 + .66 * Math.pow((k + .5) / N, .75), h = [Math.sin(a), -.25 - t * 1.1, Math.cos(a) * .8]; if (!c.fuera(t, a)) continue;
    const L = (1.05 + r() * 1.45) * (t > .8 ? .92 : 1.08), rad = .026 + r() * .02, pts = camino(V.r(c.pared(t, a), V.k(h, .03)), h, L, 1.1, .5), C = curva(pts, 60), rid = M.nueva(), s1 = S - .6;
    M.tubo(C, 8, 56, (v, g) => rad * (1 - v * .86) * (1 + .1 * ruido(v * 40, g, k)) * sua(1.001, .975, v), { tipo: T.RAICILLA, parte: P.RAIZ, id: rid, sem: r() }, { s0: s1, s1: s1 - L * .85, e: v => v * .55 });
    const n1 = Math.round(L * 8.5);
    for (let j = 0; j < n1; j++) {
      const f = .14 + .84 * (j + r()) / n1, F = C.en(f), g = r() * TAU, l = (.16 + r() * .5) * (1.15 - f * .75), d = V.s(V.s(V.k(F.n, Math.cos(g)), V.k(F.b, Math.sin(g))), V.k(F.t, .55)), D = curva(camino(F.p, d, l, .8, .55), 18), sj = s1 - L * .85 * f, rj = rad * .34 * (1 - f * .4);
      M.tubo(D, 4, 13, v => rj * (1 - v * .85), { tipo: T.RAICILLA, parte: P.RAIZ, id: rid, sem: r() }, { s0: sj, s1: sj - l, e: v => .55 + v * .35 });
      for (let q = 0, n2 = 2 + Math.floor(r() * 4); q < n2; q++) { const G = D.en(.2 + r() * .75), z = r() * TAU, l2 = .05 + r() * .13; M.tubo(curva(camino(G.p, V.s(V.s(V.k(G.n, Math.cos(z)), V.k(G.b, Math.sin(z))), V.k(G.t, .5)), l2, .4, .4).filter((_, i) => i % 3 === 0), 5), 3, 5, v => rj * .42 * (1 - v * .8), { tipo: T.RAICILLA, parte: P.RAIZ, id: rid, sem: r() }, { s0: sj - l * .5, s1: sj - l * .5 - l2, e: () => 1 }); }
    }
  }
  return { savia: S + .5 };
}

// ── Tallo: cinco pecíolos de ruibarbo que se trenzan ──
// Sección de ruibarbo: lomo con costillas, cara de adentro acanalada.
const costillas = (a, prof = 1) => { const lomo = sua(-.75, .1, -Math.cos(a)), c = Math.cos(a * 11); return 1 + prof * (.055 * lomo * (Math.abs(c) ** .7 * Math.sign(c)) - .16 * Math.exp(-((Math.min(a, TAU - a) / .62) ** 2))); };
export function tallos(M, { eje, ramas, s0, y1, radio = .235 }) {
  // Cada tallo gira alrededor del eje hasta y1 y de ahí sigue por su rama: la savia de cada órgano es la suya.
  const salidas = [];
  ramas.forEach((q, k) => {
    const pts = [], yf = q.sale, giro = q.giro ?? 1.05;
    for (let i = 0; i <= 14; i++) { const y = mez(-.12, yf, i / 14), a = q.a0 + giro * TAU * .5 * (y / y1), abre = mez(.38, .245, sua(-.1, 1.1, y)), c = eje(y); pts.push([c[0] + Math.cos(a) * abre, y, c[2] + Math.sin(a) * abre]); }
    const C = curva([...pts, ...q.puntos], q.n || 230), tr = q.trans, Lt = C.largo, id = M.nueva();
    // t0: en qué fracción de la curva se acaba la trenza y empieza la rama
    let t0 = 0; for (let i = 0; i <= C.n; i++) if (C.P[i][1] <= yf + .02) t0 = i / C.n; else if (i / C.n > t0 + .05) break;
    const R = v => { const x = sua(t0 - .04, t0 + tr, v), pie = 1 + .14 * sua(.06, 0, v); return mez(radio * mez(1, .88, v / Math.max(t0, .1)), mez(q.r0, q.r1, sua(t0, 1, v)), x) * pie; };
    M.tubo(C, 66, q.nv || 190, (v, a) => R(v) * mez(costillas(a), q.seccion ? q.seccion(a, v) : 1 + .012 * Math.cos(a * 11), sua(t0, t0 + tr * 1.3, v)) * (v > .995 ? q.punta ?? .02 : 1), { tipo: T.TALLO, parte: P.TALLO, id, sem: k }, { s0, s1: s0 + Lt, e: v => sua(t0 + tr * .1, t0 + tr * 1.6, v), q: (u, v) => [u, v * Lt] });
    salidas.push({ C, t0, R, savia: v => s0 + Lt * v, id });
  });
  return salidas;
}
// Pecíolo cortado al bies: enseña la media luna del ruibarbo y sus haces.
export function peciolo(M, pts, rad, corteN, s0, sem) {
  const C = curva(pts, 40, [0, 0, 1]), id = M.nueva(), F = C.en(1), n = V.n(corteN);
  const punto = (v, a, R = rad * mez(1.12, .92, v)) => { const G = C.en(v), r = R * costillas(a), c = Math.cos(a) * r, s = Math.sin(a) * r; return V.s(G.p, V.s(V.k(G.n, c), V.k(G.b, s))); };
  const aplana = (p, v) => { if (v < .7) return p; const d = V.p(V.r(p, F.p), n), k = d / V.p(F.t, n); return V.r(p, V.k(F.t, Math.max(k, v === 1 ? -9 : 0) )); };
  M.rejilla(66, 50, (u, v, o) => { const a = u * TAU; o.p = aplana(punto(v, a), v); o.uv = [a * rad, v * C.largo]; o.q = [u, v * C.largo]; o.s = s0 + v * C.largo; o.e = 0; }, { tipo: T.TALLO, parte: P.TALLO, id, sem }, { cierra: true });
  M.rejilla(66, 8, (u, v, o) => { const a = u * TAU, p = aplana(punto(1, a), 1), c = aplana(V.s(F.p, V.k(F.n, -rad * .1)), 1); o.p = V.m(c, p, v); o.uv = [Math.cos(a) * rad * v, Math.sin(a) * rad * v]; o.q = [a, v]; o.s = s0 + C.largo; o.e = rad; }, { tipo: T.TALLO_CORTE, parte: P.TALLO, id: M.nueva(), sem }, { cierra: true, voltea: true });
}
// Ócrea: la vaina de papel que abraza la base de cada pecíolo.
export function vaina(M, { a, y, R, alto, abre, ancho, sem, s, eje }) {
  M.placa(34, 26, (u, v) => { const q = a + (u - .5) * ancho * (1 - .35 * v * v), jir = 1 + .16 * ruido(u * 9, sem, 2) + .08 * ruido(u * 26, sem, 4), yy = y + v * alto * jir * (1 - .5 * Math.abs(u - .5)), r = R + abre * v * v + .02 * Math.sin(u * 22 + sem) * v, c = eje(yy); return [c[0] + Math.sin(q) * r, yy, c[2] + Math.cos(q) * r]; }, (u, v) => .012 * (1 - v * .7), { tipo: T.VAINA, parte: P.TALLO, id: M.nueva(), sem }, { uv: (u, v) => [u * ancho * R, v * alto], s: (u, v) => s + v * alto });
}

// ── Corteza: canela que se abre y se enrolla ──
// En cada altura, la sección abraza al tronco y en los bordes la curvatura cambia de signo: por eso se enrosca hacia afuera.
export function corteza(M, { eje, y0, y1, R, s0, frente = .35 }) {
  const NU = 210, NV = 116;
  const fila = v => {
    const y = mez(y0, y1, v), med = Math.sin(Math.PI * Math.min(1, Math.max(0, v))), lado = sg => {
      const abre = (.24 + .62 * Math.pow(med, .8) * (1 + .22 * ruido(v * 3.1, sg * 7, 1))) * (sg > 0 ? 1 : .8), s1 = R * (Math.PI - abre), cola = (.34 + .7 * Math.pow(med, .7) + .12 * ruido(v * 5, sg * 3, 8)) * (sg > 0 ? 1.12 : .82), rc = .235 * (1 + .25 * ruido(v * 2.3, sg, 3));
      const L = s1 + cola, g = [[-R, 0]]; let x = -R, z = 0, h = -Math.PI / 2; // empieza atrás
      const n = NU, paso = L / n; for (let i = 1; i <= n; i++) { const s = i * paso, k = s < s1 ? 1 / R : -(1 / rc) * sua(0, .1, s - s1) * (1 + 1.7 * (s - s1) / cola); h += k * paso; x += Math.cos(h) * paso; z += Math.sin(h) * paso; g.push([x, z]); }
      return { g, L };
    };
    return { y, a: lado(1), b: lado(-1) };
  };
  const filas = Array.from({ length: NV + 1 }, (_, j) => fila(j / NV));
  const cf = Math.cos(frente), sf = Math.sin(frente); // la abertura mira a (sen, cos) de `frente`
  const S = (u, v) => {
    const f = filas[Math.round(v * NV)], w = u * 2 - 1, l = w >= 0 ? f.a : f.b, i = Math.abs(w) * NU, k = Math.min(NU - 1, Math.floor(i)), t = i - k, x = mez(l.g[k][0], l.g[k + 1][0], t); let z = mez(l.g[k][1], l.g[k + 1][1], t); if (w < 0) z = -z;
    const sup = v > .5, bor = sua(.12, 0, Math.min(v, 1 - v)), jag = .17 * ruido(u * 7, sup ? 3 : 9, 1) + .09 * ruido(u * 23, sup ? 5 : 2, 4) + .05 * ruido(u * 60, sup ? 1 : 8, 6);
    const y = f.y + bor * jag, c = eje(y), hin = 1 + .03 * ruido(u * 9, y * 2.6, 2) + .1 * bor, X = x * hin, Z = z * hin;
    return [c[0] + X * sf + Z * cf, y, c[2] + X * cf - Z * sf];
  };
  M.placa(190, NV, S, (u, v) => .052 * (1 + .35 * ruido(u * 40, v * 14, 3)) * mez(1, .55, sua(.8, 1, Math.abs(u * 2 - 1))), { tipo: T.CORTEZA, parte: P.CORTEZA, id: M.nueva(), sem: .2 }, { c: v => eje(mez(y0, y1, v)), b: v => .37 + .13 * v, uv: (u, v) => [(u * 2 - 1) * R * 4.4, v * (y1 - y0)], q: (u, v) => [u * 2 - 1, v], s: (u, v) => s0 + v * (y1 - y0) });
}
// Raja: tira que se desprende, cuelga y se seca en rollo doble, como la canela del mercado.
export function raja(M, { puntos, ancho, cara, sem, s0, k0 = 1.6, k1 = 13, grosor = .04, n = 84, nace = .5 }) {
  const C = curva(puntos, n, cara), NU = 96;
  const secc = v => { const k = mez(k0, k1, sua(.05, .8, v)), lado = sg => { let x = 0, z = 0, h = 0; const g = [[0, 0]], w = ancho * (1 + .1 * ruido(v * 6, sg * 4, sem)) * mez(.72, 1, sua(0, .25, v)), d = w / NU; for (let i = 1; i <= NU; i++) { h += k * (.72 + 1.05 * i / NU) * d * (sg > 0 ? 1.12 : .9); x += Math.cos(h) * d; z -= Math.sin(h) * d; g.push([sg * x, z]); } return g; }; return [lado(-1), lado(1)]; };
  const F = Array.from({ length: n + 1 }, (_, j) => secc(j / n));
  M.placa(100, n, (u, v) => { const w = u * 2 - 1, l = F[Math.round(v * n)][w < 0 ? 0 : 1], i = Math.abs(w) * NU, k = Math.min(NU - 1, Math.floor(i)), x = mez(l[k][0], l[k + 1][0], i - k), z = mez(l[k][1], l[k + 1][1], i - k), jag = v > .97 ? (.05 * ruido(u * 14, sem, 3)) : v < .03 ? .09 * ruido(u * 9, sem, 6) : 0, G = C.en(v); return V.s(G.p, V.s(V.s(V.k(G.b, x), V.k(G.n, z)), V.k(G.t, jag))); }, (u, v) => grosor * (1 + .3 * ruido(u * 30, v * 16, sem)), { tipo: T.CORTEZA, parte: P.CORTEZA, id: M.nueva(), sem }, { c: v => C.en(v).p, b: v => nace + .13 * v, uv: (u, v) => [(u * 2 - 1) * ancho, v * C.largo], q: (u, v) => [u * 2 - 1, v], s: (u, v) => s0 + v * C.largo * .4 });
}
