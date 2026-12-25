// ══════════════════════════════════════════════════════
// La sala del jarrón · lo que lo rodea, en la misma escena: el biombo plegado
// con el paisaje de paisaje.js, el piso que refleja, dos tibores, bancos de
// niebla, grullas en vuelo (grullas.js) y el título, que queda entre el biombo y el jarrón.
// Los sombreados son simples (sin luces) y comparten los uniforms del esmalte,
// así que el frente de fuego del horneado también recorre la sala.
//   sala(THREE, { scene, U, material }) → { pon(biombo, recortes, textura),
//     titulo(el, camara), mueve(now, camera, { quieto, scroll, gira }) }
// ══════════════════════════════════════════════════════
import { ALTURA, ANCHO, ARCO, FRANJAS, catmull } from './perfil.js';
import { grullas } from './grullas.js';
import { smooth } from '../../core/core.js';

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
  // de día, seda clara con su trama; de noche, laca corrida
  float seda = (vn(vec2(vP.x * 60., vP.y * 3.)) + vn(vec2(vP.x * 3., vP.y * 60.)) - 1.) * .012 + (vn(vP.xy * .35) - .5) * .02;
  vec3 papel = vec3(.878, .908, .928) + seda - lado * .012 + luz * .035;
  vec3 c = tinta(k, mix(.74, .86, gNoche), .56 + .62 * luz, papel, vec3(.064, .056, .070) + luz * .03 - lado * .006);
  // la luna: de día es papel en blanco; de noche, oro pálido que la niebla se come por abajo
  vec2 l = vP.xy - vec2(4.1, 10.3); float r = length(l), luna = (1. - smoothstep(1.70, 1.76, r)) * (.72 + .28 * vn(l * 1.6 + 4.)) * smoothstep(-1.7, .3, l.y);
  c = mix(c, vec3(.80, .64, .36), luna * .62 * gNoche) + vec3(.30, .20, .08) * exp(-max(0., r - 1.7) * 1.1) * step(1.7, r) * .34 * gNoche;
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

// Banco de niebla: papel que se corre despacio, con dos capas de ruido que se deforman
const NIEBLA = `${COMUN} uniform float uT, uSemilla, uCarga;
float fb(vec2 p){ return vn(p) * .5 + vn(p * 2.1 + 7.) * .28 + vn(p * 4.3 + 3.) * .15 + vn(p * 8.7) * .07; }
void main(){ hornea(17.); vec2 p = vec2(vP.x * .17 + uSemilla - uT * .018, vP.y * .55 + uSemilla), q = vec2(fb(p + uT * .012), fb(p + 5.2 - uT * .009));
  float a = smoothstep(.40, .80, fb(p + q * 1.5)), o = smoothstep(0., .42, vUv.y) * smoothstep(1., .45, vUv.y) * smoothstep(0., .18, vUv.x) * smoothstep(1., .82, vUv.x);
  gl_FragColor = vec4(mix(vec3(.893, .921, .940), vec3(.125, .108, .112), gNoche) + gFuego * .4, a * o * uCarga * mix(1., .7, gNoche) * uSala); }`;
const TITULO = `${COMUN} uniform float uTit;
void main(){ hornea(17.); float s = texture2D(uTex, vUv).a; gl_FragColor = vec4(mix(vec3(.122, .263, .588), vec3(.862, .682, .345), gNoche) + gFuego, s * uTit * uSala); }`;

// y, z, ancho, alto, carga: de la más lejana a la más cercana
const BANCOS = [[4.6, -11, 46, 4.6, 0.85], [7.6, -9.4, 44, 3.4, 0.5], [2.5, -7, 40, 3.6, 0.7]];

export function sala(THREE, { scene, U, material }) {
  const propios = { uSala: { value: 0 }, uTit: { value: 1 }, uCam: { value: 0 } }, tBiombo = { value: null }, tRec = { value: null };
  const mat = (fragmentShader, tex, extra = {}, vertexShader = VERT) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uFrente: U.uFrente, uDe: U.uDe, uA: U.uA, uCalor: U.uCalor, ...propios, uTex: tex, ...extra } });
  const pon = (geo, m, orden, donde = scene) => { const o = new THREE.Mesh(geo, m); o.renderOrder = orden; donde.add(o); return o; };

  // biombo: quince hojas en zigzag; las orillas repiten el paisaje en espejo
  const g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= 15; i++) { const x = -30 + i * HOJA; for (const y of [0, ALTURA]) { pos.push(x, y, FONDO + (i % 2 ? 0.75 : 0)); uv.push((x + ANCHO / 2) / ANCHO, 1 - y / ALTURA); } if (i < 15) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  pon(g, mat(BIOMBO, tBiombo), -3);
  const piso = pon(new THREE.PlaneGeometry(64, 60), mat(PISO, tBiombo), -2); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 18.05);

  // tibores: otro perfil, con el mismo esmalte y una parte del dibujo del jarrón
  const de = id => FRANJAS.find(f => f.id === id), torno = (p, v0, v1) => { const geo = new THREE.LatheGeometry(catmull(p, 7).map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), 96), a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, v1 + (v0 - v1) * a.getY(i)); return geo; };
  const hombro = de('hombro'), mar = de('mar'), anillo = de('anillo'), esmalte = material(true, null, true);
  const cuerpo = torno([[0.66, 0.3], [0.68, 0.42], [0.82, 0.9], [1.08, 1.7], [1.16, 2.2], [1.0, 2.68], [0.64, 2.92], [0.6, 3.02]], hombro.s0 / ARCO, (mar.s0 + mar.h) / ARCO), tapa = torno([[0.7, 2.98], [0.72, 3.12], [0.62, 3.34], [0.3, 3.5], [0.1, 3.56], [0.13, 3.68], [0.09, 3.8], [0, 3.83]], anillo.s0 / ARCO, (hombro.s0 + hombro.h * 0.35) / ARCO);
  const base = new THREE.LatheGeometry([[0.86, 0], [0.9, 0.05], [0.76, 0.12], [0.8, 0.24], [0.84, 0.3], [0, 0.3]].map(p => new THREE.Vector2(...p)), 64), palo = new THREE.MeshStandardMaterial({ color: '#3a1d16', roughness: 0.38 });
  const tibores = new THREE.Group(); for (const [x, giro] of [[-4.7, 0.6], [4.7, 2.2]]) { const t = new THREE.Group(); t.position.set(x, 0, -2.6); t.rotation.y = giro; t.add(new THREE.Mesh(cuerpo, esmalte), new THREE.Mesh(tapa, esmalte), new THREE.Mesh(base, palo)); tibores.add(t); }
  scene.add(tibores);

  const plano = new THREE.PlaneGeometry(1, 1), uT = { value: 0 };
  BANCOS.forEach(([y, z, w, h, carga], i) => { const o = pon(plano, mat(NIEBLA, tRec, { uT, uSemilla: { value: i * 13.7 }, uCarga: { value: carga } }), -1.5 + i * 0.1); o.scale.set(w, h, 1); o.position.set(0, y, z); });
  const aves = grullas(THREE, { scene, comun: COMUN, mat: (frag, extra, vert) => mat(frag, tRec, extra, vert) });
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
      const s = quieto ? 0 : now / 1000; uT.value = s; aves.mueve(s, quieto);
    }
  };
}
