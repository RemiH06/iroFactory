// balam · las tres caídas. Cada una es una lista de momentos: en tal segundo, así están A (el
// que gana), B (el que pierde) y el réferi. Un momento solo escribe lo que cambia; entre uno y
// otro cada número corre por una curva sin rebote, así que el movimiento no se detiene en cada
// pose. El piso es y = 0, arriba es negativo y una figura de pie mide unas 95 unidades.
//
//   cuadro(LANCES[i], t) → { A, B, R }  poses para arma(), con boca, ojo y aire
const RD = 'agarra', AB = 'abierta', PU = 'puno', PL = 'plana', SE = 'senala';
// en guardia, en x y mirando a m
const guardia = (x, m, o = {}) => ({ m, h: [x, -41], e: 13, c: .8, k: 2, g: .9, pn: [x - 12 * m, -4.6], pf: [x + 12 * m, -4.6], bn: [x + 19 * m, -62], bf: [x + 24 * m, -73], cn: 1, cf: 1, rn: 1, rf: 1, mn: AB, mf: AB, an: 8, af: -6, tn: 0, tf: 0, boca: 0, ojo: 0, ...o });
const arriba = (x, m, o = {}) => ({ ...guardia(x, m), h: [x, -43.5], e: -3, c: 1, k: -10, g: .7, pn: [x - 9 * m, -4.6], pf: [x + 9 * m, -4.6], bn: [x - 20 * m, -92], bf: [x + 22 * m, -94], cn: -1, cf: 1, mn: PU, mf: PU, an: 0, af: 0, boca: .6, ...o });
const chico = (x, m, o = {}) => ({ ...guardia(x, m), e: 4, k: 0, bn: [x - 2 * m, -40], bf: [x + 20 * m, -52], mn: PU, mf: SE, pn: [x - 7 * m, -4.6], pf: [x + 7 * m, -4.6], h: [x, -43], ...o });

export const LANCES = [
  { nombre: 'De a caballo', modo: 'Rendición', tecnico: 'aak', rudo: 'kaan', dura: 15,
    dice: ['Se sienta sobre la espalda', 'y jala de la barbilla.'],
    pasos: [
      [0, { A: guardia(-46, 1), B: guardia(46, -1), R: chico(0, 1, { bf: [16, -84], mf: PL, boca: .6 }) }],
      [.8, { A: { h: [-34, -40], pn: [-46, -4.6], pf: [-22, -4.6], bn: [-14, -64], bf: [-8, -74] }, B: { h: [34, -40], pn: [46, -4.6], pf: [22, -4.6], bn: [14, -64], bf: [8, -74] }, R: { bf: [17, -40], boca: 0 } }],
      [1.6, { A: { h: [-17, -39], e: 24, k: 12, pn: [-36, -4.6], pf: [-10, -4.6], bn: [9, -62], bf: [10, -76], mn: RD, mf: RD }, B: { h: [17, -39], e: 24, k: 12, pn: [36, -4.6], pf: [10, -4.6], bn: [-9, -62], bf: [-10, -76], mn: RD, mf: RD }, R: { h: [-60, -43], pn: [-67, -4.6], pf: [-53, -4.6], bn: [-62, -40], bf: [-40, -56] } }],
      [2.4, { A: { h: [-9, -38], pf: [-1, -4.6], bn: [17, -61], bf: [18, -75], boca: .4 }, B: { h: [25, -39], pn: [42, -4.6], bn: [-1, -62], bf: [-2, -76] } }],
      [3.2, { A: { h: [-19, -39], pn: [-40, -4.6], pf: [-14, -4.6], bn: [7, -61], bf: [8, -75], boca: 0 }, B: { h: [15, -38], pf: [8, -4.6], bn: [-11, -62], bf: [-12, -76], boca: .5 } }],
      [3.9, { A: { h: [-15, -40], e: -8, pf: [0, -4.6], bn: [-2, -56], bf: [4, -62] }, B: { h: [4, -36], e: 52, k: -14, pn: [32, -6], pf: [14, -4.6], bn: [-30, -50], bf: [-28, -58], boca: .8 } }],
      [4.45, { A: { m: -1, h: [8, -41], e: 4, pn: [20, -4.6], pf: [-4, -4.6], bn: [-12, -58], bf: [-14, -66] }, B: { h: [-14, -24], e: 80, k: -30, pn: [30, -28], pf: [28, -16], tn: 60, tf: 50, bn: [-54, -24], bf: [-56, -32], mn: AB, mf: AB } }],
      [4.85, { A: { h: [12, -41] }, B: { h: [-18, -7.5], e: 87, c: -.6, k: -22, pn: [25, -12], pf: [27, -13], tn: 98, tf: 95, bn: [-57, -7], bf: [-60, -8], cn: -1, cf: -1, ojo: 1, boca: .3 }, golpe: 1, polvo: [-34, 60] }],
      [5.7, { A: { ...arriba(14, -1) }, B: { ojo: 0, k: -10 }, R: { h: [-66, -43], pn: [-73, -4.6], pf: [-59, -4.6] } }],
      [6.6, { A: { ...guardia(-8, -1), h: [-9, -40], e: 10, pn: [2, -4.6], pf: [-17, -4.6], bn: [-24, -46], bf: [-28, -50], k: 14 } }],
      [7.4, { A: { h: [-11, -20], e: 14, k: 8, pn: [-15, -4.6], pf: [-22, -4.6], bn: [-36, -21], bf: [-38, -24], mn: RD, mf: RD, z: { pf: -8, bf: 7, bn: 8 } }, B: { h: [-17, -8], e: 72, c: -2, k: -24, bn: [-50, -7], bf: [-57, -8], cn: -1, cf: -1 }, R: { h: [-74, -32], e: 30, pn: [-84, -4.6], pf: [-66, -4.6], bn: [-78, -34], bf: [-56, -40], mf: SE } }],
      [8.5, { A: { e: -14, k: -8, bn: [-25, -34], bf: [-27, -36], boca: .3 }, B: { e: 33, c: -5, k: -40, bn: [-46, -14], bf: [-54, -28], boca: 1 } }],
      [9.3, { A: { e: -9, bn: [-26, -33], bf: [-28, -35] }, B: { e: 37, bn: [-47, -7] }, golpe: .3 }],
      [9.65, { A: { e: -15 }, B: { e: 33, bn: [-47, -17] } }],
      [10, { A: { e: -11 }, B: { e: 36, bn: [-47, -7] }, golpe: .3 }],
      [10.35, { A: { e: -16, bn: [-24, -35], bf: [-26, -37] }, B: { e: 32, bn: [-47, -17] } }],
      [10.7, { A: { e: -12 }, B: { e: 36, bn: [-47, -7] }, golpe: .3, fin: 1, R: { h: [-76, -43], e: -2, bn: [-86, -86], bf: [-62, -88], mn: PL, mf: PL, cn: -1, boca: .8, pn: [-83, -4.6], pf: [-69, -4.6] } }],
      [11.5, { A: { h: [-6, -34], e: 6, k: 0, bn: [-26, -44], bf: [-28, -50], mn: AB, mf: AB, boca: 0 }, B: { h: [-18, -7.5], e: 85, c: 0, k: 2, bn: [-52, -7], bf: [-58, -8], cn: -1, cf: -1, ojo: 1, boca: .3 } }],
      [12.4, { A: arriba(18, -1, { z: {} }), R: { h: [42, -43], m: -1, pn: [49, -4.6], pf: [35, -4.6], bn: [44, -40], bf: [30, -80], mf: RD, cn: 1, boca: 0 } }],
      [15, { A: { h: [18, -43] } }],
    ] },
  { nombre: 'La plancha', modo: 'Cuenta de tres', tecnico: 'mo', rudo: 'soots', dura: 14,
    dice: ['Se avienta de lo alto', 'y cae con todo el cuerpo.'],
    pasos: [
      [0, { A: guardia(-44, 1), B: guardia(44, -1), R: chico(76, -1) }],
      [.7, { A: { h: [-26, -40], pn: [-40, -4.6], pf: [-14, -4.6], bn: [-6, -62], bf: [0, -72] }, B: { h: [24, -40], e: 8, pn: [38, -4.6], pf: [14, -4.6], bn: [16, -52], bf: [12, -74], mf: SE, mn: PU } }],
      [1.1, { A: { h: [-34, -41], e: -10, k: -20, bn: [-30, -70], bf: [-14, -72], boca: .9, ojo: 1 }, B: { h: [10, -39], e: 26, pf: [-4, -4.6], bf: [-16, -84], af: 0, boca: .3 }, golpe: .3 }],
      [1.9, { A: { h: [-60, -41], e: -12, pn: [-72, -4.6], pf: [-48, -4.6], bn: [-48, -80], bf: [-45, -82], mn: PL, mf: PL }, B: arriba(22, 1, { boca: .9 }), R: { h: [70, -43] } }],
      [2.9, { A: { h: [-84, -42], e: 10, k: 0, ojo: 0, boca: 0, pn: [-96, -4.6], pf: [-88, -26], bn: [-104, -62], bf: [-98, -64], mn: RD, mf: RD, m: -1 }, B: { h: [28, -43] } }],
      [3.7, { A: { m: 1, h: [-104, -78], e: 26, k: -10, pn: [-111, -50], pf: [-99, -50], bn: [-122, -98], bf: [-88, -106], mn: AB, mf: AB, cn: -1 }, B: { h: [30, -43], bn: [12, -86], bf: [50, -90] } }],
      [4.25, { A: { h: [-104, -72], e: 34, bn: [-126, -84], bf: [-84, -96] }, B: { ...guardia(30, -1), e: -4, k: -12, boca: 1, bn: [12, -70], bf: [6, -84] } }],
      [4.95, { A: { h: [-50, -108], e: 80, c: -2.4, k: -26, pn: [-92, -112], pf: [-90, -122], tn: 88, tf: 84, bn: [-26, -84], bf: [-12, -132], cn: 1, boca: .7 }, B: { h: [34, -40], e: -10, k: -20, bn: [12, -82], bf: [8, -92] } }],
      [5.5, { A: { h: [2, -70], e: 92, c: 0, pn: [-40, -84], pf: [-38, -92], bn: [38, -58], bf: [40, -68], mn: RD, mf: RD, boca: 0 }, B: { h: [40, -36], e: -24, k: -10, pn: [36, -4.6], pf: [18, -8], bn: [14, -74], bf: [10, -80] } }],
      [5.95, { A: { h: [36, -21], e: 82, k: -14, pn: [-4, -13], pf: [-6, -17], tn: 95, tf: 95, bn: [58, -8], bf: [70, -9], z: { bn: 9, pn: 6, cab: 8 } }, B: { h: [34, -7.5], e: -88, c: 1, k: -76, pn: [-8, -5], pf: [-2, -7], tn: -80, tf: -80, bn: [40, -7], bf: [78, -8], cn: -1, cf: -1, ojo: 1, boca: .5, mn: AB, mf: AB }, golpe: 1, polvo: [30, 78], R: { h: [100, -43], pn: [107, -4.6], pf: [93, -4.6] } }],
      [6.6, { R: { h: [96, -24], e: 40, pn: [112, -4.6], pf: [92, -5], bn: [80, -46], bf: [84, -8], mn: PL, mf: PL, an: 0, boca: .4, z: { bn: 5 } }, B: { boca: .2 } }],
      [7, { R: { bn: [80, -5], e: 46 }, golpe: .4, cuenta: 1 }],
      [7.4, { R: { bn: [82, -50], e: 36 }, B: { pf: [-2, -9] } }],
      [7.8, { R: { bn: [80, -5], e: 46 }, golpe: .4, cuenta: 2, B: { pf: [6, -34], ojo: 0, boca: .8 } }],
      [8.25, { R: { bn: [82, -54], e: 32 }, B: { pf: [0, -14], boca: .4 }, A: { boca: .5 } }],
      [8.7, { R: { bn: [80, -5], e: 46 }, golpe: .5, cuenta: 3, fin: 1, B: { pf: [-3, -7], ojo: 1 } }],
      [9.6, { A: { h: [22, -30], e: 30, k: 0, pn: [6, -4.6], pf: [28, -4.6], tn: 0, tf: 0, bn: [44, -40], bf: [48, -46], mn: AB, mf: AB, z: { bn: 9, pn: 6, cab: 8, pf: -9 }, boca: 0 }, R: { h: [92, -40], e: 4, bn: [94, -42], bf: [74, -52], pf: [84, -4.6], pn: [100, -4.6] } }],
      [10.7, { A: arriba(-14, 1, { z: {} }), R: { m: 1, h: [-42, -43], pn: [-49, -4.6], pf: [-35, -4.6], bn: [-44, -40], bf: [-31, -80], mf: RD, mn: PU } }],
      [14, { A: { h: [-14, -43] } }],
    ] },
  { nombre: 'La tapatía', modo: 'Rendición', tecnico: 'balam', rudo: 'kimi', dura: 17,
    dice: ['Le ancla las piernas, lo toma de los brazos', 'y se tira para atrás.'],
    pasos: [
      [0, { A: guardia(-46, 1), B: guardia(46, -1), R: chico(82, -1) }],
      [.9, { A: { h: [-22, -42], e: 8, pn: [-36, -4.6], pf: [-10, -4.6], bn: [0, -84], bf: [2, -96] }, B: { h: [24, -42], e: 8, pn: [38, -4.6], pf: [12, -4.6], bn: [2, -84], bf: [0, -96] } }],
      [1.7, { A: { h: [-15, -40], e: 14, bn: [6, -86], bf: [7, -98], mn: RD, mf: RD, boca: .4 }, B: { h: [28, -38], e: 2, bn: [6, -86], bf: [7, -98], mn: RD, mf: RD } }],
      [2.5, { A: { h: [-26, -37], e: -2, bn: [-5, -80], bf: [-4, -92], boca: 0 }, B: { h: [15, -40], e: 16, pf: [2, -4.6], bn: [-5, -80], bf: [-4, -92], boca: .7 } }],
      [3.1, { A: { h: [-22, -42], e: -10, pf: [6, -38], tf: -30, bn: [-10, -66], bf: [-2, -76] }, B: { h: [19, -41], e: 34, c: -2, k: 20, pf: [6, -4.6], bn: [4, -46], bf: [6, -40], mn: PL, mf: PL, boca: 1 }, golpe: .5 }],
      [3.7, { A: { h: [-26, -34], e: 20, pn: [-36, -4.6], pf: [-16, -4.6], tf: 0, bn: [-20, -40], bf: [-12, -44], mn: AB, mf: AB }, B: { h: [20, -34], e: 62, c: -1, k: 6, boca: .3 } }],
      [4.25, { A: { h: [2, -92], e: 26, pn: [-22, -70], pf: [28, -74], tn: 30, tf: -10, bn: [4, -66], bf: [12, -66], mn: PL, mf: PL, z: { bn: 9 } }, B: { h: [18, -30], e: 72 } }],
      [4.85, { A: { h: [46, -34], e: 16, pn: [34, -4.6], pf: [56, -4.6], tn: 0, tf: 0, bn: [62, -56], bf: [66, -62], z: {} }, B: { h: [17, -38], e: 24, k: -4, bn: [-4, -52], bf: [-8, -60], mn: AB, mf: AB }, golpe: .3 }],
      [5.5, { A: { m: -1, h: [40, -41], e: 12, pn: [50, -4.6], pf: [30, -4.6], bn: [24, -56], bf: [22, -60], mn: RD, mf: RD }, B: { h: [15, -41], e: 4, k: -10, bn: [6, -50], bf: [-2, -56], boca: .4 } }],
      [6.3, { A: { h: [32, -43], e: 6, pn: [24, -10], pf: [20, -11], bn: [22, -44], bf: [18, -46], tn: 10, tf: 10 }, B: { h: [6, -25], e: 10, c: 2, k: -18, pn: [25, -5.5], pf: [23, -6.5], tn: 158, tf: 158, bn: [22, -43], bf: [18, -45], cn: 1, cf: 1, mn: AB, mf: AB, boca: .8 }, R: { h: [-52, -43], m: 1, pn: [-59, -4.6], pf: [-45, -4.6], bn: [-54, -40], bf: [-32, -56] } }],
      [7.2, { A: { h: [30, -15], e: -34, k: 10, pn: [14, -26], pf: [10, -27], tn: -30, tf: -30, bn: [36, -36], bf: [32, -40] }, B: { h: [4, -36], e: -34, c: 4, k: -40, pn: [14, -16], pf: [12, -18], tn: 120, tf: 120, bn: [36, -35], bf: [32, -39] } }],
      [8.2, { A: { h: [22, -8], e: -80, k: -30, pn: [12, -48], pf: [7, -47], tn: -88, tf: -88, bn: [47, -31], bf: [40, -34], z: { bn: 9 } }, B: { h: [13, -58], e: -88, c: 6, k: -96, pn: [8, -31], pf: [2, -32], tn: 150, tf: 150, bn: [47, -32], bf: [40, -35], cn: -1, cf: -1, boca: 1, z: { pf: -9 } }, golpe: .3 }],
      [9.2, { A: { h: [20, -8], e: -84, pn: [8, -49], pf: [3, -48], bn: [45, -32], bf: [38, -35] }, B: { h: [9, -59], e: -82, pn: [4, -32], pf: [-2, -33], bn: [45, -33], bf: [38, -36] }, R: { h: [-36, -36], e: 24, pn: [-46, -4.6], pf: [-28, -4.6], bf: [-18, -48], mf: SE } }],
      [10.2, { A: { h: [23, -8], e: -78, pn: [13, -48], pf: [8, -47], bn: [49, -31], bf: [42, -34] }, B: { h: [14, -58], e: -90, pn: [9, -31], pf: [3, -32], bn: [49, -32], bf: [42, -35], k: -84 } }],
      [11.1, { A: { h: [20, -8], e: -84, pn: [8, -49], pf: [3, -48], bn: [45, -32], bf: [38, -35] }, B: { h: [9, -59], e: -82, pn: [4, -32], pf: [-2, -33], bn: [45, -33], bf: [38, -36], k: -104 }, fin: 1, R: { h: [-42, -43], e: -2, bn: [-52, -86], bf: [-28, -88], mn: PL, mf: PL, cn: -1, boca: .8, pn: [-49, -4.6], pf: [-35, -4.6] } }],
      [12.1, { A: { h: [30, -9], e: -58, pn: [10, -24], pf: [4, -22], tn: -50, tf: -50, bn: [40, -28], bf: [34, -30], mn: AB, mf: AB }, B: { h: [-4, -20], e: -70, c: 2, k: -60, pn: [-28, -8], pf: [-32, -10], tn: -40, tf: -40, bn: [14, -8], bf: [20, -10], boca: .4 } }],
      [12.9, { A: { h: [42, -26], e: 10, k: 0, pn: [52, -4.6], pf: [32, -4.6], tn: 0, tf: 0, bn: [28, -34], bf: [26, -40] }, B: { h: [-10, -7.5], e: -88, c: 0, k: -78, pn: [-52, -5], pf: [-50, -7], tn: -82, tf: -82, bn: [-4, -7], bf: [36, -8], cn: -1, cf: -1, ojo: 1, z: {} }, golpe: .5, polvo: [-20, 40] }],
      [14, { A: arriba(48, -1, { z: {} }), R: { m: -1, h: [76, -43], pn: [83, -4.6], pf: [69, -4.6], bn: [78, -40], bf: [63, -80], mf: RD, mn: PU, cn: 1, boca: 0 } }],
      [17, { A: { h: [48, -43] } }],
    ] },
];

// ── las curvas ──
const FIJO = /^(cn|cf|rn|rf|mn|mf|z)$/, armada = new WeakMap();
function pista(L, q) { // junta los momentos de uno y completa lo que no se escribió
  const K = []; let u = {}; for (const [t, m] of L.pasos) if (m[q]) { u = { ...u, ...m[q] }; K.push([t, u]); }
  const C = {}; for (const k of Object.keys(u)) { if (FIJO.test(k)) { C[k] = { fijo: K.map(([t, p]) => [t, p[k]]) }; continue; } const n = Array.isArray(u[k]) ? 2 : 0, ej = i => { const T = K.map(a => a[0]), V = K.map(([, p]) => (n ? p[k][i] : p[k] ?? 0)); return { T, V, M: tangentes(T, V) }; }; C[k] = n ? { par: [ej(0), ej(1)] } : { uno: ej(0) }; }
  return C;
}
// tangentes de Fritsch y Butland: suaves, y nunca se pasan de la pose
function tangentes(T, V) { const n = T.length, d = [], M = Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((V[i + 1] - V[i]) / (T[i + 1] - T[i])); for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = T[i] - T[i - 1], b = T[i + 1] - T[i], w = 2 * b + a, v = b + 2 * a; M[i] = (w + v) / (w / d[i - 1] + v / d[i]); } return M; }
function va({ T, V, M }, t) { const n = T.length; if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], s = (t - T[i]) / h, s2 = s * s, s3 = s2 * s; return V[i] * (2 * s3 - 3 * s2 + 1) + M[i] * h * (s3 - 2 * s2 + s) + V[i + 1] * (3 * s2 - 2 * s3) + M[i + 1] * h * (s3 - s2); }
const gira = ({ T, V }, t) => { let v = V[0]; for (let i = 1; i < T.length; i++) if (V[i] !== V[i - 1]) { const k = Math.max(0, Math.min(1, (t - T[i] + .3) / .26)), s = k * k * (3 - 2 * k); v = V[i - 1] + (V[i] - V[i - 1]) * s; if (k < 1) break; } return v; };
function pose(C, t) { const o = {}; for (const k in C) { const c = C[k]; if (c.fijo) { let v = c.fijo[0][1]; for (let i = 1; i < c.fijo.length; i++) { const a = c.fijo[i - 1][0], b = c.fijo[i][0]; if (t >= a + (b - a) * (k === 'z' ? .35 : .6)) v = c.fijo[i][1]; } o[k] = v; } else if (k === 'm') o.m = gira(c.uno, t); else o[k] = c.par ? [va(c.par[0], t), va(c.par[1], t)] : va(c.uno, t); } return o; }
export function cuadro(L, t) {
  let P = armada.get(L); if (!P) { P = { A: pista(L, 'A'), B: pista(L, 'B'), R: pista(L, 'R') }; armada.set(L, P); } const S = {};
  for (const q of ['A', 'B', 'R']) { const p = pose(P[q], t), v = pose(P[q], t - .06), dx = (p.h[0] - v.h[0]) / .06, dy = (p.h[1] - v.h[1]) / .06; // el aire: con qué fuerza se queda atrás la tela
    p.aire = Math.max(-.5, Math.min(1, dx * (p.m < 0 ? -1 : 1) / 110 + Math.max(0, dy) / 240 + Math.max(0, Math.abs(p.e) - 60) / 220)); const r = Math.sin(t * 2.4 + (q === 'B' ? 2 : 0)); p.e += r * .7; p.bn = [p.bn[0], p.bn[1] + r * .5]; S[q] = p; }
  return S;
}
// el mismo lance visto del otro lado
export const espejo = S => Object.fromEntries(Object.entries(S).map(([q, p]) => [q, { ...p, m: -p.m, h: [-p.h[0], p.h[1]], bn: [-p.bn[0], p.bn[1]], bf: [-p.bf[0], p.bf[1]], pn: [-p.pn[0], p.pn[1]], pf: [-p.pf[0], p.pf[1]] }]));
// lo que pasa entre dos segundos: golpes de lona, la cuenta, el final
export const sucesos = (L, a, b) => L.pasos.filter(([t]) => t > a && t <= b).map(([t, m]) => ({ t, golpe: m.golpe, cuenta: m.cuenta, fin: m.fin, polvo: m.polvo })).filter(s => s.golpe || s.cuenta || s.fin);
export { guardia, arriba, chico };
