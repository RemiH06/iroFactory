// ══════════════════════════════════════════════════════
// El esmalte · material del jarrón sobre MeshPhysicalMaterial. Lee el dibujo
// (R línea, G aguada) y decide el color:
//   día · cobalto bajo vidriado: cinco tonos, halo de difusión y motas donde
//     el pigmento se junta;   noche · wujin, negro espejo, con oro encima.
// También compone lo que se mueve sobre la pintura: los dos fénix, el frente
// de fuego al hornear y las grietas que sanan en oro.
//   esmaltes(THREE, oscuro) → { U, material(pintado, tintaPropia, sinAves) }
//   U son los uniforms compartidos; jarron-3d.js los anima.
// ══════════════════════════════════════════════════════
import { ALTO, ARCO, AVE, NIDOS } from './perfil.js';
const f = n => n.toFixed(4);

const FUNCIONES = `
varying vec2 vI; varying float vH, vR;
uniform sampler2D uInk, uAve; uniform vec4 uAves[2]; uniform vec2 uDonde;
uniform float uFrente, uDe, uA, uCalor, uPinta, uT, uVuelo, uGrieta, uCura;
float gOro, gNoche, gFuego, gVeta;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p){ return vec2(h21(p), h21(p + 17.7)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
// Distancia sobre el esmalte, en unidades del jarrón
vec2 sobre(vec2 a){ return vec2((fract(vI.x - a.x + .5) - .5) * 6.28318 * vR, (vI.y - a.y) * ${f(ARCO)}); }
// Un fénix: lleva el punto del esmalte a su dibujo. La cola ondula siempre un
// poco; en vuelo ondula más y las alas baten. Devuelve línea, aguada, silueta.
vec3 fenix(vec4 a, float vuela, float fase, out vec2 halo){
  vec2 p = sobre(a.xy) / a.w; float c = cos(a.z), s = sin(a.z);
  vec2 q = vec2(p.x * c + p.y * s, p.y * c - p.x * s);
  float cola = 1. - smoothstep(-2.8, -.5, q.x), ala = (1. - smoothstep(-.1, .25, q.x)) * (1. - smoothstep(-.35, 0., q.y));
  q.y -= sin(q.x * 2.3 + uT * mix(.9, 6., vuela) + fase) * mix(.05, .2, vuela) * cola;
  q.y /= 1. + ala * (.02 * sin(uT * .9 + fase) + .24 * vuela * sin(uT * 9.));
  vec2 t = (q - vec2(${f(AVE[0])}, ${f(AVE[1])})) / vec2(${f(AVE[2] - AVE[0])}, ${f(AVE[3] - AVE[1])});
  float caja = step(0., t.x) * step(t.x, 1.) * step(0., t.y) * step(t.y, 1.);
  vec3 r = texture2D(uAve, t).rgb * caja; halo = texture2D(uAve, t, 3.).rg * caja; r.b = max(r.b, r.r); return r;
}
// Distancia a la orilla de una celda de Voronoi, con periodo n en la vuelta
float orilla(vec2 p, float n){
  vec2 i = floor(p), f = fract(p), mg, mr; float md = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = i + g; c.x = mod(c.x, n); vec2 r = g + h22(c) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  md = 8.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), c = i + g; c.x = mod(c.x, n); vec2 r = g + h22(c) - f; if (dot(mr - r, mr - r) > .00001) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); }
  return md;
}`;

const color = (pintado, aves) => `#include <color_fragment>
{
  float n = vn(vI * vec2(26., 30.)) * .6 + vn(vI * vec2(90., 100.)) * .4;
  float d = uFrente - (vH + (n - .5) * .09);
  gNoche = mix(uDe, uA, smoothstep(-.008, .008, d));
  gFuego = uCalor * (exp(-d * d / .0005) * 1.5 + step(0., d) * exp(-d * 9.) * .55 + step(d, 0.) * exp(d * 22.) * .35);
  vec2 k = vec2(0.), halo = vec2(0.);
  ${pintado ? 'k = texture2D(uInk, vI).rg; halo = texture2D(uInk, vI, 3.2).rg;' : ''}
  ${aves ? 'vec2 ha; for (int i = 0; i < 2; i++) { vec3 a = fenix(uAves[i], i == 0 ? uVuelo : 0., float(i) * 2.4, ha); k = mix(k, a.rg, a.b); halo = mix(halo, ha, a.b); }' : ''}
  float llega = smoothstep(-.03, .03, uPinta - (1. - vH) - (n - .5) * .12); k *= llega; halo *= llega;
  float mota = vn(mat2(.8, .6, -.6, .8) * vI * 620.) * .5 + vn(mat2(.28, .96, -.96, .28) * vI * 270.) * .5;
  float capa = vn(vI * vec2(150., 60.));
  // cobalto: aguada en cinco tonos y línea cargada
  float agua = k.g * (.8 + .32 * capa);
  vec3 vid = lin(vec3(.925, .948, .955)) * (.985 + .03 * n);
  vec3 c1 = lin(vec3(.60, .73, .885)), c2 = lin(vec3(.265, .415, .70)), c3 = lin(vec3(.115, .20, .47)), c4 = lin(vec3(.06, .095, .25));
  vec3 dia = mix(vid, c1, smoothstep(0., .3, agua)); dia = mix(dia, c2, smoothstep(.22, .66, agua)); dia = mix(dia, c3, smoothstep(.6, 1.05, agua));
  dia = mix(dia, dia * vec3(.80, .885, .985), clamp(halo.r * .9 + halo.g * .25, 0., 1.));
  dia = mix(dia, c3, k.r * .93);
  dia = mix(dia, c4, clamp(k.r + agua * .6, 0., 1.) * smoothstep(.5, .85, mota) * .6);
  // oro sobre negro espejo: la línea llena, la aguada gastada
  float pelo = .5 + .5 * vn(vec2(vI.x * 520. + vI.y * 1300., vI.y * 190. - vI.x * 60.));
  gOro = clamp(max(k.r * 1.05, k.g * k.g * .62 * pelo), 0., 1.) * (.93 + .07 * mota);
  vec3 negro = lin(vec3(.075, .06, .062)), oro = mix(vec3(.86, .42, .09), vec3(1., .66, .23), clamp(k.r + capa * .3, 0., 1.));
  vec3 noche = mix(negro, oro, gOro);
  gVeta = 0.;
  if (uGrieta > 0.) {
    vec2 g = vec2(vI.x * 14., vI.y * 13.) + (vec2(vn(vI * 34.), vn(vI * 34. + 9.)) - .5) * .24;
    float r = (1. - smoothstep(.012, .03, orilla(g, 14.))) * (1. - smoothstep(uGrieta * 9. - .5, uGrieta * 9., length(sobre(uDonde)) + (n - .5) * 1.4));
    vec3 veta = vec3(.95, .60, .19); dia = mix(dia, mix(c4 * .5, veta, uCura), r); noche = mix(noche, mix(vec3(.6, .61, .66), veta, uCura), r);
    gVeta = r * uCura; gOro *= 1. - r;
  }
  diffuseColor.rgb = mix(dia, noche, gNoche);
}`;

export function esmaltes(THREE, oscuro) {
  const U = {
    uInk: { value: null }, uAve: { value: null }, uAves: { value: NIDOS.map(n => new THREE.Vector4(n.u, n.v, -0.04, 0.96)) }, uDonde: { value: new THREE.Vector2(0.5, 0.5) },
    uFrente: { value: 2 }, uDe: { value: 0 }, uA: { value: oscuro ? 1 : 0 }, uCalor: { value: 0 }, uPinta: { value: 0 }, uT: { value: 0 }, uVuelo: { value: 0 }, uGrieta: { value: 0 }, uCura: { value: 0 }
  };
  const material = (pintado, tinta, sinAves = false) => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.035 });
    // variantes con código distinto: sin esto Three reutilizaría el primer programa
    m.customProgramCacheKey = () => `esmalte-${+pintado}-${+(!!tinta || sinAves)}`;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, tinta ? { uInk: { value: tinta } } : {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vI; varying float vH, vR;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvI = uv; vR = length(position.xz); vH = position.y / ${f(ALTO)};`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FUNCIONES}`)
        .replace('#include <color_fragment>', color(pintado, pintado && !tinta && !sinAves))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(.42, mix(.16, .3, gOro), gNoche), .28, gVeta);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = max(gOro * gNoche, gVeta);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(1., .13, .015), vec3(1., .62, .22), clamp(gFuego, 0., 1.)) * gFuego * 2.2;')
        // el oro va encima del vidriado: ahí la capa brillante casi desaparece
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - .8 * gOro * gNoche;');
    };
    return m;
  };
  return { U, material };
}
