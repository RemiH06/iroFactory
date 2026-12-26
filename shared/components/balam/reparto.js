// balam · quién es quién, sin el dibujo. El pincel completo vive en elenco.js y gente.js y
// solo se carga para hacer carteles o para hornear; las tallas de cada figura van en
// assets/data/balam/murales.json, junto a su atlas.
export const FIGURAS = {
  balam: { nombre: 'Balam', que: 'jaguar', bando: 'tecnico' }, mo: { nombre: 'Mo’', que: 'guacamaya', bando: 'tecnico' }, aak: { nombre: 'Áak', que: 'tortuga', bando: 'tecnico' },
  soots: { nombre: 'Soots’', que: 'murciélago', bando: 'rudo' }, kaan: { nombre: 'Kaan', que: 'serpiente', bando: 'rudo' }, kimi: { nombre: 'Kimi', que: 'muerte', bando: 'rudo' },
};
// los utensilios: su caja y dónde van (origen, ángulo, espejo) según la figura
export const UTIL = {
  trompeta: { caja: [-3, -8, 70, 8], marco: F => { const a = F.cab([9.6, -4.8]), b = F.bf.mano([3, 2]); return [a, Math.atan2(b[1] - a[1], b[0] - a[0]), 1]; } },
  tambor: { caja: [-13, -46, 13, 3], marco: F => [[F.H[0] + 19 * F.m, F.o.piso ?? -1], 0, F.m] },
  sonaja: { caja: [-9, -8, 24, 8], marco: (F, b) => { const a = b.mano([3, 0]), t = b.mano([3, 13]), q = b.mano([3, -13]), e = t[1] < q[1] ? t : q; return [a, Math.atan2(e[1] - a[1], e[0] - a[0]), 1]; } },
  caparazon: { caja: [-11, -14, 13, 13], marco: F => [F.en(.42, 12.5 + F.t.panza), .1 * F.m, F.m] },
  abanico: { caja: [-10, -16, 34, 16], marco: (F, b) => [b.mano([4, 0]), Math.atan2(-1, .15 * F.m), 1] },
};
// [utensilio, mano, orden]
export const MUSICOS = { trompeta: [['trompeta', '', 3.6]], tambor: [['tambor', '', -3.4]], sonajas: [['sonaja', 'n', 3.9], ['sonaja', 'f', -3.1]], caparazon: [['caparazon', '', 3.2]], abanico: [['abanico', 'f', -3.1]] };
