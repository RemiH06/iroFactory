// ══════════════════════════════════════════════════════
// La sala del jarrón · lo que lo rodea, en la misma escena: el biombo plegado
// con el paisaje de paisaje.js, el piso que refleja, dos tibores, nubes en
// recorte, grullas en vuelo y el título, que queda entre el biombo y el jarrón.
// Los sombreados son simples (sin luces) y comparten los uniforms del esmalte,
// así que el frente de fuego del horneado también recorre la sala.
//   sala(THREE, { scene, U, material }) → { pon(biombo, recortes, textura),
//     titulo(el, camara), mueve(now, camera, { quieto, scroll, gira }) }
// ══════════════════════════════════════════════════════
import { ANCHO, ALTURA } from './paisaje.js';
import { ARCO, FRANJAS, catmull } from './perfil.js';
import { clamp, smooth } from '../../core/core.js';

const FONDO = -12, HOJA = 4; // dónde está el biombo y lo ancho de cada hoja

const COMUN = `
uniform sampler2D uTex; uniform float uFrente, uDe, uA, uCalor, uSala; varying vec2 vUv; varying vec3 vP;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float gNoche; vec3 gFuego;
void hornea(float alto){
  float d = uFrente - (vP.y / alto + (vn(vP.xy * 1.7) - .5) * .06); gNoche = mix(uDe, uA, smoothstep(-.01, .01, d));
  gFuego = uCalor * vec3(1., .42, .1) * (exp(-d * d / .0004) * .9 + step(0., d) * exp(-d * 12.) * .3);
}
// línea y aguada → color; fuerza baja lo que está lejos, brillo es la luz en el oro
vec3 tinta(vec2 k, float fuerza, float brillo, vec3 papel, vec3 laca){
  vec3 dia = mix(papel, vec3(.45, .575, .785), k.g * .72 * fuerza); dia = mix(dia, vec3(.205, .335, .62), k.r * .82 * fuerza);
  float o = clamp(max(k.r, k.g * k.g * .55), 0., 1.) * fuerza;
  return mix(dia, mix(laca, vec3(.80, .585, .25) * brillo, o), gNoche);
}`;
const VERT = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';

const BIOMBO = `${COMUN} attribute_stub
uniform float uCam;
void main(){
  hornea(${ALTURA.toFixed(1)});
  vec2 k = texture2D(uTex, vUv).rg; float u = fract((vP.x + 30.) / ${HOJA.toFixed(1)}), hoja = floor((vP.x + 30.) / ${HOJA.toFixed(1)}), lado = mod(hoja, 2.) * 2. - 1.;
  float canto = min(u, 1. - u) * ${HOJA.toFixed(1)}, luz = exp(-pow((vP.x - uCam * 1.7 - lado * 3.2) / 4.5, 2.));
  // de día, placas de porcelana con su junta; de noche, laca corrida
  vec2 q = vec2(u * 4., vP.y); vec2 j = min(fract(q), 1. - fract(q)); float junta = 1. - smoothstep(.008, .022, min(j.x, j.y));
  vec3 papel = vec3(.875, .908, .932) + (h21(floor(q) + hoja * 7.) - .5) * .014 - lado * .012; papel = mix(papel, papel * .945, junta) + luz * .035;
  vec3 c = tinta(k, mix(.68, .8, gNoche), .56 + .62 * luz, papel, vec3(.064, .056, .070) + luz * .03 - lado * .006);
  float marco = smoothstep(.05, .065, canto) * (1. - smoothstep(.085, .1, canto)), gozne = 1. - smoothstep(0., .035, canto);
  c = mix(c, mix(vec3(.36, .48, .72), vec3(.62, .45, .19) * (.7 + .5 * luz), gNoche), marco * .8); c = mix(c, c * .62, gozne);
  c *= mix(1., .84, exp(-vP.y * .9)); // se apoya en el piso
  gl_FragColor = vec4(c + gFuego, uSala);
}`.replace('attribute_stub', '');

const PISO = `${COMUN}
float raya(float d, float w){ float a = fwidth(d); return 1. - smoothstep(w, w + a * 1.5, abs(d)); }
void main(){
  hornea(10.); vec2 p = vP.xz; float r = length(p), a = atan(p.y, p.x), lejos = smoothstep(.02, .5, fwidth(p.y));
  // losetas con un rombo en cada esquina
  vec2 q = fract(p / 1.6) - .5, e = .5 - abs(q); float k = max(raya(e.x, .006), raya(e.y, .006)), rombo = 1. - smoothstep(.15, .15 + fwidth(e.x + e.y) * 1.5, e.x + e.y);
  k = max(k, rombo);
  // rosetón de pétalos bajo el jarrón
  float t = abs(fract(a / 6.28318 * 24.) - .5) * 2., pet = r - 3.05 - .62 * sqrt(max(0., 1. - t * t)), aro = max(max(raya(r - 2.05, .025), raya(r - 2.2, .012)), raya(r - 3.95, .03));
  float ros = max(aro, raya(pet, .02)); ros = max(ros, step(r, 3.05 + .4 * sqrt(max(0., 1. - t * t))) * step(2.35, r) * .55);
  k = mix(k * .6, ros, step(r, 3.98)); k = mix(k, .16, lejos);
  float luz = exp(-pow((p.x + 3.) / 7., 2.)) * smoothstep(-12., 2., p.y);
  vec3 c = tinta(vec2(k, 0.), .8, .55 + .4 * luz, vec3(.848, .884, .912) + luz * .035, vec3(.050, .044, .056) + luz * .02);
  c *= mix(.86, 1., smoothstep(-12.2, -9., p.y));
  float al = mix(.80, .60, gNoche); gl_FragColor = vec4(c + gFuego * .5, uSala * mix(1., al, step(-11.9, p.y)));
}`;

const RECORTE = `${COMUN} uniform vec4 uCaja; uniform float uFuerza;
void main(){ hornea(17.); vec3 t = texture2D(uTex, uCaja.xy + vUv * uCaja.zw).rgb; float s = max(t.b, t.r);
  vec3 c = tinta(t.rg, uFuerza, .95, vec3(.925, .945, .957), vec3(.105, .09, .095)); gl_FragColor = vec4(c + gFuego * .6, s * uSala); }`;
const TITULO = `${COMUN} uniform float uTit;
void main(){ hornea(17.); float s = texture2D(uTex, vUv).a; gl_FragColor = vec4(mix(vec3(.122, .263, .588), vec3(.862, .682, .345), gNoche) + gFuego, s * uTit * uSala); }`;

// x, y, z, ancho, cuál nube, deriva
const NUBES = [[-7.4, 3.0, -2.3, 4.6, 0, 0.5], [7.6, 3.5, -2.2, 4.2, 1, 0.6], [-10.5, 8.7, -7, 5.4, 1, 0.9], [9.6, 9.6, -7.5, 5.8, 0, 0.8], [3.9, 6.6, -5, 3.2, 1, 0.5], [-4.6, 6.2, -5.5, 3.6, 0, 0.6], [5.6, 1.5, -6, 4.2, 0, 0.7], [-6.4, 1.2, -6.5, 4.4, 1, 0.6], [13.5, 5.4, -8, 5, 1, 1], [-14, 5.2, -8, 5, 0, 1]];
// retraso (0 a 1), altura, z, tamaño
const GRULLAS = [[0, 9.0, -6.5, 1], [0.045, 9.7, -7.2, 0.86], [0.06, 8.3, -6.9, 0.9], [0.5, 6.3, -4.4, 0.95], [0.545, 6.9, -5, 0.82]];

export function sala(THREE, { scene, U, material }) {
  const propios = { uSala: { value: 0 }, uTit: { value: 1 }, uCam: { value: 0 } }, tBiombo = { value: null }, tRec = { value: null };
  const mat = (fragmentShader, tex, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uFrente: U.uFrente, uDe: U.uDe, uA: U.uA, uCalor: U.uCalor, ...propios, uTex: tex, ...extra } });
  const pon = (geo, m, orden, donde = scene) => { const o = new THREE.Mesh(geo, m); o.renderOrder = orden; donde.add(o); return o; };

  // biombo: quince hojas en zigzag; las orillas repiten el paisaje en espejo
  const g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= 15; i++) { const x = -30 + i * HOJA; for (const y of [0, ALTURA]) { pos.push(x, y, FONDO + (i % 2 ? 0.75 : 0)); uv.push((x + ANCHO / 2) / ANCHO, 1 - y / ALTURA); } if (i < 15) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  pon(g, mat(BIOMBO, tBiombo), -3);
  const piso = pon(new THREE.PlaneGeometry(64, 26), mat(PISO, tBiombo), -2); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1.05);

  // tibores: otro perfil, con el mismo esmalte y una parte del dibujo del jarrón
  const de = id => FRANJAS.find(f => f.id === id), torno = (p, v0, v1) => { const geo = new THREE.LatheGeometry(catmull(p, 7).map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), 96), a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, v1 + (v0 - v1) * a.getY(i)); return geo; };
  const hombro = de('hombro'), mar = de('mar'), anillo = de('anillo'), esmalte = material(true, null, true);
  const cuerpo = torno([[0.66, 0.3], [0.68, 0.42], [0.82, 0.9], [1.08, 1.7], [1.16, 2.2], [1.0, 2.68], [0.64, 2.92], [0.6, 3.02]], hombro.s0 / ARCO, (mar.s0 + mar.h) / ARCO), tapa = torno([[0.7, 2.98], [0.72, 3.12], [0.62, 3.34], [0.3, 3.5], [0.1, 3.56], [0.13, 3.68], [0.09, 3.8], [0, 3.83]], anillo.s0 / ARCO, (hombro.s0 + hombro.h * 0.35) / ARCO);
  const base = new THREE.LatheGeometry([[0.86, 0], [0.9, 0.05], [0.76, 0.12], [0.8, 0.24], [0.84, 0.3], [0, 0.3]].map(p => new THREE.Vector2(...p)), 64), palo = new THREE.MeshStandardMaterial({ color: '#3a1d16', roughness: 0.38 });
  const tibores = new THREE.Group(); for (const [x, giro] of [[-4.7, 0.6], [4.7, 2.2]]) { const t = new THREE.Group(); t.position.set(x, 0, -2.6); t.rotation.y = giro; t.add(new THREE.Mesh(cuerpo, esmalte), new THREE.Mesh(tapa, esmalte), new THREE.Mesh(base, palo)); tibores.add(t); }
  scene.add(tibores);

  // recortes
  const plano = new THREE.PlaneGeometry(1, 1), caja = (x, y, w, h) => ({ uCaja: { value: new THREE.Vector4(x, y + h, w, -h) } }), F = (x, y, w, h, fuerza) => mat(RECORTE, tRec, { ...caja(x, y, w, h), uFuerza: { value: fuerza } });
  const nubes = NUBES.map(([x, y, z, w, i, v], n) => { const o = pon(plano, F(i / 2, 0.125, 0.5, 0.25, z < -6 ? 0.5 : 0.72), 0); o.scale.set(w, w / 2, 1); o.position.set(x, y, z); return { o, x, v, n }; });
  const alaG = new THREE.PlaneGeometry(1, 1); alaG.translate(0, 0.47, 0); // gira desde el hombro
  const mCuerpo = F(0, 0.5, 0.5, 0.5, 0.95), mAla = F(0.5, 0.5, 0.5, 0.5, 0.95), mLejos = F(0.5, 0.5, 0.5, 0.5, 0.55);
  const grullas = GRULLAS.map(([t, y, z, s], n) => {
    const G = new THREE.Group(); G.scale.setScalar(s); scene.add(G);
    const lejos = pon(alaG, mLejos, 0, G), c = pon(plano, mCuerpo, 0, G), cerca = pon(alaG, mAla, 0, G); c.scale.set(2.3, 2.3, 1); lejos.position.set(0.16, 0.06, -0.02); cerca.position.set(0.02, 0.06, 0.02); return { G, lejos, cerca, t, y, z, n };
  });
  const mTit = pon(plano, mat(TITULO, { value: null }), 0); let desde = 0; // desde el principio, para que se compile con los demás

  return {
    tibores,
    pon(biombo, recortes, textura) {
      tBiombo.value = textura(biombo, { format: THREE.RGFormat, wrapS: THREE.MirroredRepeatWrapping }); tRec.value = textura(recortes, {}); desde = 0;
    },
    get lista() { return !!tBiombo.value; },
    // El título del documento, llevado a la escena en el mismo lugar y tamaño
    async titulo(el, cam) {
      const letra = getComputedStyle(el), px = parseFloat(letra.fontSize), r = document.createRange(); await document.fonts.load(`400 100px ${letra.fontFamily}`, el.textContent); r.selectNodeContents(el); const b = r.getBoundingClientRect();
      const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 768 }), x = c.getContext('2d'), k = 1960 / b.width; x.font = `400 ${px * k}px ${letra.fontFamily}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
      const m = x.measureText(el.textContent), alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; x.fillText(el.textContent, 1024, 384 + alto / 2 - m.fontBoundingBoxDescent);
      const punto = (sx, sy) => { const v = new THREE.Vector3(sx / innerWidth * 2 - 1, 1 - sy / innerHeight * 2, 0.5).unproject(cam).sub(cam.position); return v.multiplyScalar((-3.2 - cam.position.z) / v.z).add(cam.position); };
      const y = b.top + b.height / 2, i = punto(b.left, y), d = punto(b.right, y), w = (d.x - i.x) * 2048 / 1960;
      mTit.material.uniforms.uTex.value?.dispose(); mTit.material.uniforms.uTex.value = new THREE.CanvasTexture(c); mTit.material.uniforms.uTex.value.anisotropy = 4;
      mTit.scale.set(w, w * 768 / 2048, 1); mTit.position.set((i.x + d.x) / 2, (i.y + d.y) / 2, -3.2);
    },
    mueve(now, camera, { quieto, scroll }) {
      if (!tBiombo.value) return;
      if (!desde) desde = now; propios.uSala.value = quieto ? 1 : smooth(0, 1500, now - desde); propios.uCam.value = camera.position.x; propios.uTit.value = 1 - smooth(0.05, 0.6, scroll);
      const s = quieto ? 0 : now / 1000;
      for (const { o, x, v, n } of nubes) o.position.x = x + Math.sin(s * 0.07 * v + n * 1.7) * 1.3 * v;
      for (const q of grullas) {
        const t = quieto ? 0.3 + q.n * 0.09 : (s / 64 + q.t + 0.18) % 1, aleteo = Math.sin(s * 3.1 + q.n * 1.3), planea = smooth(-0.2, 0.5, Math.sin(s * 0.43 + q.n)), a = quieto ? 0.8 : 0.28 + 0.62 * (aleteo * planea + (1 - planea) * 0.55);
        q.G.position.set(-19 + 38 * t, q.y + Math.sin(t * 9 + q.n) * 0.5 - aleteo * 0.06 * planea, q.z); q.G.rotation.z = Math.cos(t * 9 + q.n) * 0.09;
        q.cerca.scale.set(1.55, 1.75 * (Math.abs(a) < 0.04 ? 0.04 : a), 1); q.lejos.scale.set(1.4, 1.6 * clamp(a + 0.12, 0.05, 1), 1);
      }
    }
  };
}
