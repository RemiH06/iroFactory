// sideral · el dibujo del cielo. Todo se suma primero como luz en un búfer de 16 bits (sin tope, para que lo brillante
// de verdad derrame) y al final se revela: de noche en color, de día como una placa de vidrio en negativo.
// Las posiciones llegan restadas a la cámara y divididas entre la escala: la GPU nunca ve un número grande.
import * as THREE from 'three';
import { insiste, trae } from './kit.js';
import * as B from './glsl-base.js';
import * as C from './glsl-cuerpos.js';
import * as A from './glsl-galaxias.js';
import * as S from './glsl-sistema.js';
import * as H from './glsl-hilos.js';
import * as R from './glsl-revelado.js';
const G = { ...B, ...C, ...A, ...S, ...H, ...R };
THREE.ColorManagement.enabled = false;

const CARAS = [[0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]];
const NIVELES = 6, GRANOS = 9000, HILOS = 48, TRAZOS = 2400;

export async function creaCielo(canvas, { max, galaxias, carpeta }) {
  const bajadas = galaxias.map(g => insiste(() => new THREE.TextureLoader().loadAsync(`${carpeta}${g.id}.webp`))); // las galaxias bajan mientras la tarjeta se prepara
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; /* el revelado ya escribe el color final */ renderer.autoClear = false; renderer.setClearColor(0x000000, 0);
  canvas.addEventListener('webglcontextrestored', () => location.reload()); // si el sistema le quita la tarjeta a la página, se vuelve a empezar
  const camara = new THREE.PerspectiveCamera(45, 1, .1, 10), escena = new THREE.Scene(), vista = new THREE.Matrix3(), gira = new THREE.Matrix3(), m4 = new THREE.Matrix4(), qi = new THREE.Quaternion();
  const u = v => ({ value: v }), tan = u(new THREE.Vector2()), res = u(new THREE.Vector2()), corre = u(new THREE.Vector2());
  const comun = { uVista: u(vista), uGira: u(gira), uTan: tan, uRes: res, uCorre: corre, uF: u(1), uPx: u(1), uT: u(0), uDia: u(0) };
  const triangulo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const plano = new THREE.PlaneGeometry(2, 2);
  const tela = (vertexShader, fragmentShader, uniforms, mezcla) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: !!mezcla, vertexShader, fragmentShader, uniforms, ...(mezcla ? { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: mezcla === 'suma' ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor } : { blending: THREE.NoBlending }) });
  const pasada = new THREE.Mesh(triangulo), sola = new THREE.Scene(); pasada.frustumCulled = false; sola.add(pasada);
  const pinta = (mat, destino = null, capa = 0) => { pasada.material = mat; renderer.setRenderTarget(destino, capa); renderer.render(sola, camara); };

  // Todos los sombreadores se mandan a compilar juntos: la tarjeta los trabaja en paralelo y, al usarlos, ya están (Three reconoce el mismo código).
  { const previos = new THREE.Scene(); for (const [v, f] of [[G.LLENA, G.RUIDO], [G.LLENA, G.CRATER], [G.LLENA, G.BANDA], [G.VERT_CUERPO, G.FRAG_CUERPO], [G.VERT_GALAXIA, G.FRAG_GALAXIA], [G.LLENA, G.FRAG_CASCARA], [G.LLENA, G.REVELA], [G.LLENA, G.FRAG_FONDO], [G.VERT_LEJOS, G.FRAG_GRANO], [G.VERT_LEJOS, G.FRAG_HONDO], [G.VERT_GRANO, G.FRAG_GRANO], [G.VERT_ORBITA, G.FRAG_ORBITA], [G.VERT_POLVO, G.FRAG_GRANO], [G.VERT_HILO, G.FRAG_HILO], [G.VERT_TRAZO, G.FRAG_TRAZO], [G.LLENA, G.BAJA], [G.LLENA, G.SUBE]]) previos.add(new THREE.Mesh(triangulo, tela(v, f, {}))); renderer.compile(previos, camara); }

  // ── Una sola vez: ruido, cráteres y la franja de la galaxia vista desde adentro ──
  const LADO = 64, hornea3 = frag => { const t = new THREE.WebGL3DRenderTarget(LADO, LADO, LADO, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); t.texture.wrapS = t.texture.wrapT = t.texture.wrapR = THREE.RepeatWrapping; const m = tela(G.LLENA, frag, { uZ: u(0) }); for (let i = 0; i < LADO; i++) { m.uniforms.uZ.value = (i + .5) / LADO; pinta(m, t, i); } m.dispose(); return t.texture; };
  const ruido = hornea3(G.RUIDO), crater = hornea3(G.CRATER);
  const banda = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter });
  { const m = tela(G.LLENA, G.BANDA, { uRuido: u(ruido), uCara: u(new THREE.Matrix3()) }); CARAS.forEach((c, i) => { m.uniforms.uCara.value.set(c[0], c[3], c[6], c[1], c[4], c[7], c[2], c[5], c[8]); pinta(m, banda, i); }); m.dispose(); }

  const pon = (geo, mat, orden, Tipo = THREE.Mesh) => { const m = new Tipo(geo, mat); m.frustumCulled = false; m.renderOrder = orden; escena.add(m); return m; };
  const fondo = pon(triangulo, tela(G.LLENA, G.FRAG_FONDO, { ...comun, uBanda: u(banda.texture), uFuerza: u(0), uTinte: u(new THREE.Vector3(1, 1, 1)) }, 'suma'), 0);

  // estrellas sin nombre y galaxias del fondo: direcciones, no lugares
  let s = 20261230; const azar = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 >>> 0) / 4294967296, normal = () => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(6.2832 * azar());
  const lejos = (n, f, frag, orden) => { const p = new Float32Array(n * 3), c = new Float32Array(n * 4), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) f(i, p, c, e); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4)); g.setAttribute('aF', new THREE.BufferAttribute(e, 2)); return pon(g, tela(G.VERT_LEJOS, frag, { ...comun, uFuerza: u(1) }, 'suma'), orden, THREE.Points); };
  const alAzar = (p, i, franja) => { let x, y, z; do { x = normal(); y = normal(); z = normal(); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; } while (franja && azar() > .22 + Math.exp(-(((x * .60 + y * .456 + z * .656) / .22) ** 2))); p.set([x, y, z], i * 3); };
  const TONOS = [[.62, .76, 1], [.82, .89, 1], [1, .97, .90], [1, .82, .58], [1, .62, .38]];
  const campo = lejos(6500, (i, p, c) => { alAzar(p, i, true); const b = Math.min(1, .085 * (1 - azar()) ** -.62), t = TONOS[Math.min(4, azar() * 5 | 0)]; c.set([t[0] * b * 2.4, t[1] * b * 2.4, t[2] * b * 2.4, 1.7 + 2.4 * b], i * 4); }, G.FRAG_GRANO, 1);
  const hondo = lejos(2600, (i, p, c, e) => { alAzar(p, i, false); const g = Math.min(26, 2.2 * (1 - azar()) ** -.52), b = .16 + .5 * azar() ** 2, t = TONOS[Math.min(4, azar() ** .8 * 5 | 0)]; c.set([t[0] * b, t[1] * b, t[2] * b, g], i * 4); e.set([azar() * 3.1416, .2 + .8 * azar()], i * 2); }, G.FRAG_HONDO, 1);

  // ── Galaxias: la textura se necesita desde el principio; sus estrellas sueltas solo se ven de cerca y bajan después.
  // Three dibuja tantos puntos como tenga `position`, aunque el sombreador no la use ──
  const puntos = (P, Q) => { const geo = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(P, 4, true); geo.setAttribute('position', a); geo.setAttribute('aP', a); geo.setAttribute('aC', new THREE.BufferAttribute(Q, 4, true)); return geo; };
  const bajaEstrellas = m => trae(`${carpeta}${m.g.id}.bin`, 'arrayBuffer').then(b => {
    const n = b.byteLength / 12, i16 = new Int16Array(b), u8 = new Uint8Array(b), P = new Int16Array(n * 4), Q = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { P.set(i16.subarray(i * 6, i * 6 + 3), i * 4); Q.set(u8.subarray(i * 12 + 8, i * 12 + 12), i * 4); }
    m.grano.geometry.dispose(); m.grano.geometry = puntos(P, Q); m.n = n;
  }).catch(() => {}); // sin ellas, la galaxia se ve igual desde lejos
  const mapas = await Promise.all(galaxias.map(async (g, i) => {
    const t = await bajadas[i];
    t.flipY = false; t.premultiplyAlpha = false; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; renderer.initTexture(t);
    const propio = { uCentro: u(new THREE.Vector3()), uU: u(new THREE.Vector3(...g.u)), uV: u(new THREE.Vector3(...g.v)), uN: u(new THREE.Vector3(...g.n)), uFuerza: u(1) };
    const disco = pon(plano, tela(G.VERT_GALAXIA, G.FRAG_GALAXIA, { ...comun, ...propio, uR: u(1), uBulto: u(new THREE.Vector3(...g.bulto)), uEmax: u(g.emax), uMargen: u(g.margen), uTex: u(t.image.width), uMapa: u(t) }, 'suma'), 2);
    const grano = pon(puntos(new Int16Array(4), new Uint8Array(4)), tela(G.VERT_GRANO, G.FRAG_GRANO, { ...comun, ...propio, uDom: u(1), uK: u(1) }, 'suma'), 3, THREE.Points); return { g, disco, grano, n: 1, c: propio.uCentro.value, fuerza: propio.uFuerza };
  }));

  const cascara = pon(triangulo, tela(G.LLENA, G.FRAG_CASCARA, { ...comun, uRuido: u(ruido), uCentro: u(new THREE.Vector3()), uEje: u(new THREE.Vector3(.5, .3, .81).normalize()), uR: u(1), uFuerza: u(0), uSem: u(0) }, 'suma'), 4);
  const orbitas = pon(plano, tela(G.VERT_ORBITA, G.FRAG_ORBITA, { ...comun, uCentro: u(new THREE.Vector3()), uLado: u(1), uR: u(new Float32Array(24)), uN: u(0), uAlfa: u(0) }, 'suma'), 5);

  const granos = new Float32Array(GRANOS * 4); for (let i = 0; i < GRANOS; i++) granos.set([azar(), Math.min(1, Math.max(0, .5 + normal() * .21)), Math.min(1, Math.max(0, .5 + normal() * .2)), azar()], i * 4);
  const aG = new THREE.BufferAttribute(granos, 4), polvo = pon(new THREE.BufferGeometry().setAttribute('position', aG).setAttribute('aG', aG), tela(G.VERT_POLVO, G.FRAG_GRANO, { ...comun, uCentro: orbitas.material.uniforms.uCentro, uLado: orbitas.material.uniforms.uLado, uAncho: u(new THREE.Vector2(.5, 1)), uAlfa: u(0) }, 'suma'), 5.5, THREE.Points); 

  // ── Hilos y trazos del salto ──
  const instancia = (n, t, uso) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * t), t); a.setUsage(uso); return a; }, cinta = new THREE.InstancedBufferGeometry(), PASOS = 112;
  { const p = new Float32Array((PASOS + 1) * 6), ix = []; for (let i = 0; i <= PASOS; i++) { p.set([i / PASOS, -1, 0, i / PASOS, 1, 0], i * 6); if (i < PASOS) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } cinta.setAttribute('position', new THREE.BufferAttribute(p, 3)); cinta.setIndex(ix); }
  const puntas = ['aA', 'aB', 'aC', 'aE'].map(n => { const a = instancia(HILOS, 3, THREE.DynamicDrawUsage); cinta.setAttribute(n, a); return a; }), aH = instancia(HILOS, 4, THREE.DynamicDrawUsage), aI = instancia(HILOS, 2, THREE.DynamicDrawUsage); cinta.setAttribute('aH', aH); cinta.setAttribute('aI', aI);
  const madeja = pon(cinta, tela(G.VERT_HILO, G.FRAG_HILO, { ...comun, uTexto: u(new THREE.Vector4()) }, 'suma'), 5.2);
  const tubo = new THREE.InstancedBufferGeometry(), aT = instancia(TRAZOS, 4, THREE.StaticDrawUsage); tubo.setAttribute('position', plano.getAttribute('position')); tubo.setIndex(plano.getIndex()); for (let i = 0; i < TRAZOS; i++) aT.setXYZW(i, azar(), azar() ** .7, azar(), azar()); tubo.setAttribute('aT', aT); tubo.instanceCount = TRAZOS;
  const trazos = pon(tubo, tela(G.VERT_TRAZO, G.FRAG_TRAZO, { ...comun, uEje: u(new THREE.Vector3(0, 0, -1)), uFuerza: u(0), uAvance: u(0), uLargo: u(0) }, 'suma'), 5.4);

  // ── Astros y mundos ──
  const cuadro = new THREE.InstancedBufferGeometry(); cuadro.setAttribute('position', plano.getAttribute('position')); cuadro.setIndex(plano.getIndex());
  const attr = (n, t) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * t), t); a.setUsage(THREE.DynamicDrawUsage); cuadro.setAttribute(n, a); return a; };
  const centro = attr('aCentro', 3), sol = attr('aSol', 3), datos = attr('aDatos', 4), piel = attr('aPiel', 4);
  const cuerpos = pon(cuadro, tela(G.VERT_CUERPO, G.FRAG_CUERPO, { ...comun, uRuido: u(ruido), uCrater: u(crater), uSuelo: u(0), uLargo: u(1), uCruz: u(new THREE.Vector2(Math.cos(.38), Math.sin(.38))) }, 'encima'), 6);

  // ── Revelado ──
  const opc = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }, luz = new THREE.WebGLRenderTarget(4, 4, opc), glow = Array.from({ length: NIVELES }, () => new THREE.WebGLRenderTarget(4, 4, opc));
  const baja = tela(G.LLENA, G.BAJA, { uA: u(null), uPaso: u(new THREE.Vector2()), uTope: u(40), uParte: u(1) }), sube = tela(G.LLENA, G.SUBE, { uA: u(null), uPaso: u(new THREE.Vector2()), uPeso: u(.86) }, 'suma');
  const revela = tela(G.LLENA, G.REVELA, { uPx: u(1), uTodo: u(new THREE.Vector2()), uParte: u(1), uLuz: u(luz.texture), uGlow: u(glow[0].texture), uRuido: u(ruido), uModo: u(0), uGlowN: u(.085), uGlowD: u(.030), uExpo: u(1), uNoche: u(new THREE.Vector3()), uPapel: u(new THREE.Vector3()), uTinta: u(new THREE.Vector3()) });
  const lineal = n => { const c = new THREE.Color(n); return new THREE.Vector3(...[c.r, c.g, c.b].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); }, crudo = n => { const c = new THREE.Color(n); return new THREE.Vector3(c.r, c.g, c.b); };

  // Se dibuja todo una vez en un búfer diminuto: así cada sombreador se compila aquí y no a medio vuelo.
  { const v = escena.children.map(o => o.visible); escena.children.forEach(o => o.visible = true); cascara.material.uniforms.uFuerza.value = orbitas.material.uniforms.uAlfa.value = polvo.material.uniforms.uAlfa.value = 1; cascara.material.uniforms.uCentro.value.set(0, 0, -2); cuadro.instanceCount = cinta.instanceCount = 1; renderer.setRenderTarget(luz); renderer.render(escena, camara); pinta(baja, glow[0]); pinta(sube, glow[1]); pinta(revela, glow[2]); escena.children.forEach((o, i) => o.visible = v[i]); cascara.material.uniforms.uFuerza.value = orbitas.material.uniforms.uAlfa.value = polvo.material.uniforms.uAlfa.value = 0; }

  return {
    camara, estrellas: () => Promise.all(mapas.map(bajaEstrellas)), polvo: polvo.material.uniforms, orbitas: orbitas.material.uniforms, cascara: cascara.material.uniforms, mapas, renderer, revela: revela.uniforms, luces: { fondo: fondo.material.uniforms, campo: campo.material.uniforms, hondo: hondo.material.uniforms },
    tintas(noche, papel, tinta) { revela.uniforms.uNoche.value.copy(lineal(noche)); revela.uniforms.uPapel.value.copy(crudo(papel)); revela.uniforms.uTinta.value.copy(crudo(tinta)); },
    medida(w, h, dpr) {
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const W = canvas.width, H = canvas.height; camara.aspect = w / h; camara.updateProjectionMatrix(); const t = Math.tan(camara.fov * Math.PI / 360);
      tan.value.set(t * w / h, t); revela.uniforms.uTodo.value.set(W, H); revela.uniforms.uPx.value = dpr * Math.min(1.25, Math.max(.8, Math.min(w, h * 1.6) / 1400)); cuerpos.material.uniforms.uLargo.value = Math.min(1.25, Math.max(.5, Math.min(w, h) / 730)); luz.setSize(W, H); glow.forEach((g, i) => g.setSize(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1)));
    },
    // lista ya relativa a la cámara y ordenada de lejos a cerca; `lugar(g, c)` pone en c el centro relativo de la galaxia y devuelve su radio
    dibuja({ centro: eje, lista, n, q, k, modo, reloj, suelo, tapado, dentro, lugar, fuerza, parte, hilos, salto, texto }) {
      const lw = Math.round(luz.width * parte), lh = Math.round(luz.height * parte); res.value.set(lw, lh); comun.uF.value = lh / 2 / tan.value.y; corre.value.set(...eje); camara.projectionMatrix.elements[8] = -eje[0]; camara.projectionMatrix.elements[9] = -eje[1]; /* el centro de lo que se ve, de −1 a 1 */ comun.uPx.value = revela.uniforms.uPx.value * parte; revela.uniforms.uParte.value = parte; // en movimiento se usa solo una parte del búfer
      for (let i = 0; i < n; i++) { const o = lista[i]; centro.setXYZ(i, o.x, o.y, o.z); sol.setXYZ(i, o.sx, o.sy, o.sz); datos.setXYZW(i, o.r, o.b, o.alfa, o.tipo); piel.setXYZW(i, o.p0, o.p1, o.p2, o.p3); }
      for (const a of [centro, sol, datos, piel]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
      cuadro.instanceCount = n; gira.setFromMatrix4(m4.makeRotationFromQuaternion(q)); vista.setFromMatrix4(m4.makeRotationFromQuaternion(qi.copy(q).invert()));
      comun.uT.value = reloj; comun.uDia.value = modo; cuerpos.material.uniforms.uSuelo.value = suelo; revela.uniforms.uModo.value = modo; fondo.material.uniforms.uFuerza.value = dentro; fondo.visible = dentro > .003;
      campo.material.uniforms.uFuerza.value = dentro; campo.visible = dentro > .003; hondo.material.uniforms.uFuerza.value = 1 - .9 * dentro;
      for (const m of mapas) { const dom = lugar(m.g, m.c), D = m.c.length(), px = dom / D * comun.uF.value, f = m.fuerza.value = fuerza(m.g); m.disco.visible = f > .004; m.disco.material.uniforms.uR.value = dom * m.g.margen; m.disco.renderOrder = 2 - D * 1e-4 / k * 1e-2; m.grano.visible = m.n > 1 && f > .004 && px > 34; m.grano.material.uniforms.uDom.value = dom * 1.3; m.grano.material.uniforms.uK.value = k; m.grano.geometry.setDrawRange(0, Math.min(m.n, px * 15 | 0)); }
      madeja.visible = hilos.length > 0; { const e = lh / canvas.clientHeight; madeja.material.uniforms.uTexto.value.set(texto[0] * e, lh - texto[3] * e, texto[2] * e, lh - texto[1] * e); } cinta.instanceCount = hilos.length; if (hilos.length) { hilos.forEach((h, i) => { puntas.forEach((a, j) => a.setXYZ(i, ...h.P[j])); aH.setXYZW(i, h.k, h.sentido, h.fuerza, h.f); aI.setXY(i, h.dom, h.fase); }); for (const a of [...puntas, aH, aI]) { a.clearUpdateRanges(); a.addUpdateRange(0, hilos.length * a.itemSize); a.needsUpdate = true; } }
      trazos.visible = salto.fuerza > .004; if (trazos.visible) { const t = trazos.material.uniforms; t.uFuerza.value = salto.fuerza; t.uAvance.value = salto.avance; t.uLargo.value = salto.largo; t.uEje.value.copy(salto.eje); }
      orbitas.visible = orbitas.material.uniforms.uAlfa.value > .004; polvo.visible = polvo.material.uniforms.uAlfa.value > .004; cascara.visible = cascara.material.uniforms.uFuerza.value > .004;
      const alto = tapado ? Math.ceil(lh * .54) : lh; luz.viewport.set(0, 0, lw, lh); luz.scissorTest = true; luz.scissor.set(0, lh - alto, lw, alto); // en el suelo, el README tapa lo de abajo
      renderer.setRenderTarget(luz); renderer.clear(); renderer.render(escena, camara);
      let a = luz; glow.forEach((g, i) => { baja.uniforms.uA.value = a.texture; baja.uniforms.uPaso.value.set(1 / a.width, 1 / a.height); baja.uniforms.uTope.value = i ? 1e4 : 40; baja.uniforms.uParte.value = i ? 1 : parte; pinta(baja, g); a = g; });
      for (let i = NIVELES - 1; i > 0; i--) { sube.uniforms.uA.value = glow[i].texture; sube.uniforms.uPaso.value.set(1 / glow[i].width, 1 / glow[i].height); pinta(sube, glow[i - 1]); }
      pinta(revela, null);
    },
  };
}
