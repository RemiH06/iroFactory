// Los seis eslabones de la guadaña para verse de cerca: la misma traza que en la cosmogonía, cada uno centrado en su empuñadura,
// con filo, cordón, casquillos y argollas. Y una argolla suelta, con la que se arman las cadenas.
import { V, TAU, mez, en } from './malla.js';
import { marco, barra, hilo, aro, entre, trazo, torno, solido } from './cuerpos.js';
import { eslabones } from './tesoros.js';
import { C } from './cosmos-tipos.js';

const S = 1 / 500, GRIPS = [[188, 256], [328, 398], [468, 540], [610, 682], [752, 826], [896, 966]];
export function guadana(M, tramo, parte) {
  const m = { tipo: C.CRISTAL, parte, sem: 0 }, me = { ...m, tipo: C.METAL }, cu = { ...m, tipo: C.CORDON }, largo = [];
  for (let k = 0; k < 6; k++) tramo('eslabon', k, () => {
    const [a, b] = GRIPS[k], c = (a + b) / 2, f = marco([0, -(1118 - c) * S, 0]), q = (x, y, z = 0) => [(x - 210) * S * 1.12, (1118 - y) * S, z], h = (b - a) * S / 2, collar = (p, d, r, g) => torno(M, [[0, -g], [r, -g * .85], [r, g * .85], [0, g]], me, { f: marco(p, d, d[2] ? [0, 1, 0] : [0, 0, 1], f), nu: 20, corta: [1, 2], e: 1 }), surco = (P, g) => hilo(M, P, v => g * Math.sin(v * Math.PI) ** .5 + .0004, cu, { f, n: 44, nu: 5 }); largo[k] = h;
    eslabones(M, m, f)[k]();
    // Empuñadura: cordón enrollado entre dos casquillos y una argolla en cada punta.
    hilo(M, Array.from({ length: 90 }, (_, i) => { const u = i / 89, w = u * TAU * 7.5; return [Math.sin(w) * .0225, mez(-h * .68, h * .68, u), Math.cos(w) * .0225]; }), .0042, cu, { n: 260, nu: 6 });
    for (const s of [1, -1]) { torno(M, [[.023, -.010], [.030, -.006], [.030, .006], [.023, .010]], me, { f: marco([0, s * h * .76, 0]), nu: 24, corta: [1, 2], e: 1 }); aro(M, [0, s * (h + .024), 0], .0155, .0042, me, { n: 22, nu: 7, e: 2 }); }
    // Filos y grabado de cada herramienta.
    if (k === 0) { const O = trazo([q(214, 150), q(202, 116), q(150, 106), q(88, 130), q(44, 180), q(27, 230), q(41, 272)]), I = trazo([q(200, 160), q(184, 142), q(150, 148), q(104, 170), q(66, 206), q(46, 246), q(41, 272)]); entre(M, v => V.m(O(v), I(v), .82), I, v => .020 * (1 - v * .7), me, { f, nu: 3, nv: 46, q: (u, v) => [u * 2 - 1, v] }); for (const w of [.24, .46]) for (const z of [1, -1]) surco(Array.from({ length: 16 }, (_, i) => { const v = mez(.16, .86, i / 15), p = V.m(O(v), I(v), w); return [p[0], p[1], z * (.026 * (1 - v * .8) + .003) + (z > 0 ? .018 : 0)]; }), .0036); }
    if (k === 1) { for (const g of [1, -1]) surco([[70, 365], [104, 365 - 16 * g], [140, 365 - 22 * g], [168, 365 - 18 * g]].map(([x, y]) => q(x, y, .012)), .0038); collar(q(172, 365), [1, 0, 0], .034, .012); }
    if (k === 2) { for (const z of [1, -1]) surco([q(78, 505, z * .010), q(130, 505, z * .021), q(190, 505, z * .030)], .0040); collar(q(212, 505), [1, 0, 0], .036, .011); collar(q(285, 505), [1, 0, 0], .030, .012); barra(M, q(280, 505), q(298, 505), .013, m, { f, nu: 8 }); }
    if (k === 3) { collar(q(212, 645), [0, 0, 1], .020, .044); for (const g of [1, -1]) for (let i = 0; i < 5; i++) { const u = i / 4, z = marco(q(mez(238, 262, u), 645 + g * mez(21, 41, u), .016 * g), [0, 0, 1], [1.12 * 58, -45 * g, 0], f); aro(M, [0, 0, 0], .0185, .0032, me, { f: z, n: 16, nu: 5, e: 2 }); } }
    if (k === 4) { collar(q(170, 788), [1, 0, 0], .034, .014); barra(M, q(158, 788), q(210, 788), .017, m, { f, nu: 8 }); for (const x of [184, 191, 236]) aro(M, [0, 0, 0], .0240, .0034, me, { f: marco(q(x, 788), [0, 1, 0], [1, 0, 0], f), n: 20, nu: 5, e: 2 }); }
    if (k === 5) { for (const s of [1, -1]) for (const g of [1, -1]) surco([[26, -40], [46, -20], [52, 0], [46, 20], [26, 40]].map(([x, y]) => q(218 + s * x, 1046 + y, g * .121)), .0046); const o = q(218, 1046, .130); solido(M, [[0, .034, 0], [0, -.034, 0], [.024, 0, 0], [-.024, 0, 0], [0, 0, .020], [0, 0, -.020]].map(p => en(f, ...V.s(o, p))), { ...m, sem: 3 }); }
  });
  tramo('argolla', 0, () => aro(M, [0, 0, 0], .0125, .0040, me, { n: 20, nu: 7, k: 1.75, e: 1 }));
  return { largo };
}
