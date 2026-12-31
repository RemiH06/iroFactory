// sideral · dos cosas que se dibujan como cintas de luz: los hilos que unen un repositorio con otro y las estrellas que
// se estiran en un salto.
import { BASE } from './glsl-base.js';

// Un hilo es una curva de Bézier de cientos de sistemas de largo que se ve bien pegada a cualquiera de sus puntas: los
// puntos se aprietan en los extremos, y los pulsos corren en esa misma medida, así llevan el mismo paso a toda escala.
// Detrás de la ficha (`uTexto`) se atenúan para que se lea.
export const VERT_HILO = /* glsl */`
  uniform mat3 uVista; uniform float uF, uPx; in vec3 aA, aB, aC, aE; in vec4 aH, aI; // k, sentido, fuerza, resaltado · radio del sistema, fase
  out vec3 vC; out float vX, vS; flat out vec3 vH;
  float reparte(float s, float k) { return s < .5 ? .5 * (exp(2. * k * s) - 1.) / (exp(k) - 1.) : 1. - .5 * (exp(2. * k * (1. - s)) - 1.) / (exp(k) - 1.); }
  void main() {
    float t = reparte(position.x, aH.x), u = 1. - t; vec3 q = aA * u * u * u + 3. * aB * u * u * t + 3. * aC * u * t * t + aE * t * t * t, p = uVista * q, d = uVista * (3. * u * u * (aB - aA) + 6. * u * t * (aC - aB) + 3. * t * t * (aE - aC));
    vec3 l = cross(normalize(d), p); l /= max(length(l), 1e-6); float D = length(p), an = (2.6 + 1.6 * aH.w) * uPx; p += l * position.y * an * D / uF;
    vX = position.y; vS = position.x; vH = vec3(aH.y, aI.y, aH.w); float a = aH.z * smoothstep(.10, .34, distance(q, aA) / aI.x) * smoothstep(.02, .30, distance(q, aE) / aI.x) * smoothstep(0., .25, D);
    vC = mix(vec3(.42, .66, 1.), vec3(1., .68, .36), aH.y * .5 + .5) * a; gl_Position = projectionMatrix * vec4(p, 1.); gl_Position.z = 0.; }`;
export const FRAG_HILO = /* glsl */`precision highp float; uniform float uT, uPx; uniform vec4 uTexto; in vec3 vC; in float vX, vS; flat in vec3 vH; out vec4 color;
  void main() { float v = fract(vH.x * vS * 15. - uT * .55 + vH.y), pulso = pow(v, 16.) + .22 * pow(v, 4.); vec2 f = max(uTexto.xy - gl_FragCoord.xy, gl_FragCoord.xy - uTexto.zw); color = vec4(vC * (.10 + .90 * smoothstep(0., 90. * uPx, max(f.x, f.y))) * exp(-vX * vX * 5.) * (.20 + .22 * vH.z + 1.9 * pulso), 0.); }`;

// En un salto, las estrellas son un tubo que corre hacia atrás: adelante se ven azules y atrás, rojas (efecto Doppler).
export const VERT_TRAZO = /* glsl */`
  uniform mat3 uVista; uniform float uF, uPx, uFuerza, uAvance, uLargo; uniform vec3 uEje; in vec4 aT; out vec3 vC; out vec2 vP; ${BASE}
  void main() { vec3 x, y; base(uEje, x, y); const float L = 9.; float z = mod(aT.z * L - uAvance, L) - .5, an = aT.x * 6.28318, r = .16 + 2.9 * aT.y; vec3 w = (x * cos(an) + y * sin(an)) * r, m = w + uEje * z, a = uVista * m, b = uVista * (m + uEje * (uLargo + .004));
    float q = position.y * .5 + .5; vec3 p = mix(a, b, q), l = cross(normalize(b - a), p); l /= max(length(l), 1e-6); float D = length(p); p += l * position.x * (1.1 + 1.5 * aT.w * aT.w) * uPx * D / uF;
    float c = dot(normalize(m), uEje); vC = mix(mix(vec3(1., .42, .22), vec3(1., .95, .86), smoothstep(-.5, .35, c)), vec3(.46, .66, 1.), smoothstep(.45, .95, c)) * (.10 + 1.3 * aT.w * aT.w * aT.w) * smoothstep(L - .5, L * .5, z) * smoothstep(-.5, -.1, z) * uFuerza;
    vP = vec2(position.x, q); gl_Position = projectionMatrix * vec4(p, 1.); gl_Position.z = 0.; }`;
export const FRAG_TRAZO = /* glsl */`precision highp float; in vec3 vC; in vec2 vP; out vec4 color; void main() { color = vec4(vC * exp(-vP.x * vP.x * 4.) * (1. - vP.y) * 1.6, 0.); }`;
