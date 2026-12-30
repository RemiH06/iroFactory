// El tronco como calendario: qué radio le toca a cada año y al revés, y dónde cae en un corte que no es redondo.
// Lo usan el Worker que lo talla, el sombreado (con las mismas constantes) y la página que lo lee.
import { ZONAS, FECHAS } from '../../../assets/data/extract/juguetes.js';

export const MEDULA = .028, CORRE = [.050, -.034], GRIETA = -2.02;   // la médula no está al centro, como en un tronco que creció ladeado
const osc = t => .020 * Math.sin(2 * t + .6) + .013 * Math.sin(3 * t + 2.1) + .007 * Math.sin(5 * t + 4) + .004 * Math.sin(9 * t + 1);
export const radio = a => { if (a === null) return MEDULA; const z = ZONAS.find(z => a <= z[1]) || ZONAS.at(-1); return z[3] + (a - z[0]) / (z[1] - z[0]) * (z[4] - z[3]); };
export const zona = r => Math.max(0, ZONAS.findLastIndex(z => r >= z[3]));
export const anio = r => { if (r < ZONAS[0][3]) return null; const z = ZONAS[zona(r)]; return z[0] + Math.min(1, (r - z[3]) / (z[4] - z[3])) * (z[1] - z[0]); };
export const punto = (r, t) => { const k = r * (1 + r * osc(t)); return [CORRE[0] * (1 - r) + Math.cos(t) * k, CORRE[1] * (1 - r) + Math.sin(t) * k]; };
export const lee = (x, y) => { let r = Math.min(1.2, Math.hypot(x, y)), t = 0; for (let i = 0; i < 5; i++) { const X = x - CORRE[0] * (1 - r), Y = y - CORRE[1] * (1 - r); t = Math.atan2(Y, X); r = Math.hypot(X, Y) / (1 + r * osc(t)); } return [r, t]; };
// Un alfiler por fecha. El ángulo no dice nada: solo los separa, y ninguno cae en la grieta.
export const PINES = FECHAS.map((f, i) => { let t = .55 + i * 2.39996; const d = Math.atan2(Math.sin(t - GRIETA), Math.cos(t - GRIETA)); if (Math.abs(d) < .16) t += .32 * Math.sign(d || 1); return { r: radio(f.a), t, l: f.l || null }; });
export const GLSL = `float osc(float t){ return .020*sin(2.*t + .6) + .013*sin(3.*t + 2.1) + .007*sin(5.*t + 4.) + .004*sin(9.*t + 1.); }
vec2 leeR(vec2 q){ float r = min(1.2, length(q)), t = 0.; for(int i = 0; i < 4; i++){ vec2 p = q - vec2(${CORRE[0].toFixed(3)}, ${CORRE[1].toFixed(3)})*(1. - r); t = atan(p.y, p.x); r = length(p)/(1. + r*osc(t)); } return vec2(r, t); }
const vec4 ZO[4] = vec4[4](${ZONAS.map(z => `vec4(${z[0].toFixed(1)}, ${z[1].toFixed(1)}, ${z[3].toFixed(4)}, ${z[4].toFixed(4)})`).join(', ')}); const float ZP[4] = float[4](${ZONAS.map(z => z[2].toFixed(1)).join(', ')});`;
