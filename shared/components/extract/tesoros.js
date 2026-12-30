// Los doce tesoros sacros, de pie sobre su pilar: y = 0 es la cara de arriba del pilar y miden cerca de 2.1.
// Del 1 al 9 siguen las ilustraciones originales (las medidas entre paréntesis son pixeles de esos dibujos).
// La alabarda, el zurriago y el cetro no tienen ilustración: su forma es una propuesta y la página lo dice.
import { TAU, azar, V, sua, mez, en, curva } from './malla.js';
import { MARCO, marco, cara, solido, prisma, torno, esfera, barra, hilo, aro, entre, trazo, galleta, poligono, FIGURAS } from './cuerpos.js';
import { C } from './cosmos-tipos.js';
import tierra64 from '../../../assets/data/extract/tierra.js';

const ORO = 0, PLATA = 1, HIERRO = 2, ACERO = 3;   // `e` del metal
const casquillo = (M, a, b, r, m, f = MARCO, n = 3) => { for (let i = 0; i < n; i++) { const p = V.m(a, b, i / n), q = V.m(a, b, (i + .94) / n), A = en(f, ...p), B = en(f, ...q), g = marco(A, V.r(B, A)), l = V.l(V.r(B, A)); torno(M, [[0, 0], [r * .8, 0], [r, l * .5], [r * .8, l], [0, l]], m, { f: g, nu: 16, corta: [1, 3], nv: 4, e: ORO }); } };
const cadena = (M, a, b, r, m, f = MARCO, n = 4) => { const d = V.n(V.r(b, a)), l = V.l(V.r(b, a)) / n; for (let i = 0; i < n; i++) { const o = en(f, ...V.m(a, b, (i + .5) / n)), D = V.r(en(f, ...V.s(a, d)), en(f, ...a)), g = marco(o, D, i % 2 ? [1, 0, .2] : [0, 0, 1]); aro(M, [0, 0, 0], r, r * .3, m, { f: g, n: 14, nu: 5, k: l * .66 / r, e: PLATA }); } };

// 1. Orbe: el globo exacto, dorado e inclinado como la Tierra.
let suelo = null; const tierra = (lon, lat) => { suelo ||= Uint8Array.from(atob(tierra64), c => c.charCodeAt(0)); const x = (lon / TAU + .5) * 360 - .5, y = (.5 - lat / Math.PI) * 180 - .5, X = Math.floor(x), Y = Math.floor(y), q = (i, j) => { const k = Math.max(0, Math.min(179, Y + j)) * 360 + ((X + i) % 360 + 360) % 360; return suelo[k >> 3] >> (7 - (k & 7)) & 1; }; let s = 0, p = 0; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) { const w = Math.max(0, 1.7 - Math.hypot(X + i - x, Y + j - y)); s += w * q(i, j); p += w; } return s / p; };
function orbe(M, m) {
  const f = marco([.06, 1.0, 0], [.397, .918, .12]), R = .64;
  M.rejilla(216, 108, (u, v, o) => { const a = u * TAU - 1.9, b = (v - .5) * Math.PI, t = tierra((u * TAU + Math.PI) % TAU - Math.PI, b), r = R * (1 + .014 * sua(.3, .7, t)), c = Math.cos(b); o.p = en(f, Math.sin(a) * c * r, Math.sin(b) * r, Math.cos(a) * c * r); o.uv = [a * R, b * R]; o.q = [a, b]; o.e = t; o.s = b; }, { ...m, tipo: C.ORBE, id: M.nueva() }, { cierra: true });
  const g = { ...m, tipo: C.METAL }, o = { f, e: ORO, nu: 60 };
  torno(M, [[.15, .60], [.125, .70], [.15, .79], [.245, .90], [.265, .99], [.20, 1.08], [.13, 1.11]], g, { ...o, gajos: 12, hondo: .05 });
  for (const [r, y] of [[.165, 1.125], [.14, 1.175]]) torno(M, [[r * .72, y - .026], [r, y], [r * .72, y + .026]], g, o); torno(M, [[.10, 1.20], [.085, 1.25], [0, 1.29]], g, o);
  torno(M, [[.17, -.60], [.155, -.66], [.13, -.68]], g, o); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; hilo(M, [[Math.sin(a) * .13, -.64, Math.cos(a) * .13], [Math.sin(a + .35) * .175, -.74, Math.cos(a + .35) * .175], [Math.sin(a + .7) * .12, -.85, Math.cos(a + .7) * .12]], .017, g, { f, n: 12, nu: 6, e: ORO }); }
  torno(M, [[.07, -.62], [.10, -.75], [.06, -.86]], g, o); torno(M, [[.11, -.85], [.165, -.875], [.11, -.90]], g, o); torno(M, [[.12, -.90], [.12, -.97], [0, -1.04]], g, o);
}
// 2. Espejo de Yata: un óvalo con corona de loto; también se pliega como abanico.
function espejo(M, m) {
  const f = marco([0, 1.05, .05], [.42, .9, .06]), A = .47, B = .70, el = a => [Math.sin(a) * A, Math.cos(a) * B];
  galleta(M, el, .06, { ...m, tipo: C.ESPEJO }, { f, canto: { ...m, tipo: C.METAL, sem: 0 }, n: 90 }); aro(M, [0, 0, .035], A, .03, { ...m, tipo: C.METAL }, { f, k: B / A, n: 90, e: HIERRO });
  for (let k = 0; k < 20; k++) {
    const gr = k % 2 === 0, a = (k + .5) / 20 * TAU, p = el(a), n = V.n([Math.sin(a) / A, Math.cos(a) / B, 0]), t = [n[1], -n[0]], L = gr ? .30 : .19, W = gr ? .215 : .12, z = gr ? .0 : -.035, w = x => W * .5 * (gr ? Math.pow(1 - x, .62) * (.86 + .85 * x) : (x < .5 ? .3 + 1.4 * x : 2 * (1 - x))), P = (x, s) => [p[0] + n[0] * (x * L - .01) + t[0] * s * w(x), p[1] + n[1] * (x * L - .01) + t[1] * s * w(x), z + (gr ? .13 : .05) * x * x];
    entre(M, x => P(x, -1), x => P(x, 1), .032, { ...m, tipo: C.PETALO, sem: gr ? [0, 1, 2, 1][k / 2 % 4] : 3 }, { f, nu: 8, nv: 14, bulto: gr ? .035 : .015, q: (u, v) => [u * 2 - 1, v], uv: (u, v) => [(u - .5) * W, v * L] });
  }
}
// 3. Generador de Plasma: arco de tres esferas; la punta mira al cielo. (centro del dibujo 1064, 418)
function generador(M, m) {
  const S = 1.72 / 400, q = (px, py, z = 0) => [-(py - 418) * S, (px - 1064) * S + .16, z], es = (p, r) => { esfera(M, p, r * S, { ...m, tipo: C.PLASMA }, { nu: 40, nv: 24 }); };
  for (const g of [1, -1]) {
    const Q = (px, py, z) => { const p = q(px, py, z); return [p[0] * g, p[1], p[2]]; }, me = { ...m, tipo: C.CUERO, sem: 1 };
    entre(M, trazo([Q(1306, 352), Q(1286, 305), Q(1280, 252), Q(1298, 214), Q(1337, 186)]), trazo([Q(1345, 336), Q(1327, 292), Q(1326, 240), Q(1346, 194), Q(1392, 145)]), v => .16 * (1 - .4 * v), me, { nu: 8, nv: 34, bulto: .03, q: (u, v) => [u * 2 - 1, v] });
    entre(M, trazo([Q(1390, 146), Q(1342, 164), Q(1292, 158), Q(1246, 140)]), trazo([Q(1338, 186), Q(1312, 188), Q(1284, 195), Q(1236, 200)]), v => .10 + .06 * v, me, { nu: 8, nv: 26, bulto: .025, q: (u, v) => [u * 2 - 1, v] });
    casquillo(M, Q(1258, 182), Q(1205, 152), .135, { ...m, tipo: C.METAL }); es(Q(1158, 112), 73); casquillo(M, Q(1345, 338), Q(1308, 384), .155, { ...m, tipo: C.METAL }); es(Q(1366, 330), 30);
    hilo(M, [Q(1296, 274, .115), Q(1300, 296, .115), Q(1286, 300, .11), Q(1306, 318, .115), Q(1302, 334, .115)], .008, { ...m, tipo: C.CHISPA }, { n: 24, nu: 5 }); hilo(M, [Q(1350, 172, .09), Q(1322, 176, .10), Q(1310, 170, .10), Q(1290, 180, .10), Q(1270, 172, .10)], .007, { ...m, tipo: C.CHISPA }, { n: 24, nu: 5 });
  }
  entre(M, trazo([q(1318, 372), q(1380, 398), q(1430, 412), q(1480, 418)]), trazo([q(1318, 464), q(1380, 438), q(1430, 424), q(1480, 418)]), v => .17 * (1 - .8 * v), { ...m, tipo: C.CUERO, sem: 1 }, { nu: 8, nv: 26, bulto: .05, q: (u, v) => [u * 2 - 1, v] });
  barra(M, q(1312, 418), q(1190, 418), 21 * S, { ...m, tipo: C.CUERO, sem: 1 }, { nu: 18 }); casquillo(M, q(1196, 418), q(1154, 418), .125, { ...m, tipo: C.METAL }); casquillo(M, q(1332, 418), q(1296, 418), .15, { ...m, tipo: C.METAL }, MARCO, 4); es(q(1112, 418), 48);
}
// 4. Travesera de Böhm: tubo, bisel, anillos y ocho llaves en su eje.
function travesera(M, m) {
  const f = marco([0, 1.08, 0], [.80, .60, .05]), r = .066, me = { ...m, tipo: C.METAL }, o = { f, e: PLATA, nu: 28 }, tubo = (a, b, k = r) => torno(M, [[k, a], [k, b]], me, o), anillo = (y, k = r * 1.25, h = .022) => torno(M, [[k * .9, y - h], [k, y], [k * .9, y + h]], me, { ...o, e: ORO });
  tubo(-1.32, 1.24); torno(M, [[0, 1.33], [.05, 1.32], [.07, 1.27], [.074, 1.24]], me, { ...o, e: ORO }); torno(M, [[.055, -1.322], [.066, -1.32]], me, o); for (const y of [.44, .40, .10, .06, -1.0, -1.04, -1.31]) anillo(y);
  galleta(M, a => [Math.sin(a) * .085, Math.cos(a) * .13], .03, me, { f: marco(en(f, 0, .86, r + .004), f.y, f.z), n: 40, anillos: 4, bulto: .012 }); galleta(M, a => [Math.sin(a) * .034, Math.cos(a) * .055], .01, { ...m, tipo: C.HUECO }, { f: marco(en(f, 0, .86, r + .034), f.y, f.z), n: 24, anillos: 2 });
  const eje = .108, z = .05; barra(M, [eje, -.04, z], [eje, -1.24, z], .013, me, { f, e: ORO, nu: 8 }); esfera(M, [eje, 0, z], .03, me, { f, nu: 14, nv: 9, e: ORO });
  for (let k = 0; k < 8; k++) { const y = -.12 - k * .118 - (k > 4 ? .03 : 0), g = marco(en(f, 0, y, r + .012), f.z, f.y), R = k === 7 ? .062 : .05; torno(M, [[.018, 0], [R, .008], [R, .026], [R * .62, .032]], me, { f: g, nu: 22, corta: [1, 2], e: ORO }); aro(M, [0, 0, 0], R * .62, .006, me, { f: { ...g, y: g.x, z: g.y, x: g.z, o: en(g, 0, .034, 0) }, n: 20, nu: 5, e: PLATA }); barra(M, [eje, y, z], [R * .6, y, r + .02], .010, me, { f, e: ORO, nu: 7 }); barra(M, [eje, y - .055, z], [r * .7, y - .055, .02], .008, me, { f, e: PLATA, nu: 6 }); }
}
// 5. Segadora Rapaz: seis eslabones de cristal, cada uno con su empuñadura. (eje del dibujo x = 210)
export const eslabones = (M, m, f = MARCO) => {
  const S = 1 / 500, q = (px, py, z = 0) => [(px - 210) * S * 1.12, (1118 - py) * S, z], cr = { ...m, tipo: C.CRISTAL }, me = { ...m, tipo: C.METAL }, o = { f };
  const mango = (a, b) => { barra(M, q(210, a), q(210, b), .021, cr, { f, nu: 8 }); for (const y of [a, b]) prisma(M, poligono(8, 1, TAU / 16), -.013, .013, .036, me, { f: marco(q(210, y), [0, 1, 0], [0, 0, 1], f), n: 1 }); };
  const V3 = P => P.map(p => en(f, ...q(...p)));
  return [
    () => { mango(188, 256); entre(M, trazo([q(214, 150), q(202, 116), q(150, 106), q(88, 130), q(44, 180), q(27, 230), q(41, 272)]), trazo([q(200, 160), q(184, 142), q(150, 148), q(104, 170), q(66, 206), q(46, 246), q(41, 272)]), v => .05 * (1 - v * .85), cr, { f, nu: 6, nv: 46, bulto: .018, q: (u, v) => [u * 2 - 1, v] }); solido(M, V3([[182, 116, 0], [212, 112, 0], [197, 114, .05], [197, 114, -.05], [201, 44, 0]]), cr); solido(M, V3([[206, 118, 0], [238, 100, 0], [240, 158, 0], [236, 128, .06], [236, 128, -.06], [288, 133, 0]]), cr); barra(M, q(210, 188), q(210, 140), .026, cr, { f, nu: 8, r1: .02 }); },
    () => { mango(328, 398); const A = [[58, 365], [92, 338], [138, 320], [176, 324], [196, 344], [166, 364]]; for (const g of [1, -1]) entre(M, trazo(A.map(([x, y]) => q(x, 365 + (y - 365) * g, .02 * sua(58, 120, x)))), trazo([q(58, 365), q(92, 365, -.035), q(130, 365, -.05), q(152, 365, -.045), q(164, 365, -.03), q(167, 365, -.02)]), .022, cr, { f, nu: 7, nv: 34, q: (u, v) => [u, v] }); barra(M, q(164, 365), q(210, 365), .018, cr, { f, nu: 7 }); },
    () => { mango(468, 540); solido(M, V3([[56, 505, 0], [206, 491, 0], [206, 519, 0], [194, 505, .028], [194, 505, -.028]]), cr); barra(M, q(216, 505), q(286, 505), .021, me, { f, nu: 10, e: HIERRO }); hilo(M, Array.from({ length: 26 }, (_, i) => q(220 + i * 2.6, 505 + Math.sin(i * 1.05) * 11, Math.cos(i * 1.05) * .022)), .005, cr, { f, n: 90, nu: 5 }); solido(M, V3([[284, 497, 0], [295, 488, 0], [306, 505, 0], [295, 522, 0], [284, 513, 0], [295, 505, .022], [295, 505, -.022]]), cr); },
    () => { mango(610, 682); for (const g of [1, -1]) { const Y = y => 645 + (y - 645) * g, z = .016 * g; [[62, 605, 80, 605], [80, 605, 147, 591], [147, 591, 212, 645], [212, 645, 270, 690]].forEach(([a, b, c, d], i) => barra(M, q(a, Y(b), z), q(c, Y(d), z), i < 1 ? .006 : i < 2 ? .010 : .015, cr, { f, nu: 7, r1: i < 1 ? .008 : i < 2 ? .014 : .015 })); esfera(M, q(279, Y(698)), .028, cr, { f, nu: 14, nv: 9 }); } esfera(M, q(212, 645), .034, cr, { f, nu: 16, nv: 10 }); cadena(M, q(279, 612), q(279, 678), .011, me, f, 5); },
    () => { mango(752, 826); const g = marco(q(147, 788), [1, 0, 0], [0, 0, 1], f), K = .24 / 112; torno(M, [[0, 0], [5, 0], [5, 12], [10, 34], [10, 62], [10, 76]].map(([r, y]) => [r * K, y * K]), cr, { f: g, nu: 8, corta: [1, 2, 3], nv: 2 }); torno(M, [[10, 76], [9, 100], [15, 112], [0, 113]].map(([r, y]) => [r * K, y * K]), me, { f: g, nu: 8, corta: [1, 2], nv: 2, e: HIERRO }); },
    () => { mango(896, 966); const z1 = .085, z2 = .125; for (const g of [1, -1]) { const L = [84, 1046, .035 * g], U = s => [218 + s * 116, 975, .03 * g], D = s => [218 + s * 116, 1117, .03 * g], u = s => [218 + s * 67, 990, z1 * g], d = s => [218 + s * 67, 1102, z1 * g], c = s => [218 + s * 95, 1046, z1 * g], x = s => [218 + s * 135, 1046, .03 * g], T = [218, 970, .055 * g], B = [218, 1120, .055 * g], a = [218, 1021, z2 * g], b = [218, 1070, z2 * g], e = s => [218 + s * 21, 1046, z2 * g]; for (const s of [1, -1]) for (const F of [[x(s), U(s), u(s), c(s)], [x(s), c(s), d(s), D(s)], [c(s), u(s), a, e(s)], [c(s), e(s), b, d(s)], [u(s), T, a], [d(s), b, B]]) cara(M, V3(F), cr); cara(M, V3([a, e(1), b, e(-1)]), cr); }
      const S2 = [[84, 1046], [102, 975], [151, 990], [218, 970], [285, 990], [334, 975], [353, 1046], [334, 1117], [285, 1102], [218, 1120], [151, 1102], [102, 1117]], zz = [.03, .03, z1, .055, z1, .03, .03, .03, z1, .055, z1, .03]; S2.forEach((p, i) => { const j = (i + 1) % 12; cara(M, V3([[...p, zz[i]], [...S2[j], zz[j]], [...S2[j], -zz[j]], [...p, -zz[i]]]), cr); }); },
  ];
};
function segadora(M, m) { const f = marco([.10, .02, 0]); eslabones(M, m, f).forEach(d => d()); const S = 1 / 500; for (const [a, b] of [[258, 326], [400, 466], [542, 608], [684, 750], [828, 894]]) cadena(M, [0, (1118 - a) * S, 0], [0, (1118 - b) * S, 0], .013, { ...m, tipo: C.METAL }, f, 4); }
// 6. Espada de Dos Caras. (eje 862, pomo en 795)
function espada(M, m) {
  const S = 1 / 312, q = (px, py, z = 0) => [(px - 862) * S, (797 - py) * S, z], ne = { ...m, tipo: C.CRISTAL, sem: 1 }, me = { ...m, tipo: C.METAL };
  for (const g of [1, -1]) {
    const Q = (x, y, z) => q(862 + (x - 862) * g, y, z); entre(M, trazo([Q(862, 154), Q(844, 212), Q(841, 350), Q(841, 518)]), trazo([Q(862, 186), Q(853, 226), Q(849, 350), Q(849, 530)]), v => .012 + .05 * sua(0, .2, v), ne, { nu: 6, nv: 40, bulto: .012, q: (u, v) => [u * 2 - 1, v] });
    hilo(M, [Q(860, 532), Q(842, 547), Q(818, 542), Q(808, 526), Q(814, 510), Q(828, 511), Q(829, 524)], v => .021 * (1 - .55 * v), me, { n: 34, e: PLATA }); hilo(M, [Q(845, 607), Q(806, 607), Q(774, 598), Q(764, 582), Q(772, 570), Q(784, 577), Q(784, 589)], v => .024 * (1 - .5 * v), me, { n: 36, e: PLATA }); hilo(M, [Q(792, 604), Q(794, 586), Q(808, 572), Q(822, 572), Q(820, 588)], v => .017 * (1 - .5 * v), me, { n: 26, e: PLATA }); hilo(M, [Q(822, 602), Q(826, 580), Q(842, 566), Q(850, 580)], v => .015 * (1 - .4 * v), me, { n: 22, e: PLATA });
  }
  solido(M, [q(862, 528), q(841, 574), q(883, 574), q(846, 610), q(878, 610), q(862, 578, .055), q(862, 578, -.055)], ne); barra(M, q(862, 612), q(862, 736), .043, ne, { nu: 16 });
  for (const g of [1, -1]) for (const a0 of [0, Math.PI]) hilo(M, Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = a0 + g * t * TAU * 1.75; return [Math.sin(a) * .049, (185 - t * 124) * S, Math.cos(a) * .049]; }), .008, me, { n: 80, nu: 5, e: PLATA }); for (let i = 0; i < 8; i++) for (const s of [0, 1, 2, 3]) { const a = s * Math.PI / 2 + (i % 2) * Math.PI / 4; esfera(M, [Math.sin(a) * .051, (182 - i * 16.4) * S, Math.cos(a) * .051], .012, me, { nu: 8, nv: 6, e: PLATA }); }
  torno(M, [[.036, 62 * S], [.072, 46 * S], [.056, 24 * S], [0, 0]], ne, { nu: 30, gajos: 6, hondo: .05 }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; hilo(M, [[Math.sin(a) * .045, 66 * S, Math.cos(a) * .045], [Math.sin(a) * .082, 48 * S, Math.cos(a) * .082], [Math.sin(a) * .05, 18 * S, Math.cos(a) * .05]], v => .011 * (1 - .7 * v), me, { n: 14, nu: 6, e: PLATA }); }
}
// 7. Adarga Eterna: cuatro lóbulos, dos puntas y siete arcos que se cruzan. (centro 345, 275)
function adarga(M, m) {
  const S = 1 / 290, f = marco([0, .92, 0], [0, .985, -.17]), elip = [[-100, -130], [100, -130], [-100, 135], [100, 135]], sale = a => { const x = Math.sin(a), y = -Math.cos(a); let r = 0; for (const [cx, cy] of elip) { const A = 122, B = 108, k = x * x / A / A + y * y / B / B, h = x * cx / A / A + y * cy / B / B, c = cx * cx / A / A + cy * cy / B / B - 1, D = h * h - k * c; if (D >= 0) r = Math.max(r, (h + Math.sqrt(D)) / k); } return Math.max(r, 1 / (Math.abs(x) / 280 + Math.abs(y) / 300)); };
  galleta(M, a => { const r = sale(a) * S; return [Math.sin(a) * r, Math.cos(a) * r]; }, .15, { ...m, tipo: C.FUEGO }, { f, n: 220, anillos: 14, bulto: .10, canto: { ...m, tipo: C.FUEGO, sem: 1 } });
  const z = (x, y) => { const r = Math.hypot(x, y) / S, a = Math.atan2(x, y), v = Math.min(1, r / sale(a)); return .075 + .10 * (1 - v ** 2.4) + .006; }, L = (P, r, t) => { const K = trazo(P.map(([x, y]) => [(x - 345) * S, (275 - y) * S])); hilo(M, Array.from({ length: 14 }, (_, i) => { const p = K(i / 13); return [p[0], p[1], z(p[0], p[1])]; }), v => r * (.35 + .65 * Math.sin(Math.PI * Math.min(1, .12 + v * .9)) ** .6), { ...m, tipo: t }, { f, n: 44, nu: 6 }); };
  for (const P of [[[200, 160], [270, 190], [340, 196], [420, 188], [480, 160]], [[330, 100], [310, 170], [250, 250], [200, 300], [152, 322]], [[356, 98], [385, 170], [440, 260], [490, 300], [532, 318]], [[187, 185], [225, 230], [252, 300], [262, 380], [250, 460]], [[503, 180], [465, 220], [430, 310], [422, 390], [438, 455]], [[162, 348], [230, 342], [310, 380], [370, 425], [416, 470]], [[278, 467], [320, 405], [400, 365], [470, 342], [530, 346]]]) L(P, .0125, C.TINTA);
  for (const P of [[[148, 160], [155, 110], [200, 75], [260, 57]], [[235, 138], [270, 133], [305, 130]], [[372, 118], [395, 148], [440, 158]], [[376, 78], [440, 82], [530, 98], [534, 125], [480, 137]], [[135, 248], [155, 222], [175, 202]], [[115, 302], [150, 255], [195, 232]], [[150, 295], [180, 275], [212, 262]], [[378, 213], [310, 220], [265, 265], [268, 305], [302, 326]], [[420, 212], [436, 212], [452, 214]], [[310, 265], [340, 250], [380, 270], [420, 290]], [[286, 265], [340, 300], [395, 322]], [[493, 280], [520, 255], [570, 248]], [[538, 310], [575, 305], [600, 282]], [[310, 340], [305, 360], [322, 373]], [[325, 330], [380, 335], [400, 358]], [[340, 380], [354, 370], [362, 355]], [[183, 380], [165, 415], [180, 460], [228, 463], [220, 438]], [[285, 468], [325, 460], [350, 440]], [[462, 425], [475, 403], [500, 420], [480, 462], [446, 467]]]) L(P, .012, C.GLIFO);
}
// 8. Aguja Componible: tres ojos y una punta que se parte en dos; el hilo baja a coser la tierra.
function aguja(M, m) {
  const me = { ...m, tipo: C.METAL }, o = { e: ACERO }; for (const [x, y] of [[0, 1.94], [-.145, 1.69], [.145, 1.69]]) aro(M, [x, y, 0], .145, .021, me, { ...o, n: 44, nu: 10 });
  barra(M, [-.055, 1.60, 0], [-.015, -.04, 0], .036, me, { ...o, r1: .002, nu: 14 }); barra(M, [.055, 1.60, 0], [.012, -.04, 0], .036, me, { ...o, r1: .002, nu: 14 }); torno(M, [[.03, 1.545], [.075, 1.56], [.03, 1.58]], me, { nu: 20, ...o });
  hilo(M, [[-.145, 1.80, .10], [-.13, 1.69, .01], [-.16, 1.52, -.10], [-.42, 1.38, -.02], [-.62, 1.02, .10], [-.40, .74, .18], [-.12, .90, .12], [-.22, 1.10, -.02], [-.58, .92, -.05], [-.78, .42, .08], [-.66, .0, .22], [-.60, -.52, .30], [-.68, -1.0, .32]], .0125, { ...m, tipo: C.HILO }, { n: 150, nu: 7 });
}
// 9. Caja: nueve lados de vigas que se cruzan en las esquinas, con la tapa apenas alzada.
function caja(M, m) {
  const ox = { ...m, tipo: C.OXIDO }, F = poligono(9, 1, TAU / 18), marcoVigas = (f, y, r, g) => { for (let i = 0; i < 9; i++) { const a = F[i], b = F[(i + 1) % 9], A = [a[0] * r, y, a[1] * r], B = [b[0] * r, y, b[1] * r], d = V.k(V.r(B, A), .17); barra(M, V.r(A, d), V.s(B, d), g, ox, { f, nu: 4 }); } }, f = marco([0, .06, 0], [0, 1, .10]);
  prisma(M, F, .04, .78, .66, { ...m, tipo: C.HUECO }, { f, tapas: false, k: 1 }); for (const y of [.04, .78]) marcoVigas(f, y, .68, .036); marcoVigas(f, .41, .665, .020); for (const [x, z] of F) barra(M, [x * .67, .04, z * .67], [x * .67, .78, z * .67], .028, ox, { f, nu: 4 });
  galleta(M, a => [Math.sin(a) * .60, Math.cos(a) * .60], .02, { ...m, tipo: C.BRASA }, { f: { o: en(f, 0, .74, 0), x: f.x, y: f.z, z: f.y }, n: 36, anillos: 5 });
  const g = marco([-.10, 1.10, -.10], [-.36, .92, .16]); prisma(M, F, 0, .05, .66, { ...m, tipo: C.HUECO, sem: 1 }, { f: g }); marcoVigas(g, .025, .69, .036); marcoVigas(g, .075, .34, .018); for (const [x, z] of F) barra(M, [x * .34, .07, z * .34], [x * .68, .045, z * .68], .016, ox, { f: g, nu: 4 }); torno(M, [[.09, .05], [.07, .11], [.03, .13], [.05, .18], [0, .22]], ox, { f: g, nu: 9, corta: [1, 2, 3], nv: 2 });
}
// 10. Alabarda Álgida (propuesta): asta de escarcha con cuello cuadrado y hoja de hielo.
function alabarda(M, m) {
  const h = { ...m, tipo: C.ESCARCHA }, me = { ...m, tipo: C.METAL }, f = marco([-.05, -.02, 0], [.10, .995, 0]), cu = FIGURAS[9]; barra(M, [0, 0, 0], [0, 1.50, 0], .030, me, { f, e: HIERRO, nu: 14, r1: .026 }); for (const y of [.10, .52, .94, 1.36, 1.72]) prisma(M, cu, y - .022, y + .022, .055, h, { f });
  prisma(M, cu, 1.36, 1.72, .045, me, { f }); solido(M, [[0, 2.28, 0], [.075, 1.86, 0], [-.075, 1.86, 0], [0, 1.86, .045], [0, 1.86, -.045], [0, 1.72, 0]].map(p => en(f, ...p)), h);
  entre(M, trazo([[.03, 1.68], [.20, 1.70], [.40, 1.82], [.56, 1.94]]), trazo([[.03, 1.40], [.20, 1.36], [.38, 1.24], [.50, 1.10]]), v => .07 * (1 - v * .8), h, { f, nu: 8, nv: 20, bulto: .02, q: (u, v) => [u * 2 - 1, v] }); entre(M, trazo([[.56, 1.94], [.64, 1.72], [.65, 1.48], [.50, 1.10]]), trazo([[.555, 1.935], [.585, 1.72], [.585, 1.48], [.495, 1.105]]), .018, h, { f, nu: 3, nv: 20 });
  solido(M, [[-.03, 1.62, 0], [-.03, 1.46, 0], [-.03, 1.54, .045], [-.03, 1.54, -.045], [-.42, 1.42, 0]].map(p => en(f, ...p)), h); const r = azar(10); for (let k = 0; k < 15; k++) { const a = r() * TAU, y = 1.34 + r() * .36, l = .10 + r() * .20, d = V.n([Math.sin(a), (r() - .25) * 1.1, Math.cos(a)]), g = marco(en(f, 0, y, 0), V.r(en(f, ...d), f.o)), w = .014 + r() * .016; solido(M, [...poligono(5, w, r()).map(([x, z]) => en(g, x, .02, z)), en(g, 0, l, 0)], h); }
}
// 11. Zurriago Abisal (propuesta): la tralla se alza como ola y remata en una gota.
function zurriago(M, m) {
  const cu = { ...m, tipo: C.CUERO, sem: 0 }, me = { ...m, tipo: C.METAL }, a = [-.62, .06, .1], b = [-.44, .66, .06], f = marco(a, V.r(b, a)), l = V.l(V.r(b, a)); torno(M, [[0, -.03], [.05, -.02], [.062, .03], [.040, .08]], me, { f, e: PLATA, nu: 18 }); barra(M, [0, .06, 0], [0, l, 0], .040, cu, { f, nu: 16, r1: .046 }); for (const y of [.10, l * .5, l]) torno(M, [[.044, y - .018], [.058, y], [.044, y + .018]], me, { f, e: PLATA, nu: 18 });
  const P = [b, [-.36, 1.02, .02], [-.12, 1.55, -.05], [.28, 1.92, -.02], [.66, 1.74, .06], [.74, 1.30, .10], [.46, 1.06, .06], [.20, 1.24, .0], [.28, 1.50, .0], [.46, 1.46, .03], [.44, 1.32, .06]], K = curva(P, 150), r = v => .047 * (1 - .82 * v) + .003; M.tubo(K, 10, 150, r, { ...cu, id: M.nueva() }, { q: (u, v) => [u, v * 46], e: () => 1 });
  for (let i = 0; i < 34; i++) { const t = .03 + i / 34 * .9, F = K.en(t), R = r(t); const g = { o: F.p, x: F.n, y: F.t, z: F.b }; prisma(M, FIGURAS[10], -.012 * (1 - t * .6), .012 * (1 - t * .6), R * 1.25, me, { f: g, tw: .5, tapas: true }); } const u = K.en(1); esfera(M, u.p, .045, { ...m, tipo: C.GOTA }, { nu: 18, nv: 12 }); for (const [x, y, k] of [[.86, 1.62, .030], [.94, 1.40, .020], [.50, 2.08, .024], [.90, 1.86, .016]]) esfera(M, [x, y, .05], k, { ...m, tipo: C.GOTA }, { nu: 14, nv: 9 });
}
// 12. Cetro Derrengado (propuesta): el asta vencida en tres quiebres y una rueda de doce caras.
function cetro(M, m) {
  const me = { ...m, tipo: C.METAL }, zf = { ...m, tipo: C.CRISTAL, sem: 2 }, Q = [[-.10, -.02, 0], [-.02, .52, 0], [.20, .80, .02], [.02, 1.10, -.02], [.06, 1.40, 0]]; for (let i = 0; i < 4; i++) barra(M, Q[i], Q[i + 1], .034 - i * .002, me, { e: PLATA, nu: 12 }); for (const p of Q.slice(1, 4)) { esfera(M, p, .052, zf, { nu: 12, nv: 8 }); aro(M, p, .064, .012, me, { n: 24, nu: 6, e: ORO }); }
  const c = [.08, 1.78, 0], f = marco(c, [.10, .99, 0]), D = FIGURAS[11]; for (let i = 0; i < 12; i++) { const a = D[i], b = D[(i + 1) % 12]; barra(M, [a[0] * .36, a[1] * .36, 0], [b[0] * .36, b[1] * .36, 0], .026, me, { f, nu: 6, e: ORO }); prisma(M, FIGURAS[11], -.02, .02, .034, zf, { f: marco([a[0] * .36, a[1] * .36, .0], [0, 0, 1], [0, 1, 0], f) }); barra(M, [a[0] * .15, a[1] * .15, 0], [a[0] * .34, a[1] * .34, 0], .008, me, { f, nu: 6, e: PLATA }); }
  aro(M, [0, 0, 0], .235, .010, me, { f, e: PLATA, n: 60 }); solido(M, [...D.map(([x, y]) => [x * .14, y * .14, 0]), ...D.map(([x, y]) => [x * .09, y * .09, .055]), ...D.map(([x, y]) => [x * .09, y * .09, -.055])].map(p => en(f, ...p)), zf); entre(M, t => [-.016 * (1 - t), t * .30, .075], t => [.016 * (1 - t), t * .30, .075], .012, { ...m, tipo: C.TINTA }, { f, nu: 2, nv: 6 }); barra(M, [0, 1.38, 0], [.05, 1.46, 0], .05, me, { e: ORO, nu: 12, r1: .03 });
}
export const TESOROS = [orbe, espejo, generador, travesera, segadora, espada, adarga, aguja, caja, alabarda, zurriago, cetro];
