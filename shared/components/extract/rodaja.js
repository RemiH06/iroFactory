// La rodaja: un corte del tronco de canela visto casi de frente. La cara lleva los anillos (los dibuja el sombreado), la
// corteza se levanta en costras y en dos rollos de canela, le brota una ramita y lleva un alfiler por cada fecha.
import { ruido, V, TAU, sua, mez, azar } from './malla.js';
import { marco, barra, esfera, hilo, torno } from './cuerpos.js';
import { C } from './cosmos-tipos.js';
import { punto, PINES, GRIETA } from './anillo.js';

const ORDEN = ['TE', 'RE', 'VE', 'BE', 'CE', 'DE', 'HE', 'ME'], vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));
export function rodaja(M, parte) {
  const m = (tipo, sem = 0) => ({ tipo: C[tipo], parte, sem }), G = .36;   // grosor
  const raja = t => Math.exp(-((vuelta(t - GRIETA) / .030) ** 2));   // la grieta de secado: abierta en la orilla, cerrada en la médula
  M.rejilla(300, 60, (u, v, o) => { const t = u * TAU, r = v * .948, [x, y] = punto(r, t), g = raja(t) * sua(.16, .9, r); o.p = [x, y, .006 * ruido(x * 5, y * 5, 2) + .012 * sua(.90, .948, r) - .10 * g]; o.uv = [t, r]; o.q = [x, y]; o.s = r; }, { ...m('ANILLO'), id: M.nueva() }, { cierra: true });
  // Corteza: del borde de la cara hacia afuera y hacia atrás, en costras que siguen al tronco.
  const costra = (t, w) => { const a = ruido(Math.cos(t) * 5.2, Math.sin(t) * 5.2, w * 1.6 + 3), b = ruido(Math.cos(t) * 13, Math.sin(t) * 13, w * 4), c = ruido(Math.cos(t) * 34, Math.sin(t) * 34, w * 9); return .040 * a + .022 * Math.abs(b) + .010 * c; };
  M.rejilla(420, 22, (u, v, o) => { const t = u * TAU, w = v * 1.9, sube = Math.min(1, v / .16), k = sua(0, .30, v), g = raja(t), [x, y] = punto(.948 + .070 * k + costra(t, w) * k - .055 * g * k, t); o.p = [x, y, .012 + .030 * Math.sin(Math.min(1, v / .22) * Math.PI) * (.6 + 8 * Math.abs(costra(t, 0))) - G * sua(.14, 1, v)]; o.uv = [t, v * .5]; o.q = [t, v]; o.s = 1; o.e = sube; }, { ...m('COSTRA'), id: M.nueva() }, { cierra: true });
  // Escamas de corteza que se despegan.
  const r = azar(41); for (let k = 0; k < 30; k++) { const t = r() * TAU, L = .10 + r() * .16, z = -.02 - r() * .24, h = .03 + r() * .045, w = .05 + r() * .06; if (Math.abs(vuelta(t - GRIETA)) < .14) continue; M.placa(8, 5, (u, v) => { const a = t + (u - .5) * L, [x, y] = punto(1.018 + costra(a, .5) + h * Math.sin(v * 2.2) * (.35 + .65 * Math.sin(u * Math.PI)), a); return [x, y, z + (v - .5) * w * 2]; }, .012, { ...m('COSTRA', .3 + r() * .6), id: M.nueva() }, { q: (u, v) => [t + u * L, v], uv: (u, v) => [t + u * L, v * .1], s: () => 1 }); }
  // Dos rollos: la canela se enrosca sobre sí misma al secarse.
  const rollo = (t0, dt, vueltas, R0, z0, z1, sg, sem) => { const [bx, by] = punto(1.015, t0), n = [Math.cos(t0), Math.sin(t0)], tg = [-n[1] * sg, n[0] * sg]; M.placa(64, 10, (u, v) => { const R = R0 * (1 - .66 * u), A = Math.PI + u * TAU * vueltas, X = R0 * .92 + Math.cos(A) * R, Y = dt + Math.sin(A) * R; return [bx + n[0] * X + tg[0] * Y, by + n[1] * X + tg[1] * Y, mez(z0, z1, v) + .012 * ruido(u * 6, v * 3, sem)]; }, .020, { ...m('COSTRA', sem), id: M.nueva() }, { q: (u, v) => [u * 6, v], uv: (u, v) => [u * 1.4, v * .3], s: () => 1 }); };
  rollo(2.62, .03, 1.55, .165, .055, -.30, 1, .2); rollo(-.62, -.02, 1.35, .125, .03, -.27, -1, .7);
  // La ramita: el tronco sigue vivo.
  { const [x, y] = punto(1.03, 1.02), b = [x, y, -.10], P = [b, V.s(b, [.06, .14, .05]), V.s(b, [.05, .30, .12]), V.s(b, [.12, .47, .14])]; hilo(M, P, v => .022 * (1 - v * .55), m('TALLITO'), { n: 26, nu: 9 });
    const hoja = (p, d, cara, L, sem) => { const f = marco(p, d, cara); M.placa(12, 18, (u, v) => { const w = Math.sin(Math.min(1, v * 1.02) * Math.PI) ** .72 * (1 - .25 * v) * L * .34, x2 = u * 2 - 1, h = -.05 * L * x2 * x2 + .10 * L * Math.sin(v * 2.6) + .012 * L * Math.sin(v * 26) * Math.abs(x2); return V.s(V.s(f.o, V.k(f.x, x2 * w * (1 + .07 * Math.abs(Math.sin(v * 24))))), V.s(V.k(f.y, v * L), V.k(f.z, h))); }, .010, { ...m('HOJUELA', sem), id: M.nueva() }, { q: (u, v) => [u * 2 - 1, v], uv: (u, v) => [u * L, v * L], s: (u, v) => 1 + v }); };
    hoja(P[3], [.35, .9, .25], [-.2, -.2, 1], .34, .2); hoja(P[2], [-.85, .55, .3], [.2, .1, 1], .30, .5); hoja(P[2], [.95, .35, .25], [-.2, .2, 1], .27, .8); hoja(P[3], [-.45, .75, .4], [.3, 0, 1], .22, .4); }
  // Los alfileres. `s` es su número: el elegido crece.
  PINES.forEach((q, i) => { const [x, y] = punto(q.r, q.t), p = [x, y, 0], a = i * 1.7, d = V.n([Math.cos(a) * .16, .20 + .06 * Math.sin(a), 1]), h = .185 + .03 * (i % 3), c = V.s(p, V.k(d, h)), t = m('ALFILER', q.l ? ORDEN.indexOf(q.l) : 8), n0 = M.nv;
    M.con(p, 0, () => { barra(M, V.r(p, V.k(d, .02)), c, .0052, t, { nu: 6, e: 0 }); esfera(M, c, .030, t, { nu: 18, nv: 12, e: 1 }); torno(M, [[.003, 0], [.016, .002], [.012, .010], [0, .012]], t, { f: marco(V.s(p, V.k(d, h * .80)), d), nu: 12, nv: 2, e: 0 }); });
    for (let j = n0; j < M.nv; j++) M.v[j * 16 + 14] = i; });
}
