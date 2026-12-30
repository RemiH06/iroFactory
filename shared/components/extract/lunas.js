// Las doce lunas: la cara de una misma luna, cuarteada en doce y empujada hacia afuera desde su centro.
// Doce semillas alrededor del disco; cada pedazo es lo que queda más cerca de la suya (Voronoi). Afuera
// conserva la costra con cráteres (un mapa de normales hecho aquí), adentro la fractura, y falta el núcleo.
import * as THREE from 'three';
import { azar, V, sua } from './malla.js';
import { angulo as ang } from './luna-datos.js';
import { RUIDO } from './superficies.js';

const VERT = /* glsl */`in vec2 aQ; out vec3 vN, vL, vP; out vec2 vQ; void main(){ vN = normal; vL = position; vec4 w = modelMatrix*vec4(position, 1.); vP = w.xyz; vQ = aQ; gl_Position = projectionMatrix*viewMatrix*w; }`;
const FRAG = /* glsl */`
precision highp float; in vec3 vN, vL, vP; in vec2 vQ; out vec4 o; uniform vec3 uCol, uLuz, uOjo; uniform float uVe, uSem; uniform vec2 uLienzo; uniform sampler2D uProf, uCostra; uniform mat3 uGiro; ${RUIDO}
float an(float x){ return max(length(vec2(dFdx(x), dFdy(x))), 1e-5); }
float raya(float x, float esp){ float f = an(x), l = log2(f*esp), l0 = floor(l), k = 1. - (l - l0), P = exp2(l0 + 1.), px = P/f; return min(abs(fract(x/P + .5) - .5)*px, abs(fract(x/P) - .5)*px/max(k, .02))*2.*(1. + k)/px; }
void main(){
  if(texelFetch(uProf, ivec2(gl_FragCoord.xy*vec2(textureSize(uProf, 0))/uLienzo), 0).r < gl_FragCoord.z) discard;
  vec3 di = normalize(vL); float a = atan(di.z, di.x)/6.2831853, a2 = fract(a + .5); vec2 uv = vec2(fract(a), acos(clamp(di.y, -1., 1.))/3.14159265), dx = vec2(abs(dFdx(uv.x)) < abs(dFdx(a2)) ? dFdx(uv.x) : dFdx(a2), dFdx(uv.y)), dy = vec2(abs(dFdy(uv.x)) < abs(dFdy(a2)) ? dFdy(uv.x) : dFdy(a2), dFdy(uv.y));
  vec4 t = textureGrad(uCostra, uv, dx, dy); float costra = smoothstep(.40, .60, vQ.x); vec3 N0 = normalize(uGiro*vN), N = normalize(mix(N0, uGiro*(t.xyz*2. - 1.), costra)), Vv = normalize(uOjo - vP), ad = normalize(vec3(-vP.x, 2.1 - vP.y, .6));
  float nv = clamp(dot(N0, Vv), 0., 1.), luz = clamp(dot(N, uLuz)*1.05 + .04, 0., 1.), planta = clamp(dot(N, ad), 0., 1.), m = fbm(vL.xy*6. + vL.z*4. + uSem), d = raya(vP.y*.8 + vP.x*.45 + .010*vn(vP.xy*9.), 4.4), g = smoothstep(.04, .95, luz)*.72, l = 1. - smoothstep(g - .12, g + .12, d);
  vec3 cr = vec3(.86,.83,.80)*t.a, c = cr*(.075 + .34*luz*luz) + cr*l*(.13 + .42*luz) + mix(vec3(.34,.28,.46), uCol, .35)*planta*(.10 + .16*l)*(1. - luz);
  vec3 rot = mix(vec3(.16,.14,.20), uCol, .30)*(.6 + .8*m); float ve = smoothstep(.014, .0, abs(fbm(vL.xy*2.3 + vL.z*2.7 + uSem*2.) - .5)); vec3 r = rot*(.10 + .42*luz + .30*planta) + rot*l*.35 + uCol*ve*.55;
  c = mix(r, c, costra) + uCol*exp(-pow((vQ.x - .42)/.24, 2.))*.60;   // el canto donde se partió todavía arde
  float si = smoothstep(1.5, .4, nv/an(nv)); c = mix(c, mix(vec3(.78,.76,.82), uCol, .5)*.55, si*.7); o = vec4(clamp(c, 0., 1.), 1.)*uVe; }`;

const textura = ({ px, W, H }) => { const t = new THREE.DataTexture(px, W, H); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
const cuerpo = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3)); g.setAttribute('aQ', new THREE.BufferAttribute(p.q, 2)); g.setIndex(new THREE.BufferAttribute(p.ix, 1)); return g; };

export function lunas({ cam, colores, prof, datos }) {
  const escena = new THREE.Scene(), r = azar(77), S = datos.S, mapa = { value: textura(datos.mapa) };
  const li = new THREE.Vector2(1, 1), L2 = new THREE.Vector3(-.74, .52, .42).normalize(), m4 = new THREE.Matrix4();
  const M = S.map((c, k) => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uCol: { value: colores[k] }, uLuz: { value: L2 }, uOjo: { value: cam.position }, uVe: { value: 1 }, uSem: { value: k * 3.7 }, uProf: prof, uLienzo: { value: li }, uCostra: mapa, uGiro: { value: new THREE.Matrix3() } } }), o = new THREE.Mesh(cuerpo(datos.piezas[k]), m); o.frustumCulled = false; o.userData = { c: new THREE.Vector3(...V.k(c, .74)), f: r() * 6, e: new THREE.Vector3(r() - .5, r() - .5, (r() - .5) * .8).normalize(), z: r() }; escena.add(o); return o; });
  // El óvalo se ajusta a lo que cabe en pantalla; cada pedazo se mece, pero no pierde su lugar.
  const forma = { cx: 0, cy: 2.1, rx: 6, ry: 5.4, esc: 1.15 }, w = new THREE.Vector3();
  return { escena, forma, piezas: M.map(o => o.geometry), costra: mapa.value, S, tam(a, b) { li.set(a, b); }, mueve(t, ve) { M.forEach((o, k) => { const a = ang(k), u = o.userData, s = forma.esc * (.92 + .2 * u.z); o.scale.setScalar(s); o.quaternion.setFromAxisAngle(u.e, .10 + .16 * Math.sin(t * .11 + u.f)); w.copy(u.c).applyQuaternion(o.quaternion).multiplyScalar(s); o.position.set(forma.cx + Math.cos(a) * forma.rx * (1 + .016 * Math.sin(t * .23 + u.f)), forma.cy + Math.sin(a) * forma.ry * (1 + .016 * Math.sin(t * .19 + u.f * 2)), -.9 + .9 * Math.sin(k * 2.1)).sub(w); o.material.uniforms.uGiro.value.setFromMatrix4(m4.makeRotationFromQuaternion(o.quaternion)); o.material.uniforms.uVe.value = sua(.15, .9, ve); }); } };
}
