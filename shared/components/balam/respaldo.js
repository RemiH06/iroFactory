// balam · los murales sin WebGL 2: la misma interfaz que titere(), con el pincel en lienzo 2D.
// Cuesta mucho más por cuadro, así que solo repinta ocho veces por segundo.
import { arma } from './cuerpo.js';
import { pintor } from './pincel.js';
import { compania } from './titere.js';
const SEMILLA = { trompeta: 4, tambor: 5, sonajas: 13, caparazon: 7, abanico: 8 }; // las mismas personas que horneó el horno
export async function respaldo(lienzo, conGente = true) {
  const x = lienzo.getContext('2d'); if (!x) return null; const [E, G, U] = await Promise.all([import('./elenco.js'), import('./gente.js'), conGente ? compania(['publico']).then(c => c.publico) : null]); let W = 1, H = 1, d = 1, antes = 0, sigue = 0, ult = null, modo = 'dia'; const L = q => (q === 'conejo' ? G.CONEJO : q.startsWith('m-') ? (L[q] ||= G.musico(q.slice(2), SEMILLA[q.slice(2)])) : E.ELENCO[q]);
  const dibuja = ([k, ox, oy, grupos]) => { antes = performance.now(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const P = pintor(x, E.PIGMENTOS[modo]);
    for (const g of grupos) { if (!g.length) continue; if (g[0].g !== undefined) { const D = U?.D; if (D) for (const f of g) { const q = D.g[f.g][1 + (+f.alza || 0)], s = (f.k || 1) * k, [a, b, c, e] = D.b; x.save(); x.globalAlpha = f.ver ?? 1; x.translate(f.x * k + ox, f.y * k + oy); x.scale((f.m || 1) * s, s); x.drawImage(U.im, q[0], q[1], (c - a) * D.k, (e - b) * D.k, a, b, c - a, e - b); x.restore(); } continue; }
      if (Math.max(...g.map(f => f.ver ?? 1)) <= 0) continue; x.save(); x.globalAlpha = Math.min(...g.map(f => f.ver ?? 1)); x.translate(ox, oy); x.scale(k * (g[0].k || 1), k * (g[0].k || 1)); const s = g[0].k || 1, mueve = p => (s === 1 ? p : { ...p, ...Object.fromEntries(['h', 'bn', 'bf', 'pn', 'pf'].map(n => [n, [p[n][0] + p.h[0] * (1 / s - 1), p[n][1]]])) }); E.pinta(P, g.map(f => { const l = L(f.quien); return { L: l, F: arma(mueve(f.pose), l.talla), vida: f.vida, z: f.z || 0 }; })); x.restore(); } };
  return { sube() {}, vacia() {}, suelta() {}, set tono(t) { modo = t[2] < .95 && t[0] < .95 ? 'noche' : 'dia'; }, mide(w, h, r) { W = w; H = h; d = Math.min(r, 1.5); lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d); }, pinta(...a) { ult = a; const f = performance.now() - antes; if (f > 120) dibuja(a); else sigue ||= setTimeout(() => { sigue = 0; dibuja(ult); }, 125 - f); } };
}
