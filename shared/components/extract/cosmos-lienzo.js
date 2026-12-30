// La escena de la cosmogonía dentro del mismo lienzo que la planta. Todo depende de un solo número, el avance `n`:
// 0 Demitar y Antitor · 1 Issho · 2 los tres cuerpos · 3 a 14 los doce instantes · 15 la carátula · 16 la caída · 17 Oliviria.
import * as THREE from 'three';
import { uMano } from './mano.js';
import { VERT_C, pielPara, VERT_LUNA, FRAG_LUNA } from './cosmos-piel.js';
import { CIELO, caratula } from './cielo.js';
import { C, RG, DIRES, caida } from './cosmos-tipos.js';

export const DERIVA = .34;   // lo que avanza `n` mientras se lee un instante, antes de ir al siguiente
const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;
//            0            1            2                3                 4                5                6                 7                 8               9                10                11              12                13                 14                15              16               17
const SOL = [[0, 0, 0, 0], [0, 0, 0, 0], [-4.7, 8.6, 4, 0], [-3.9, 9.9, 1.7, 0], [-3.5, 9.4, 1.35, .6], [0, 8.2, 1.9, 1], [-3.5, 9.5, 1.4, .8], [-3.2, 9.3, 1.25, .3], [0, 8.3, 1.95, .5], [0, 8.3, 1.95, 1.5], [-3.5, 9.5, 1.4, .8], [-3.4, 9.4, 1.45, 1], [-5.2, 10.8, 1.3, .3], [-5.4, 11.4, 1.3, .2], [-3.3, 9.2, 1.15, .9], [-9.5, -9.8, 1.05, .9], [-9.8, 11.5, .8, 1], [-3.85, 4.1, .16, 1]];
const LUN = [[0, 0, 0], [0, 0, 0], [4.7, 8.6, 4], [4.6, 9.9, 1.7], [5.4, 9.6, 1.35], [6.4, 9.6, 1.4], [6, 9.5, 1.4], [4.4, 9.4, 1.3], [0, 8.3, 1.95], [0, 8.3, 1.86], [3.6, 9.5, 1.4], [5.2, 9.9, 1.4], [-.85, 8.75, 1.5], [-3.5, 9.4, 1.2], [3.2, 9.2, 1.15], [9, 9.9, 1.02], [0, 14.6, 4], [3.85, 4.1, .40]];
const clave = (T, n) => { const i = Math.min(T.length - 2, Math.max(0, Math.floor(n))), u = sua(DERIVA, 1, n - i); return T[i].map((x, k) => mez(x, T[i + 1][k], u)); };
export const vuelta = n => { const k = Math.min(12, Math.max(0, n - 2)), i = Math.floor(k); return (i + sua(DERIVA, .92, k - i)) * Math.PI / 6; };   // cuánto ha girado el mundo

export function cosmos({ R, cam, luz, pase, pinta, rRu, uEsp, datos, lunas, tonos, luces, claro, claroK, prof, borra }) {
  const G3 = THREE.GLSL3, val = v => ({ value: v }), uVuelo = val(0), uDe = val(Array.from({ length: 13 }, () => new THREE.Vector3())), esc = new THREE.Scene(), mundo = new THREE.Group(), u = { uN: val(0), uPinta: val(0), uEclipse: val(0), uLuz: val(luz), uOjo: val(cam.position), uEsp, uTono: val(tonos) }; esc.add(mundo);
  const ib = new THREE.InterleavedBuffer(datos.v, 16), nacer = new THREE.BufferAttribute(datos.c, 4, true), indice = new THREE.BufferAttribute(datos.i, 1), nom = Object.keys(C), geos = [], mats = [];
  const malla = (t, padre, uu = u) => {
    const g = new THREE.BufferGeometry(), at = (n, k, o) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, k, o)); at('position', 3, 0); at('normal', 3, 3); at('aUv', 2, 6); at('aQ', 2, 8); at('aM', 4, 10); at('aS', 2, 14); g.setAttribute('aC', nacer); g.setIndex(indice); g.setDrawRange(t.i, t.n); geos.push(g);
    const m = new THREE.ShaderMaterial({ glslVersion: G3, uniforms: { ...uu, uMano, uRebota: val(t.clase === 'tesoro' || t.clase === 'origen' ? 1 : 0), uVuelo, uDe, uMN: val(new THREE.Matrix3()) }, vertexShader: VERT_C, fragmentShader: pielPara(new Set(t.tipos.map(x => nom[x]))), side: THREE.DoubleSide, blending: THREE.NoBlending }); mats.push(m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.onBeforeRender = () => { m.uniforms.uMN.value.getNormalMatrix(o.matrixWorld); }; padre.add(o); return o; };
  const T = Object.groupBy ? Object.groupBy(datos.tramos, t => t.clase) : datos.tramos.reduce((a, t) => ((a[t.clase] ||= []).push(t), a), {}), gea = T.gea.concat(T.mundo).map(t => malla(t, mundo)), bosque = malla(T.bosque[0], mundo), tesoro = T.tesoro.map(t => malla(t, esc)), origen = T.origen.map(t => malla(t, esc)), estela = malla(T.estela[0], esc);
  // Marcos de los pilares: la deidad y su tesoro se paran sobre el suyo y miran al frente.
  const base = DIRES.slice(1).map(d => { const y = new THREE.Vector3(...d), z = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = y.clone().cross(z); return { y, m: new THREE.Matrix4().makeBasis(x, y, z) }; }), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), eul = new THREE.Euler();
  const TALLA_T = [.95, 1, .74, .98, 1, 1, .98, .98, 1.12, .96, .96, .96], TALLA_O = [.68, .98, .90, .94, .98, 1.0, .82, 1, .96, .94, .94, .98];

  // ── Luna: los doce pedazos, juntos hasta la caída ──
  const mL = lunas.piezas.map((g, k) => { const m = new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: VERT_LUNA, fragmentShader: FRAG_LUNA, uniforms: { ...u, uCostra: val(lunas.costra), uGiroL: val(new THREE.Matrix3()), uId: val(.5), uRota: val(0) }, blending: THREE.NoBlending }), o = new THREE.Mesh(g, m); o.frustumCulled = false; esc.add(o); mats.push(m); return o; }), nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(.30, 12), new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: VERT_LUNA.replace('in vec2 aQ;', 'const vec2 aQ = vec2(1., 0.);'), fragmentShader: FRAG_LUNA, uniforms: { ...u, uCostra: val(lunas.costra), uGiroL: val(new THREE.Matrix3()), uId: val(.9), uRota: val(0) }, blending: THREE.NoBlending })); nucleo.frustumCulled = false; esc.add(nucleo); mats.push(nucleo.material);
  // Entera es una esfera lisa con la misma costra; los pedazos salen a escena hasta que se parte.
  const lisa = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 40), new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: nucleo.material.vertexShader, fragmentShader: FRAG_LUNA, uniforms: { ...u, uCostra: val(lunas.costra), uGiroL: val(new THREE.Matrix3()), uId: val(.5), uRota: val(0) }, blending: THREE.NoBlending })); lisa.frustumCulled = false; esc.add(lisa); mats.push(lisa.material);
  // A cada deidad le toca el pedazo que ya quedaba más cerca de su hora.
  const libres = new Set(lunas.S.keys()), deK = []; for (let k = 1; k <= 12; k++) { let b = -1, d = 9; for (const i of libres) { const x = Math.atan2(lunas.S[i][0], lunas.S[i][1]) - k * Math.PI / 6, e = Math.abs(Math.atan2(Math.sin(x), Math.cos(x))); if (e < d) { d = e; b = i; } } deK[b] = k; libres.delete(b); }
  const uC = { uMira: val(new THREE.Vector4()), uSol: val(new THREE.Vector4()), uLun: val(new THREE.Vector4()), uN: u.uN, uPx: val(.01), uDprC: val(1), uGiro: val(0), uTono: u.uTono, uLuzP: val(luces), uRu: val(rRu), uCarat: val(null), uClaro: claro, uClaroK: claroK, uProf: prof, uBorra: borra }, mCielo = pase(CIELO, uC); let cielo = null;
  const pon = tx => { const t = new THREE.CanvasTexture(tx); t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; uC.uCarat.value?.dispose(); uC.uCarat.value = t; }; pon(caratula()); const fuente = document.fonts.load('500 40px Grenze').then(() => pon(caratula())).catch(() => {});

  // Acomoda la escena para el avance n. `mano` es lo que la persona giró la pieza que está viendo.
  function acomoda(n, mano = { az: 0, el: 0 }) {
    const g = vuelta(n), k0 = n - 2, cae = sua(16.02, 16.5, n), fin = sua(16.5, 17, n), dedo = sua(14.45, 15, n); u.uN.value = n; u.uPinta.value = sua(3.5, 4.02, n); u.uEclipse.value = sua(7.5, 8, n) * (1 - sua(8.5, 9, n)); uC.uGiro.value = g;
    const nace = sua(1.72, 2, n); mundo.visible = nace > .001; mundo.rotation.set(0, 0, g + .41 * fin); mundo.scale.set(mez(1, .80, fin) * nace, mez(1, 1.10, fin) * nace, mez(1, .80, fin) * nace); mundo.updateMatrixWorld(); bosque.visible = n > 10.5; gea[0].visible = true;
    M1.makeRotationZ(g);
    for (let i = 0; i < 12; i++) {
      const d = k0 - (i + 1), ve = d > -.40 && n < 16.62 && (n > 14.36 || Math.abs(d) < 2.2), t = tesoro[i], o = origen[i]; t.visible = o.visible = ve; if (!ve) continue; const { y, m } = base[i], cerca = Math.exp(-d * d * 7), s = 1.15 * d * Math.exp(-d * d * 1.8), va = 1 - cae, sale = Math.abs(d) < 2.2 && n < 15 ? 1 : sua(14.36, 14.78, n), lejos = 1 + 1.1 * cae * cae;
      M2.copy(m).setPosition(v.copy(y).multiplyScalar(RG + .99)).premultiply(M1); eul.set(mano.el * cerca, s * .5 + mano.az * cerca, 0); t.matrix.copy(M2).multiply(M3.makeRotationFromEuler(eul)).scale(v.setScalar(TALLA_T[i] * (1 + .10 * dedo) * Math.max(.001, sale * (1 - sua(16.1, 16.34, n))))); t.matrixAutoUpdate = false; t.matrixWorldNeedsUpdate = true;
      M2.copy(m).setPosition(v.copy(y).multiplyScalar((RG + 4.28 + .05 * Math.sin(n * 5 + i)) * lejos)).premultiply(M1); eul.set(mano.el * cerca, s * .9 + mano.az * cerca, 0); o.matrix.copy(M2).multiply(M3.makeRotationFromEuler(eul)).scale(v.setScalar(TALLA_O[i] * (1 + .06 * dedo) * Math.max(.001, va * sale))); o.matrixAutoUpdate = false; o.matrixWorldNeedsUpdate = true; }
    const so = clave(SOL, n), lu = clave(LUN, n); if (n < 2) { const e = sua(1.72, 2, n), p = SOL[2], q = LUN[2]; so.splice(0, 4, p[0] * e, p[1] * e, p[2] * e, 0); lu.splice(0, 3, q[0] * e, q[1] * e, q[2] * e); } uC.uSol.value.set(...so); uC.uLun.value.set(lu[0], lu[1], lu[2], 0);
    // La Luna se dibuja lejos, detrás de todo, pero del tamaño y en el lugar que le tocan en el plano de Gea.
    const abre = sua(15.40, 15.86, n), vuelo = Math.min(1, Math.max(0, (n - 15.62) / .92)), dz = cam.position.z, z = n > 15 && n < 16.7 ? 0 : -9, F = (dz - z) / dz, X = cam.position.x, Y = uC.uMira.value.y;
    mL.forEach((o, i) => { const k = deK[i], S = lunas.S[i], un = o.material.uniforms; o.visible = abre > .004 && n < 16.62; if (!o.visible) return; const t = Math.min(1, Math.max(0, (vuelo - .012 * k) / .86)), q = t * t * (1.6 - .6 * t), [, c, f] = caida(k), a = 1 - q, ab = .74 + abre * .42; uDe.value[k].set(S[0] * 4 * ab, S[1] * 4 * ab, 0); v.set(lu[0] + S[0] * lu[2] * ab, lu[1] + S[1] * lu[2] * ab, z ? 0 : S[2] * ab); const r = lu[2] * mez(1, .30, sua(0, .75, q)) * (1 - sua(.94, 1, q)); if (r < .01) { o.visible = false; return; }
      if (q > 0) v.set(a * a * v.x + 2 * a * q * c[0] + q * q * f[0], a * a * v.y + 2 * a * q * c[1] + q * q * f[1], a * a * v.z + 2 * a * q * c[2] + q * q * f[2]); eul.set(q * 3 + abre * .2 * Math.sin(i), q * 2.4, abre * .25 * Math.sin(i * 2)); o.quaternion.setFromEuler(eul); v.sub(w.set(...S).multiplyScalar(.74 * r).applyQuaternion(o.quaternion)); o.position.set(X + (v.x - X) * F, Y + (v.y - Y) * F, v.z + z); o.scale.setScalar(r * F); un.uGiroL.value.setFromMatrix4(M3.makeRotationFromEuler(eul)); un.uId.value = .5 + (abre > .02 ? i * .035 : 0); un.uRota.value = abre; });
    lisa.visible = lu[2] > .02 && abre <= .004; if (lisa.visible) { lisa.position.set(X + (lu[0] - X) * F, Y + (lu[1] - Y) * F, z); lisa.scale.setScalar(lu[2] * F); }
    nucleo.visible = abre > .004; if (nucleo.visible) { nucleo.position.set(X + (lu[0] - X) * F, Y + (lu[1] - Y) * F, z); nucleo.scale.setScalar(mez(4, 1.35, sua(16.4, 17, n)) * F); }
    estela.visible = vuelo > 0 && n < 16.72; uVuelo.value = vuelo;
  }
  function mide(w, h) { cielo?.dispose(); cielo = new THREE.WebGLRenderTarget(w, h, { count: 2, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
  function pintaCielo(mira, W, H, dpr) { if (!cielo || cielo.width !== W || cielo.height !== H) mide(W, H); uC.uMira.value.set(...mira); uC.uPx.value = mira[2] / H; uC.uDprC.value = dpr; pinta(mCielo, cielo); return cielo.textures; }
  return { esc, mundo, acomoda, pintaCielo, mCielo, mats, uC, fuente, taller: { malla, T, u, TALLA_T, TALLA_O }, mira(m) { uC.uMira.value.set(...m); } };
}
