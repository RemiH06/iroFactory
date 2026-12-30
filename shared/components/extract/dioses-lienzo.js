// La escena de las deidades: trece gemas en una lámina y, al elegir una, su ficha: la forma de origen, el tesoro y la
// gema. Cada deidad trae un número de presencia `d` (0 a 1): en el índice es cuánto se asoma su gema; en la ficha, cuánto
// ha entrado. `ficha` va de 0 (índice) a 1 (ficha), así que la gema elegida viaja de su casilla a su lugar con el scroll.
import * as THREE from 'three';
import { VERT_GEMA, FRAG_GEMA, PIEDRA } from './gema-piel.js';
import { LAMINARIO, VENTANA, figuras, radioEn } from './laminario.js';
import { INICIO } from './cosmos-tipos.js';

const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;
// Casillas del índice: cuatro, cinco con Issho al centro, y cuatro; en vertical, de tres en tres.
const ANCHA = [null, [-3.15, 3.05], [-1.05, 3.05], [1.05, 3.05], [3.15, 3.05], [-4.2, 0], [-2.1, 0], [2.1, 0], [4.2, 0], [-3.15, -3.05], [-1.05, -3.05], [1.05, -3.05], [3.15, -3.05], [0, 0]];
const ALTA = [null, [-2.6, 4.4], [0, 4.4], [2.6, 4.4], [-2.6, 2.2], [0, 2.2], [2.6, 2.2], [-2.6, -2.2], [0, -2.2], [2.6, -2.2], [-2.6, -4.4], [0, -4.4], [2.6, -4.4], [0, 0]];
const FORMA = [0, .92, 1.62], LADOS = [[.74, [-3.35, -2.75, 1.34], [3.25, -2.85, .86]], [.63, [-3.48, .92, .82], [3.45, .92, .58]]], MIDE = 1.34;   // la forma de origen, y según la pantalla (ancha o vertical): talla en la lámina, tesoro y gema en la ficha
const TINTE = { 1: .30, 5: 0, 6: .95, 13: .85 };

export function dioses({ cam, pase, pinta, taller, datos, tonos, luces, claro, claroK, prof, borra, rRu }) {
  const val = v => ({ value: v }), esc = new THREE.Scene(), fig = figuras(), base = { ...taller.u, uPinta: val(1), uEclipse: val(0), uTono: val(tonos) }, { malla, T } = taller, propia = t => { const o = malla(t, esc, { ...base, uN: val(40) }); o.matrixAutoUpdate = false; return o; };
  const tesoro = [null, ...T.tesoro.map(propia)], origen = [null, ...T.origen.map(propia)], eul = new THREE.Euler(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), es = new THREE.Vector3(), inv = new THREE.Matrix4();
  const gema = [null, ...T.gema.map(t => {
    const o = propia(t), k = t.k, pl = datos.planos[k], P = Array.from({ length: 80 }, (_, i) => new THREE.Vector4(...(pl.length > i * 4 ? pl.slice(i * 4, i * 4 + 4) : [0, 0, 1, 9])));
    const un = { ...base, uN: val(40), uMN: val(new THREE.Matrix3()), uPl: val(P), uNP: val(pl.length / 4), uOjoL: val(new THREE.Vector3()), uGL: val(new THREE.Matrix3()), uIor: val(PIEDRA[k][0]), uHondo: val(PIEDRA[k][1]) };
    o.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: un, vertexShader: VERT_GEMA, fragmentShader: FRAG_GEMA, side: k === 5 ? THREE.DoubleSide : THREE.FrontSide, blending: THREE.NoBlending });
    o.onBeforeRender = () => { un.uMN.value.getNormalMatrix(o.matrixWorld); un.uGL.value.copy(un.uMN.value); const e = un.uGL.value.elements; for (let c = 0; c < 9; c += 3) { const l = Math.hypot(e[c], e[c + 1], e[c + 2]); e[c] /= l; e[c + 1] /= l; e[c + 2] /= l; } un.uOjoL.value.copy(cam.position).applyMatrix4(inv.copy(o.matrixWorld).invert()); }; return o; })];
  const uL = { uMira: val(new THREE.Vector4()), uClaro: claro, uClaroK: claroK, uProf: prof, uBorra: borra, uRu: val(rRu), uTodas: val(fig.todas), uUna: val(fig.una), uTono: val(tonos), uLuzP: val(luces), uTonoF: val(new THREE.Vector3()), uLuzF: val(new THREE.Vector3()), uGem: val(Array.from({ length: 14 }, () => new THREE.Vector4())), uCen: val(new THREE.Vector4(FORMA[0], FORMA[1], 1, 1)), uPx: val(.01), uDprC: val(1), uFicha: val(0), uGiroE: val(0), uTinte: val(1), uNegra: val(0) }, mCielo = pase(LAMINARIO, uL); let cielo = null;
  // Cada pieza gira y se acomoda por su centro (`caja`), no por donde se para en su pilar.
  const pon = (o, x, y, z, s, a, b, c, ce) => { o.visible = s > .004; if (o.visible) { q.setFromEuler(eul.set(a, b, c)); pos.set(x, y, z); if (ce) pos.sub(es.set(ce[0], ce[1], ce[2]).multiplyScalar(s).applyQuaternion(q)); o.matrix.compose(pos, q, es.setScalar(s)); } o.matrixWorldNeedsUpdate = true; };
  const cT = [null, ...T.tesoro.map(t => t.caja)], sT = [0, ...T.tesoro.map(t => MIDE / Math.max(t.caja[4], t.caja[3]))], sO = [0, ...T.origen.map((t, i) => Math.min(FORMA[2] * taller.TALLA_O[i], 2.02 / t.caja[5]))];
  const de = Array(14).fill(1); let est = null;   // de qué lado entra o sale cada quien

  // e = { ficha, d: [_, 1…13], quien, gi: cuánto se ha leído, mano, alta }
  function acomoda(e) {
    const cambio = est?.quien !== e.quien; est = e; const f = e.ficha, S = e.alta ? ALTA : ANCHA, mira = uL.uMira.value; let s = 0; const [GEMA, TESORO, PIEZA] = LADOS[+!!e.alta], kT = TESORO[2] / MIDE; const tf = uL.uTonoF.value.set(0, 0, 0), lf = uL.uLuzF.value.set(0, 0, 0); let ti = 0;
    for (let k = 1; k <= 13; k++) {
      const d = e.d[k], dd = sua(0, 1, d), v = 1 - d; s += d; tf.addScaledVector(tonos[k], d); lf.addScaledVector(luces[k], d); ti += (TINTE[k] ?? .9) * d; if (d < .04 || d > (cambio ? .7 : .96)) de[k] = k < e.quien ? -1 : 1;
      const [x, y] = S[k], g = f * f * (3 - 2 * f), va = de[k] * v * f, gx = mez(x, PIEZA[0], g) + va * 3, gy = mez(y, PIEZA[1], g) + Math.sin(g * Math.PI) * .5 * dd, r = mez(GEMA * (1 + .20 * dd), PIEZA[2] * dd, g), quieto = mez(1 - .75 * dd, 1, f);
      pon(gema[k], gx, gy, .8 * Math.sin(g * Math.PI) * dd, r, (-.30 + .10 * Math.sin(k * 1.7)) * quieto + e.mano.el, (.34 * Math.sin(k * 2.3) + e.gi * .9 - .4) * quieto + e.mano.az + va * 1.5 + g * 6.2832 * dd, (k === 13 ? .22 : 0)); uL.uGem.value[k].set(gx, gy, r > .02 ? r : 0, dd * (1 - f) + f);
      if (k > 12) continue; const n = Math.max(0, Math.min(1, dd * sua(.30, 1, f))), ve = n > .004, o = origen[k], t = tesoro[k]; o.material.uniforms.uN.value = INICIO + k - .30 + .30 * n; t.material.uniforms.uN.value = INICIO + k - .34 + .30 * n;
      pon(o, FORMA[0] + va * 4.2, FORMA[1], -2 * v, ve ? sO[k] : 0, e.mano.el, e.gi * 1.1 - .35 + e.mano.az + va * 1.3, 0); pon(t, TESORO[0] + va * 3, TESORO[1], 0, ve ? sT[k] * kT : 0, e.mano.el * .6, e.gi * .8 - .3 + e.mano.az * .8 + va * 1.6, 0, cT[k]); }
    s = Math.max(s, 1e-4); tf.divideScalar(s); lf.divideScalar(s); if (s < .01) { tf.setScalar(.7); lf.setScalar(.7); } uL.uTinte.value = ti / s * Math.min(1, s); uL.uFicha.value = sua(.10, 1, f); uL.uGiroE.value = e.d[13] / s; uL.uNegra.value = e.d[6] / s; if (f > .01) fig.mezcla(e.d); }
  function pintaCielo(mira, W, H, dpr) { if (!cielo || cielo.width !== W || cielo.height !== H) { cielo?.dispose(); cielo = new THREE.WebGLRenderTarget(W, H, { count: 2, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); } uL.uMira.value.set(...mira); uL.uPx.value = mira[2] / H; uL.uDprC.value = dpr; pinta(mCielo, cielo); return cielo.textures; }
  // Puntos de la escena de los que cuelgan los nombres.
  const anclas = (k, alta) => { const [, TESORO, PIEZA] = LADOS[+!!alta], a = k === 2 ? -1.257 : k === 10 ? -Math.PI / 4 : -.92, r = VENTANA * radioEn(k, a), pie = k < 13 ? sT[k] * cT[k][4] : 0; return { figura: [FORMA[0] + Math.sin(a) * r, FORMA[1] + Math.cos(a) * r], tesoro: [TESORO[0], TESORO[1] - pie - .22], gema: [PIEZA[0], PIEZA[1] - 1.20] }; };
  return { esc, acomoda, pintaCielo, mCielo, fig, anclas, casilla: (k, alta) => (alta ? ALTA : ANCHA)[k], talla: alta => LADOS[+!!alta][0], centro: FORMA, mira(m) { uL.uMira.value.set(...m); } };
}
