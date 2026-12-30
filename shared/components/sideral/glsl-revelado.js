// sideral · el revelado: el halo se suma en seis tamaños y la luz se vuelve foto a color o placa en negativo.
export const BAJA = /* glsl */`precision highp float; in vec2 vUv; uniform sampler2D uA; uniform vec2 uPaso; uniform float uTope, uParte; out vec4 color; vec3 L(vec2 o) { return min(textureLod(uA, min(vUv * uParte + o * uPaso, vec2(uParte) - uPaso * .5), 0.).rgb, uTope); }
  void main() { vec3 c = L(vec2(0.)) * .125 + (L(vec2(-2, -2)) + L(vec2(2, -2)) + L(vec2(-2, 2)) + L(vec2(2, 2))) * .03125 + (L(vec2(0, -2)) + L(vec2(0, 2)) + L(vec2(-2, 0)) + L(vec2(2, 0))) * .0625 + (L(vec2(-1, -1)) + L(vec2(1, -1)) + L(vec2(-1, 1)) + L(vec2(1, 1))) * .125; color = vec4(c, 1.); }`;
export const SUBE = /* glsl */`precision highp float; in vec2 vUv; uniform sampler2D uA; uniform vec2 uPaso; uniform float uPeso; out vec4 color; vec3 L(float x, float y) { return textureLod(uA, vUv + vec2(x, y) * uPaso, 0.).rgb; }
  void main() { color = vec4((L(0., 0.) * 4. + (L(-1., 0.) + L(1., 0.) + L(0., -1.) + L(0., 1.)) * 2. + L(-1., -1.) + L(1., -1.) + L(-1., 1.) + L(1., 1.)) / 16. * uPeso, 1.); }`;
export const REVELA = /* glsl */`
  precision highp float; precision highp sampler3D; in vec2 vUv; uniform sampler2D uLuz, uGlow; uniform sampler3D uRuido; uniform float uModo, uPx, uGlowN, uGlowD, uExpo; uniform float uParte; uniform vec2 uTodo; uniform vec3 uNoche, uPapel, uTinta; out vec4 color;
  float az(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 aGama(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  void main() {
    vec3 L = max(textureLod(uLuz, vUv * uParte, 0.).rgb, 0.), G = textureLod(uGlow, vUv, 0.).rgb; vec2 px = gl_FragCoord.xy / uPx; vec3 n = vec3(0.), d = vec3(0.); float D = 0.;
    float gr = az(floor(gl_FragCoord.xy)) - .5;
    if (uModo < 1.) { vec3 c = (L + G * uGlowN) * uExpo; float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(dot(c, vec3(.3, .45, .25))), smoothstep(1.2, 14., m) * .8); c = 1. - exp(-c * 1.25); n = aGama(uNoche + c * (1. - uNoche)); }
    if (uModo > 0.) { // la emulsión de 1890 casi solo ve el azul; la densidad crece con el logaritmo de la luz y se satura
      float E = dot(L * 1.0 + G * uGlowD, vec3(.13, .35, .52)) * 1.0; D = E * 2.6; D = pow(D, .86); D = D / (1. + D) * 1.13; D = min(D, 1.0);
      float nb = textureLod(uRuido, vec3(px * .0009, .3), 0.).x, gf = (az(floor(px * 1.6)) + az(floor(px * .9 + 7.)) - 1.); vec2 b = min(vUv, 1. - vUv) * uTodo / uPx; float orilla = exp(-min(b.x, b.y) / 26.) * .055 + .02 * smoothstep(.2, .8, nb);
      D = clamp(D + orilla + gf * (.018 + .11 * D * (1. - D)), 0., 1.); d = mix(uPapel * (1. + .018 * nb), uTinta, D); }
    float k = uModo <= 0. ? 0. : uModo >= 1. ? 1. : smoothstep(0., .34, uModo * 2.1 - .62 * (1. - D) - 1.04 * clamp(vUv.x * .74 + (1. - vUv.y) * .26 + .035 * sin(vUv.y * 9. + vUv.x * 4.) + .02 * sin(vUv.y * 23.), 0., 1.)); // el baño recorre la placa y lo más denso sale primero
    color = vec4(mix(n, d, k) + gr / 255. * 1.6, 1.);
  }`;
