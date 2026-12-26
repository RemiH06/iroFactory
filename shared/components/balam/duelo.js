// balam · las parejas del cartel de lucha. Se dibujan con el pincel (no con los atlas), así que
// salen nítidas al tamaño que pida cada archivo; el dibujo se trae solo cuando hace falta. `abajo`: el día va al pie del campo, porque arriba hay alguien volando.
export const DUELOS = {
  duelo1: { a: 'balam', b: 'kimi', nombre: 'Balam contra Kimi', caja: [-78, -124, 78, 5] },
  duelo2: { a: 'mo', b: 'soots', nombre: 'Mo’ contra Soots’', caja: [-90, -146, 72, 5], t: [1, 5.05], abajo: true },
  duelo3: { a: 'kaan', b: 'aak', nombre: 'Kaan contra Áak', caja: [-73, -101, 53, 5], t: [0, 9.4] },
};
export async function duelo(n, alto) {
  const [{ pintor }, { ELENCO, PIGMENTOS, pinta, arma }, { LANCES, cuadro }] = await Promise.all([import('./pincel.js'), import('./elenco.js'), import('./lances.js')]);
  const D = DUELOS[n], [x0, y0, x1, y1] = D.caja, k = alto / (y1 - y0), l = document.createElement('canvas'), x = l.getContext('2d'); l.width = Math.round((x1 - x0) * k); l.height = Math.round(alto); x.scale(k, k); x.translate(-x0, -y0);
  // la prueba de fuerza: manos trabadas arriba y abajo; las otras dos son cuadros de sus llaves
  const lucha = (m, x, k, boca) => ({ m, e: 9, c: .92, k, g: .9, cn: 1, cf: 1, rn: 1, rf: 1, ojo: 0, boca, aire: .22, h: [-31 * m + x, -42], pn: [-50 * m, -4.6], pf: [-17 * m, -4.6], bn: [-2 * m, -57], bf: [-1 * m, -103], mn: 'agarra', mf: 'agarra' }), cara = { A: lucha(1, 0, -2, .4), B: lucha(-1, 0, -6, 1) };
  const S = D.t ? cuadro(LANCES[D.t[0]], D.t[1]) : cara, f = (q, p, z) => { const L = ELENCO[q]; return { L, F: arma(p, L.talla), vida: { t: 1.3, aire: p.aire || 0, boca: p.boca, ojo: p.ojo, piso: 0, capa: D.t ? false : undefined }, z }; };
  pinta(pintor(x, PIGMENTOS.dia), [f(D.b, S.B, 0), f(D.a, S.A, .5)]); return l;
}

// el campo del cartel de lucha: brocha seca que deja ver el papel abajo, y las plumas del muro arriba. Donde van el día y el nombre no se despinta
const PLUMAS = { rojo: ['azul', 'papel', 'ocre', 'papel'], azul: ['rojo', 'papel', 'ocre', 'papel'], ocre: ['azul', 'papel', 'rojo', 'papel'], noche: ['rojo', 'papel', 'ocre', 'papel'] };
export async function fondo(x, X, Y, W, H, tono, campo) {
  const [{ pintor }, { PIGMENTO, borde, desgaste, flecos, franja }] = await Promise.all([import('./pincel.js'), import('./muro.js')]), P = pintor(x, PIGMENTO.dia), f = W * .05; x.save(); x.beginPath(); x.rect(X + W * .02, Y + W * .02, W * .96, H - W * .04); x.clip(); x.translate(X, Y); desgaste(P, W, H, tono, { s: 5, u: W / 700 }); flecos(P, W * .02, W * .98, W * .028, f, PLUMAS[campo] || PLUMAS.rojo); franja(P, W * .02, W * .018, W * .96, W * .012, 'papel', 2); borde(P, 0, W, W * .03, 'papel', { s: 3, alto: W * .004 }); x.restore();
}
