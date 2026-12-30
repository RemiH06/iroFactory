// El fondo de las deidades. En el índice, cada gema proyecta su sombra teñida y lleva alrededor la planta de su talla;
// en la ficha, la figura de la deidad crece en anillos grabados y su color ocupa lo de afuera. Todas las figuras son
// una sola curva radial r(ángulo) guardada en textura: mezclarlas es mezclar números, así que una se vuelve otra sin saltos.
import * as THREE from 'three';
import { RUIDO } from './superficies.js';
import { FIGURAS } from './cuerpos.js';

export const N = 512, VENTANA = 2.35;   // puntos de cada curva · tamaño de la ventana por la que se abre el Genio
const TAU = Math.PI * 2;
// r(a) de un polígono visto desde su centro: dónde lo corta un rayo. La figura de Issho es nula: un círculo que no cierra.
const radial = F => Float32Array.from({ length: N }, (_, i) => { const a = (i + .5) / N * TAU, x = Math.sin(a), y = Math.cos(a); let r = 9; for (let k = 0; k < F.length; k++) { const p = F[k], q = F[(k + 1) % F.length], ex = q[0] - p[0], ey = q[1] - p[1], d = x * ey - y * ex; if (Math.abs(d) < 1e-9) continue; const t = (p[0] * ey - p[1] * ex) / d, s = (p[0] * y - p[1] * x) / d; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) r = Math.min(r, t); } return r; });
export const CURVAS = [null, ...FIGURAS.map((F, k) => (k ? radial(F) : new Float32Array(N).fill(1))), new Float32Array(N).fill(1)];
const tex = f => { const t = new THREE.DataTexture(new Uint16Array(N * f), N, f, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; return t; }, medio = THREE.DataUtils.toHalfFloat;
export function figuras() {
  const todas = tex(14), una = tex(1); for (let k = 1; k <= 13; k++) for (let i = 0; i < N; i++) todas.image.data[k * N + i] = medio(CURVAS[k][i]); todas.needsUpdate = true; let puesta = '';
  // Mezcla de las figuras según cuánto está presente cada deidad.
  return { todas, una, mezcla(p) { const s = p.reduce((a, b) => a + b, 0) || 1, clave = p.map(x => (x / s).toFixed(3)).join(); if (clave === puesta) return; puesta = clave; for (let i = 0; i < N; i++) { let r = 0; for (let k = 1; k <= 13; k++) if (p[k] > 1e-4) r += p[k] / s * CURVAS[k][i]; una.image.data[i] = medio(r || 1); } una.needsUpdate = true; } };
}
export const radioEn = (k, a) => CURVAS[k][Math.floor(((a / TAU % 1) + 1) % 1 * N)];

export const LAMINARIO = /* glsl */`
precision highp float; precision highp int; in vec2 vU; layout(location = 0) out vec4 oD; layout(location = 1) out vec4 oN;
uniform vec4 uMira, uClaro, uGem[14], uCen; uniform float uPx, uDprC, uBorra, uClaroK, uFicha, uGiroE, uTinte, uNegra; uniform vec3 uTono[16], uLuzP[16], uTonoF, uLuzF; uniform sampler2D uRu, uProf, uTodas, uUna;
${RUIDO}
#define TAU 6.2831853
float I = 0.; vec3 K = vec3(0.), L = vec3(0.);
float tr(float d, float w){ return smoothstep(w*uDprC + .75, w*uDprC - .75, abs(d)/uPx); }
float raya(float x, float f, float esp){ float l = log2(f*esp*uDprC), l0 = floor(l), k = 1. - (l - l0), P = exp2(l0 + 1.), px = P/f; return min(abs(fract(x/P + .5) - .5)*px, abs(fract(x/P) - .5)*px/max(k, .02))*2.*(1. + k)/px; }
float graba(float d, float t){ return (1. - smoothstep(t - .14, t + .14, d))*smoothstep(0., .05, t); }
void tinta(float a, vec3 luz){ I = 1. - (1. - I)*(1. - clamp(a, 0., 1.)); L += luz*a; }
vec3 abso(vec3 c){ return -log(max(c, vec3(.03))); }
float rn(vec2 p){ return textureLod(uRu, p*.12, 0.).r; }
void main(){
  vec2 p = uMira.xy + (vU - .5)*vec2(uMira.z*uMira.w, uMira.z);
  { vec2 q = pow(abs((vU - uClaro.xy)/uClaro.zw), vec2(4.)); if(uClaroK > .99 && pow(q.x + q.y, .25) < .70){ oD = vec4(1.); oN = vec4(0.); return; } }

  // ── Cada gema: su sombra teñida, la planta de su talla y su compás ──
  { for(int k = 1; k <= 13; k++){ vec4 g = uGem[k]; vec2 v = p - g.xy; float R = g.z, l = length(v); if(R < .02 || l > R*2.7) continue; vec3 t = uTono[k], lz = uLuzP[k]; float a = atan(v.x, v.y);
      vec2 s = (v - vec2(.34, -.50)*R)/R; float re = textureLod(uTodas, vec2(atan(s.x, s.y)/TAU, (float(k) + .5)/14.), 0.).r, so = length(s*vec2(1., 1.12))/re, n1 = rn(v*2.3 + float(k)*3.);
      float om = smoothstep(1.12, .62, so), cau = pow(1. - abs(rn(s*2.6 + float(k)) - .5)*2., 7.)*smoothstep(1.02, .3, so); if(k == 5){ K += abso(vec3(.66,.62,.66))*om*.8; } else { K += abso(mix(t, vec3(.80), .25))*om*(.62 + .5*(n1 - .5)); K = mix(K, K*.22, cau*.85*om); }
      tinta(graba(raya(v.x*.55 + v.y*.84, uPx, 4.6), .42*om*(1. - cau)), lz*.10); L += lz*(om*.10 + cau*om*.55)*(k == 5 ? .2 : 1.);
      if(k < 13){ float r = textureLod(uTodas, vec2(a/TAU, (float(k) + .5)/14.), 0.).r*R, d = l - r*1.38, e = l - r*1.38 - .05*R; float nit = .35 + .65*g.w; tinta(tr(d, .40 + .5*g.w)*nit, mix(vec3(.72), lz, .5)*.7); tinta(tr(e, .28)*step(.62, fract(a/TAU*72.))*nit*.9, lz*.6); }
      else { float u = l/R - 1.22 - .30*fract(a/TAU + .08), e = smoothstep(0., .10, fract(a/TAU + .08))*smoothstep(1., .80, fract(a/TAU + .08)); tinta(tr(u*R, .5 + .5*g.w)*e*(.45 + .55*g.w), lz*.8); } } }

  // ── Ficha: los anillos de la figura ──
  if(uFicha > .004){ vec2 q = (p - uCen.xy)/uCen.z; float a = atan(q.x, q.y)/TAU, r = length(q)/textureLod(uUna, vec2(a, .5), 0.).r, w = uFicha, n1 = rn(q*.55 + 3.), n2 = rn(q*1.7), en = r - ${VENTANA}; float gx = uPx/uCen.z/textureLod(uUna, vec2(a, .5), 0.).r;
    float fuera = smoothstep(-gx, gx, en), x = r*2. + uGiroE*a*2., f = 2.*gx;
    float t = fuera*(.56*exp(-en*.55)*(.45 + 1.1*n1) + .06) + (1. - fuera)*.13*smoothstep(1.2, 2.35, r)*(.5 + n1); tinta(graba(raya(x, f, 5.), t*w), mix(vec3(.62), uLuzF, .72)*.42*exp(-max(0., en)*.35));
    float bo = 0.; bo = max(bo, tr((r - ${VENTANA})*uCen.z, 1.)); bo = max(bo, tr((r - ${VENTANA} - .11)*uCen.z, .45)*.9); bo = max(bo, tr((r - 3.34)*uCen.z, .7)*.8); bo = max(bo, tr((r - 4.75)*uCen.z, .6)*.7); bo = max(bo, tr((r - 6.7)*uCen.z, .5)*.6); tinta(bo*w*(1. - uGiroE), mix(vec3(.8), uLuzF, .6)*.95);
    float mar = step(.5, fract(a*180.))*smoothstep(gx, -gx, abs(r - ${VENTANA} - .17) - .035)*(1. - uGiroE); tinta(mar*w*.7, uLuzF*.6);
    // el color de la deidad se queda afuera de su figura, con la orilla mojada
    float man = en + .55*(n2 - .5), va = fuera*w*uTinte, agua = exp(-max(0., en)*.40)*(.72 + .75*(n1 - .3)), or = exp(-pow(en/.10, 2.))*.55; K += abso(uTonoF)*va*(agua*(.62 + .34*uNegra) + or*(1. - uNegra)); L += uLuzF*va*(.36*exp(-max(0., en)*.62) + .10*n1*exp(-max(0., en)*.25)); tinta(uNegra*va*graba(raya(p.x*.5 + p.y*.86, uPx, 4.4), .62*exp(-max(0., en)*.30)), vec3(.4,.34,.6)*.06);
    // Issho no tiene figura ni dibujo de origen: queda como en su instante, el negro dentro del blanco
    if(uGiroE > .004){ float l = length(q), e = uGiroE*w, d1 = smoothstep(gx, -gx, l - 1.42)*e, d2 = smoothstep(gx, -gx, l - 1.62)*(1. - d1)*e; I *= 1. - d2; K *= 1. - max(d1, d2); L *= 1. - max(d1, d2); tinta(d1*(1. - .42*(1. - smoothstep(.06, .24, raya(l, gx, 4.4)))*(.4 + n1)), vec3(0.)); tinta(max(tr((l - 1.42)*uCen.z, .8), tr((l - 1.62)*uCen.z, .8))*e, vec3(.86,.74,1.)); tinta(graba(raya(l, gx, 4.2), .30)*d2, vec3(.8,.7,1.)*.4); L += uLuzF*exp(-abs(l - 1.52)*5.)*.34*e*(1. - d1); }
  }
  float gr = .78 + .44*rn(p*1.7 + 5.); oD = vec4(exp(-K*gr)*mix(vec3(1.), vec3(.24,.17,.23), clamp(I, 0., 1.)*.84), 1.); oN = vec4(clamp(L, 0., 1.), 0.);
}`;
