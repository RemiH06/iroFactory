// balam · el elenco. Seis luchadores que salen de criaturas del códice y un réferi; no son
// luchadores que existan. Técnicos: Balam (jaguar), Mo' (guacamaya) y Áak (tortuga). Rudos:
// Soots' (murciélago), Kaan (serpiente) y Kimi (la muerte, día seis). Réferi: T'u'ul, conejo.
// El cuerpo sigue la lámina 60: piel de papel, línea delgada, descalzos, con puños y
// espinilleras de muesca, ceñidor ancho y punta en trapecio. Lo de lucha es la máscara con su
// agujeta en la nuca, el calzón y la capa.
//
//   pinta(P, [{ L, F, vida }])   dibuja; vida = { t, aire, boca, ojo, piso }
//   piezas(L, F, vida)           las mismas figuras, por piezas (para el horno)
import { calco } from './pincel.js';
import { panio, manto, enTela, remera } from './telas.js';
import { arma, pieDe, manoDe, DEDOS, ovalo, curva, T, loc, mez } from './cuerpo.js';
import { G, grupo, linea, mancha, puntos, cuenta, disco, cruza, bandas, manguito, sarta, pluma } from './arreos.js';
import { MASCARA, punta } from './mascaras.js';

// [cargado, claro] de cada pigmento, medidos en los escaneos de las láminas 46, 50 y 60; en la piel, papel y roce
export const PIGMENTOS = {
  dia: { tinta: ['#2b2624', '#544b46'], halo: ['#efe6d2', '#efe6d2'], papel: ['#e8dcc4', '#d9bfa8'], rojo: ['#94372a', '#b5604a'], ocre: ['#cb8f42', '#dfb271'], azul: ['#3f8496', '#79aeb4'], verde: ['#86a594', '#adc0ae'], negro: ['#38322f', '#665c56'], piel: ['#e6d3ba', '#cf9f88'], pielc: ['#dcc3a4', '#c4907a'], pielo: ['#cfae8c', '#b07c66'], hueso: ['#f0e7d3', '#dccab0'], cafe: ['#6b4a3a', '#8f6a56'] },
  noche: { tinta: ['#1f1a19', '#463d39'], halo: ['#e2d5b8', '#e2d5b8'], papel: ['#d6c7a8', '#c5a78c'], rojo: ['#863022', '#a35240'], ocre: ['#b97f37', '#cd9f5f'], azul: ['#357284', '#6799a0'], verde: ['#76937f', '#9aad9a'], negro: ['#2c2726', '#574e49'], piel: ['#d5bf9f', '#b98a72'], pielc: ['#c9ad8a', '#ad7c66'], pielo: ['#bb9974', '#9a6a55'], hueso: ['#dfd3b8', '#c7b496'], cafe: ['#5a3e31', '#7a5a49'] },
};

/* ── marcas de la piel y telas: M es un miembro; de a a b, a lo largo ── */
const manchas = (P, M, a, b, s = 0, paso = .15) => { let i = 0; for (let t = a; t < b; t += paso, i++) for (const v of i % 2 ? [-.5, .56] : [-.95, .05, .98]) { const c = M.en(t + .035 * Math.sin(i * 2.7 + v * 3 + s), v), r = .95 + .42 * Math.sin(i * 1.9 + v * 5 + s), g = loc(c, i * 1.3 + v * 2 + s); mancha(P, curva([[-r, 0], [-r * .3, -r * .62], [r * .7, -r * .5], [r * 1.05, r * .2], [r * .2, r * .3], [-r * .4, r * .66]].map(g), true, .4)); } };
const anillos = (P, M, L) => { for (const [t, v, r] of L) { const c = M.en(t, v); P.agua(ovalo(c, r, r * .92, t, 24), 'rojo', { orilla: 0 }); P.punto(c, r * .44, 'tinta', t); } };
const rombos = (P, M, a, b) => { let i = 0; for (let t = a; t < b; t += .17, i++) { const e = (u, v) => [...M.en(t + u, v), 1], c = curva([e(0, .1), e(.065, -.4), e(0, -.9), e(-.065, -.4)], true, .4); linea(P, [...c, c[0]], .42, i, { ini: 0, fin: 0 }); P.punto(M.en(t, -.4), .28, 'tinta', i); } };
const vientre = (P, M, a, b) => { const borde = [], fuera = []; for (let t = a; t <= b; t += .05) { borde.push(M.en(t, .3)); fuera.push(M.en(t, 1.3)); } P.agua([...borde, ...fuera.reverse()], 'papel', { orilla: 0 }); linea(P, borde, .5, 2); let i = 0; for (let t = a + .05; t < b; t += .1, i++) linea(P, [M.en(t, .32), M.en(t + .025, .7), M.en(t, 1)], .38, i); };
const plumon = (P, M, a, b) => { let i = 0; for (let t = a; t < b; t += .13, i++) for (const v of i % 2 ? [-.62, .1, .8] : [-.25, .46]) linea(P, curva([M.en(t - .05, v - .26), M.en(t + .03, v), M.en(t - .05, v + .26)], false, .4), .42, i + v); };
const huesos = (P, M, a, b) => { const e = (t, v) => M.en(a + (b - a) * t, v), c = curva([[0, -.1], [.02, -.5], [.12, -.5], [.18, -.16], [.82, -.16], [.88, -.5], [.98, -.46], [1, -.05], [1, .12], [.97, .5], [.87, .5], [.82, .18], [.18, .18], [.12, .5], [.02, .48], [0, .14]].map(([t, v]) => e(t, v)), true, .5); P.tinta(c, { g: .9, cerrada: true, s: a }); P.agua(c, 'hueso', { orilla: 0 }); };
// la línea de puntos que baja por la piel
const costura = (P, M, a, b, v = .45) => { const L = []; for (let t = a; t <= b; t += .02) L.push(M.en(t, v + .1 * Math.sin(t * 5))); puntos(P, L, { r: .27, paso: 1.15 }); };

/* ── collares, capas y espalda ── */
const COLLAR = {
  cuentas: (P, F, pig = 'azul', n = 9) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), a = Math.PI * (k - .5), p = F.en(.94 - .17 * Math.cos(a), Math.sin(a) * 6.9); cuenta(P, p, 1.15 + .55 * Math.cos(a), i % 3 === 1 ? 'papel' : pig, i); } disco(P, F.en(.67, 1.4), 2.7, [pig, 'papel'], 3); for (const x of [-1.1, .2, 1.5]) cuenta(P, F.en(.555 - .012 * Math.abs(x), 1.2 + x), .72, 'papel', x); },
  ojos: (P, F) => { for (let i = 0; i < 7; i++) { const k = i / 6, a = Math.PI * (k - .5), p = F.en(.93 - .19 * Math.cos(a), Math.sin(a) * 7), r = 1.45 + .55 * Math.cos(a); P.tinta(ovalo(p, r), { g: G * 1.8, cerrada: true, s: i }); P.agua(ovalo(p, r), 'hueso', { orilla: 0 }); P.agua(ovalo([p[0] + r * .2 * F.m, p[1] + r * .12], r * .6), 'rojo', { orilla: 0 }); P.punto([p[0] + r * .24 * F.m, p[1] + r * .14], r * .26); linea(P, [F.en(.96 - .16 * Math.cos(a), Math.sin(a) * 6.4), F.en(.94 - .19 * Math.cos(a), Math.sin(a) * 6.8)], .4, i); } },
  pechera: (P, F, pig = 'rojo') => { const fila = (r, a, b) => Array.from({ length: 13 }, (_, i) => { const t = a + (b - a) * i / 12; return F.en(.98 - r * .036 * Math.cos(t), Math.sin(t) * (3.6 + r * .72)); }), A = fila(1.4, -1.5, 1.5), B = fila(6.2, -1.42, 1.42), c = curva([...A.map((p, i) => (i % 12 ? p : [...p, 1])), ...B.slice().reverse().map((p, i) => (i % 12 ? p : [...p, 1]))], true, .7); grupo(P, [[c, 'papel', () => { const m = fila(3.8, -1.6, 1.6); P.agua([...m, ...fila(7, -1.6, 1.6).reverse()], pig, { orilla: 0 }); linea(P, m, .45, 2); for (let i = 0; i < 13; i++) linea(P, [mez(A[i], B[i], .5), B[i]], .38, i); }]], G, 3); for (const i of [2, 5, 8, 10]) P.punto(mez(A[i], B[i], .25), .4, 'tinta', i); },
};
// la capa: paño con su filo y abajo una hilera de plumas; la de murciélago acaba en picos
function capa(F, vida, L) {
  const { pig, fleco, forma, det, filo = 'papel' } = L, m = F.m, M = manto(F, vida, L), { A, B, n } = M, a = A[n], b = B[n], bajo = forma === 'ala' ? Array.from({ length: 5 }, (_, i) => { const p = mez(a, b, (i + 1) / 6); return [p[0], p[1] + (i % 2 ? 3.2 : -4.2), i % 2 ? 1 : 0]; }) : Array.from({ length: 3 }, (_, i) => { const p = mez(a, b, (i + 1) / 4); return [p[0], p[1] + 1.6]; });
  const c = curva([...A.map((p, i) => (i === n ? [...p, 1] : p)), ...bajo, ...B.slice().reverse().map((p, i) => (i === 0 ? [...p, 1] : p))], true, .8), en = (u, v) => enTela(M, u, v), linde = (u, d = 0) => curva(Array.from({ length: 7 }, (_, i) => en(u + d * Math.sin(i * 1.7), i / 6)), false, .8);
  const H = fleco ? Array.from({ length: 9 }, (_, i) => { const p = mez(a, b, (i + .5) / 9); return { o: [p[0], p[1] - .6 + 1.5 * Math.sin((i + .5) / 9 * 3.14)], an: Math.PI / 2 + (.3 - i * .035) * m, l: 8.2 + (i % 2) * 1.1 }; }) : [];
  return { c: [c, ...H.map(h => { const g = loc(h.o, h.an); return curva([[0, -1.8], [h.l, -1.8], [h.l + .6, 0], [h.l, 1.8], [0, 1.8]].map(g), true); })], pinta(P) {
    const f = (p, cer) => curva(p, !!cer, .5); H.forEach((h, i) => pluma(P, f, h.o, h.an, h.l, 1.85, fleco[i % fleco.length], i));
    grupo(P, [[c, pig, () => { det?.(P, en); if (!forma) { P.agua([...linde(.86), ...linde(1.12).reverse()], filo, { orilla: 0 }); linea(P, linde(.86), .5, 2); linea(P, linde(.94), .38, 3); for (let i = 0; i < 8; i++) P.punto(en(.9, (i + .5) / 8), .42, 'tinta', i); } }]], G, 4);
  } };
}
function concha(F) { // la espalda de Áak
  const en = F.en, c = curva([[1.02, -4.6], [1, -10], [.8, -16.6], [.46, -18.4], [.12, -15.6], [-.08, -8.6], [.1, -5]].map(([u, v]) => en(u, v)), true); return { c: [c], pinta(P) {
    const r = curva([[.95, -7.6], [.77, -13.4], [.46, -15], [.16, -12.8], [.03, -7.6]].map(([u, v]) => en(u, v)), false, .7); grupo(P, [[c, 'papel', () => { P.agua(curva([[1, -4], [.95, -7.6], [.77, -13.4], [.46, -15], [.16, -12.8], [.03, -7.6], [.1, -4]].map(([u, v]) => en(u, v)), true), 'verde', { orilla: 0 }); }]], G, 5); linea(P, r, .55, 1);
    for (const [i, q] of [[[.93, -6], [.8, -11.4], [.64, -9.6], [.7, -6]], [[.62, -6], [.6, -10], [.74, -12.6], [.46, -14.2], [.34, -10.4], [.38, -6]], [[.32, -6], [.28, -10.2], [.38, -13.2], [.18, -11.8], [.08, -7], [.14, -6]]].entries()) { const h = curva(q.map(([u, v]) => [...en(u, v), 1]), true); if (i === 1) P.agua(h, 'papel', { orilla: 0 }); linea(P, [...h, h[0]], .55, i, { ini: 0, fin: 0 }); P.tinta(ovalo(en([.77, .5, .22][i], [-8.8, -10, -9.4][i]), 1.1, 1.2), { g: .42, cerrada: true, s: i }); }
    for (const u of [.93, .8, .66, .52, .38, .24, .1]) { const k = (u - .46) / .5, w = 17.8 - 6.8 * k * k; linea(P, [en(u, -w + .3), en(u - .01, -w + 3)], .45, u * 9); P.punto(en(u - .065, -w + 1.4), .32, 'rojo', u); }
  } };
}

/* ── el elenco ── */
export const ELENCO = {
  balam: { nombre: 'Balam', que: 'jaguar', bando: 'tecnico', mascara: 'balam', talla: { ancho: 1.04, brazo: 1.06, pierna: 1.03 }, piel: 'piel', calzon: 'rojo', hem: 'papel', fajo: ['papel', 'azul'], ex: ['azul', 'rojo', 'ocre'], muneca: ['azul', 'rojo'], rodilla: ['azul', 'papel'], collar: ['cuentas', 'azul'], cinta: 'rojo',
    puno: { pig: 'ocre', filo: null, det: (P, M, a, b) => manchas(P, M, a + .06, b, 2, .1) }, espinilla: { pig: 'ocre', filo: null, det: (P, M, a, b) => manchas(P, M, a + .08, b, 5, .1) }, marcas: { brazo: (P, M) => { manchas(P, M, .02, .4, 1, .16); costura(P, M, .46, 1.1, .35); }, pierna: (P, M) => { manchas(P, M, .36, .82, 3, .15); costura(P, M, .4, 1, .62); } },
    capa: { pig: 'ocre', fleco: ['azul', 'papel', 'rojo'], det: (P, en) => { let i = 0; for (let u = .1; u < .84; u += .115, i++) for (const v of i % 2 ? [.16, .46, .8] : [.02, .32, .62, .94]) { const r = 1.5 + .5 * Math.sin(i * 2 + v * 7), g = loc(en(u, v), i + v * 4); mancha(P, curva([[-r, 0], [-r * .3, -r * .7], [r * .8, -r * .5], [r, r * .3], [r * .1, r * .34], [-r * .5, r * .7]].map(g), true, .5)); } } } },
  mo: { nombre: 'Mo’', que: 'guacamaya', bando: 'tecnico', mascara: 'mo', talla: { ancho: .9, brazo: .9, pierna: .92 }, piel: 'piel', calzon: 'azul', hem: 'ocre', fajo: ['papel', 'rojo'], ex: ['rojo', 'azul', 'ocre'], muneca: ['rojo', 'ocre'], rodilla: ['rojo', 'papel'], collar: ['pechera', 'rojo'], cinta: 'ocre', alas: ['rojo', 'azul', 'ocre'],
    puno: { pig: 'papel', filo: 'azul' }, espinilla: { pig: 'papel', filo: 'azul' }, marcas: { brazo: (P, M) => plumon(P, M, .1, .8), pierna: (P, M) => { plumon(P, M, .36, .74); costura(P, M, .78, 1.02, 0); } },
    capa: { pig: 'azul', filo: 'papel', fleco: ['rojo', 'papel', 'ocre'], det: (P, en) => { let i = 0; for (let u = .1; u < .86; u += .085, i++) for (let v = (i % 2) * .1; v <= 1; v += .2) linea(P, curva([en(u - .05, v - .09), en(u + .02, v), en(u - .05, v + .09)], false, .5), .5, i + v); } } },
  aak: { nombre: 'Áak', que: 'tortuga', bando: 'tecnico', mascara: 'aak', talla: { ancho: 1.24, panza: 3.4, brazo: 1.22, pierna: 1.16 }, piel: 'pielc', calzon: 'ocre', hem: 'papel', fajo: ['papel', 'rojo'], ex: ['verde', 'rojo', 'azul'], muneca: ['verde', 'papel', 'rojo'], rodilla: ['verde', 'papel'], collar: ['cuentas', 'verde'], cinta: 'azul', concha: true,
    puno: { pig: 'verde', filo: 'papel' }, espinilla: { pig: 'verde', filo: 'papel' }, marcas: { brazo: (P, M) => { costura(P, M, .16, 1.12, .3); for (const [t, v] of [[.2, -.4], [.42, -.5], [.64, -.36]]) P.tinta(ovalo(M.en(t, v), .85, .75), { g: .42, cerrada: true, s: t }); }, pierna: (P, M) => { costura(P, M, .36, 1.04, .5); for (const [t, v] of [[.42, -.4], [.58, -.56], [.74, -.3]]) P.tinta(ovalo(M.en(t, v), 1.1, .95), { g: .42, cerrada: true, s: t }); } } },
  soots: { nombre: 'Soots’', que: 'murciélago', bando: 'rudo', mascara: 'soots', talla: { ancho: .94, brazo: .94, pierna: .94 }, piel: 'negro', palma: 'piel', calzon: 'rojo', hem: 'papel', fajo: ['papel', 'rojo'], ex: ['rojo', 'ocre', 'negro'], muneca: ['rojo', 'papel'], rodilla: ['rojo', 'papel'], collar: ['ojos'], cinta: 'rojo',
    puno: { pig: 'papel', filo: 'rojo' }, espinilla: { pig: 'papel', filo: 'rojo' }, marcas: { brazo: (P, M) => { linea(P, curva([.08, .3, .6, .9, 1.12].map(t => M.en(t, -.55)), false, .6), .42, 2, { c: 'halo' }); for (const t of [.24, .46, .68]) P.tinta(ovalo(M.en(t, .3), .8, .7), { g: .42, cerrada: true, s: t, c: 'halo' }); }, pierna: (P, M) => { linea(P, curva([.36, .56, .8, 1.02].map(t => M.en(t, -.6)), false, .6), .42, 3, { c: 'halo' }); for (const t of [.46, .66, .86]) P.tinta(ovalo(M.en(t, .25), 1.05, .9), { g: .45, cerrada: true, s: t, c: 'halo' }); }, torso: (P, F) => { const e = F.en, w = F.w; linea(P, curva([e(.74, w * .8), e(.64, w * .5), e(.66, .8)], false, .5), .45, 1, { c: 'halo' }); linea(P, curva([e(.74, -w * .8), e(.64, -w * .5), e(.66, -.8)], false, .5), .45, 2, { c: 'halo' }); for (const u of [.52, .44]) linea(P, curva([e(u + .02, -4), e(u, 0), e(u + .02, 4)], false, .5), .4, u * 9, { c: 'halo' }); } },
    capa: { pig: 'negro', forma: 'ala', ancho: 17, largo: 38, det: (P, en) => { for (const v of [.33, .66]) { const q = curva(Array.from({ length: 8 }, (_, i) => en(.04 + i * .13, v + .02 * Math.sin(i))), false, .8); linea(P, q, .55, v * 9, { c: 'halo' }); } for (const [u, v, r] of [[.34, .16, 1.9], [.56, .5, 2.3], [.4, .84, 1.9], [.78, .2, 1.6], [.8, .8, 1.6]]) { const c = en(u, v); P.agua(ovalo(c, r), 'hueso', { orilla: 0 }); P.tinta(ovalo(c, r * .94), { g: .45, cerrada: true, s: u }); P.agua(ovalo(c, r * .5), 'rojo', { orilla: 0 }); P.punto(c, r * .22); } } } },
  kaan: { nombre: 'Kaan', que: 'serpiente', bando: 'rudo', mascara: 'kaan', talla: { ancho: .98, brazo: .98, pierna: .97 }, piel: 'azul', palma: 'piel', calzon: 'negro', hem: 'ocre', fajo: ['ocre', 'rojo'], ex: ['ocre', 'rojo', 'negro'], muneca: ['ocre', 'rojo'], rodilla: ['ocre', 'papel'], collar: ['cuentas', 'rojo'], cinta: 'ocre',
    puno: { pig: 'papel', filo: 'ocre' }, espinilla: { pig: 'papel', filo: 'ocre' }, marcas: { brazo: (P, M) => { vientre(P, M, .02, 1.2); rombos(P, M, .12, 1.12); }, pierna: (P, M) => { vientre(P, M, .3, 1.16); rombos(P, M, .4, 1.1); }, torso: (P, F) => { const e = F.en, L = Array.from({ length: 12 }, (_, i) => e(1 - i * .085, .6 + .5 * Math.sin(i))); P.agua([...L, e(0, 14), e(1, 14)], 'papel', { orilla: 0 }); linea(P, L, .5, 2); for (let i = 1; i < 11; i++) linea(P, curva([L[i], e(1 - i * .085 - .02, 4), e(1 - i * .085, 8)], false, .5), .38, i); for (const u of [.8, .64, .48, .32]) { const q = (a, b) => [...e(u + a, b), 1]; linea(P, curva([q(.06, -3.4), q(0, -5.2), q(-.06, -3.4), q(0, -1.6), q(.06, -3.4)], false, .5), .42, u * 9); P.punto(e(u, -3.4), .32); } } },
    capa: { pig: 'rojo', filo: 'ocre', fleco: ['ocre', 'papel', 'negro'], det: (P, en) => { for (const v of [.2, .5, .8]) { const q = curva(Array.from({ length: 21 }, (_, i) => en(.06 + .78 * i / 20, v + .06 * Math.sin(i * .95))), false, .6); P.tinta(q, { g: 2.5, s: v }); P.tinta(q, { g: 1.6, s: v, c: 'papel' }); puntos(P, q, { r: .3, paso: 1.6 }); } } } },
  kimi: { nombre: 'Kimi', que: 'muerte', bando: 'rudo', mascara: 'kimi', talla: { ancho: .95, brazo: .92, pierna: .9 }, piel: 'piel', calzon: 'negro', hem: 'rojo', fajo: ['papel', 'rojo'], ex: ['rojo', 'negro', 'rojo'], muneca: ['verde', 'rojo'], rodilla: ['verde', 'papel'], collar: ['ojos'], cinta: 'rojo',
    puno: null, espinilla: null, marcas: { brazo: (P, M) => { anillos(P, M, [[.16, -.1, 1.9]]); huesos(P, M, .4, .92); huesos(P, M, 1.14, 1.6); }, pierna: (P, M) => { anillos(P, M, [[.46, -.3, 2.4]]); costura(P, M, .62, 1, .3); huesos(P, M, 1.18, 1.74); }, torso: (P, F) => { const e = F.en, w = F.w; for (let i = 0; i < 4; i++) { const u = .74 - i * .085, k = w * (.9 - i * .08); for (const s of [-1, 1]) { const c = curva([e(u + .02, s * 1.1), e(u + .04, s * k * .55), e(u - .03, s * k)], false, .5); P.tinta(c, { g: 1.7, s: i, ini: .1, fin: .3 }); P.tinta(c, { g: .85, s: i, c: 'hueso', ini: .1, fin: .3 }); } } const o = e(.36, 1.6); P.agua(ovalo(o, 2.3, 2.1, 0, 26), 'rojo', { orilla: 0 }); P.punto(o, 1); } },
    capa: { pig: 'rojo', filo: 'papel', fleco: ['negro', 'papel', 'negro'], det: (P, en) => { let i = 0; for (let u = .14; u < .84; u += .2, i++) for (const v of i % 2 ? [.28, .76] : [.1, .52, .92]) { const c = en(u, v); P.agua(ovalo(c, 2.2, 2, u, 24), 'papel', { orilla: 0 }); P.tinta(ovalo(c, 2.1, 1.9, u, 24), { g: .45, cerrada: true, s: i }); P.punto(c, .95, 'tinta', i); } } } },
};

// Una figura son piezas sueltas: { id, z, g, halo, tinta, relleno }. Las del mismo grupo `g`
// comparten contorno (primero la tinta de todas, encima el pigmento). El dibujo directo las
// pinta juntas; el horno las guarda por separado y malla.js dice cómo se dobla cada una.
export function piezas(L, F, vida = {}) {
  const R = [], z = F.o.z || {}, en = F.en, m = F.m, piel = L.piel, palma = L.palma || piel, cabeza = L.cabeza || MASCARA[L.mascara], a1 = F.t.ancho, pz = F.t.panza, f = (pts, cer) => curva(pts.map(F.cab), !!cer, .42), K = L.marcas || {}, linda = PINTADA.has(piel) ? 'halo' : 'tinta';
  const pon = (id, zz, c, relleno, { g = null, tinta = null } = {}) => R.push({ id, z: zz, g, halo: c, tinta, relleno }), raya = (c, s, g = G) => P => P.tinta(c, { g: g * 2, cerrada: true, s }), limpio = c => curva(c.filter((_, i) => i % 2 === 0), true, 1), par = L => (Array.isArray(L) ? L : [L]);
  // de la muñeca (o el tobillo) al borde del puño, repartido entre sus colores
  const ribete = (a, b, pigs) => pigs.map((p, i) => [a + (b - a) * i / pigs.length, a + (b - a) * (i + 1) / pigs.length, p]);
  const brazo = (b, k, zz) => {
    const c = limpio(b.cont()), M = manoDe(b);
    if (L.alas) for (let i = 0; i < 9; i++) { const g = remera(b, i), id = (p, cer) => curva(p, !!cer, .5), w = curva([[-1, -1.2], [11, -2], [15, 0], [11, 2], [-1, 1.2]].map(g), true); pon(`pluma${i}.${k}`, zz - .05, [w], P => pluma(P, (p, cer) => id(p.map(g), cer), [0, 0], 0, 15, 2.15, L.alas[i % 3], i)); }
    pon('brazo.' + k, zz, [c], P => {
      P.agua(c, piel, { det: () => { if (L.camisa) { P.agua(curva(b.tramo(-.3, .82, 2), true), L.camisa[0], { orilla: 0 }); for (let t = -.1; t < .8; t += .21) P.tinta(cruza(b, t, .2, .03), { g: 1.3, s: t, c: L.camisa[1], ini: .1, fin: .1 }); linea(P, cruza(b, .82, .3), .55, 3); } else K.brazo?.(P, b); } });
      if (!L.camisa) linea(P, curva([b.en(.96, .72), b.en(1.02, .3), b.en(1.09, .1)], false, .4), .45, 2, { c: linda }); if (L.puno) manguito(P, b, 1.2, 1.66, L.puno.pig, { filo: L.puno.filo, s: 5, det: L.puno.det && (() => L.puno.det(P, b, 1.2, 1.66)) });
    }, { g: 'b' + k, tinta: raya(c, 11) });
    pon('mano.' + k, zz, M.c, P => { for (const q of M.c) P.agua(q, palma); M.l.forEach((l, i) => linea(P, l, .5, i)); }, { g: 'b' + k, tinta: P => M.c.forEach((q, i) => P.tinta(q, { g: G * 2, cerrada: true, s: 12 + i })) });
    const mu = curva(b.tramo(1.66, 1.93, .6), true, 1); pon('muneca.' + k, zz + .02, [mu], P => { bandas(P, b, ribete(1.67, 1.92, par(L.muneca)), { mas: .6 }); });
  };
  const muslo = p => curva(p.tramo(-.02, .31, .7).filter((_, i) => i % 2 === 0), true, 1);
  const pierna = (p, k, zz) => {
    const c = limpio(p.cont()), pie = pieDe(p);
    pon('pierna.' + k, zz, [c], P => {
      P.agua(c, piel, { det: () => K.pierna?.(P, p) }); linea(P, curva([p.en(.95, .8), p.en(1.03, .4), p.en(1.1, .62)], false, .4), .5, 4, { c: linda }); linea(P, curva([p.en(1.2, -.9), p.en(1.34, -.62), p.en(1.5, -.86)], false, .4), .4, 6, { c: linda });
      if (L.espinilla) manguito(P, p, 1.24, 1.76, L.espinilla.pig, { filo: L.espinilla.filo, s: 7, det: L.espinilla.det && (() => L.espinilla.det(P, p, 1.24, 1.76)) }); bandas(P, p, ribete(1.78, 1.94, par(L.muneca).slice(0, 2)), { mas: .55 }); if (L.rodilla) sarta(P, p, 1.15, 4, L.rodilla, { r: 1.3, mas: .5 });
    }, { g: 'p' + k, tinta: raya(c, 41) });
    pon('pie.' + k, zz, [pie], P => { P.agua(pie, palma); DEDOS.forEach((l, i) => linea(P, curva(l.map(p.pie), false, .4), .48, i)); linea(P, curva([[-2.6, 1.6], [-1.6, .9], [-1.1, 1.6]].map(p.pie), false, .4), .42, 6); }, { g: 'p' + k, tinta: raya(pie, 44) });
  };
  const corto = (p, k, zz) => { const c = muslo(p); pon('muslo.' + k, zz, [c], P => { P.agua(c, L.calzon, { det: () => { if (L.hem) P.agua(curva(p.tramo(.235, .4, 1.2), true, 1), L.hem, { orilla: 0 }); } }); if (L.hem) { linea(P, cruza(p, .235, .6, .02), .45, 2); for (const v of [-.7, -.2, .3, .8]) P.punto(p.en(.275, v), .34, 'tinta', v); } }, { g: 'c' + k, tinta: raya(c, 53) }); };
  brazo(F.bf, 'f', z.bf ?? -3); pierna(F.pf, 'f', z.pf ?? -2); corto(F.pf, 'f', (z.pf ?? -2) + .1);
  pon('torso', z.torso ?? 0, [F.torso], P => grupo(P, [[F.torso, L.camisa ? L.camisa[0] : piel, () => {
    if (L.camisa) { for (let v = -9; v <= 9; v += 3.3) P.tinta(curva([en(1.02, v * .62), en(.75, v), en(.4, v * .86), en(0, v)]), { g: 1.3, s: v, c: L.camisa[1], ini: .1, fin: .1 }); return; }
    const w = F.w; if (K.torso) { K.torso(P, F); return; } // un pecho, la línea de puntos y el doblez de la panza
    linea(P, curva([en(.8, w * .96), en(.68, w * .84), en(.62, w * .4), en(.66, w * .08)], false, .5), .5, 1); linea(P, curva([en(.8, -w * .7), en(.68, -w * .78), en(.62, -w * .5)], false, .5), .45, 2); puntos(P, curva([en(.94, -w * .42), en(.7, -w * .26), en(.48, -w * .34), en(.26, -w * .2)], false, .4), { r: .27, paso: 1.15 }); linea(P, ovalo(en(.36, 1.8 + pz * .5), .8, .95).slice(0, 18), .48, 4); linea(P, curva(pz ? [en(.3, -3.4), en(.23, 2), en(.3, 8)] : [en(.44, w * .7), en(.4, w * .36), en(.41, .6)], false, .5), .42, 5);
  }]], G, 71));
  pierna(F.pn, 'n', z.pn ?? 1);
  // calzón, punta del máxtlatl y ceñidor
  const cad = curva([[.24, -7.2], [.24, 7 + pz * .6], [.04, 6.9], [-.14, 4], [-.16, -4], [.02, -8]].map(([u, v]) => en(u, v * a1)), true, 1), zq = z.calzon ?? 2, t = [.385, .15];
  pon('calzon', zq, [cad], P => { P.agua(cad, L.calzon); linea(P, curva([en(.02, 4.6), en(-.03, 1.4), en(-.1, -.4)]), .5, 5); }, { g: 'cn', tinta: raya(cad, 53) }); corto(F.pn, 'n', zq);
  { const Q = panio(F, vida), { A, B } = Q, c = curva([...A.slice(0, -1), [...A[6], 1], [...B[6], 1], ...B.slice(0, -1).reverse()], true, .8), k = (u, v) => enTela(Q, u, v), tr = (a, b) => [k(a, -.2), k(a, 1.2), k(b, 1.2), k(b, -.2)], X = L.ex;
    pon('panio', z.ex ?? 2.4, [c], P => { grupo(P, [[c, 'papel', () => { P.agua(tr(.42, .56), X[0], { orilla: 0 }); P.agua(tr(.56, .64), X[1], { orilla: 0 }); P.agua(tr(.86, 1.1), X[2] || X[0], { orilla: 0 }); }]], G, 7); for (const u of [.42, .56, .64, .86]) linea(P, [k(u, .02), k(u + .015, .5), k(u, .98)], .45, u * 9); for (const v of [.24, .5, .76]) P.punto(k(.75, v), .42, 'tinta', v); linea(P, curva([k(.08, .5), k(.22, .46), k(.38, .52)]), .4, 3); for (const v of [.33, .66]) linea(P, [k(.87, v), k(.99, v)], .38, v); }); }
  const w = 6.7 * a1 + pz * .5, faja = curva([[t[0], -w * .93], [t[0] + .012, 0], [t[0], w * .98 + pz * .5, 1], [t[1] + .1, w * 1.1 + pz * .6], [t[1], w * 1.08 + pz * .5, 1], [t[1] - .012, 0], [t[1], -w * 1.1, 1]].map(([u, v, c]) => [...en(u, v), c || 0]), true, 1);
  pon('fajo', z.fajo ?? 2.6, [faja], P => {
    const [fo, fi] = L.fajo, li = u => curva([en(u, -w * 1.2), en(u + .008, 0), en(u, w * 1.3 + pz)], false, .6), e = [t[0] - .05, t[1] + .05]; grupo(P, [[faja, fo, () => { P.agua([...li(e[0]), ...li(.5).reverse()], fi, { orilla: 0 }); P.agua([...li(e[1]), ...li(.02).reverse()], fi, { orilla: 0 }); for (const u of e) linea(P, li(u), .45, u * 9); }]], G, 8);
    const y = (t[0] + t[1]) / 2; P.tinta(ovalo(en(y, -w * .52), 1.05, 1.2), { g: .5, cerrada: true, s: 1 }); for (const v of [-.86, -.74, -.28, -.16]) P.punto(en(y, v * w), .3, 'tinta', v); for (const [a, b] of [[-.02, .05], [.12, .05]]) linea(P, [en(e[0], w * a), en(y, w * (a + b)), en(e[1], w * a)], .42, a);
    const o = en(y, w * .56 + pz * .3); for (const d of [-1, 1]) cuenta(P, [o[0] + d * 2.5, o[1] + .5], 1.7, fi, d + 2); disco(P, o, 2.6, [fo === 'papel' ? 'ocre' : 'papel', 'papel'], 2);
  });
  if (L.concha) { const c = concha(F); pon('concha', z.capa ?? -1, c.c, c.pinta); }
  if (L.capa && vida.capa !== false) { const c = capa(F, vida, L.capa); pon('capa', z.capa ?? -4, c.c, c.pinta); }
  // cabeza, con lo que le salga alrededor
  const zc = z.cab ?? 3, orla = []; cabeza(calco(orla), f, vida, L);
  if (L.mascara) for (const k of [0, 1]) { const o = []; punta(calco(o), f, vida, L.cinta, k); pon('cinta' + k, zc - .2, o, P => punta(P, f, vida, L.cinta, k)); }
  pon('cabeza', zc, orla, P => cabeza(P, f, vida, L));
  if (L.collar) pon('collar', zc + .3, [], P => COLLAR[L.collar[0]](P, F, L.collar[1]));
  L.trae?.(F, vida, pon); brazo(F.bn, 'n', z.bn ?? 4); return R;
}
const PINTADA = new Set(['negro']);
// dibuja varias figuras juntas: el papel de todas, y luego las piezas por orden
export function pinta(P, figuras) {
  const T = figuras.flatMap(({ L, F, vida, z = 0 }, i) => piezas(L, F, vida).map(p => ({ ...p, z: p.z + z, g: p.g && i + p.g }))); P.halo(T.flatMap(p => p.halo));
  const O = T.map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]).map(q => q[0]); for (let i = 0; i < O.length;) { let j = i + 1; if (O[i].g) while (j < O.length && O[j].g === O[i].g) j++; const g = O.slice(i, j); g.forEach(p => p.tinta?.(P)); g.forEach(p => p.relleno(P)); i = j; }
}
export { arma };
export { costura, manchas, anillos };
