// sideral · una galaxia es un plano con espesor y un bulto que el polvo tapa por delante; aquí también va lo que está
// infinitamente lejos: estrellas sin nombre, galaxias del fondo y la franja de la galaxia vista desde adentro.
import { RAYO, BASE } from './glsl-base.js';

export const VERT_GALAXIA = /* glsl */`
  uniform mat3 uVista; uniform vec3 uCentro; uniform float uR; ${BASE}
  void main() { float D = length(uCentro); vec3 e = uCentro / max(D, 1e-6), x, y; base(e, x, y);
    if (D < uR * 2.2) gl_Position = vec4(position.xy, 0., 1.);
    else { float l = uR / sqrt(D * D - uR * uR) * 1.01; gl_Position = projectionMatrix * vec4(uVista * (e + (x * position.x + y * position.y) * l), 1.); gl_Position.z = 0.; } }`;
export const FRAG_GALAXIA = /* glsl */`
  precision highp float; ${RAYO} uniform vec3 uCentro, uU, uV, uN, uBulto; uniform float uR, uFuerza, uEmax, uMargen, uTex; uniform sampler2D uMapa; out vec4 color;
  void main() {
    vec3 d = rayo(); float dn = dot(d, uN), cn = dot(uCentro, uN); if (abs(dn) < 1e-3) dn = dn < 0. ? -1e-3 : 1e-3; vec3 E = vec3(0.); float polvo = 0., t0 = cn / dn, lod = 0.;
    { vec3 p = d * t0 - uCentro; vec2 uv = vec2(dot(p, uU), dot(p, uV)) / uR * .5 + .5; float an = 2. * uTan.y / uRes.y * abs(t0) / uR * .5 * uTex; lod = max(0., log2(an / sqrt(max(abs(dn), .05)))); }
    for (int i = 0; i < 3; i++) { float z = float(i == 2 ? -1 : i) * .017 * uR, t = (cn + z) / dn; if (t <= 0.) continue; vec3 p = d * t - uCentro; vec2 uv = vec2(dot(p, uU), dot(p, uV)) / uR * .5 + .5; if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) continue;
      float w = i == 0 ? .64 : .18; vec4 m = textureLod(uMapa, uv, i == 0 ? lod : max(lod + 1., 4.2)); E += pow(m.rgb, vec3(2.6)) * uEmax * w; polvo += m.a * w; }
    E *= mix(1., min(1. / abs(dn), 2.4), .45); float ro = uR / uMargen, tc = max(0., dot(uCentro, d)); vec3 q = uCentro - d * tc; q += uN * dot(q, uN) * .35; float b = length(q) / ro;
    float B = uBulto.x * (exp(-b / uBulto.y * 1.5) * 1.9 + .10 * exp(-b / (uBulto.y * 2.4))) * smoothstep(1., .5, b); vec3 tap = exp(-polvo * 3.4 * vec3(.62, .92, 1.25) * mix(1., 2.2, 1. - abs(dn)));
    E += B * vec3(1., .80, .58) * (.42 + .58 * tap); color = vec4(pow(E, vec3(1.55)) * .62 * uFuerza, 0.);
  }`;
export const VERT_GRANO = /* glsl */`
  uniform mat3 uVista; uniform vec3 uCentro, uU, uV, uN; uniform float uDom, uPx, uK, uFuerza; in vec4 aP, aC; out vec3 vC;
  void main() { vec3 p = uCentro + (uU * aP.x + uV * aP.y + uN * aP.z) * uDom; float D = length(p) / uK; // en radios de sistema
    float cerca = smoothstep(1.5, 9., D), f = clamp(pow(uDom / uK / D, .8), .25, 5.); vC = aC.rgb * aC.a * f * 1.15 * cerca * uFuerza; gl_Position = projectionMatrix * vec4(uVista * p, 1.); gl_Position.z = 0.; gl_PointSize = uPx * (1.5 + 1.5 * aC.a * min(f, 2.)) * (cerca > 0. ? 1. : 0.); }`;
export const FRAG_GRANO = /* glsl */`precision highp float; in vec3 vC; out vec4 color; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = dot(p, p); if (r > 1.) discard; color = vec4(vC * exp(-r * 3.2), 0.); }`;
export const VERT_LEJOS = /* glsl */`uniform mat3 uVista; uniform float uPx, uFuerza; in vec4 aC; in vec2 aF; out vec3 vC; flat out vec2 vF; void main() { vC = aC.rgb * uFuerza; vF = aF; gl_Position = projectionMatrix * vec4(uVista * position, 1.); gl_Position.z = 0.; gl_PointSize = aC.a * uPx; }`;
export const FRAG_HONDO = /* glsl */`precision highp float; in vec3 vC; flat in vec2 vF; out vec4 color; // una galaxia del fondo: inclinada, con núcleo
  void main() { vec2 p = (gl_PointCoord * 2. - 1.); float c = cos(vF.x), s = sin(vF.x); p = vec2(c * p.x + s * p.y, (-s * p.x + c * p.y) / vF.y); float r = length(p); if (r > 1.) discard; float a = atan(p.y, p.x), br = 1. + .5 * cos(2. * a + 7. * log(r + .08)) * step(.45, vF.y) * smoothstep(.1, .4, r); color = vec4(vC * (exp(-r * 4.2) * br + .8 * exp(-r * r * 60.)) * (1. - r * r), 0.); }`;
export const BANDA = /* glsl */`
  precision highp float; precision highp sampler3D; in vec2 vUv; out vec4 color; uniform sampler3D uRuido; uniform mat3 uCara; // la franja de la galaxia vista desde adentro
  void main() { vec3 d = normalize(uCara * vec3(vUv * 2. - 1., 1.)), B = normalize(vec3(.60, .456, .656)), X = normalize(cross(B, vec3(0., 0., 1.))); float b = dot(d, B), l = dot(d, X); vec4 a = textureLod(uRuido, d * .33 + .2, 0.), e = textureLod(uRuido, d * 1.1 + a.yzw * .02, 0.), f = textureLod(uRuido, d * 3.3 + .6, 0.);
    float an = .085 + .11 * smoothstep(-.2, 1., l), g = exp(-pow(abs(b + .03 * a.x) / an, 1.5)) * (.38 + .62 * smoothstep(-.7, 1., l)) * (1. + .5 * e.x + .3 * f.x);
    float r = exp(-pow((b + .045 * a.x + .02 * e.x) / .045, 2.)) * smoothstep(-.35, .55, e.x + .55 * a.x + .5 * f.x + .1) + .5 * exp(-pow(b / .12, 2.)) * smoothstep(.15, .7, e.x + .5 * f.x);
    vec3 c = max(0., g) * mix(vec3(.60, .72, 1.), vec3(1., .80, .58), smoothstep(-.1, .9, l) * .8 + .1) * exp(-r * 2.3 * vec3(.6, .9, 1.2)); float h = smoothstep(.62, .95, e.x + .4 * f.x) * exp(-pow(b / .1, 2.)); color = vec4(c * mix(.17, .095, smoothstep(.1, .9, l)) + h * vec3(.10, .016, .022), 1.); }`;
export const FRAG_FONDO = /* glsl */`precision highp float; ${RAYO} uniform samplerCube uBanda; uniform float uFuerza; uniform vec3 uTinte; out vec4 color; void main() { color = vec4(texture(uBanda, rayo()).rgb * uFuerza * uTinte, 0.); }`;
