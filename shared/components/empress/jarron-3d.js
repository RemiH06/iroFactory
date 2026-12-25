// ══════════════════════════════════════════════════════
// El jarrón · Three.js r186. Un torno con el perfil de perfil.js, la pintura
// de cobalto.js y el material de esmalte.js. Aquí vive el movimiento: la
// cámara por sección, el giro con la mano, el horneado (un frente de fuego
// que sube y cambia el esmalte), el vuelo del fénix y las grietas.
//   mount({ canvas, poses, res, marca, titulo, onPintura, onReady })
//     → { hornear(oscuro), volar(), quebrar(), still() } o null sin WebGL
//   poses: [{ el, y, d, a, lado, inclina, libre }] una por sección: altura
//     que mira, distancia, giro (vueltas), desplazamiento lateral,
//     inclinación en radianes y si gira solo (0 o 1).
//   marca: canvas con la marca de reinado (línea en R) para la base.
//   titulo: el elemento del título; la sala lo lleva a la escena, detrás del jarrón.
//   onPintura(cenefas): las franjas en chico, en cuanto se pintan.
//   volar(): el fénix da una vuelta al jarrón; la promesa se cumple a la
//     mitad, cuando llega al cuello (o enseguida con reduced motion).
//   quebrar(): el esmalte se agrieta y sana en oro.
// ══════════════════════════════════════════════════════
import * as THREE from 'three';
import { makeLoop, reduceMotion, clamp, lerp, smooth, theme } from '../../core/core.js';
import { ALTO, NIDOS, puntos } from './perfil.js';
import { esmaltes } from './esmalte.js';
import { sala } from './sala.js';

const VUELTA = Math.PI * 2, CLAVES = ['y', 'd', 'a', 'lado', 'inclina', 'libre'];

function pintura(res, que) {
  return new Promise((ok, mal) => {
    const directo = () => (que === 'sala' ? import('./paisaje.js').then(m => ok([m.biombo({ res }), m.recortes({ res: res / 2 })]), mal) : import('./cobalto.js').then(async m => { const cv = m.paint({ res }); ok([cv, m.ave(), await m.cenefas(cv)]); }).catch(mal));
    if (typeof OffscreenCanvas === 'undefined') return directo();
    try {
      const w = new Worker(new URL('./cobalto-worker.js', import.meta.url), { type: 'module' });
      w.onmessage = ({ data }) => { ok(data); w.terminate(); }; w.onerror = () => { w.terminate(); directo(); };
      w.postMessage({ res, que });
    } catch { directo(); }
  });
}

// Estudio: ventanas de luz suaves, para que el vidriado tenga qué reflejar
function estudio(renderer) {
  const s = new THREE.Scene(), luz = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: '#a3abb5', side: THREE.BackSide })));
  luz(5, 15, -12, 4, 9, '#fdf8ef', 7); luz(3.4, 13, 14, 2, 9, '#dbe8fb', 3.6); luz(12, 12, 0, 16, 2, '#fbf6ec', 2.6); luz(8, 14, 9, 3, -14, '#dfe9f7', 1.5);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.012).texture; g.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}

function torno(p, n = 200) {
  const g = new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), v = g.attributes.uv;
  for (let i = 0; i < v.count; i++) v.setY(i, 1 - v.getY(i)); // v = 0 arriba, como el dibujo
  return g;
}

function sombraDe() { // de contacto, dibujada: suave y sin mapa de sombras
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 126);
  g.addColorStop(0, 'rgba(12,18,38,.62)'); g.addColorStop(0.45, 'rgba(12,18,38,.24)'); g.addColorStop(1, 'rgba(12,18,38,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = -1; return m;
}

export function mount({ canvas, poses, res = devicePixelRatio > 1.25 ? 4096 : 3072, marca, titulo, onPintura, onReady }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { canvas.remove(); return null; }
  // Se pinta en CPU dentro de los Workers: en la GPU es más rápido, pero la ocupa y
  // congela la página 2 s. Por eso los Workers salen antes que los reflejos.
  // En Firefox el lienzo grande es mucho más lento: 23 s a 4096 contra 1.6 s a 2048.
  const lado = Math.min('mozInnerScreenX' in window ? 2048 : res, renderer.capabilities.maxTextureSize);
  const pide = () => [pintura(lado), pintura(innerWidth < 860 ? Math.min(lado, 3072) : lado, 'sala')]; let [pideJarron, pideSala] = pide();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  scene.environment = estudio(renderer);
  const sol = new THREE.DirectionalLight('#fff4e2', 1.1), relleno = new THREE.DirectionalLight('#dfe9f8', 0.55);
  sol.position.set(-6, 9, 8); relleno.position.set(8, 3, 7); scene.add(sol, relleno);
  const { U, material } = esmaltes(THREE, theme.dark);

  // El eje se inclina; el jarrón gira sobre él. La base no gira: la marca se lee derecha.
  const eje = new THREE.Group(), jarron = new THREE.Group(), sombra = sombraDe(); eje.add(jarron); scene.add(eje, sombra);
  const pts = puntos(220), lados = (m, s) => { m.side = s; return m; };
  const labio = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [2.1 - 0.035 + Math.cos(a) * 0.035, ALTO + Math.sin(a) * 0.035]; });
  jarron.add(new THREE.Mesh(torno(pts), material(true)), new THREE.Mesh(torno(labio), lados(material(false), THREE.DoubleSide)), new THREE.Mesh(torno(pts.slice(110).map(([r, y]) => [r - 0.07, y])), lados(material(false), THREE.DoubleSide)));
  const sello = marca ? new THREE.CanvasTexture(marca) : null; if (sello) { sello.anisotropy = 8; sello.colorSpace = THREE.NoColorSpace; }
  const asiento = new THREE.Mesh(new THREE.CircleGeometry(1.29, 96), material(!!sello, sello)); asiento.rotation.x = Math.PI / 2; asiento.position.y = 0.1;
  eje.add(new THREE.Mesh(torno([[1.42, 0], [1.33, 0], [1.29, 0.1]]), lados(material(false), THREE.DoubleSide)), asiento);

  // La sala, y el reflejo: el mismo jarrón y los tibores de cabeza bajo el piso
  const cuarto = sala(THREE, { scene, U, material }), espejo = new THREE.Group(), gemelo = jarron.clone(); espejo.add(gemelo, cuarto.tibores.clone()); espejo.scale.y = -1; scene.add(espejo);

  // ── cámara
  let ancho = 1, alto = 1, gira = 0, vel = 0, asido = null, ultimo = 0, horno = null, vuelo = null, rota = null, listo = false, compilado = false, mx = 0, px = 0;
  const act = Object.fromEntries(CLAVES.map(q => [q, 0]));
  const medir = () => { ancho = canvas.clientWidth || innerWidth; alto = canvas.clientHeight || innerHeight; renderer.setSize(ancho, alto, false); camera.aspect = ancho / alto; camera.updateProjectionMatrix(); };
  // Dónde se para la cámara para una pose; la usan el cuadro y el título.
  const encuadre = (cam, p, y, d) => { const corre = cam.aspect < 0.8 ? 0 : p.lado * Math.tan(THREE.MathUtils.degToRad(12)) * d * cam.aspect; cam.position.set(-corre, y + d * 0.07, d); cam.lookAt(-corre, y, 0); return corre; };
  const lejania = d => d * (camera.aspect < 0.8 ? Math.max(1, 0.62 / camera.aspect) : 1);
  const rotulo = () => { if (!titulo) return; const c = camera.clone(), p = { ...act, ...poses[0] }, d = lejania(p.d); encuadre(c, p, p.y - (camera.aspect < 0.8 ? d * 0.002 : 0), d); c.updateMatrixWorld(); return cuarto.titulo(titulo, c).then(() => loop.still()); };
  // La pose se queda quieta mientras se lee su sección y cambia solo cerca de la orilla.
  const meta = () => {
    const c = innerHeight / 2, orilla = poses.map(p => p.el.getBoundingClientRect().top); let i = 0;
    while (i < orilla.length - 1 && orilla[i + 1] - innerHeight * 0.45 <= c) i++;
    const B = poses[i], A = poses[Math.max(0, i - 1)], t = i ? smooth(-0.45, 0.45, (c - orilla[i]) / innerHeight) : 1;
    return Object.fromEntries(CLAVES.map(q => [q, lerp(A[q] || 0, B[q] || 0, t)]));
  };

  const girar = (dt, quieto) => {
    if (asido) return;
    gira += vel * dt; vel *= Math.exp(-dt * 2.2); if (quieto) return;
    // Gira solo en las vistas completas; en las franjas regresa a mostrar su dibujo.
    gira += dt * 0.09 * act.libre;
    if (Math.abs(vel) < 0.15) gira = lerp(gira, Math.round(gira / VUELTA) * VUELTA, (1 - Math.exp(-dt * 1.1)) * (1 - act.libre));
  };
  // El fénix sube en espiral al cuello y regresa a su nido. Devuelve cuánto ha
  // dado la vuelta (el jarrón gira al revés, para no perderlo de vista) y
  // cuánto se aleja la cámara.
  const volando = now => {
    if (!vuelo) return [0, 0];
    const t = clamp((now - vuelo.t0) / 3600, 0, 1), s = t * t * (3 - 2 * t), sube = Math.sin(Math.PI * s), alza = smooth(0, 0.16, t) * (1 - smooth(0.82, 1, t)), N = NIDOS[0];
    U.uAves.value[0].set(N.u + s, lerp(N.v, 0.16, sube), lerp(-0.04, -0.62 * Math.cos(Math.PI * s), alza), lerp(0.96, 0.72, sube)); U.uVuelo.value = alza;
    if (t > 0.5 && vuelo.llega) { vuelo.llega(); vuelo.llega = null; }
    if (t >= 1) { U.uAves.value[0].set(N.u, N.v, -0.04, 0.96); U.uVuelo.value = 0; vuelo = null; return [0, 0]; }
    return [s, alza];
  };
  const hornea = now => {
    if (!horno) return;
    const t = clamp((now - horno) / 2300, 0, 1);
    U.uFrente.value = lerp(-0.12, 1.14, t * t * (3 - 2 * t)); U.uCalor.value = smooth(0, 0.08, t) * (1 - smooth(0.86, 1, t));
    if (t >= 1) { horno = null; U.uFrente.value = 2; }
  };
  const sana = now => {
    if (!rota) return;
    const t = (now - rota) / 1000; U.uGrieta.value = smooth(0, 0.7, t) * (1 - smooth(8, 9.5, t)); U.uCura.value = smooth(2.2, 4, t);
    if (t > 9.5) { rota = null; U.uGrieta.value = U.uCura.value = 0; }
  };

  const cuadro = now => {
    if (!compilado) return;
    const dt = ultimo ? clamp((now - ultimo) / 1000, 0, 0.05) : 0.016, quieto = reduceMotion.matches; ultimo = Math.max(ultimo, now);
    const m = meta(), k = quieto || !listo ? 1 : 1 - Math.exp(-dt * 5.5); listo = true;
    for (const q of CLAVES) act[q] = lerp(act[q], m[q], k);
    girar(dt, quieto); hornea(now); sana(now); const [va, alza] = volando(now);
    U.uT.value = quieto ? 0 : now / 1000;
    if (U.uInk.value && U.uPinta.value < 1.2) U.uPinta.value = quieto ? 1.2 : Math.min(1.2, U.uPinta.value + dt * 0.62);
    jarron.rotation.y = gemelo.rotation.y = (act.a - va) * VUELTA + gira; eje.rotation.x = -act.inclina; const eleva = eje.position.y = act.inclina * 1.35; /* al inclinarse se levanta del piso */ espejo.visible = act.inclina < 0.02;

    const vertical = camera.aspect < 0.8, d = lejania(lerp(act.d, Math.max(act.d, 22), alza));
    const y = lerp(act.y, 5.4, alza) + eleva - (vertical ? d * 0.002 : 0), corre = encuadre(camera, act, y, d);
    // El cursor mueve un poco el punto de vista: la sala se abre en planos.
    px = quieto ? 0 : lerp(px, mx, 1 - Math.exp(-dt * 2.4)); if (px) { camera.position.x += px * d * 0.045; camera.lookAt(-corre, y, 0); }
    cuarto.mueve(now, camera, { quieto, scroll: scrollY / innerHeight });
    // De noche el estudio baja: el negro espejo pide pocas luces y muy definidas.
    const n = horno ? lerp(U.uDe.value, U.uA.value, clamp(U.uFrente.value, 0, 1)) : U.uA.value; scene.environmentIntensity = lerp(1, 0.72, n); relleno.intensity = lerp(0.55, 0.2, n);
    sombra.material.opacity = (theme.dark ? 0.5 : 0.85) * (1 - smooth(0, 0.3, act.inclina));
    renderer.render(scene, camera);
  };
  medir();
  // Los shaders se compilan en paralelo mientras se pinta el dibujo: dibujar antes
  // obligaría a compilarlos uno por uno en el hilo principal (más de 3 s).
  const shaders = renderer.compileAsync(scene, camera).catch(() => {}).then(() => { compilado = true; loop.still(); });
  const loop = makeLoop(document.body, cuadro);
  addEventListener('resize', () => { medir(); loop.still(); if (cuarto.lista) rotulo(); });
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; }, { passive: true });
  addEventListener('scroll', () => { if (reduceMotion.matches) loop.still(); }, { passive: true });

  // ── girar con la mano
  canvas.addEventListener('pointerdown', e => { asido = { x: e.clientX, t: performance.now() }; vel = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-asido'); });
  canvas.addEventListener('pointermove', e => {
    if (!asido) return;
    const t = performance.now(), dx = (e.clientX - asido.x) / alto * 4.2; gira += dx; vel = lerp(vel, dx / Math.max(0.008, (t - asido.t) / 1000), 0.4); asido = { x: e.clientX, t };
    if (reduceMotion.matches) { vel = 0; loop.still(); }
  });
  const suelta = () => { asido = null; canvas.classList.remove('is-asido'); }; canvas.addEventListener('pointerup', suelta); canvas.addEventListener('pointercancel', suelta);

  const textura = (img, opts) => { const t = new THREE.Texture(img); Object.assign(t, { flipY: false, colorSpace: THREE.NoColorSpace, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()), ...opts }); t.needsUpdate = true; t.onUpdate = () => { img.close?.(); t.onUpdate = null; }; return t; };
  // El jarrón no espera a la sala: cada uno aparece en cuanto se pinta.
  const amueblar = () => Promise.all([pideSala, shaders]).then(async ([[biombo, recortes]]) => { await rotulo(); cuarto.pon(biombo, recortes, textura); document.body.classList.add('con-sala'); loop.still(); }, e => console.warn('empress · no se pudo pintar la sala', e));
  const pintar = () => Promise.all([pideJarron, shaders]).then(([[dibujo, ave, cenefas]]) => {
    onPintura?.(cenefas);
    U.uAve.value = textura(ave); U.uInk.value = textura(dibujo, { format: THREE.RGFormat, wrapS: THREE.RepeatWrapping });
    loop.still(); onReady?.();
  }, e => console.warn('empress · no se pudo pintar el jarrón', e));
  pintar(); amueblar();
  // Si el navegador suelta el contexto, Three lo recupera pero los reflejos y el
  // dibujo (ya cerrado para liberar memoria) se vuelven a hacer.
  canvas.addEventListener('webglcontextrestored', () => { U.uInk.value = U.uAve.value = null; U.uPinta.value = 0; scene.environment = estudio(renderer); if (sello) sello.needsUpdate = true; [pideJarron, pideSala] = pide(); pintar(); amueblar(); });

  const entero = () => { rota = null; U.uGrieta.value = U.uCura.value = 0; };
  return {
    hornear(oscuro) {
      U.uDe.value = U.uA.value; U.uA.value = oscuro ? 1 : 0;
      if (reduceMotion.matches) { U.uFrente.value = 2; loop.still(); return; }
      U.uFrente.value = -0.12; horno = performance.now();
    },
    volar() {
      entero(); vuelo?.llega?.();
      if (reduceMotion.matches || !U.uInk.value || !loop.running) { loop.still(); return Promise.resolve(); }
      return new Promise(llega => { vuelo = { t0: performance.now(), llega }; });
    },
    quebrar() {
      U.uDonde.value.set(((-jarron.rotation.y / VUELTA) % 1 + 1) % 1, 0.5);
      if (!reduceMotion.matches) { rota = performance.now(); return; }
      U.uGrieta.value = U.uCura.value = 1; loop.still(); setTimeout(() => { entero(); loop.still(); }, 8000);
    },
    still: loop.still
  };
}
