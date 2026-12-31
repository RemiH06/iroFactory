// sideral · trozos de sombreador que comparten las piezas del cielo, y las dos texturas 3D de ruido y de cráteres:
// se dibujan una vez y se repiten; rojo es la altura y el resto, su pendiente.
export const RAYO = /* glsl */`
  uniform mat3 uGira; uniform vec2 uTan, uRes, uCorre; // de la pantalla a la dirección en el espacio
  vec3 rayo() { return normalize(uGira * vec3((gl_FragCoord.xy / uRes * 2. - 1. - uCorre) * uTan, -1.)); }`;
export const BASE = /* glsl */`
  void base(vec3 e, out vec3 x, out vec3 y) { x = normalize(cross(abs(e.z) < .9 ? vec3(0., 0., 1.) : vec3(1., 0., 0.), e)); y = cross(e, x); }`;
export const LLENA = /* glsl */`out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export const RUIDO = /* glsl */`
  precision highp float; precision highp int; in vec2 vUv; out vec4 color; uniform float uZ;
  float az(ivec3 p, int per, int s) { p = ((p % per) + per) % per; uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u + uint(p.z) * 2147483647u + uint(s) * 1274126177u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; h *= 2246822519u; return float((h ^ (h >> 13)) & 65535u) / 65535.; }
  vec4 n(vec3 x, int per, int s) {
    ivec3 i = ivec3(floor(x)); vec3 f = fract(x), u = f*f*f*(f*(f*6.-15.)+10.), du = 30.*f*f*(f*(f-2.)+1.);
    float a = az(i,per,s), b = az(i+ivec3(1,0,0),per,s), c = az(i+ivec3(0,1,0),per,s), d = az(i+ivec3(1,1,0),per,s), e = az(i+ivec3(0,0,1),per,s), g = az(i+ivec3(1,0,1),per,s), h = az(i+ivec3(0,1,1),per,s), k = az(i+ivec3(1,1,1),per,s);
    float k0=a,k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+h,k6=a-b-e+g,k7=-a+b+c-d+e-g-h+k;
    return vec4(-1.+2.*(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z), 2.*du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z, k2+k5*u.z+k4*u.x+k7*u.z*u.x, k3+k6*u.x+k5*u.y+k7*u.x*u.y)); }
  void main() { vec3 p = vec3(vUv, uZ); vec4 s = vec4(0.); float a = .62; int f = 5; for (int i = 0; i < 3; i++) { vec4 v = n(p * float(f) + float(i) * .37, f, i + 3); s += a * vec4(v.x, v.yzw * float(f)); a *= .5; f = f * 2 + 1; } color = s; }`;
export const CRATER = /* glsl */`
  precision highp float; precision highp int; in vec2 vUv; out vec4 color; uniform float uZ; const int P = 5;
  vec4 az4(ivec3 p) { p = ((p % P) + P) % P; uint h = uint(p.x + p.y * 57 + p.z * 131 + 7) * 2654435761u; vec4 r; for (int i = 0; i < 4; i++) { h ^= h >> 15; h *= 2246822519u; h ^= h >> 13; r[i] = float(h & 65535u) / 65535.; } return r; }
  float alto(vec3 x) { ivec3 i = ivec3(floor(x)); vec3 f = fract(x); float s = 0.;
    for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { ivec3 o = ivec3(a, b, c); vec4 h = az4(i + o); if (fract(h.w * 17.3) > .62) continue; float R = mix(.12, .78, h.w * h.w * h.w); float d = length(vec3(o) + h.xyz - f) / R;
      s += R * (d < 1. ? (d * d - 1.) * .55 * smoothstep(0., .25, 1.15 - d) : 0.) + R * .32 * exp(-pow((d - 1.) / .17, 2.)); } return s; }
  void main() { vec3 p = vec3(vUv, uZ) * float(P); float e = .04, h = alto(p); color = vec4(h, vec3(alto(p + vec3(e,0,0)) - h, alto(p + vec3(0,e,0)) - h, alto(p + vec3(0,0,e)) - h) / e * float(P)); }`;
