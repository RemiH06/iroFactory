// balam · cómo se dobla cada pieza. Una pieza se hornea una sola vez, extendida (`plano`), y
// aquí se dice dónde quedan los puntos de su malla en cualquier pose: la misma función da las
// coordenadas de la imagen (con la figura extendida) y las de la pantalla (con la pose viva).
import { arma, miembro, BRAZO, PIERNA, LIMB, loc } from './cuerpo.js';
import { cintas, panio, manto, remera } from './telas.js';
import { UTIL } from './reparto.js';

const T = [-.42, -.2, 0, .2, .4, .56, .68, .78, .86, .93, 1, 1.07, 1.14, 1.22, 1.32, 1.46, 1.62, 1.78, 1.92, 2.08], TM = [1.52, 1.62, 1.72, 1.82, 1.92, 2.02], TC = [-.42, -.2, 0, .15, .3, .44];
const cuatro = (g, [a, b, c, d]) => [g([a, b]), g([c, b]), g([a, d]), g([c, d])], tira = (b, ts, u, v) => ts.flatMap(t => [b.a(t, u), b.a(t, v)]), lomo = (F, a, b, n, u, v) => Array.from({ length: n + 1 }, (_, i) => { const k = a + (b - a) * i / n; return [F.en(k, u), F.en(k, v)]; }).flat();
const sale = (a, b, d) => { const x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1; return [b[0] + x / h * d, b[1] + y / h * d]; };
// una tela: dos orillas; se le deja margen a los lados, arriba y abajo
function tela({ A, B }, lado, arriba, abajo, cols) { const a = [sale(A[1], A[0], arriba), ...A, sale(A[A.length - 2], A[A.length - 1], abajo)], b = [sale(B[1], B[0], arriba), ...B, sale(B[B.length - 2], B[B.length - 1], abajo)]; return a.flatMap((p, i) => { const q = b[i], r = [sale(q, p, lado)]; for (let k = 0; k <= cols; k++) r.push([p[0] + (q[0] - p[0]) * k / cols, p[1] + (q[1] - p[1]) * k / cols]); r.push(sale(p, q, lado)); return r; }); }

export function malla(id, F, vida, L) {
  const [n, k] = id.split('.'), b = k === 'f' ? F.bf : F.bn, p = k === 'f' ? F.pf : F.pn, z = F.t.panza, an = F.t.ancho;
  if (n.startsWith('pluma')) return [cuatro(remera(b, +n[5]), [-4, -5, 19, 5]), 2];
  switch (n) {
    case 'brazo': return [tira(b, T, -8, 8), 2];
    case 'muneca': return [tira(b, TM, -6, 6), 2];
    case 'mano': return [cuatro(b.mano, [-5, -11, 17, 11]), 2];
    case 'pierna': return [tira(p, T, -11.5, 11.5), 2];
    case 'muslo': return [tira(p, TC, -12, 12), 2];
    case 'pie': return [cuatro(p.pie, [-8, -6, 18, 9]), 2];
    case 'torso': return [lomo(F, -.3, 1.26, 10, -13 * an - 2, 13 * an + 2 + z), 2];
    case 'calzon': return [lomo(F, -.4, .44, 6, -11 * an - 2, 11 * an + 2 + z), 2];
    case 'fajo': return [lomo(F, .04, .44, 4, -10 * an - 2, 10 * an + 2 + z), 2];
    case 'collar': return [lomo(F, .56, 1.26, 5, -11, 11), 2];
    case 'concha': return [lomo(F, -.3, 1.26, 10, -23, 0), 2];
    case 'panio': return [tela(panio(F, vida), 3, 3, 8, 1), 4];
    case 'capa': return [tela(manto(F, vida, L.capa), 4, 4, 12, 3), 6];
    case 'cinta0': case 'cinta1': { const q = cintas(vida)[+n[5]], r = [sale(q[1], q[0], 3), ...q, sale(q[4], q[5], 3)]; return [r.flatMap((c, i) => { const u = r[Math.max(0, i - 1)], v = r[Math.min(r.length - 1, i + 1)], h = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, x = -(v[1] - u[1]) / h * 4, y = (v[0] - u[0]) / h * 4; return [F.cab([c[0] + x, c[1] + y]), F.cab([c[0] - x, c[1] - y])]; }), 2]; }
    case 'cabeza': return [cuatro(F.cab, [-26, -43, 26, 10]), 2];
    default: { const U = UTIL[n], [o, a, m] = U.marco(F, b); return [cuatro(loc(o, a, m), U.caja), 2]; }
  }
}
// la figura extendida, tal como se hornea
export function plano(L, tipo = 'puno') {
  const F = arma({ m: 1, h: [0, 0], e: 0, c: 0, k: 0, g: .9, pn: [-8, 40], pf: [8, 40], bn: [-8, 0], bf: [20, -30], mn: tipo, mf: tipo, piso: 60 }, L.talla), t = F.t, B = miembro([0, 0], [LIMB.bra, 0], [LIMB.bra + LIMB.ant, 0], BRAZO, 1, t.brazo), P = miembro([0, 0], [0, LIMB.mus], [0, LIMB.mus + LIMB.esp], PIERNA, 1, t.pierna);
  const b = { ...B, tipo, mano: q => [q[0], -q[1]] }, p = { ...P, pie: q => q }; return { ...F, bn: b, bf: b, pn: p, pf: p };
}
// qué piezas lleva cada quien y en qué orden: [id, z, grupo]
export function reparto(L, F, vida) {
  const z = F.o.z || {}, R = [], bf = z.bf ?? -3, bn = z.bn ?? 4, pf = z.pf ?? -2, pn = z.pn ?? 1, q = z.calzon ?? 2, c = z.cab ?? 3; const brazo = (k, u) => { if (L.alas) for (let i = 0; i < 9; i++) R.push([`pluma${i}.${k}`, u - .05]); R.push(['brazo.' + k, u, 'b' + k], ['mano.' + k, u, 'b' + k], ['muneca.' + k, u + .02]); }, pierna = (k, u) => R.push(['pierna.' + k, u, 'p' + k], ['pie.' + k, u, 'p' + k]);
  if (L.capa && vida.capa !== false) R.push(['capa', z.capa ?? -4]); if (L.concha) R.push(['concha', z.capa ?? -1]); for (const [u, k, y] of L.util || []) R.push([`${u}.${k}`, y]);
  brazo('f', bf); pierna('f', pf); R.push(['muslo.f', pf + .1, 'cf'], ['torso', z.torso ?? 0]); pierna('n', pn); R.push(['calzon', q, 'cn'], ['muslo.n', q, 'cn'], ['panio', z.ex ?? 2.4], ['fajo', z.fajo ?? 2.6]); if (L.cinta && L.mascara) R.push(['cinta0', c - .2], ['cinta1', c - .2]); R.push(['cabeza', c]); if (L.collar) R.push(['collar', c + .3]); brazo('n', bn);
  return R.map((r, i) => [r, i]).sort((a, b) => a[0][1] - b[0][1] || a[1] - b[1]).map(r => r[0]);
}
