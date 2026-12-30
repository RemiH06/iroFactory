// Lo que vive en la planta: los seis frascos que cuelgan, los bichos y la corona del herbario. Son mallas de la misma
// escena que la planta; aquí se acomodan (dónde cuelgan, cuánto se mecen, en qué época del año van) y se dice cuáles se ven.
import * as THREE from 'three';
import { uMano } from './mano.js';
import { C } from './cosmos-tipos.js';
import { vert, pielDe } from './habita-piel.js';
import { ANCHO, ALTO, BICHOS_ANCHO, BICHOS_ALTO, CENTRO, rama21 } from './sitios.js';

const CUELGA = 2.05;   // el mismo valor que en terrarios.js, que solo carga el Worker
const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t, nom = Object.keys(C);
// Una familia llega como un solo búfer; cada tramo es una malla que dibuja su pedazo.
export function geos(d) { const ib = suelta(new THREE.InterleavedBuffer(d.v, 16)), nace = suelta(new THREE.BufferAttribute(d.c, 4, true)), ix = suelta(new THREE.BufferAttribute(d.i, 1)); let esfera = null; return t => { const g = new THREE.BufferGeometry(), at = (n, k, o) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, k, o)); at('position', 3, 0); at('normal', 3, 3); at('aUv', 2, 6); at('aQ', 2, 8); at('aM', 4, 10); at('aS', 2, 14); g.setAttribute('aC', nace); g.setIndex(ix); g.setDrawRange(t.i, t.n); if (!esfera) { g.computeBoundingSphere(); esfera = g.boundingSphere; } g.boundingSphere = esfera; return g; }; }
// Lo que ya subió a la gráfica se suelta de la memoria: son decenas de megas que nadie vuelve a leer. Three pide la esfera envolvente al ordenar, así que se saca antes, una por familia.
export const suelta = b => { b.onUpload(function () { this.array = null; }); return b; };
export function habitantes({ cam, luz, uEsp, tonos }) {
  const val = v => ({ value: v }), raiz = new THREE.Group(), com = { uPinta: val(1), uEclipse: val(0), uN: val(40), uLuz: val(luz), uOjo: val(cam.position), uEsp, uTono: val(tonos) }, T = { terrario: [], zarcillo: [], cordon: [], bicho: [], ramo: [], aro: [] };
  const cono = new THREE.Frustum(), mPV = new THREE.Matrix4(), es = new THREE.Sphere(), Q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3(), s3 = new THREE.Vector3(); raiz.visible = false;
  const material = (tipos, poses = false) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...com, uMano, uAno: val(0), uGiro: val(0), uSale: val(1), uX: val(0), uMez: val(0) }, vertexShader: vert(poses), fragmentShader: pielDe(new Set(tipos.map(x => nom[x]))), side: THREE.DoubleSide, blending: THREE.NoBlending });
  const malla = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; raiz.add(o); return o; };
  function pon(d) {
    const G = geos(d), nuevas = [];
    if (d.familia === 'terrarios') for (const t of d.tramos) { const o = malla(G(t), material(t.tipos)); o.sale = 0; o.t = t; T[t.clase][t.k] = o; nuevas.push(o); }
    else if (d.familia === 'corona') { const m = material(d.tramos[0].tipos); for (const t of d.tramos) { const o = malla(G(t), t.clase === 'ramo' ? m : material(t.tipos)); o.sale = 0; if (t.clase === 'ramo') { const c = [9, 9, -9, -9]; for (let i = t.i; i < t.i + t.n; i += 5) { const j = d.i[i] * 16, x = d.v[j], y = d.v[j + 1]; c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.max(c[2], x); c[3] = Math.max(c[3], y); } o.caja = c; } T[t.clase][t.k] = o; nuevas.push(o); } }
    else for (const t of d.tramos) { const g = G(t), o = malla(g, material(t.tipos, true)); o.sale = 0; o.poses = d.poses.map(p => { const b = suelta(new THREE.InterleavedBuffer(p, 6)); return [new THREE.InterleavedBufferAttribute(b, 3, 0), new THREE.InterleavedBufferAttribute(b, 3, 3)]; }); o.postura = -1; g.setAttribute('aP1', o.poses[1][0]); g.setAttribute('aN1', o.poses[1][1]); T.bicho[t.k] = o; nuevas.push(o); }
    return nuevas; }
  // El bicho entre dos posturas: se cambian los búferes de los que lee y la gráfica mezcla.
  function mueve(o, x) { const n = o.poses.length - 1, f = Math.min(n - 1e-4, Math.max(0, x * n)), i = Math.floor(f), u = o.material.uniforms; if (i !== o.postura) { o.postura = i; const g = o.geometry; g.setAttribute('position', o.poses[i][0]); g.setAttribute('normal', o.poses[i][1]); g.setAttribute('aP1', o.poses[i + 1][0]); g.setAttribute('aN1', o.poses[i + 1][1]); } u.uMez.value = f - i; u.uX.value = x; }

  // e = { pt: cuánto han brotado los frascos, a: año de cada uno, q: cuánto se mece cada uno, az: giro de la cámara, alta,
  //       pb: presencia de cada bicho, xb: qué está haciendo, pc: cuánto ha brotado la corona, r: cuánto se asoma cada ramita }
  function acomoda(e) {
    T.bicho.forEach((o, k) => { const [x, y, z, s] = (e.alta ? BICHOS_ALTO : BICHOS_ANCHO)[k], g = e.pb[k]; o.sale = g; o.centro = [x, y, z]; o.r = 2.5 * s; if (g > .004) { mueve(o, e.xb[k]); o.matrix.compose(p.set(x, y, z), Q.identity(), s3.setScalar(s * g)); o.matrixWorldNeedsUpdate = true; } });
    T.ramo.forEach((o, k) => { const [x, y, z, s, a] = rama21(k), g = sua(0, .34, e.pc * 1.3 - .10 - k * .042), q = e.r[k], c = o.caja, S = Math.min(4.6, 6.3 / (c[3] - c[1]), 5.9 / (c[2] - c[0])), t = mez(s, S, q) * g, X = mez(x, CENTRO[0] - (c[0] + c[2]) / 2 * S, q), Y = mez(y, CENTRO[1] - (c[1] + c[3]) / 2 * S, q); o.sale = g; o.centro = [X, Y + S * .5 * q, mez(z, CENTRO[2], q)]; o.r = mez(2.4, 4, q); if (g > .004) { Q.setFromAxisAngle(eje, (a + (1 - g) * .9) * (1 - q)); o.matrix.compose(p.set(X, Y, mez(z, CENTRO[2], sua(0, .3, q))), Q, s3.setScalar(t)); o.matrixWorldNeedsUpdate = true; } });
    if (T.aro[0]) { const o = T.aro[0]; o.sale = sua(0, .75, e.pc); o.material.uniforms.uSale.value = o.sale; }
    if (!T.terrario.length) return; const S = e.alta ? ALTO : ANCHO;
    for (let k = 0; k < 6; k++) {
      const [x, y, z, s] = S[k], f = e.pt * 1.3 - k * .05, g = sua(.35, 1, f), o = T.terrario[k], c = T.cordon[k], za = T.zarcillo[k], arriba = e.alta && k > 2 ? T.terrario[k - 3] : null, a = e.q[k];
      let hx = x, hy = y + CUELGA * s; if (arriba) { const [X, Y, , r] = S[k - 3], l = Y - hy, b = e.q[k - 3]; hx = X + Math.sin(b) * (CUELGA * r + l) + (x - X); hy = Y + CUELGA * r - Math.cos(b) * (CUELGA * r + l); }
      Q.setFromAxisAngle(eje, a); p.set(hx + Math.sin(a) * CUELGA * s * g, hy - Math.cos(a) * CUELGA * s * g, z); o.matrix.compose(p, Q, s3.setScalar(Math.max(.001, s * g))); o.matrixWorldNeedsUpdate = true;
      o.centro = [p.x, p.y, p.z]; o.r = 1.62 * s; o.sale = g; o.material.uniforms.uAno.value = e.a[k]; o.material.uniforms.uGiro.value = -e.az;
      za.sale = e.alta ? 0 : sua(0, .6, f); za.material.uniforms.uSale.value = za.sale; c.sale = e.alta && k < 3 ? sua(0, .3, f) : 0; c.matrix.makeTranslation(hx, hy, z); c.matrixWorldNeedsUpdate = true; } }
  // Solo se dibuja lo que ya brotó y cae dentro del encuadre.
  // `rapido`: alto de la pantalla si la página se está moviendo; ahí, lo que se ve chico va con su versión ligera.
  function mira(rapido = 0) {
    cono.setFromProjectionMatrix(mPV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let n = 0;
    for (let k = 0; k < T.terrario.length; k++) { const o = T.terrario[k]; if (!o.centro) continue; es.center.set(o.centro[0], o.centro[1] + .4, o.centro[2]); es.radius = o.r; o.visible = o.sale > .004 && cono.intersectsSphere(es); if (o.visible) { const chico = rapido && o.r * o.sale / es.center.distanceTo(cam.position) / Math.tan(cam.fov * Math.PI / 360) * rapido / 2 < 150; o.geometry.setDrawRange(chico ? o.t.li : o.t.i, chico ? o.t.ln : o.t.n); } for (const x of [T.cordon[k], T.zarcillo[k]]) { x.visible = x.sale > .004; n += x.visible; } n += o.visible; }
    for (const L of [T.bicho, T.ramo, T.aro]) for (const o of L) { if (o.centro) { es.center.set(...o.centro); es.radius = o.r; } o.visible = o.sale > .004 && (!o.centro || cono.intersectsSphere(es)); n += o.visible; }
    raiz.visible = n > 0; }
  return { raiz, pon, acomoda, mira, T, sitio: (k, alta) => (alta ? ALTO : ANCHO)[k], bicho: (k, alta) => (alta ? BICHOS_ALTO : BICHOS_ANCHO)[k], ramo: rama21 };
}
