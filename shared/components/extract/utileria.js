// Los juguetes en la escena: la savia que sube por la planta, la rodaja, los ojos y la guadaña. La página les dice qué hecho,
// qué año, qué razas o qué eslabón; aquí se mueven hasta ahí y se dice cuáles se ven. Savia y guadaña pueden no venir.
import * as THREE from 'three';
import { uMano } from './mano.js';
import { C } from './cosmos-tipos.js';
import { geos, suelta } from './habitantes.js';
import { vertJ, pielJ } from './juego-piel.js';
import { cadena, JUNTO } from './cadena.js';
import { PINES, punto, lee } from './anillo.js';
import { PARTE, JUEGO_ANCHO, JUEGO_ALTO, SOLA_ANCHO, SOLA_ALTO, APARTE } from './sitios.js';
import { RAZAS } from '../../../assets/data/extract/juguetes.js';
import { IRIS, ORDEN, REJA } from './iris-tipos.js';

const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t, nom = Object.keys(C), TAU = Math.PI * 2;
const v3 = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
const LIBRO = ['#7A4FA6', '#D2305A', '#D79A22', '#4650C0', '#B65A24', '#D01E74', '#B0182C', '#2C9A7C'].map(v3);   // la savia de cada libro, de día
const SIN_CEJA = new Set(['azul', 'roja', 'amarilla', 'verde']);   // las cubre su rasgo
const COSAS = ['rodaja', 'guadana', 'rostro'], BRILLA = { rodaja: v3('#FFC078'), guadana: v3('#D9CBFF') };   // de noche
// Un resorte sin rebote. Devuelve si todavía se mueve.
const resorte = (o, k, meta, w, dt, ya) => { const x = o[k] - meta, V = 'v_' + k, v = o[V] || 0; if (ya || (Math.abs(x) < 4e-4 && Math.abs(v) < 4e-3)) { const m = o[k] !== meta; o[k] = meta; o[V] = 0; return m; } const c = (v + w * x) * dt, e = Math.exp(-w * dt); o[k] = meta + (x + c) * e; o[V] = (v - w * c) * e; return true; };

export function utileria({ cam, luz, uEsp, tonos, col }) {
  const quietud = matchMedia('(prefers-reduced-motion: reduce)');
  const NADA = new THREE.DataTexture(new Uint8Array([0, 70, 170, 255]), 1, 1); NADA.needsUpdate = true;   // mientras llega la lámina de los iris, un color parejo
  const val = v => ({ value: v }), raiz = new THREE.Group(), base = col.map(c => c.clone()), com = { uEclipse: val(0), uN: val(40), uLuz: val(luz), uOjo: val(cam.position), uEsp, uTono: val(tonos), uMira: val(new THREE.Vector3(0, 0, 1)), uIris: val(NADA), uLee: val(1.1), uSel: val(-1), uMez: val(0) };
  const T = { hilo: [], rodaja: [], eslabon: [], argolla: [], rostro: [], ceja: [], rasgo: [{}, {}] }, m4 = new THREE.Matrix4(), mR = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new THREE.Vector3(), s3 = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), cono = new THREE.Frustum(), mPV = new THREE.Matrix4(), es = new THREE.Sphere(); raiz.visible = false;
  const material = (tipos, mas = {}, poses = false) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...com, uMano, uPinta: val(1), uSale: val(1), uPar: val(-1), uTramo: val(new THREE.Vector4()), uTinte: val(v3('#8E1B4A')), uPupila: val(.40), uRasga: val(0), uCual: val(new THREE.Vector2()), uCentro: val(new THREE.Vector4()), uCole: val(.5), uRoto: val(0), ...mas }, vertexShader: vertJ(poses), fragmentShader: pielJ(new Set(tipos.map(x => nom[x]))), side: THREE.DoubleSide, blending: THREE.NoBlending });
  const malla = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; o.sale = 0; raiz.add(o); return o; };
  let largos = null, nudos = null, ca = null, hay = {}, sola = false;
  new THREE.TextureLoader().load(new URL('../../../assets/img/extract/iris.webp', import.meta.url).href, t => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; com.uIris.value = t; tocado = true; });
  // Le dice a un material qué iris lleva: su cuadro en la lámina, el color junto a la pupila y dónde cae el collarete.
  const iris = (u, id) => { const I = IRIS[id], k = ORDEN.indexOf(id), z = v3(I.centro[0]); u.uCual.value.set(k % REJA, k / REJA | 0); u.uCentro.value.set(z.x, z.y, z.z, I.centro[1]); u.uCole.value = I.col; u.uPupila.value = Math.min(.62, ({ negra: .48, amarilla: .31 }[id] || .36) * oj.pup); u.uRasga.value = +(id === 'roja-oscura'); };
  function pon(d) {
    const G = geos(d), nuevas = []; hay[d.familia] = true;
    if (d.familia === 'hilos') { largos = d.largos; nudos = d.nudos; for (const t of d.tramos) nuevas.push(T.hilo[t.k] = malla(G(t), material(t.tipos))); traza(); }
    if (d.familia === 'rodaja') { const o = T.rodaja[0] = malla(G(d.tramos[0]), material(d.tramos[0].tipos)); o.t = d.tramos[0]; nuevas.push(o); }
    if (d.familia === 'guadana') { ca = cadena(d.largo); ca.pasa(se.modo, true); for (const t of d.tramos) { const g = G(t), m = material(t.tipos); if (t.clase === 'eslabon') nuevas.push(T.eslabon[t.k] = malla(g, m)); else for (let i = 0; i < 45; i++) nuevas.push(T.argolla[i] = malla(g, m)); } }
    if (d.familia === 'rostro') { const at = q => { const b = suelta(new THREE.InterleavedBuffer(d.poses[q], 6)); return [new THREE.InterleavedBufferAttribute(b, 3, 0), new THREE.InterleavedBufferAttribute(b, 3, 3)]; }, [A, B] = [at(0), at(1)]; for (const t of d.tramos) { const g = G(t); g.setAttribute('position', A[0]); g.setAttribute('normal', A[1]); g.setAttribute('aP1', B[0]); g.setAttribute('aN1', B[1]); for (const i of [0, 1]) nuevas.push(T[t.clase][i] = malla(g, material(t.tipos, { uPar: val(PARTE.rostro + i) }, true))); } }
    if (d.familia === 'rasgos') for (const t of d.tramos) { if (!t.n) continue; const g = G(t); for (const i of [0, 1]) { const o = T.rasgo[i][t.k] = malla(g, material(t.tipos, { uPar: val(PARTE.rostro + i) })); if (!i) nuevas.push(o); } }
    return nuevas; }

  // ── Savia ── Del órgano de origen baja por su rama, corre por el tronco hacia los dos lados y sube a cada órgano que alcanza.
  // Un hecho sin consecuencias se queda a media rama: es un cabo suelto.
  const sa = { de: -1, a: [], antes: [], sig: null, u: 1, g: 1, max: 1 }, F = Array(8).fill(0);
  const D = () => { const u = sa.u; return sa.max * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2); };
  const rumboA = k => largos[sa.de + 1] + Math.abs(nudos[k] - nudos[sa.de]);
  function traza() { if (!largos || sa.de < 0) { F.fill(0); for (const o of T.hilo) o.sale = 0; return; }
    const L0 = largos[sa.de + 1], d = D(), fin = sa.a.filter(x => x.k !== sa.de); sa.max = fin.length ? Math.max(...fin.map(x => rumboA(x.k) + largos[x.k + 1])) + .1 : L0 * .62;
    const pinta = (i, de, a, antes, pivote, roto = false) => { const o = T.hilo[i], u = o.material.uniforms; o.sale = a - de > .04 && sa.g > .01 ? 1 : 0; u.uTramo.value.set(de, a, antes, pivote); u.uSale.value = sa.g; u.uPar.value = PARTE.hilo; u.uTinte.value.copy(LIBRO[sa.de]); u.uRoto.value = +roto; };
    for (let k = 0; k < 8; k++) { const x = fin.find(q => q.k === k); if (k === sa.de) { pinta(k + 1, Math.max(-.3, L0 - d), L0 + .3, 0, L0); F[k] = .84 * sa.g; } else if (x) { const R = rumboA(k), l = d - R; pinta(k + 1, -.3, Math.min(largos[k + 1] + .3, l), R, 0, x.roto); F[k] = .66 * sua(largos[k + 1] - 1.1, largos[k + 1] - .1, l) * sa.g; } else { T.hilo[k + 1].sale = 0; F[k] = sa.antes.includes(k) ? .42 * sa.g : 0; } }
    const n0 = nudos[sa.de], N = fin.map(x => nudos[x.k]), l = d - L0; pinta(0, Math.max(Math.min(n0, ...N) - .1, n0 - l), Math.min(Math.max(n0, ...N) + .1, n0 + l), L0, n0); }

  // ── Rodaja ── Gira hasta dejar el alfiler elegido arriba a la derecha; la tinta llega al anillo que se lee.
  const ro = { giro: .72 - PINES[1].t, lee: 1.1, mGiro: .72 - PINES[1].t, mLee: 1.1 };
  // ── Ojos ── Cambian de raza mientras están cerrados: el rasgo se recoge, parpadean y brota el nuevo.
  const deRaza = id => RAZAS.find(r => r.id === id), lado = id => ({ id, sig: null, sale: 1, tinte: v3(deRaza(id).color) }), oj = { l: [lado('violeta'), lado('violeta')], mx: 0, my: 0, mmx: 0, mmy: 0, pup: 1, cierra: 0, t: -1, señala: -1, foco: [1, 1] };
  // ── Segadora ──
  const se = { modo: 'apretada', elige: -1, tinta: Array(6).fill(1), giro: 0 }, PASO_A = .0305;
  function parpadea() { if (oj.t < 0) oj.t = 0; }

  // Un paso de todo lo que se mueve solo. `e`: qué tanto está presente cada juguete. Devuelve si hay que volver a grabar.
  let tocado = false; function avanza(dt, e, quieto) {
    let m = tocado; tocado = false;
    if (hay.hilos && (e.s > .01 || e.p > .01)) { if (sa.sig) { sa.g = quieto ? 0 : Math.max(0, sa.g - dt / .30); if (sa.g <= 0) { Object.assign(sa, sa.sig, { sig: null, u: quieto ? 1 : 0, g: 1 }); traza(); } m = true; } else if (sa.u < 1) { sa.u = quieto ? 1 : Math.min(1, sa.u + dt / 2.5); m = true; } if (m) traza(); }
    if (hay.rodaja && (e.a > .01 || e.p > .01)) { m = [resorte(ro, 'giro', ro.mGiro, 5.5, dt, quieto), resorte(ro, 'lee', ro.mLee, 11, dt, quieto)].some(Boolean) || m; com.uLee.value = ro.lee; }
    if (hay.rasgos && (e.o > .01 || e.p > .01)) {
      for (const l of oj.l) { if (l.sig) { l.sale = quieto ? 0 : Math.max(0, l.sale - dt / .26); m = true; if (l.sale <= 0 && (quieto || (oj.t > .10 && oj.t < .22))) { l.id = l.sig; l.sig = null; l.tinte.copy(v3(deRaza(l.id).color)); if (quieto) l.sale = 1; } else if (l.sale <= .12) parpadea(); } else if (l.sale < 1) { l.sale = quieto ? 1 : Math.min(1, l.sale + dt / 1.05); m = true; } }
      if (oj.t >= 0) { oj.t += dt; const t = oj.t; oj.cierra = t < .10 ? sua(0, .10, t) : t < .17 ? 1 : 1 - sua(.17, .40, t); if (t > .40) { oj.t = -1; oj.cierra = 0; } m = true; }
      for (const i of [0, 1]) m = resorte(oj.foco, i, oj.señala < 0 || oj.señala === i ? 1 : .30, 9, dt, quieto) || m;
      m = resorte(oj, 'pup', document.body.classList.contains('dark') ? 1.30 : 1, 4.5, dt, quieto) || m;   // de noche la pupila se abre
      m = [resorte(oj, 'mx', oj.mmx, 9, dt, quieto), resorte(oj, 'my', oj.mmy, 9, dt, quieto)].some(Boolean) || m; }
    if (ca && (e.g > .01 || e.p > .01)) { m = ca.avanza(dt) || m; for (let k = 0; k < 6; k++) m = resorte(se.tinta, k, e.p > .5 || se.elige < 0 || se.elige === k ? 1 : .22, 9, dt, quieto) || m; }
    return m; }

  // Coloca cada juguete: entre su lugar en la portada y el suyo aparte.
  const talla = {}; function acomoda(e) {
    const P = e.alta ? JUEGO_ALTO : JUEGO_ANCHO, foco = { rodaja: e.a, rostro: e.o, guadana: e.g };
    for (const k of COSAS) { if (sola && k === 'guadana') continue; const A = sola && k === 'rodaja' ? (e.alta ? SOLA_ALTO : SOLA_ANCHO) : P[k], B = APARTE[k], f = foco[k], s = Math.max(sua(.25, 1, e.p), sua(0, .7, f)); talla[k] = { x: mez(A[0], B[0], f), y: mez(A[1], B[1], f), z: mez(A[2], B[2], f), s: mez(A[3], B[3], f), sale: s, r: 0 }; const b = k === 'rostro' ? null : PARTE[k]; if (b) col[b].copy(base[b]).lerp(BRILLA[k], Math.min(1, s * 3)); }
    if (sa.de >= 0) col[PARTE.hilo].copy(base[PARTE.hilo]).lerp(base[sa.de], Math.min(1, Math.max(e.s, e.p) * 3)); for (const o of T.hilo) o.vale = Math.max(e.s, e.p) > .02; if (Math.max(e.s, e.p) > .02 && sa.g < .999) traza();
    const on = (o, k) => { o.matrixWorldNeedsUpdate = true; o.vale = talla[k].sale > .004; };
    if (T.rodaja[0]) { const o = T.rodaja[0], t = talla.rodaja; Q.setFromEuler(E.set(-.34, .20, 0)); o.matrix.compose(p.set(t.x, t.y, t.z), Q, s3.setScalar(t.s * t.sale)).multiply(mR.makeRotationZ(ro.giro)); t.r = 1.35 * t.s; on(o, 'rodaja'); }
    if (T.rostro[0]) { const t = talla.rostro; t.r = 4.8 * t.s; com.uMira.value.set(oj.mx, oj.my, 1).normalize(); for (const i of [0, 1]) { const l = oj.l[i], o = T.rostro[i], R = deRaza(l.id), sg = i ? 1 : -1; Q.setFromEuler(E.set(-oj.my * .16, oj.mx * .16, 0)); m4.compose(p.set(t.x, t.y, t.z), Q, s3.set(sg, 1, 1).multiplyScalar(t.s * t.sale)); for (const x of [o, T.ceja[i]]) { x.matrix.copy(m4); on(x, 'rostro'); x.material.uniforms.uTinte.value.copy(l.tinte); x.material.uniforms.uPinta.value = oj.foco[i]; } if (SIN_CEJA.has(l.id) && l.sale > .3) T.ceja[i].vale = false; col[PARTE.rostro + i].copy(base[PARTE.rostro + i]).lerp(claro(l.tinte), Math.min(1, t.sale * 3));
      const u = o.material.uniforms; u.uTinte.value.copy(l.tinte); iris(u, l.id); com.uMez.value = oj.cierra; for (const k in T.rasgo[i]) { const r = T.rasgo[i][k]; r.vale = k === R.id && l.sale > .004 && talla.rostro.sale > .004; if (r.vale) { r.matrix.copy(m4); r.matrixWorldNeedsUpdate = true; r.material.uniforms.uSale.value = l.sale; r.material.uniforms.uTinte.value.copy(l.tinte); r.material.uniforms.uPinta.value = oj.foco[i]; if (k === 'azul-clara') iris(r.material.uniforms, l.id); } } } }
    if (ca) { const t = talla.guadana, S = t.s * t.sale; t.r = 1.35 * t.s; Q.setFromEuler(E.set(0, .24 + se.giro, 0)); m4.compose(p.set(t.x, t.y, t.z), Q, s3.setScalar(S)); for (let k = 0; k < 6; k++) { const [A, B] = ca.vara(k), o = T.eslabon[k]; o.matrix.copy(m4).multiply(mR.makeRotationZ(Math.atan2(B.x - A.x, A.y - B.y)).setPosition((A.x + B.x) / 2, (A.y + B.y) / 2, 0)); o.material.uniforms.uPinta.value = se.tinta[k]; on(o, 'guadana'); }
      let n = 0; for (let j = 0; j < 5; j++) if (ca.une[j]) { const L = ca.curva(j); let falta = PASO_A * .5, i = 0; for (let q = 0; q < L.length - 1 && i < 9; q++) { const A = L[q], B = L[q + 1], l = Math.hypot(B.x - A.x, B.y - A.y); while (falta <= l && i < 9) { const u = falta / l, o = T.argolla[n++]; o.matrix.copy(m4).multiply(mR.makeRotationZ(Math.atan2(B.y - A.y, B.x - A.x) - Math.PI / 2).setPosition(mez(A.x, B.x, u), mez(A.y, B.y, u), 0)); if (i++ % 2) o.matrix.multiply(mR.makeRotationY(Math.PI / 2)); on(o, 'guadana'); falta += PASO_A; } falta -= l; } } for (; n < T.argolla.length; n++) T.argolla[n].vale = false; } }
  const cl = new THREE.Vector3(), claro = c => { const m = Math.max(c.x, c.y, c.z), k = Math.min(1, .95 / m) || 1; cl.copy(c).multiplyScalar(k); const y = cl.x * .3 + cl.y * .59 + cl.z * .11; return cl.addScalar(Math.max(0, .46 - y)); };   // de noche hasta un iris casi negro tiene que alumbrar
  function mira(rapido) { cono.setFromProjectionMatrix(mPV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let n = 0; const ve = k => { const t = talla[k]; if (!t) return false; es.center.set(t.x, t.y, t.z); es.radius = t.r; return cono.intersectsSphere(es); };
    const poner = (L, si) => { for (const o of L) { o.visible = si && !!o.vale; n += o.visible; } }; for (const o of T.hilo) { o.visible = o.vale && o.sale > 0; n += o.visible; } poner(T.rodaja, ve('rodaja')); if (T.rodaja[0]) { const { t } = T.rodaja[0]; T.rodaja[0].geometry.setDrawRange(rapido ? t.li : t.i, rapido ? t.ln : t.n); } const o = ve('rostro'), g = ve('guadana'); poner(T.rostro, o); poner(T.ceja, o); for (const i of [0, 1]) poner(Object.values(T.rasgo[i]), o); poner(T.eslabon, g); poner(T.argolla, g); raiz.visible = n > 0; }

  // De la pantalla al juguete: dónde pega el cursor en su plano, en sus propias unidades.
  function plano(o, nx, ny) { m4.copy(o).invert(); a3.copy(cam.position).applyMatrix4(m4); b3.set(nx, ny, .5).unproject(cam).applyMatrix4(m4).sub(a3); const t = -a3.z / b3.z; return [a3.x + b3.x * t, a3.y + b3.y * t]; }
  const base4 = () => { const t = talla.guadana; Q.setFromEuler(E.set(0, .24 + se.giro, 0)); return new THREE.Matrix4().compose(p.set(t.x, t.y, t.z), Q, s3.setScalar(t.s)); };
  return {
    raiz, T, pide(familias) { sola = !familias.includes('guadana'); }, pon, avanza, acomoda, mira, F, talla, get hay() { return hay; },
    savia(n) { const k = JSON.stringify([n.de, n.a, n.antes]); if (k === sa.clave) return; sa.clave = k; sa.sig = n; },
    anillo(r, i, sinGiro) { ro.mLee = r >= .985 ? 1.1 : r; com.uSel.value = i; tocado = true; if (i >= 0 && !sinGiro) { const d = .72 - PINES[i].t - ro.giro; ro.mGiro = ro.giro + Math.atan2(Math.sin(d), Math.cos(d)); } },
    enAnillo(nx, ny) { const [x, y] = plano(T.rodaja[0].matrix, nx, ny); return lee(x, y)[0]; },
    alfiler(i) { const q = PINES[i], [x, y] = punto(q.r, q.t), a = i * 1.7, h = .185 + .03 * (i % 3), d = [Math.cos(a) * .16, .20 + .06 * Math.sin(a), 1], l = Math.hypot(...d); return p.set(x + d[0] / l * h, y + d[1] / l * h, d[2] / l * h).applyMatrix4(T.rodaja[0].matrix); },
    ojos(ids) { ids.forEach((id, i) => { const l = oj.l[i]; if (id !== (l.sig || l.id)) l.sig = id === l.id ? null : id; }); }, señalaOjo(i) { oj.señala = i; }, parpadea,
    miraA(nx, ny, as) { const t = talla.rostro; if (!t) return; p.set(t.x, t.y, t.z).project(cam); const x = (nx - p.x) * as, y = ny - p.y, l = Math.hypot(x, y) || 1, k = .27 * (1 - Math.exp(-l * 1.3)) / l; oj.mmx = x * k * 1.1; oj.mmy = y * k * .8; },
    segadora(m, golpe = false, guarda = false) { if (m === se.modo && !golpe) return; golpe ||= quietud.matches; tocado = true; se.modo = m; ca?.pasa(m, golpe, guarda); }, une(j, si) { tocado = true; ca?.engancha(j, si); }, get unidas() { return ca ? [...ca.une] : []; }, eligeEslabon(k) { se.elige = k; },
    tocaEslabon(nx, ny) { return ca ? ca.toca(...plano(base4(), nx, ny)) : -1; }, agarra(k, nx, ny) { ca.agarra(k, ...plano(base4(), nx, ny)); }, lleva(nx, ny) { ca.lleva(...plano(base4(), nx, ny)); }, suelta() { return ca ? ca.suelta() : []; },
    esta: { sa, ro, oj, se, get ca() { return ca; } }, vista: { JUNTO, TAU },
  };
}
