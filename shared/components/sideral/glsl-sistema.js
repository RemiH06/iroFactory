// sideral · lo que rodea a una estrella: la cáscara que suelta al apagarse, las órbitas y el cinturón de polvo.
import { RAYO } from './glsl-base.js';

export const FRAG_CASCARA = /* glsl */`
  precision highp float; precision highp sampler3D; ${RAYO} uniform sampler3D uRuido; uniform vec3 uCentro, uEje; uniform float uR, uFuerza, uSem, uPaso; out vec4 color;
  void main() { vec3 d = rayo(); float b = dot(d, uCentro), h = b * b - dot(uCentro, uCentro) + uR * uR; if (h <= 0.) discard; h = sqrt(h); float t0 = max(0., b - h), t1 = b + h; if (t1 <= 0.) discard; const int K = 18; float dt = (t1 - t0) / float(K), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 E = vec3(0.);
    for (int i = 0; i < K; i++) { vec3 p = (d * (t0 + (float(i) + j) * dt) - uCentro) / uR; float z = dot(p, uEje); vec3 q = p - uEje * z * .30; vec4 n = textureLod(uRuido, p * .62 + uSem, 0.); float f = textureLod(uRuido, p * 2.3 + uSem + n.yzw * .012, 0.).x, r = length(q) * 1.28 + .055 * n.x + .02 * f, cin = 1. - .72 * smoothstep(.35, .95, abs(z) / max(length(p), .05));
      float hebra = .35 + 1.3 * smoothstep(-.25, .6, f + .4 * n.x), o = exp(-pow((r - .56) / .06, 2.)) * cin * hebra, hi = exp(-pow((r - .69 - .02 * f) / .055, 2.)) * cin * hebra * 1.1, he = exp(-pow(r / .46, 4.)) * .16, fuera = exp(-pow((r - .93 - .05 * n.x) / .035, 2.)) * smoothstep(-.1, .8, f) * .16;
      E += (o * vec3(.10, .78, .62) + hi * vec3(1., .24, .14) + he * vec3(.16, .36, 1.) + fuera * vec3(.9, .12, .16)) * dt / uR; }
    color = vec4(E * uFuerza * smoothstep(0., .12, 1. - sqrt(max(0., dot(uCentro, uCentro) - b * b)) / uR), 0.); }`;
export const VERT_ORBITA = /* glsl */`uniform mat3 uVista; uniform vec3 uCentro; uniform float uLado; out vec2 vP; void main() { vP = position.xy * 1.08; gl_Position = projectionMatrix * vec4(uVista * (uCentro + vec3(vP * uLado, 0.)), 1.); gl_Position.z = 0.; }`;
export const FRAG_ORBITA = /* glsl */`precision highp float; uniform float uR[24]; uniform int uN; uniform float uAlfa; in vec2 vP; out vec4 color;
  void main() { float r = length(vP), w = fwidth(r), a = 0.; for (int i = 0; i < uN; i++) a = max(a, 1. - smoothstep(.1, 1.05, abs(r - uR[i]) / w)); a *= uAlfa * (1. - smoothstep(.004, .03, w)); if (a < .002) discard; color = vec4(vec3(.50, .58, .72) * a, 0.); }`;

// Los granos giran como manda Kepler, más rápido cerca de la estrella; de cerca, los más grandes se ven como piedras.
export const VERT_POLVO = /* glsl */`
  uniform mat3 uVista; uniform vec3 uCentro; uniform vec2 uAncho; uniform float uLado, uPx, uF, uT, uAlfa; in vec4 aG; out vec3 vC; // ángulo, radio, altura y tamaño, de 0 a 1
  void main() { float r = mix(uAncho.x, uAncho.y, aG.y), an = aG.x * 6.28318 + uT * .012 * pow(r, -1.5), d = uAncho.y - uAncho.x; vec3 rel = vec3(cos(an) * r, sin(an) * r, (aG.z - .5) * d * .30), p = uCentro + rel * uLado;
    float D = length(p), px = .0016 * (.25 + 2.2 * pow(aG.w, 9.)) * uLado / D * uF; vec3 e = p / D; float fase = .45 + .55 * dot(normalize(rel), -e), cerca = smoothstep(.0, .05, D / uLado);
    float ancho = max(px, 1.05 * uPx); vC = mix(vec3(.50, .42, .33), vec3(.42, .43, .46), fract(aG.w * 7.)) * (.10 + .9 * fase) * min(1., .30 + px / uPx) * (.45 + .8 * aG.w) * uAlfa * cerca * 1.5; gl_Position = projectionMatrix * vec4(uVista * p, 1.); gl_Position.z = 0.; gl_PointSize = min(ancho * 1.6, 9. * uPx); }`;
