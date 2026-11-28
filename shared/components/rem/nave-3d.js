// rem · la nave nocturna: bosque, catedral y nave en Three.js, recorrida con el scroll.
//
// Dos mundos: afuera (bosque, la catedral de Colonia, luna y murciélagos) y
// adentro (la nave, con un proun en cada vitral bajo y el ábside al fondo). La
// página trae una sección por estación ([data-station]); cada estación es una
// pose de cámara y el scroll interpola entre la de su sección y la siguiente.
// Entre afuera y adentro, el portal: la imagen funde a negro y cambia de mundo.
//
// mount({ canvas, sections, obras, base, reduced }) → { setMode, goTo, dispose }
// Modelos de Sketchfab (CC BY y CC0): ver assets/data/rem/creditos.json.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

// La geometría comprimida se descomprime en Workers, no en el hilo de la página.
MeshoptDecoder.useWorkers?.(Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) >> 1)));

const FLOOR = -15.15;           // piso de la nave
const EYE = FLOOR + 1.75;       // altura de los ojos adentro
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Ventanas bajas de la nave (medidas en el modelo): centro, ancho, alto y hacia
// dónde mira el vidrio. Orden de recorrido: tramo por tramo, izquierda y derecha;
// luego las tres del ábside, la del centro al último.
const BAYS = [-20.84, -13.9, -6.96, -0.01];
const WINDOWS = [
  ...BAYS.flatMap(x => [
    { c: V(x, -12.73, -11.07), w: 4.02, h: 7.35, n: V(0, 0, 1) },
    { c: V(x, -12.73, 11.08), w: 4.02, h: 7.35, n: V(0, 0, -1) },
  ]),
  { c: V(8.33, -11.65, -8.41), w: 3.41, h: 5.28, n: V(-0.5, 0, 0.866) },
  { c: V(8.34, -11.57, 8.45), w: 3.41, h: 5.28, n: V(-0.5, 0, -0.866) },
  { c: V(13.2, -11.6, 0.02), w: 3.41, h: 5.28, n: V(-1, 0, 0) },        // al centro, detrás del altar
];

// Poses de cámara por estación. world: 'ext' (bosque) o 'int' (nave).
const CATHEDRAL_SCALE = 70;     // la catedral mide ~0.82 de alto en el modelo: ~57 m
const PORTAL = V(-0.7, 0, 0.34 * CATHEDRAL_SCALE);
export function poses() {
  const p = {
    hero: { world: 'ext', pos: V(-2, 2.5, PORTAL.z + 78), look: V(-1, 30, 0) },
    sendero: { world: 'ext', pos: V(-3, 3.2, PORTAL.z + 44), look: V(-0.7, 14, PORTAL.z) },
    portal: { world: 'ext', pos: V(-0.7, 2.6, PORTAL.z + 7), look: V(-0.7, 6, PORTAL.z - 4) },
    nartex: { world: 'int', pos: V(-23, EYE + 0.4, 0), look: V(6, -11, 0) },
    crucero: { world: 'int', pos: V(2.2, EYE, 0), look: V(3.2, 4.5, 0.2) },
    abside: { world: 'int', pos: V(-5, FLOOR + 0.9, 0), look: V(7, -9.5, 0) },
    ficha: { world: 'int', pos: V(1.4, EYE + 0.6, 2.4), look: V(-16, -11, -1.5) },
    proceso: { world: 'int', pos: V(3.6, EYE, 0.4), look: V(8.6, -1.5, 0) },
    salon: { world: 'int', pos: V(-1.5, EYE, 8.4), look: V(-22, EYE - 0.4, 8.9) },
    encargos: { world: 'int', pos: V(-21, EYE, -8.4), look: V(-2, EYE - 0.6, -8.9) },
    grimorio: { world: 'int', pos: V(0.9, FLOOR + 2.05, 0.8), look: V(2.6, FLOOR + 1.05, 0) },
    certificado: { world: 'int', pos: V(3.3, FLOOR + 1.75, -1.7), look: V(6.1, -13.5, 0.2) },
    sacristia: { world: 'int', pos: V(-6, EYE, 0.5), look: V(-12, 1.5, 5.9) },
    lapidas: { world: 'int', pos: V(-2.6, FLOOR + 2.5, 0), look: V(0.1, FLOOR, 0) },
  };
  WINDOWS.forEach((w, i) => {
    const back = w.n.clone().multiplyScalar(i < 8 ? 7.2 : 4.6);
    // La tarjeta va a un lado (derecha en las pares): la mirada se corre hacia
    // ese lado para que el vitral quede del otro y no lo tape.
    const right = w.n.clone().negate().cross(V(0, 1, 0)).normalize();
    const look = w.c.clone().setY(w.c.y + 0.4).addScaledVector(right, (i % 2 ? -1 : 1) * (i < 8 ? 0.8 : 1.6));
    p[`obra-${i}`] = { world: 'int', pos: w.c.clone().add(back).setY(EYE), look };
  });
  return p;
}

// Luz de cada modo. Nada llega a negro ni a blanco puros.
const MODES = {
  noche: {
    sky: 0x2c2830, fog: 0x2c2830, fogD: 0.0062, ground: 0x0e0c0e, cathedral: 0x1e1c22,
    moon: 0xc8d2ec, moonI: 1.1, hemi: [0x2a3150, 0x0e0d12, 0.55], glass: 0.42, nave: 0.32, candles: 1,
  },
  alba: {
    sky: 0xd9c9b8, fog: 0xcdbdac, fogD: 0.0062, ground: 0x4a4436, cathedral: 0xe0cdb8,
    moon: 0xffe2b8, moonI: 2.4, hemi: [0xf1e2cf, 0x3a3226, 1.25], glass: 1.15, nave: 1, candles: 0.35,
  },
};

export async function mount({ canvas, sections, obras, lapidas = [], base = '..', reduced = false, mode = 'noche', onReady }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { canvas.remove(); return null; }
  let pr = Math.min(devicePixelRatio, 2), acc = 0, nAcc = 0;   // densidad de pixeles (ver adapt)
  renderer.setPixelRatio(pr);
  // Duotono: la escena se dibuja en una textura y un pase final lleva cada pixel,
  // según su luz, por negro, rojo hondo, rojo y hueso (como la portada de
  // referencia). Todo oscila entre esos dos polos, salvo las obras: sus vitrales
  // escriben alfa 0 y el pase los deja con su color.
  const rt = new THREE.WebGLRenderTarget(1, 1, { samples: devicePixelRatio > 1.25 ? 0 : 4, type: THREE.HalfFloatType });
  const grade = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { src: { value: rt.texture }, exposure: { value: 1 }, stops: { value: [] }, at: { value: [0, .34, .62, .86, 1] }, grain: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D src; uniform float exposure, grain; uniform vec3 stops[5]; uniform float at[5]; varying vec2 u;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
      void main(){
        vec4 t = texture2D(src, u);
        vec3 c = aces(t.rgb * exposure);
        float l = pow(dot(c, vec3(.2126, .7152, .0722)), 1. / 2.2);
        l += (fract(sin(dot(u * 913.7 + grain, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .025;   // grano de papel
        vec3 o = stops[0];
        for (int i = 1; i < 5; i++) o = mix(o, stops[i], smoothstep(at[i - 1], at[i], l));
        // Los vitrales de las obras (alfa 0) conservan su color: solo tono y sRGB.
        gl_FragColor = vec4(mix(pow(c, vec3(1. / 2.2)), o, t.a), 1.);
      }`,
  });
  const gradeScene = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), grade);
  gradeScene.frustumCulled = false;
  const gradeCam = new THREE.Camera();
  const GRADE = {
    noche: [0x0b0708, 0x2a0a10, 0x8e0f1e, 0xe0283f, 0xf1d9d6],
    alba: [0x1a0a0d, 0x5a0a16, 0xa8122a, 0xdc9a9e, 0xf2ebe8],
  };
  const draw = scene => {
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); grade.uniforms.exposure.value = scene === int ? 1.9 : 1.1;
    renderer.render(gradeScene, gradeCam);
  };

  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 900);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const load = name => loader.loadAsync(`${base}/assets/models/rem/${name}.glb`);
  const texLoader = new THREE.TextureLoader();
  const disposables = [];

  // ── Afuera ──
  const ext = new THREE.Scene();
  ext.fog = new THREE.FogExp2(0, 0.01);
  const extHemi = new THREE.HemisphereLight(0, 0, 1); ext.add(extHemi);
  const moonLight = new THREE.DirectionalLight(0xffffff, 1); moonLight.position.set(-60, 120, -160); ext.add(moonLight);
  const groundMat = new THREE.MeshStandardMaterial({ roughness: 1 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64).rotateX(-Math.PI / 2), groundMat);
  ext.add(ground);
  // Sendero al portal: una franja un poco más clara.
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x2b2a2c, roughness: 1 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 140).rotateX(-Math.PI / 2), pathMat);
  path.position.set(PORTAL.x, 0.02, PORTAL.z + 70); ext.add(path);
  // Luna: disco con halo, detrás de las torres.
  const moon = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshBasicMaterial({ color: 0xe6ebf5, fog: false }));
  // Detrás de las torres, vista desde la portada.
  moon.position.set(34, 128, -190); ext.add(moon);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(48, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { c: { value: new THREE.Color(0xb8c4e8) }, a: { value: 0.35 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 c; uniform float a; varying vec2 u; void main(){ float d = length(u - .5) * 2.; gl_FragColor = vec4(c, a * pow(max(0., 1. - d), 2.2)); }',
  }));
  halo.position.copy(moon.position).add(V(0, 0, -1)); ext.add(halo);
  // Cielo de tormenta: domo con nubes de ruido fractal que corren despacio y se
  // iluminan alrededor de la luna. Va en grises: el duotono lo pinta.
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { time: { value: 0 }, moonDir: { value: new THREE.Vector3() }, base: { value: new THREE.Color() }, cloud: { value: 0.55 }, still: { value: reduced ? 1 : 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      uniform float time, cloud, still; uniform vec3 moonDir, base; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * n(p); p *= 2.03; a *= .5; } return v; }
      float fbm3(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++) { v += a * n(p); p *= 2.03; a *= .5; } return v; }
      void main(){
        vec3 dir = normalize(d);
        float up = clamp(dir.y, 0., 1.);
        vec2 q = dir.xz / (dir.y + .25) * 1.6 + vec2(time * .012 * (1. - still), 0.);
        float c = fbm(q + fbm3(q * .6 + time * .004 * (1. - still)) * 1.4);
        float m = max(dot(dir, normalize(moonDir)), 0.);
        float glow = pow(m, 24.) * .9 + pow(m, 5.) * .35;
        vec3 col = base * (.55 + .45 * (1. - up));                       // más claro hacia el horizonte
        col += vec3(smoothstep(.45, .85, c)) * cloud * (.35 + glow * 1.6); // nubes, encendidas por la luna
        col += glow * .5;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 24), skyMat);
  ext.add(sky);

  // Estrellas.
  const starGeo = new THREE.BufferGeometry(), starPos = [];
  for (let i = 0; i < 1400; i++) {
    const a = Math.random() * Math.PI * 2, e = 0.08 + Math.random() * 1.3, r = 380;
    starPos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcdd6ee, size: 1.1, sizeAttenuation: false, fog: false, transparent: true }));
  ext.add(stars);

  // ── Adentro ──
  const int = new THREE.Scene();
  int.fog = new THREE.Fog(0x07080c, 18, 70);
  const intHemi = new THREE.HemisphereLight(0, 0, 1); int.add(intHemi);
  const intMoon = new THREE.DirectionalLight(0x9fb0e0, 0.6); intMoon.position.set(-10, 30, 25); int.add(intMoon);
  const candleLights = [];
  const addCandle = (x, y, z, i = 6, d = 9) => { const l = new THREE.PointLight(0xffa860, i, d, 1.6); l.position.set(x, y, z); int.add(l); candleLights.push({ l, base: i, seed: Math.random() * 100 }); };

  // ── Ecolocalización: hasta tres pulsos a la vez. Todos los materiales (menos
  // los vitrales de las obras y los shaders propios) leen los mismos uniforms:
  // una esfera que crece desde el punto del clic y enciende lo que toca su borde.
  const PULSES = 3;
  const pulseU = {
    pulses: { value: Array.from({ length: PULSES }, () => new THREE.Vector4(0, 0, 0, -1)) },
    pulseA: { value: new Float32Array(PULSES) },
    pulseW: { value: 1 },
    pulseC: { value: new THREE.Color(0xffd6cf) },
  };
  const pulseState = Array.from({ length: PULSES }, () => ({ r: -1, max: 1, speed: 1, life: 0 }));
  let nextPulse = 0;
  function echoable(mat) {
    if (!mat || mat.isShaderMaterial || mat.userData.noPulse || mat.userData.echo) return;
    mat.userData.echo = true;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev?.call(mat, sh, r);
      Object.assign(sh.uniforms, pulseU);
      sh.vertexShader = 'varying vec3 vPulseW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vPulseW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = `varying vec3 vPulseW; uniform vec4 pulses[${PULSES}]; uniform float pulseA[${PULSES}]; uniform float pulseW; uniform vec3 pulseC;\n`
        + sh.fragmentShader.replace(/}\s*$/, `  float ring = 0.;
  for (int i = 0; i < ${PULSES}; i++) {
    if (pulses[i].w < 0.) continue;
    float d = distance(vPulseW, pulses[i].xyz) - pulses[i].w;
    ring += pulseA[i] * (exp(-d * d / (pulseW * pulseW)) + .14 * (1. - smoothstep(-pulseW * 6., 0., d)) * step(d, 0.));
  }
  gl_FragColor.rgb += pulseC * ring;
}`);
    };
    mat.customProgramCacheKey = () => 'echo' + (prev ? '+' + prev.toString().length : '');
  }
  const echoScene = scene => scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(echoable); });

  const glassMats = [];
  let cathedralMat = null, naveMats = [];
  const bats = [];
  let mixerList = [];

  // ── Cámara y scroll ──
  const P = poses();
  const stationOf = el => P[el.dataset.station];
  let world = 'ext', fade = 0;
  const cur = { pos: P.hero.pos.clone(), look: P.hero.look.clone() };
  const target = { pos: cur.pos.clone(), look: cur.look.clone(), world: 'ext', fade: 0 };
  const fadeEl = document.createElement('div');
  fadeEl.className = 'rem-fade';
  canvas.after(fadeEl);

  function computeTarget() {
    const mid = scrollY + innerHeight * 0.5;
    const tops = sections.map(s => s.offsetTop + s.offsetHeight * 0.5);
    let k = 0;
    while (k < tops.length - 1 && mid > tops[k + 1]) k++;
    const a = stationOf(sections[k]), b = stationOf(sections[Math.min(k + 1, sections.length - 1)]);
    let t = k + 1 < tops.length ? (mid - tops[k]) / (tops[k + 1] - tops[k]) : 0;
    t = Math.min(1, Math.max(0, t));
    const e = t * t * (3 - 2 * t);
    if (a.world !== b.world) {
      // El portal: la primera mitad sigue afuera, la segunda ya es adentro; en medio, negro.
      target.fade = 1 - Math.abs(e - 0.5) * 2;
      const [from, to] = e < 0.5 ? [a, { pos: a.pos.clone().lerp(a.look, 0.35), look: a.look }] : [{ pos: b.pos.clone().lerp(b.look, -0.08), look: b.look }, b];
      const u = e < 0.5 ? e * 2 : (e - 0.5) * 2;
      target.world = e < 0.5 ? a.world : b.world;
      target.pos.lerpVectors(from.pos, to.pos, u); target.look.lerpVectors(from.look, to.look, u);
    } else {
      target.fade = 0; target.world = a.world;
      target.pos.lerpVectors(a.pos, b.pos, e); target.look.lerpVectors(a.look, b.look, e);
    }
  }

  let currentMode = mode;

  // Carga: afuera primero (es lo que se ve al llegar), adentro después.
  const [cat, oldTree, oaks, graveCross, bat] = await Promise.all(['catedral-colonia', 'arbol-viejo', 'robles', 'cruz-cementerio', 'murcielago'].map(load));

  const cathedral = cat.scene;
  cathedral.scale.setScalar(CATHEDRAL_SCALE);
  cathedral.traverse(m => { if (m.isMesh) { cathedralMat = m.material; m.material.fog = true; } });
  ext.add(cathedral);

  // Afuera todo es silueta (noche y duotono): árboles, cruces y murciélagos
  // comparten un material simple por tipo, sin texturas. Así se compilan unos
  // cuantos programas en vez de treinta y no se suben veinte texturas de 1024.
  // Las ramas finas son planos con textura recortada: esas conservan su textura
  // solo para el recorte (alphaTest, sin mezcla), teñida del mismo color.
  const cutouts = new Map();
  const plain = (scene, mat) => scene.traverse(m => {
    if (!m.isMesh) return;
    const old = [].concat(m.material)[0];
    if (old.map && (old.alphaTest > 0 || old.transparent)) {
      if (!cutouts.has(old.uuid)) cutouts.set(old.uuid, new THREE.MeshLambertMaterial({ color: mat.color, map: old.map, alphaTest: Math.max(old.alphaTest, 0.35), side: THREE.DoubleSide }));
      m.material = cutouts.get(old.uuid);
      return;
    }
    [].concat(m.material).forEach(x => { x.map?.dispose(); x.dispose(); });
    m.material = mat;
  });
  const bark = new THREE.MeshLambertMaterial({ color: 0x2a2423 }), stone = new THREE.MeshLambertMaterial({ color: 0x55504f }), batSkin = new THREE.MeshLambertMaterial({ color: 0x1c1517 });
  plain(oldTree.scene, bark); plain(oaks.scene, bark); plain(graveCross.scene, stone); plain(bat.scene, batSkin);

  // Bosque: árboles secos alrededor, sin tapar el sendero ni la fachada.
  const rnd = mulberry(11);
  const treeTemplates = [];
  oldTree.scene.updateMatrixWorld(true);
  treeTemplates.push(normalize(oldTree.scene, 9));
  oaks.scene.updateMatrixWorld(true);
  // El modelo trae tres robles: cada malla, con su transformación del mundo, es un árbol aparte.
  oaks.scene.traverse(o => { if (o.isMesh) { const g = new THREE.Group(), c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); g.add(c); treeTemplates.push(normalize(g, 11)); } });
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, r = 34 + rnd() * 120;
    const x = Math.cos(a) * r, z = Math.sin(a) * r + 10;
    if (Math.abs(x - PORTAL.x) < 12 && z > PORTAL.z - 4) continue;      // el sendero
    if (Math.abs(x) < 26 && z > -40 && z < PORTAL.z + 6) continue;       // la catedral
    const t = treeTemplates[i % treeTemplates.length].clone();
    t.position.set(x, 0, z); t.rotation.y = rnd() * Math.PI * 2; t.scale.multiplyScalar(0.75 + rnd() * 0.7);
    ext.add(t);
  }
  // Cementerio junto al sendero.
  const crossT = normalize(graveCross.scene, 1.9);
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1, c = crossT.clone();
    c.position.set(PORTAL.x + side * (5.5 + rnd() * 6), 0, PORTAL.z + 12 + i * 4.2 + rnd() * 2);
    c.rotation.y = (rnd() - 0.5) * 0.7 + (side > 0 ? -Math.PI / 2 : Math.PI / 2); ext.add(c);
  }
  // Colonia de murciélagos que sale de las torres.
  const batClip = bat.animations[0];
  const batT = normalize(bat.scene, 0.9, null, false);   // sin clone(): rompería el esqueleto
  for (let i = 0; i < (reduced ? 0 : 26); i++) {
    const b = cloneSkinned(batT);
    const mixer = new THREE.AnimationMixer(b);
    if (batClip) { const act = mixer.clipAction(batClip); act.time = rnd() * batClip.duration; act.timeScale = 1.4 + rnd() * 0.8; act.play(); }
    mixerList.push(mixer);
    bats.push({ o: b, r: 10 + rnd() * 26, h: 46 + rnd() * 30, s: (0.25 + rnd() * 0.35) * (rnd() < 0.5 ? -1 : 1), p: rnd() * 6.28, wob: rnd() * 6.28 });
    ext.add(b);
  }

  echoScene(ext);
  applyMode(mode);
  resize();
  await warm(ext);
  renderNow();
  canvas.classList.add('is-ready');
  onReady?.('ext');

  // Adentro, después: cuando el navegador queda libre (pasadas las raíces) o en
  // cuanto alguien baja hacia el portal, lo que pase primero. Mientras no esté,
  // el negro del portal espera.
  let intLoaded = false, intStarted = null;
  const loadInterior = () => (intStarted ??= buildInterior());
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const intTimer = setTimeout(() => idle(loadInterior, { timeout: 3000 }), reduced ? 600 : 4200);
  const portalEl = sections.find(s => s.dataset.station === 'portal');
  const nearPortal = () => { if (portalEl && scrollY + innerHeight * 2.2 > portalEl.offsetTop) { removeEventListener('scroll', nearPortal); loadInterior(); } };
  addEventListener('scroll', nearPortal, { passive: true });
  nearPortal();

  // Compila los shaders en paralelo (KHR_parallel_shader_compile) y sube las
  // texturas una por cuadro, para que nada de eso caiga en un solo cuadro largo.
  // Un material a la vez, con un cuadro de respiro entre cada uno: ningún paso
  // bloquea la página más de unas decenas de milisegundos.
  async function warm(scene) {
    const byMat = new Map();
    scene.traverse(o => { if ((o.isMesh || o.isPoints) && o.material && !byMat.has([].concat(o.material)[0].uuid)) byMat.set([].concat(o.material)[0].uuid, o); });
    // compileAsync con un objeto suelto a veces no resuelve: cada uno tiene un tope
    // de 300 ms y lo que falte se compila al dibujar.
    for (const o of byMat.values()) { await Promise.race([renderer.compileAsync(o, camera, scene).catch(() => {}), cap(300)]); await nextFrame(); }
      const maps = new Set();
    scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'].forEach(k => m[k] && maps.add(m[k]))); });
    for (const t of maps) { renderer.initTexture(t); await nextFrame(); }
  }

  async function buildInterior() {
    const [nave, retablo, crossAltar, candelabro, velas, atril] = await Promise.all(['nave', 'retablo', 'cruz-altar', 'candelabro', 'velas', 'atril-grimorio'].map(load));
    nave.scene.traverse(m => {
      if (!m.isMesh) return;
      const name = [].concat(m.material)[0].name;
      // Los vitrales bajos los sustituyen los prouns.
      if (/vitrail-bas|vitrail-fond\.00[345]/.test(name)) { m.visible = false; return; }
      if (/ampoule/.test(name)) { m.material = new THREE.MeshBasicMaterial({ color: 0xffc27a }); return; }
      if (/vitrail/.test(name)) { m.material = new THREE.MeshBasicMaterial({ map: m.material.map, color: 0xffffff, side: THREE.DoubleSide }); glassMats.push({ m: m.material, k: 0.8 }); return; }
      naveMats.push(...[].concat(m.material));
    });
    int.add(nave.scene);
    // Los prouns, uno por ventana baja.
    obras.slice(0, WINDOWS.length).forEach((o, i) => {
      const w = WINDOWS[i];
      const tex = texLoader.load(`${base}/assets/img/rem/vitral/${o.id}-${o.ventana}.webp`);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false });
      mat.userData.noPulse = true;   // la obra se ve en su color, sin pulso encima
      // Alfa 0 marca el pixel como obra: el duotono lo deja con sus colores.
      mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace(/}\s*$/, '  gl_FragColor.a = 0.0;\n}'); };
      glassMats.push({ m: mat, k: 1 });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), mat);
      pane.position.copy(w.c); pane.lookAt(w.c.clone().add(w.n)); pane.userData.obra = o.id;
      int.add(pane); disposables.push(pane.geometry, mat, tex);
    });
    // Ábside: retablo y cruz sobre el altar, candelabros, velas y el atril con el grimorio.
    const altar = V(5.43, -14.0, 0);
    const ret = normalize(retablo.scene, 2.4, 'x'); ret.position.set(altar.x + 0.75, altar.y, 0); ret.rotation.y = -Math.PI / 2; int.add(ret);
    const cr = normalize(crossAltar.scene, 1.0); cr.position.set(altar.x, altar.y, 0); cr.rotation.y = -Math.PI / 2; int.add(cr);
    const can = normalize(candelabro.scene, 2.2);
    for (const z of [-2.4, 2.4]) { const c = can.clone(); c.position.set(4.2, FLOOR + 0.4, z); int.add(c); addCandle(4.2, FLOOR + 2.7, z, 5, 10); }
    const vel = normalize(velas.scene, 0.45);
    for (const [x, z] of [[2.2, -2.9], [2.2, 2.9], [6.6, -1.9], [6.6, 1.9]]) { const v = vel.clone(); v.position.set(x, FLOOR + 0.4, z); v.rotation.y = x * z; int.add(v); addCandle(x, FLOOR + 1.0, z, 2.2, 5); }
    const at = normalize(atril.scene, 1.15); at.position.set(2.6, FLOOR + 0.4, 0); at.rotation.y = -Math.PI / 2; int.add(at);
    addCandle(-7, -2, 0, 3, 18);   // los candiles de la nave
    // Lápidas en el piso del crucero (entre la última banca y la tarima): citas,
    // créditos y colofón, grabados.
    await document.fonts.load('60px UnifrakturMaguntia').catch(() => {});
    await document.fonts.load('28px Alegreya').catch(() => {});
    for (const [i, l] of lapidas.slice(0, 8).entries()) {
      await nextFrame();   // una lápida por cuadro: grabarlas es trabajo de canvas
      const tex = new THREE.CanvasTexture(lapida(l, i)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.22 });
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 1.86), mat);
      slab.position.set(-0.1, FLOOR + 0.02, -3.85 + i * 1.1);
      slab.rotation.y = -Math.PI / 2;   // se leen desde la nave, mirando al altar
      int.add(slab); disposables.push(slab.geometry, mat, tex);
    }
    // Un haz de luna que baja de lo alto sobre las lápidas.
    const beam = new THREE.SpotLight(0xc9d2ee, 60, 26, 0.42, 0.65, 1.4);
    beam.position.set(-2.5, 4, -4); beam.target.position.set(-0.1, FLOOR, 0);
    int.add(beam, beam.target);
    echoScene(int);
    applyMode(currentMode);
    await warm(int);
    intLoaded = true;
    onReady?.('int');
  }

  // ── Modo ──
  function applyMode(name) {
    currentMode = name;
    const m = MODES[name];
    grade.uniforms.stops.value = GRADE[name].map(c => new THREE.Color().setHex(c, THREE.LinearSRGBColorSpace));   // tal cual: el pase escribe sRGB
    ext.background = new THREE.Color(m.sky);
    skyMat.uniforms.base.value.set(m.sky); skyMat.uniforms.moonDir.value.copy(moon.position).normalize(); skyMat.uniforms.cloud.value = name === 'alba' ? 0.35 : 0.55; ext.fog.color.set(m.fog); ext.fog.density = m.fogD;
    extHemi.color.set(m.hemi[0]); extHemi.groundColor.set(m.hemi[1]); extHemi.intensity = m.hemi[2];
    moonLight.color.set(m.moon); moonLight.intensity = m.moonI;
    groundMat.color.set(m.ground);
    if (cathedralMat) cathedralMat.color.set(m.cathedral);
    moon.material.color.set(name === 'alba' ? 0xfff0d8 : 0x8c8088); halo.material.uniforms.c.value.set(name === 'alba' ? 0xffd9a8 : 0x6c6270);
    stars.material.opacity = name === 'alba' ? 0 : 1;
    int.background = new THREE.Color(name === 'alba' ? 0x3a352e : 0x07080c); int.fog.color.copy(int.background);
    intHemi.color.set(name === 'alba' ? 0xd9c8b0 : 0x39405a); intHemi.groundColor.set(0x16130f); intHemi.intensity = name === 'alba' ? 1.6 : 0.5;
    intMoon.color.set(name === 'alba' ? 0xffd8a8 : 0x9fb0e0); intMoon.intensity = name === 'alba' ? 2.2 : 0.6;
    for (const g of glassMats) g.m.color.setScalar(m.glass * g.k);
    for (const c of candleLights) c.base0 ??= c.base, c.base = c.base0 * m.candles;
    bats.forEach(b => (b.o.visible = name !== 'alba'));
    renderNow();
  }

  // ── Lanzar un pulso ──
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const skyish = new Set([sky, stars, moon, halo]);
  function pulse(x, y) {
    const scene = world === 'ext' ? ext : int;
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children.filter(o => !skyish.has(o)), true).find(h => h.object.visible);
    const far = world === 'ext' ? 140 : 18;
    const origin = hit && hit.distance < far * 3 ? hit.point : ray.ray.at(far, new THREE.Vector3());
    const i = nextPulse++ % PULSES, st = pulseState[i];
    pulseU.pulses.value[i].set(origin.x, origin.y, origin.z, 0);
    Object.assign(st, world === 'ext' ? { r: 0, max: 260, speed: 120 } : { r: 0, max: 32, speed: 17 }, { life: 0 });
    if (reduced) st.r = st.max * 0.18;   // sin onda que viaja: un resplandor fijo que se apaga
    pulseU.pulseW.value = world === 'ext' ? 5 : 0.55;
    if (world === 'ext') bats.forEach(b => { b.panic = 1; });
    if (!running) renderNow();
  }
  function stepPulses(dt) {
    pulseState.forEach((st, i) => {
      if (st.r < 0) return;
      st.life += dt;
      if (!reduced) st.r += st.speed * dt;
      const f = reduced ? Math.max(0, 1 - st.life / 1.4) : Math.max(0, 1 - st.r / st.max);
      pulseU.pulseA.value[i] = Math.pow(f, 1.4) * 1.3;
      pulseU.pulses.value[i].w = st.r;
      if (f <= 0) { st.r = -1; pulseU.pulses.value[i].w = -1; pulseU.pulseA.value[i] = 0; }
    });
  }
  // Un clic en lo oscuro (no en tarjetas, enlaces ni controles); la tecla E, al centro.
  const onDown = e => {
    if (e.button !== 0 || e.target.closest('.card, a, button, input, select, textarea, label, summary, .rem-top, .rs-panel, [tabindex]')) return;
    pulse(e.clientX, e.clientY);
  };
  const onKey = e => {
    if ((e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input, textarea, select, [contenteditable]')) pulse(innerWidth / 2, innerHeight / 2);
  };
  addEventListener('pointerdown', onDown);
  addEventListener('keydown', onKey);

  // ── Bucle ──
  const clock = new THREE.Timer();
  let running = false, raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    clock.update(now);
    const dt = Math.min(0.05, Math.max(0, clock.getDelta())), t = clock.getElapsed();
    computeTarget();
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
    cur.pos.lerp(target.pos, k); cur.look.lerp(target.look, k);
    if (target.world !== world) { world = target.world; cur.pos.copy(target.pos); cur.look.copy(target.look); }
    if (target.world === 'int' && !intLoaded) { loadInterior(); target.fade = 1; }
    fade += (target.fade - fade) * (reduced ? 1 : 1 - Math.exp(-dt * 10));
    fadeEl.style.opacity = fade.toFixed(3);
    if (world === 'ext' && !reduced) {
      for (const b of bats) {
        // Espantados por un pulso: más rápido y más alto, y se calman en dos segundos.
        const panic = b.panic || 0;
        b.panic = Math.max(0, panic - dt * 0.5);
        b.p += b.s * dt * (1 + panic * 3);
        const x = Math.cos(b.p) * b.r * (1 + panic * 0.4), z = Math.sin(b.p) * b.r * (1 + panic * 0.4) + 14, y = b.h + Math.sin(t * 1.3 + b.wob) * 3 + panic * 14;
        b.o.lookAt(x - Math.sin(b.p) * b.s * 10, y, z + Math.cos(b.p) * b.s * 10);
        b.o.position.set(x, y, z);
      }
      mixerList.forEach(m => m.update(dt));
    }
    stepPulses(dt);
    for (const c of candleLights) c.l.intensity = c.base * (0.85 + 0.15 * Math.sin(t * 9 + c.seed) * Math.sin(t * 5.3 + c.seed * 2));
    camera.position.copy(cur.pos); camera.lookAt(cur.look);
    adapt(dt);
    grade.uniforms.grain.value = t % 10;
    skyMat.uniforms.time.value = t;
    draw(world === 'ext' ? ext : int);
  }
  // Si un segundo entero va lento (más de 22 ms por cuadro), se dibuja con
  // menos pixeles: hasta 0.75 del tamaño CSS. Solo baja; no oscila.
  function adapt(dt) {
    if (!dt) return;
    acc += dt; nAcc++;
    if (acc < 1) return;
    const avg = acc / nAcc; acc = 0; nAcc = 0;
    if (avg > 0.022 && pr > 0.75) { pr = Math.max(0.75, pr * 0.8); renderer.setPixelRatio(pr); resize(); }
  }
  function renderNow() { computeTarget(); cur.pos.copy(target.pos); cur.look.copy(target.look); world = target.world; camera.position.copy(cur.pos); camera.lookAt(cur.look); draw(world === 'ext' ? ext : int); }
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const b = renderer.getDrawingBufferSize(new THREE.Vector2()); rt.setSize(b.x, b.y);
  }
  const ro = new ResizeObserver(() => { resize(); if (!running) renderNow(); });
  ro.observe(canvas);
  start();

  return {
    loadInterior,
    setMode: applyMode,
    poses: P,
    dispose() {
      stop(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); removeEventListener('scroll', nearPortal); removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); clearTimeout(intTimer); fadeEl.remove();
      for (const s of [ext, int]) s.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry?.dispose(); [].concat(o.material).forEach(m => { m?.map?.dispose(); m?.dispose(); }); } });
      disposables.forEach(d => d.dispose?.());
      rt.dispose(); grade.dispose(); gradeScene.geometry.dispose();
      renderer.dispose();
    },
  };
}

// Una lápida: piedra con vetas y el texto grabado (sombra abajo, filo de luz arriba).
function lapida({ titulo, lineas = [], pie }, seed) {
  const W = 512, H = 928, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W; c.height = H;
  const r = mulberry(seed + 3);
  x.fillStyle = '#6d6a6c'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '30,28,30' : '160,156,158'},${r() * 0.08})`; x.fillRect(r() * W, r() * H, 2 + r() * 6, 2 + r() * 6); }
  for (let i = 0; i < 7; i++) { x.strokeStyle = `rgba(40,38,40,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 120; py += (r() - 0.3) * 90; x.lineTo(px, py); } x.stroke(); }
  x.strokeStyle = 'rgba(30,28,30,.55)'; x.lineWidth = 6; x.strokeRect(22, 22, W - 44, H - 44);
  const carve = (txt, y, font, size, align = 'center') => {
    x.font = `${size}px ${font}`; x.textAlign = align; x.textBaseline = 'alphabetic';
    const X = align === 'center' ? W / 2 : 56;
    x.fillStyle = 'rgba(205,200,202,.55)'; x.fillText(txt, X + 1.5, y + 2);
    x.fillStyle = '#1b1719'; x.fillText(txt, X, y);
  };
  const wrap = (txt, font, size, max) => { x.font = `${size}px ${font}`; const out = []; let line = ''; for (const w of String(txt).split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; };
  let y = 140;
  for (const l of wrap(titulo, 'UnifrakturMaguntia', 58, W - 110)) { carve(l, y, 'UnifrakturMaguntia', 58); y += 64; }
  y += 22;
  for (const p of lineas) { for (const l of wrap(p, 'Alegreya', 30, W - 120)) { carve(l, y, 'Alegreya', 30); y += 38; } y += 18; }
  if (pie) carve(pie, H - 70, 'Alegreya', 24);
  return c;
}

// Escala un modelo para que su mayor medida (o el eje dado) valga size, con la base en y = 0 y centrado en x y z.
function normalize(obj, size, axis, copy = true) {
  const g = new THREE.Group(), o = copy ? obj.clone(true) : obj;
  g.add(o);
  o.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(o), s = box.getSize(new THREE.Vector3());
  const k = size / (axis ? s[axis] : Math.max(s.x, s.y, s.z));
  o.scale.multiplyScalar(k);
  o.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3());
  o.position.sub(V(c.x, b2.min.y, c.z));
  return g;
}

function nextFrame() { return new Promise(r => requestAnimationFrame(r)); }
function cap(ms) { return new Promise(r => setTimeout(r, ms)); }

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
