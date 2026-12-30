// El lienzo: junta la planta, los pases y la cámara. La planta solo se vuelve a grabar cuando algo de ella
// cambia (cámara, brote o color); entre medio, cada cuadro mueve nada más la savia, la infusión y las lunas.
import * as THREE from 'three';
import { VERT, VERT_SOMBRA, fragPara, FRAG_SOMBRA } from './superficies.js';
import { T } from './tipos.js';
import { PANT, PAPEL, OCL, DIFUMA, DIA, NOCHE, EMITE, BAJA, FINAL, RUIDO_LENTO, QUIEN, REPONE } from './estampa.js';
import { lunas } from './lunas.js';
import { cosmos } from './cosmos-lienzo.js';
import { dioses } from './dioses-lienzo.js';
import { habitantes } from './habitantes.js';
import { utileria } from './utileria.js';

const G3 = THREE.GLSL3, GRIS = 5; // el mapa de partes mide un quinto de la pantalla
// Cómo se voltea lo que se ve por la lente de cada deidad: una simetría de su figura (sentido y ángulo), para que la
// orilla caiga en la orilla. Las pares, en vertical; las impares, sobre su eje más tendido; el paralelogramo, media vuelta.
const ESPEJO = { 0: [-1, Math.PI], 2: [-1, Math.PI * .8], 3: [-1, Math.PI * 2 / 3], 5: [-1, Math.PI * .8], 7: [-1, Math.PI * 6 / 7], 9: [-1, Math.PI * 8 / 9], 11: [1, Math.PI] };
export const v3 = h => { const n = parseInt(h.trim().slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

export function lienzo({ canvas, planta, lunasDatos, papel, tinta, fondo, partes, lunasColores, cosmosColores, cosmosTonos, diosesColores, diosesTonos }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false;
  const gl = R.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('sin flotantes');
  const cam = new THREE.PerspectiveCamera(16, 1, 3, 75), esc = new THREE.Scene(), luz = new THREE.Vector3(-.52, .66, .62).normalize(), val = v => ({ value: v });

  // ── Planta ──
  const ib = new THREE.InterleavedBuffer(planta.v, 16), geo = new THREE.BufferGeometry(), at = (n, k, o) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, k, o));
  at('position', 3, 0); at('normal', 3, 3); at('aUv', 2, 6); at('aQ', 2, 8); at('aM', 4, 10); at('aS', 2, 14); geo.setAttribute('aC', new THREE.BufferAttribute(planta.brote, 4, true)); geo.setIndex(new THREE.BufferAttribute(planta.i, 1));
  const LS = 7.2, cs = new THREE.OrthographicCamera(-LS, LS, LS, -LS, 1, 34); cs.position.copy(luz).multiplyScalar(17).add(new THREE.Vector3(0, 2, 0)); cs.lookAt(0, 2, 0); cs.updateMatrixWorld();
  const TS = 2048, rs = new THREE.WebGLRenderTarget(TS, TS, { depthTexture: new THREE.DepthTexture(TS, TS, THREE.UnsignedIntType) }), uCrece = val(1), uTalla = val(1);
  const U = { uCrece, uTalla, uLuz: val(luz), uOjo: val(cam.position), uEsp: val(5), uMSombra: val(new THREE.Matrix4().multiplyMatrices(cs.projectionMatrix, cs.matrixWorldInverse)), uSombra: val(rs.depthTexture), uTexel: val(new THREE.Vector2(1 / TS, 1 / TS)) };
  const NT = Object.keys(T), mats = planta.grupos.map((g, k) => { geo.addGroup(g.i, g.n, k); return new THREE.ShaderMaterial({ glslVersion: G3, uniforms: U, vertexShader: VERT, fragmentShader: fragPara(new Set(g.tipos.map(x => NT[x]))), side: THREE.DoubleSide, blending: THREE.NoBlending }); });
  const matS = planta.grupos.map(() => new THREE.ShaderMaterial({ glslVersion: G3, uniforms: U, vertexShader: VERT_SOMBRA, fragmentShader: FRAG_SOMBRA, side: THREE.DoubleSide, colorWrite: false }));
  const entera = geo.groups, chica = planta.grupos.map((g, k) => ({ start: g.li, count: g.ln, materialIndex: k }));   // `chica`: cuando la planta es fondo y algo se mueve
  const malla = new THREE.Mesh(geo, mats); malla.frustumCulled = false; esc.add(malla);
  const hab = habitantes({ cam, luz, uEsp: U.uEsp, tonos: Array.from({ length: 16 }, (_, k) => v3(partes[k] || partes[0])) }); esc.add(hab.raiz);
  const esferas = planta.grupos.map(g => new THREE.Sphere(new THREE.Vector3(...g.c), g.r)), cono = new THREE.Frustum(), mPV = new THREE.Matrix4(), es = new THREE.Sphere();

  // ── Pases de pantalla ──
  const cuad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null), eq = new THREE.Scene(), oc = new THREE.Camera(); cuad.frustumCulled = false; eq.add(cuad);
  const pase = (fs, uniforms) => new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: PANT, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const pinta = (m, rt) => { cuad.material = m; R.setRenderTarget(rt); R.render(eq, oc); };
  const blanco = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }), repite = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
  const rPap = blanco(1024, 1024, { ...repite, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), rRu = blanco(256, 256, { ...repite, type: THREE.HalfFloatType }); pinta(pase(PAPEL, {}), rPap); pinta(pase(RUIDO_LENTO, {}), rRu);
  const seis = a => Array.from({ length: 16 }, (_, k) => v3(a[k] || a[0])), col = seis(partes), rRes = val(new THREE.Vector2()), rCN = val(new THREE.Vector2(cam.near, cam.far)), rSS = val(2), rDpr = val(1), rFino = val(1), pap = val(rPap.texture), fPlanta = new Float32Array(16).fill(1), fCosmos = new Float32Array(16).fill(1), fuerza = val(fPlanta), util = utileria({ cam, luz, uEsp: U.uEsp, tonos: Array.from({ length: 16 }, (_, k) => v3(partes[k] || partes[0])), col }), hayC = val(0), borra = val(0), centro = val(new THREE.Vector2(.5, .5)), ed = val(1), nada = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1), claro = val(new THREE.Vector4(.5, .5, .3, .5)), claroK = val(0), techo = val(0);
  esc.add(util.raiz); const com = { uPig: val(null), uTin: val(null), uSav: val(null), uProf: val(null), uOcl: val(null), uPapel: pap, uRes: rRes, uCN: rCN, uSS: rSS, uDpr: rDpr, uFino: rFino, uVista: val(new THREE.Vector2()), uCajon: val(0), uFuerza: fuerza, uClaro: claro, uClaroK: claroK, uTecho: techo, uBorra: borra, uCentro: centro, uHayC: hayC, uEd: ed }; nada.needsUpdate = true;
  const uDia = { ...com, uHoja: val(v3(papel)), uTinta: val(v3(tinta)), uPlancha: val(new THREE.Vector4()), uCielo: val(nada) }, uNoc = { ...com, uFondo: val(v3(fondo)), uParte: val(col), uCielo: val(nada) };
  const uOc = { uProf: val(null), uCN: rCN, uTan: val(new THREE.Vector2()), uRad: val(.42), uNM: val(14) }, uDi = { uT: val(null), uPx: val(new THREE.Vector2()) }, tiempo = val(0), pulso = val(1);
  const cinco = h => Array.from({ length: 5 }, () => v3(h));
  const uEm = { uSN: val(null), uBN: val(nada), uHayC: hayC, uLunas: val(null), uParte: val(col), uT: tiempo, uPulso: pulso }, uBa = { uT0: val(null), uD: val(new THREE.Vector2()) };
  const uFi = {
    uDia: val(null), uBN: val(null), uSN: val(null), uB1: val(null), uB2: val(null), uB3: val(null), uB4: val(null), uPapel: pap, uLunas: val(null), uNoche: val(0), uDpr: rDpr, uRes: rRes, uRaizP: val(new THREE.Vector2(.5, .1)), uLejos: val(1), uCerca: val(0), uFondo: val(v3(fondo)), uParte: val(col), uT: tiempo, uPulso: pulso,
    uRu: val(rRu.texture), uPapelB: val(v3(papel)), uTinD: val(cinco(papel)), uTinN: val(cinco(fondo)), uTinB: val(cinco(fondo)), uOnda: val(Array.from({ length: 4 }, () => new THREE.Vector4())), uNO: val(0), uGota: val(new THREE.Vector4()), uSeg: tiempo, uLente: val(new THREE.Vector4()), uEspejo: val(new THREE.Vector2(-1, Math.PI)), uClaro: claro, uClaroK: claroK, uVista: com.uVista, uCajon: com.uCajon, uFigL: val(nada),
  };
  const uQu = { uTin: com.uTin, uSav: com.uSav };
  const mDia = pase(DIA, uDia), mNoc = pase(NOCHE, uNoc), mOc = pase(OCL, uOc), mDi = pase(DIFUMA, uDi), mEm = pase(EMITE, uEm), mBa = pase(BAJA, uBa), mFi = pase(FINAL, uFi), mQu = pase(QUIEN, uQu);
  const lu = lunas({ cam, colores: lunasColores.map(v3), prof: com.uProf, datos: lunasDatos });

  // La planta no cambia mientras se mueve otra cosa: su plancha se guarda y se repone con un solo triángulo, en vez de dibujarla entera en cada cuadro.
  const uRe = { uA: val(null), uB: val(null), uC: val(null), uD: val(null) }, repone = new THREE.Mesh(cuad.geometry, new THREE.ShaderMaterial({ glslVersion: G3, vertexShader: PANT, fragmentShader: REPONE, uniforms: uRe, blending: THREE.NoBlending, depthFunc: THREE.AlwaysDepth })); repone.frustumCulled = false; repone.renderOrder = -1; repone.visible = false; esc.add(repone); let rGu = null, llaveG = '', llaveA = '';
  function guarda(llave) {
    if (llaveG === llave) return; if (!rGu || rGu.width !== rG.width || rGu.height !== rG.height) { suelta(rGu); rGu = platina(rG.width, rG.height); [uRe.uA.value, uRe.uB.value, uRe.uC.value] = rGu.textures; uRe.uD.value = rGu.depthTexture; }
    const a = hab.raiz.visible, b = util.raiz.visible; hab.raiz.visible = util.raiz.visible = false; R.setRenderTarget(rGu); R.setClearColor(0, 0); R.clear(); R.render(esc, cam); hab.raiz.visible = a; util.raiz.visible = b; llaveG = llave; }

  const rGs = {}; let W = 0, H = 0, D = 1, rG = null, ss = 0, t = {}, sucio = true, sombra = '', hayDia = false, hayNoche = false; const calidad = { alta: 2, baja: 1, prensa: 1 };
  const suelta = o => o && (o.dispose(), o.depthTexture?.dispose());
  const platina = (w, h) => { const r = new THREE.WebGLRenderTarget(w, h, { count: 3, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); r.textures[2].type = THREE.HalfFloatType; return r; };
  function bufer(s) { // búfer del primer pase, a s veces la resolución de pantalla
    ss = s; const k = s > 1 ? 'alta' : 'baja', w = Math.round(W * s), h = Math.round(H * s); rG = rGs[k];
    if (!rG || rG.width !== w) { suelta(rG); rG = rGs[k] = platina(w, h); }
    com.uPig.value = rG.textures[0]; com.uTin.value = rG.textures[1]; com.uSav.value = rG.textures[2]; com.uProf.value = uOc.uProf.value = rG.depthTexture; rSS.value = s; }
  function mide(w, h, dpr) {
    D = dpr; W = Math.round(w * dpr); H = Math.round(h * dpr); R.setPixelRatio(1); R.setSize(W, H, false); rRes.value.set(W, H); rDpr.value = D; Object.values(t).forEach(suelta); for (const k in rGs) { suelta(rGs[k]); delete rGs[k]; } rG = null; suelta(rGu); rGu = null; llaveG = llaveA = '';
    calidad.baja = Math.min(calidad.baja, Math.max(.6, 1 / D));   // en pantallas densas, un punto por pixel de página mientras se mueve
    calidad.alta = Math.min(2, Math.max(1, Math.sqrt(8.5e6 / (W * H))));   // a más pantalla, menos sobremuestreo: la memoria tiene tope
    const hf = { type: THREE.HalfFloatType }, q = k => [Math.max(4, W >> k), Math.max(4, H >> k)];
    t = { dia: blanco(W, H), noc: new THREE.WebGLRenderTarget(W, H, { count: 2, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), o1: blanco(W >> 1, H >> 1), o2: blanco(W >> 1, H >> 1), lun: blanco(...q(0), { depthBuffer: true, samples: 4 }), qui: blanco(Math.ceil(W / D / GRIS), Math.ceil(H / D / GRIS)), e1: blanco(...q(1), hf), e1b: blanco(...q(2), hf), e2: blanco(...q(2), hf), e2b: blanco(...q(3), hf), e3: blanco(...q(3), hf), e3b: blanco(...q(4), hf), e4: blanco(...q(4), hf), e4b: blanco(...q(5), hf), e5: blanco(...q(5), hf) };
    t.noc.textures[1].type = THREE.HalfFloatType; com.uOcl.value = t.o2.texture; uFi.uDia.value = t.dia.texture; uFi.uBN.value = t.noc.textures[0]; uFi.uSN.value = uEm.uSN.value = t.noc.textures[1]; uFi.uLunas.value = uEm.uLunas.value = t.lun.texture; uFi.uB1.value = t.e2.texture; uFi.uB2.value = t.e3.texture; uFi.uB3.value = t.e4.texture; uFi.uB4.value = t.e5.texture;
    const mg = Math.min(w, h) * .032; uDia.uPlancha.value.set(mg, h < 520 ? -60 : mg, w - mg, h - mg);   /* desde abajo; en una pantalla baja el texto cruzaría esa línea, así que la lámina sigue */ cam.aspect = W / H; lu.tam(W, H); sucio = true; }

  // Solo se dibuja la parte que ya brotó y que cae dentro del encuadre.
  const brotada = k => planta.grupos[k].nace < uCrece.value;
  const visible = () => { cono.setFromProjectionMatrix(mPV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const s = uTalla.value; esferas.forEach((e, k) => { es.radius = e.radius * s; es.center.set(e.center.x * s, (e.center.y + .8) * s - .8, e.center.z * s); mats[k].visible = brotada(k) && cono.intersectsSphere(es); }); };
  // Graba la plancha. `fino`: con sobremuestreo y las cuatro muestras por punto; si no, rápido para cuando se mueve.
  function graba(fino, dia, noche, fondo = false) {
    const enC = modo !== 'planta'; bufer(fino ? calidad.alta : calidad.baja * (enC ? calidad.prensa : 1)); rFino.value = fino ? 1 : 0; U.uEsp.value = 4.3 * D * ss; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rCN.value.set(cam.near, cam.far);
    if (enC) return grabaCosmos(fino, dia, noche);
    const exacta = uCrece.value.toFixed(3) + uTalla.value.toFixed(3), clave = fino || sombra === exacta ? exacta : 'm' + Math.round(uCrece.value * 45);   // mientras crece, la sombra se rehace cada tanto; al detenerse, exacta. Si ya es la exacta, se queda
    if (clave !== sombra) { sombra = clave; matS.forEach((m, k) => { m.visible = brotada(k); }); malla.material = matS; hab.raiz.visible = util.raiz.visible = false; R.setRenderTarget(rs); R.clear(); R.render(esc, cs); malla.material = mats; }
    visible(); hab.mira(fino ? 0 : H / D); util.mira(!fino); geo.groups = fondo && !fino ? chica : entera;
    const llave = fino ? '' : [rG.width, rG.height, fondo, sombra, uCrece.value, uTalla.value, ...cam.projectionMatrix.elements, ...cam.matrixWorldInverse.elements].join(), igual = llave && llave === llaveA; llaveA = llave; if (igual) { guarda(llave); malla.visible = false; repone.visible = true; }
    R.setRenderTarget(rG); R.setClearColor(0, 0); R.clear(); R.render(esc, cam); geo.groups = entera; malla.visible = true; repone.visible = false;
    estampa(fino, dia, noche); }
  function estampa(fino, dia, noche, cielo) {
    const ta = Math.tan(cam.fov * Math.PI / 360); uOc.uTan.value.set(ta * cam.aspect, ta); uOc.uNM.value = fino ? 14 : 8; pinta(mOc, t.o1); uDi.uT.value = t.o1.texture; uDi.uPx.value.set(2 / W, 2 / H); pinta(mDi, t.o2);
    const e = fino ? 1 : (D < 1.2 ? 1 : 1.05 / D) * (cielo ? calidad.prensa : 1), w = Math.round(W * e), h = Math.round(H * e), a = e === 1 ? '' : cielo ? 'C' : 'B', noc = w => { const r = new THREE.WebGLRenderTarget(w, h, { count: 2, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); r.textures[1].type = THREE.HalfFloatType; if (a) r.textures[0].minFilter = r.textures[0].magFilter = THREE.LinearFilter; return r; };   // en pantallas densas, lo que se mueve se estampa a un punto por pixel de página; `prensa` lo baja un poco más si el equipo no alcanza 60 cuadros
    rRes.value.set(w, h); rDpr.value = D * e; rSS.value = ss / e; if (cielo) { const tx = (modo === 'dioses' ? di : co).pintaCielo(cielo, w, h, D * e); uDia.uCielo.value = tx[0]; uNoc.uCielo.value = tx[1]; } for (const k of ['dia', 'noc']) if (a && t[k + a] && t[k + a].width !== w) { suelta(t[k + a]); delete t[k + a]; } if (dia) { pinta(mDia, t['dia' + a] ||= blanco(w, h)); uFi.uDia.value = t['dia' + a].texture; } if (noche) { const n = t['noc' + a] ||= noc(w); pinta(mNoc, n); uFi.uBN.value = uEm.uBN.value = n.textures[0]; uFi.uSN.value = uEm.uSN.value = n.textures[1]; }
    rRes.value.set(W, H); rDpr.value = D; rSS.value = ss; hayDia = dia; hayNoche = noche; sucio = false; }
  // ── El cosmos: otra escena con la misma prensa ──
  let co = null, di = null, modo = 'planta', av = { n: 0, mano: undefined, mira: [0, 0, 12, 1], exp: null }; const colC = seis(cosmosColores), colD = seis(diosesColores);
  function grabaCosmos(fino, dia, noche) { const m = modo === 'dioses' ? di : co; m.mira(av.mira); if (m === di) di.acomoda(av.exp); else co.acomoda(av.n, av.mano); R.setRenderTarget(rG); R.setClearColor(0, 0); R.clear(); R.render(m.esc, cam); estampa(fino, dia, noche, av.mira); }
  // Compilar sin congelar la página. Firefox no compila en paralelo: si se le pide todo junto, el primer cuadro espera a
  // que acabe la fila entera. Ahí va un programa a la vez, y entre uno y otro la página sigue viva.
  const paralela = R.extensions.has('KHR_parallel_shader_compile'), alDia = () => new Promise(ok => { const g = R.getContext(), s = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); g.flush(); const ve = () => { if (g.isContextLost() || performance.now() - t0 > 6000 || g.getSyncParameter(s, g.SYNC_STATUS) === g.SIGNALED) { g.deleteSync(s); ok(); } else setTimeout(ve, 20); }; setTimeout(ve, 0); });
  // Lo que se adelanta espera a que nadie esté bajando la página: ahí un tirón sí se nota.
  let bajo = -1e4; if (!paralela) addEventListener('scroll', () => { bajo = performance.now(); }, { passive: true }); const enPausa = async () => { while (performance.now() - bajo < 400) await new Promise(ok => setTimeout(ok, 120)); };
  // Y el primer dibujo de cada material también cuesta (la gráfica lo termina de compilar ahí): se adelanta con tres vértices en un lienzo de 4 × 4.
  let mini = null; const entibia = (g, k) => { if (!mini) { mini = new THREE.WebGLRenderTarget(4, 4, { count: 3 }); mini.textures[2].type = THREE.HalfFloatType; } const m = new THREE.Mesh(g, k), { start, count } = g.drawRange, G = g.groups, v = k.visible; m.frustumCulled = false; g.setDrawRange(0, 3); g.groups = []; k.visible = true; R.setRenderTarget(mini); R.render(m, cam); R.setRenderTarget(null); k.visible = v; g.groups = G; g.setDrawRange(start, count); };
  async function prepara(o, c, e = null, tibio = c === cam) {
    const vio = new Set(), L = []; o.traverse(m => { const u = m.material; for (const k of u ? [u].flat() : []) if (!vio.has(k)) { vio.add(k); L.push([m, k, Array.isArray(u)]); } }); if (paralela) await R.compileAsync(o, c, e);
    for (const [m, k, varios] of L) { if (!paralela) { if (tibio) await enPausa(); R.compile(varios ? new THREE.Mesh(m.geometry, k) : m, c, e || (o.isScene ? o : null)); await alDia(); } if (tibio && m.isMesh) { entibia(m.geometry, k); await alDia(); } } }
  async function cosmosPon(datos) { co = cosmos({ R, cam, luz, pase, pinta, rRu: rRu.texture, uEsp: U.uEsp, datos, lunas: lu, tonos: seis(cosmosTonos), luces: colC, claro, claroK, prof: com.uProf, borra }); await co.fuente; co.acomoda(2, { az: 0, el: 0 }); di = dioses({ cam, pase, pinta, taller: co.taller, datos, tonos: seis(diosesTonos), luces: colD, claro, claroK, prof: com.uProf, borra, rRu: rRu.texture }); uFi.uFigL.value = di.fig.una; const eg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), uno = new THREE.Scene(); uno.add(new THREE.Mesh(eg, co.mCielo), new THREE.Mesh(eg, di.mCielo)); await Promise.all([prepara(co.esc, cam), prepara(di.esc, cam), prepara(uno, oc)]); const chico = new THREE.WebGLRenderTarget(4, 4, { count: 2, depthBuffer: false }); for (const m of [co.mCielo, di.mCielo]) { if (!paralela) await enPausa(); pinta(m, chico); await alDia(); } chico.dispose(); return co; }
  async function habitaPon(d, de = hab) { const L = [...new Map(de.pon(d).map(o => [o.material, o])).values()]; for (let i = 0; i < L.length; i += 2) await Promise.all(L.slice(i, i + 2).map(o => prepara(o, cam, esc))); sucio = true; }   // de dos en dos: compilar todo junto puede tirar la gráfica
  function cambia(m) { if (m === modo) return; modo = m; const c = m !== 'planta'; hayC.value = c ? 1 : 0; fuerza.value = c ? fCosmos : fPlanta; uNoc.uParte.value = uEm.uParte.value = uFi.uParte.value = m === 'dioses' ? colD : c ? colC : col; sucio = true; }
  const halo = (de, a, b, w, h) => { uBa.uT0.value = de.texture; uBa.uD.value.set(1 / w, 0); pinta(mBa, a); uBa.uT0.value = a.texture; uBa.uD.value.set(0, 1 / h); pinta(mBa, b); };
  function cuadro(seg, noche, quieto, veLunas = 1) {
    tiempo.value = seg; pulso.value = quieto ? .35 : 1; uFi.uNoche.value = noche;
    if (noche > 0 || uFi.uLente.value.z > 0) { const hay = veLunas > .01; if (hay || t.lun.limpio !== true) { R.setRenderTarget(t.lun); R.setClearColor(0, 0); R.clear(); lu.escena.visible = hay; if (hay) lu.mueve(seg, noche * veLunas); R.render(lu.escena, cam); t.lun.limpio = !hay; }   /* sin lunas se dibuja una vez más: un búfer con muestreo múltiple solo pasa a su textura al dibujar */ pinta(mEm, t.e1); halo(t.e1, t.e1b, t.e2, W >> 1, H >> 1); halo(t.e2, t.e2b, t.e3, W >> 2, H >> 2); halo(t.e3, t.e3b, t.e4, W >> 3, H >> 3); halo(t.e4, t.e4b, t.e5, W >> 4, H >> 4); }
    pinta(mFi, null); R.info.reset(); }

  // ── Qué órgano hay en un punto de la pantalla ── (se lee aparte, sin detener la gráfica)
  let mapa = null, leyendo = false;
  async function lee() { if (leyendo || !rG) return; leyendo = true; const { width: w, height: h } = t.qui, rt = t.qui, b = new Uint8Array(w * h * 4); pinta(mQu, rt); try { await R.readRenderTargetPixelsAsync(rt, 0, 0, w, h, b); mapa = { b, w, h }; } catch { mapa = null; } leyendo = false; }
  const quien = (x, y) => { if (!mapa) return -1; const X = Math.floor(x / GRIS), Y = mapa.h - 1 - Math.floor(y / GRIS); let r = -1; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 2], [-2, 2], [2, -2], [-2, -2]]) { const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= mapa.w || b >= mapa.h) continue; r = mapa.b[(b * mapa.w + a) * 4] - 1; if (r >= 0) return r; } return -1; };

  const compila = async () => { const eg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), todos = new THREE.Scene(); for (const m of [mDia, mNoc, mOc, mDi, mEm, mBa, mFi, mQu]) todos.add(new THREE.Mesh(eg, m)); await Promise.all([prepara(esc, cam, null, false), prepara(todos, oc), prepara(lu.escena, cam, null, false)]); };
  return {
    R, cam, THREE, mide, graba, cuadro, lu, uFi, calidad, compila, entibia: () => prepara(esc, cam), lee, quien, fuerza: fPlanta, hab, util, habitaPon, radio(k) { uOc.uRad.value = k; }, cosmosPon, cambia, get modo() { return modo; }, get co() { return co; }, avanza(n, mano, mira) { av.n = n; av.mano = mano; av.mira = mira; }, expone(exp, mira) { av.exp = exp; av.mira = mira; }, get di() { return di; }, lente(x, y, r, b = 1) { uFi.uLente.value.set(x, y, r, b); uFi.uEspejo.value.set(...(ESPEJO[b] || ESPEJO[0])); }, borra(k, x, y) { borra.value = k; centro.value.set(x, y); }, escalon(k) { ed.value = k; }, claro: claro.value,
    get sucio() { return sucio; }, ensucia() { sucio = true; }, falta: (dia, noche) => (dia && !hayDia) || (noche && !hayNoche),
    brota(c, s) { uCrece.value = c; uTalla.value = s; }, hueco(k) { claroK.value = k; }, techo(k) { techo.value = k; com.uVista.value.set(W / D, H / D); }, cajon(si) { com.uCajon.value = +si; },
    raizEn(x, y) { const as = W / H; uFi.uRaizP.value.set(x, y); const l = uFi.uLejos.value = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => Math.hypot((a - x) * as, b - y))); uFi.uCerca.value = Math.hypot((Math.min(1, Math.max(0, x)) - x) * as, Math.min(1, Math.max(0, y)) - y) / l; }   // si la raíz queda fuera de cuadro, la noche arranca en la orilla y no se hace esperar,
  };
}
