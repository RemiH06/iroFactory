// ══════════════════════════════════════════════════════
// Las grullas · cinco, en 3D y pintadas con tinta. El cuerpo es un tubo con el
// perfil del ave (cola, pecho, cuello estirado, pico y patas); el contorno sale
// donde la superficie se da la vuelta. Cada ala es una hoja con las plumas de
// paisaje.js que se dobla en el shader:
//   · el hombro manda y la punta llega tarde, así el aletazo la recorre como onda
//   · baja despacio y extendida, sube rápido y con la mano recogida
//   · el cuerpo sube cuando las alas empujan hacia abajo
// Vuelan por una curva cerrada detrás del jarrón, se ladean en las vueltas y
// alternan rachas de aleteo con planeos. Cada una sigue a la guía con retraso.
//   grullas(THREE, { scene, mat, comun }) → { mueve(segundos, quieto) }
//   mat(frag, extra, vert) hace un material de la sala; comun es su GLSL.
// ══════════════════════════════════════════════════════
const VUELTA = Math.PI * 2;

const VERT = `
attribute float aParte; uniform float uFase, uFuerza; varying vec2 vUv; varying vec3 vP, vN, vV; varying float vParte;
// Ángulo del ala a lo largo de la envergadura (s: 0 hombro, 1 punta)
float angulo(float s){
  float f = uFase - s * 1.25; f += .4 * cos(f);                        // la bajada dura más que la subida
  float planeo = .10 + .16 * s;                                         // extendida, con las puntas hacia arriba
  return mix(planeo, .13 + .60 * cos(f) * (1. - .25 * s) + .55 * s * cos(f - .9) * s, uFuerza);
}
void main(){
  vUv = uv; vParte = aParte; vec3 p = position, n = normal;
  if (abs(aParte) > .5) {
    float s = clamp(p.z / 1.25, 0., 1.), sube = max(0., -sin(uFase - .55)) * uFuerza, y = 0., z = 0., paso = s * 1.25 / 8.;
    for (int i = 0; i < 8; i++) { float a = angulo(s * (float(i) + .5) / 8.); y += sin(a) * paso; z += cos(a) * paso; }
    float mano = max(0., s - .42), a = angulo(s), tuerce = (.05 + .30 * s) * sin(uFase - s * 1.1) * uFuerza;
    p.x -= mano * mano * (.18 + 1.5 * sube); z *= 1. - .16 * sube;       // al subir, la mano se recoge
    y += (p.x - .1) * tuerce - .10 * p.x * p.x;                         // y el ala se tuerce contra el aire
    p = vec3(p.x * 1.22 + .04, y * 1.3 + .07, (z * 1.3 + .05) * aParte); n = normalize(vec3(-tuerce, cos(a), -sin(a) * aParte));
  } else p.y -= .05 * smoothstep(-.3, -1.1, p.x) * cos(uFase - 1.4) * uFuerza; // las patas se mecen
  vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * n); vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = `
varying vec3 vN, vV; varying float vParte;
void main(){
  hornea(17.); vec3 n = normalize(vN); float cara = dot(n, vV); vec2 k; float s = 1.;
  if (abs(vParte) > .5) {
    vec3 t = texture2D(uTex, vUv).rgb; s = max(t.b, t.r); if (s < .12) discard; s = smoothstep(.12, .6, s);
    k = t.rg; k.g = max(k.g, cara * n.y < 0. ? .34 : .06 + .16 * (1. - abs(n.y)));  // por debajo va en sombra
  } else {
    float largo = vUv.x, cuello = smoothstep(.56, .62, largo) * (1. - smoothstep(.80, .84, largo)), pata = step(vParte, -.2) , corona = smoothstep(.845, .86, largo) * step(largo, .9) * smoothstep(.1, .5, n.y);
    k = vec2(max(max(cuello * .85, pata * .8), max(corona * .9, step(.905, largo) * .7)), .10 + .42 * smoothstep(.3, -.8, n.y));
    k.r = max(k.r, 1. - smoothstep(.16, .42, abs(cara)));
  }
  vec3 c = tinta(k, uFuerzaTinta, .95, vec3(.945, .958, .966), vec3(.115, .10, .105)); gl_FragColor = vec4(c + gFuego * .6, s * uSala);
}`;

// Perfil del cuerpo: [x, y, alto, ancho], de la cola al pico
const CUERPO = [[-0.66, 0.03, 0.004, 0.03], [-0.52, 0.025, 0.026, 0.085], [-0.34, 0.005, 0.062, 0.085], [-0.12, -0.012, 0.092, 0.1], [0.1, -0.018, 0.098, 0.1], [0.28, -0.005, 0.074, 0.07], [0.42, 0.022, 0.046, 0.043], [0.56, 0.044, 0.03, 0.028], [0.74, 0.052, 0.024, 0.022], [0.92, 0.05, 0.023, 0.021], [1.0, 0.056, 0.035, 0.029], [1.06, 0.054, 0.026, 0.021], [1.1, 0.047, 0.012, 0.01], [1.2, 0.038, 0.007, 0.006], [1.3, 0.028, 0.001, 0.001]];
const PATAS = d => [[-0.38, -0.05, 0.018, 0.018], [-0.6, -0.055, 0.011, 0.011], [-0.88, -0.05, 0.009, 0.009], [-1.06, -0.05, 0.009, 0.011], [-1.2, -0.075, 0.002, 0.01]].map(p => [...p, d]);

function molde(THREE) {
  const pos = [], nor = [], uv = [], parte = [], idx = [];
  const tubo = (p, marca) => {
    const curva = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(q[0], q[1], q[4] || 0))), talla = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(q[2], q[3], 0))), n = p.length * 5, m = 12, b = pos.length / 3, x0 = p[0][0], x1 = p.at(-1)[0];
    for (let i = 0; i <= n; i++) { const c = curva.getPoint(i / n), t = talla.getPoint(i / n); for (let j = 0; j <= m; j++) { const a = j / m * VUELTA, y = Math.cos(a), z = Math.sin(a); pos.push(c.x, c.y + y * Math.max(0.001, t.x), c.z + z * Math.max(0.001, t.y)); nor.push(0, y, z); uv.push((c.x - x0) / (x1 - x0), j / m); parte.push(marca); if (i < n && j < m) { const q = b + i * (m + 1) + j; idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } } }
  };
  tubo(CUERPO, 0); tubo(PATAS(0.035), -0.3); tubo(PATAS(-0.035), -0.3);
  for (const d of [1, -1]) { const b = pos.length / 3, N = 26, K = 8; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { pos.push(0.3 - 0.75 * j / K, 0, 1.25 * i / N); nor.push(0, 1, 0); uv.push(i / N, j / K); parte.push(d); if (i < N && j < K) { const q = b + i * (K + 1) + j; idx.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aParte', new THREE.Float32BufferAttribute(parte, 1)); g.setIndex(idx); return g;
}

// La ruta: entra por la izquierda, se acerca, pasa detrás del jarrón, se aleja y regresa alto y lejos
const RUTA = [[-16.5, 6.6, -8.4], [-11.5, 7.6, -6.4], [-4, 9.4, -5], [4.5, 9.9, -5.4], [11.5, 8.6, -7.2], [16.5, 8.6, -8.6], [18.5, 9.8, -9.3], [15, 11, -9.9], [8, 11.1, -10.2], [-3, 10.2, -10.2], [-13, 10.7, -10], [-18.5, 8.8, -9.4]];
// retraso en segundos, a un lado, arriba, tamaño, ritmo
const BANDADA = [[0, 0, 0, 1.5, 1], [1.5, 0.7, 0.75, 1.36, 1.05], [2.0, -0.6, -0.95, 1.42, 0.97], [3.5, 0.9, 1.5, 1.28, 1.08], [25, 0, -0.5, 1.4, 1.02]];
const CICLO = 56;

export function grullas(THREE, { scene, mat, comun }) {
  const geo = molde(THREE), ruta = new THREE.CatmullRomCurve3(RUTA.map(p => new THREE.Vector3(...p)), true, 'centripetal'); ruta.arcLengthDivisions = 600; ruta.getLengths();
  const p = new THREE.Vector3(), t0 = new THREE.Vector3(), t1 = new THREE.Vector3(), ojo = new THREE.Vector3(), M = new THREE.Matrix4(), arriba = new THREE.Vector3(0, 1, 0), lado = new THREE.Vector3(), alto = new THREE.Vector3();
  const aves = BANDADA.map(([retraso, x, y, talla, ritmo], n) => {
    const u = { uFase: { value: n * 1.7 }, uFuerza: { value: 1 }, uFuerzaTinta: { value: 0.96 } }, m = mat(`${comun} uniform float uFuerzaTinta;${FRAG}`, u, VERT); m.depthWrite = true;
    const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = -1; o.scale.setScalar(talla); scene.add(o); return { o, u, retraso, x, y, ritmo, n };
  });
  let antes = 0;
  return {
    mueve(s, quieto) {
      const dt = Math.min(0.05, Math.max(0, s - antes)); antes = s;
      const tenue = innerWidth < innerHeight * 0.8 ? 0.55 : 0.96; // en vertical pasan justo detrás del título
      for (const a of aves) {
        a.u.uFuerzaTinta.value = tenue;
        const u = (((quieto ? 11 : s + 7) - a.retraso) / CICLO % 1 + 1) % 1;
        ruta.getPointAt(u, p); ruta.getTangentAt(u, t0); ruta.getTangentAt((u + 0.012) % 1, t1);
        // rachas: aletea para subir y al empezar la vuelta; si no, planea
        const racha = Math.sin(s * 0.36 * a.ritmo + a.n * 1.9) + 0.55 * Math.sin(s * 0.83 + a.n * 4.1) + t0.y * 3.2, meta = quieto ? 0.75 : Math.min(1, Math.max(0, racha * 1.3 + 0.75));
        a.u.uFuerza.value += (meta - a.u.uFuerza.value) * (quieto ? 1 : 1 - Math.exp(-dt * 1.7)); const f = a.u.uFuerza.value;
        if (quieto) a.u.uFase.value = a.n * 1.35; else a.u.uFase.value = (a.u.uFase.value + dt * (3.1 + 1.5 * f) * a.ritmo) % VUELTA;
        const giro = t0.z * t1.x - t0.x * t1.z, ladeo = Math.max(-0.75, Math.min(0.75, giro * 6.5)) + (quieto ? 0 : 0.05 * Math.sin(s * 0.7 + a.n));
        lado.crossVectors(t0, arriba).normalize(); alto.crossVectors(lado, t0);
        const vaiven = quieto ? 0 : 1; p.addScaledVector(lado, a.x + vaiven * 0.22 * Math.sin(s * 0.31 + a.n * 2.3)); p.y += a.y + vaiven * 0.2 * Math.sin(s * 0.27 + a.n * 1.1) - Math.cos(a.u.uFase.value - 0.35) * 0.085 * f;
        p.z = Math.max(-10.9, Math.min(-3.9, p.z)); a.o.position.copy(p);
        ojo.copy(t0); M.makeBasis(ojo, alto, lado); a.o.quaternion.setFromRotationMatrix(M); a.o.rotateX(ladeo); a.o.rotateZ(0.04 * f * Math.sin(a.u.uFase.value));
      }
    }
  };
}
