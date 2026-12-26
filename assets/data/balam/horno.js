// balam · el horno de los murales. Dibuja a cada luchador, al réferi, a los músicos y al
// público con el pincel de shared/components/balam, separados por piezas, y los acomoda en un
// atlas por figura. No lo carga la página: lo corre `node assets/data/balam/hornear.mjs`
// cuando cambia un dibujo.
import { pintor, ovalo } from '../../../shared/components/balam/pincel.js';
import { ELENCO, PIGMENTOS, piezas, pinta, arma } from '../../../shared/components/balam/elenco.js';
import { CONEJO, musico, persona, favorito } from '../../../shared/components/balam/gente.js';
import { malla, plano } from '../../../shared/components/balam/malla.js';
import { MUSICOS } from '../../../shared/components/balam/reparto.js';
import { MANOS } from '../../../shared/components/balam/cuerpo.js';

const PAL = PIGMENTOS.dia, red = v => Math.round(v * 100) / 100;
function lienzo(w, h) { const l = document.createElement('canvas'); l.width = w; l.height = h; return l; }
// repisas: de la pieza más alta a la más baja
function acomoda(C, ancho) { let x = 0, y = 0, alto = 0; for (const c of C.sort((a, b) => b.h - a.h || b.w - a.w)) { if (x + c.w > ancho) { x = 0; y += alto; alto = 0; } c.x = x; c.y = y; x += c.w; alto = Math.max(alto, c.h); } return y + alto; }
function atlas(C, k) { const area = C.reduce((s, c) => s + c.w * c.h, 0); let ancho = Math.ceil(Math.sqrt(area) * 1.03 / 64) * 64; const mayor = Math.max(...C.map(c => c.w)); ancho = Math.max(ancho, mayor); const alto = acomoda(C, ancho), l = lienzo(ancho, alto), x = l.getContext('2d'); for (const c of C) { x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.beginPath(); x.rect(c.x, c.y, c.w, c.h); x.clip(); x.setTransform(k, 0, 0, k, c.x + 2 - c.b[0] * k, c.y + 2 - c.b[1] * k); c.pinta(pintor(x, PAL)); x.restore(); } return l; }

export function figura(L, k) {
  const C = [], M = {}, celda = (n, b, pinta) => { const c = { n, b, w: Math.ceil((b[2] - b[0]) * k) + 4, h: Math.ceil((b[3] - b[1]) * k) + 4, pinta }; C.push(c); return c; };
  const caja = q => [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))].map(red);
  const guarda = (n, id, F, p, vida, solo) => { const [q] = malla(id, F, vida, L), b = caja(q); M[n] ||= { b }; if (!solo) M[n].h = celda(n, b, P => P.halo(p.halo)); if (p.tinta && !solo) M[n].t = celda(n, b, P => p.tinta(P)); M[n].r = celda(n, b, P => p.relleno(P)); };
  const vida = { t: 0, aire: 0, piso: 1e3 }, F = plano(L), vistos = new Set(); for (const p of piezas(L, F, vida)) { const n = p.id.split('.')[0]; if (vistos.has(n) || n === 'mano' || n === 'cabeza') continue; vistos.add(n); guarda(n, p.id, F, p, vida); }
  for (const t of Object.keys(MANOS)) { const G = plano(L, t); guarda('mano_' + t, 'mano.n', G, piezas(L, G, vida).find(p => p.id === 'mano.n'), vida); }
  const gestos = [{ boca: 0, t: 2.6 }, { boca: .9 }, { boca: .32, ojo: 1 }]; if (L.mascara === 'kaan') gestos.push({ boca: 0, t: .9 }); gestos.forEach((g, i) => guarda('cabeza' + i, 'cabeza', F, piezas(L, F, { ...vida, t: 2.6, ...g }).find(p => p.id === 'cabeza'), vida, i > 0));
  const l = atlas(C, k), o = {}; for (const [n, m] of Object.entries(M)) { o[n] = { b: m.b }; for (const c of 'htr') if (m[c]) o[n][c] = [m[c].x + 2, m[c].y + 2]; } const { talla, alas, concha, collar, capa, mascara, util } = L; return { l, datos: { w: l.width, h: l.height, k, c: o, L: { talla, alas: !!alas, concha: !!concha, collar: !!collar, mascara: !!mascara, cinta: true, capa: capa ? { largo: capa.largo, ancho: capa.ancho } : null, util: util && MUSICOS[util] } } };
}
// el público va completo: sentado y quieto, de pie sobre la grada con los brazos arriba, o señalando
const SIENTA = { m: 1, h: [0, -27], e: 5, c: .6, k: 0, g: .9, pn: [17, -4.6], pf: [23, -4.6], bn: [16, -31], bf: [21, -33], cn: 1, cf: 1, mn: 'plana', mf: 'plana' }, GRITA = { m: 1, h: [1, -30], e: 1, c: 1, k: -8, g: .8, pn: [15, -4.6], pf: [22, -4.6], bn: [-21, -78], bf: [25, -84], cn: -1, cf: 1, mn: 'puno', mf: 'abierta' }, SENALA = { ...SIENTA, e: 11, k: -7, bn: [11, -35], bf: [32, -55], mn: 'puno', mf: 'senala' };
export function publico(n, k) {
  const C = [], G = [], b = [-34, -104, 40, 3]; for (let i = 0; i < n * 2; i++) { const bando = i % 2 ? 'rudo' : 'tecnico', s = 40 + i, joven = i % 9 === 4, L = persona(s, { bando, mascara: favorito(s, bando), joven }); if (L.capa) L.capa = { ...L.capa, largo: 22, ancho: 9 }; const g = { bando, c: [] }; for (const [o, boca] of [[SIENTA, 0], [GRITA, .9], [SENALA, .5]]) { const v = { t: i, aire: .02, boca, piso: 0 }, d = (i * 37) % 7 - 3, p = { ...o, k: o.k + d, bn: [o.bn[0] + (o === GRITA ? d * 1.6 : 0), o.bn[1] + d], bf: [o.bf[0] + (o === GRITA ? d : 0), o.bf[1] - d] }; const c = { b, w: Math.ceil((b[2] - b[0]) * k) + 4, h: Math.ceil((b[3] - b[1]) * k) + 4, pinta: P => pinta(P, [{ L, F: arma(p, L.talla), vida: v }]) }; C.push(c); g.c.push(c); } G.push(g); }
  const l = atlas(C, k); return { l, datos: { w: l.width, h: l.height, k, b, g: G.map(g => [g.bando === 'rudo' ? 1 : 0, ...g.c.map(c => [c.x + 2, c.y + 2])]) } };
}
// las seis máscaras y el conejo en una tira, para botones, listas y boletos
export function mascaras(k) { const C = Object.values({ ...ELENCO, conejo: CONEJO }), b = [-26, -43, 25, 8], w = Math.round((b[2] - b[0]) * k), l = lienzo(w * C.length, w), x = l.getContext('2d'); C.forEach((L, i) => { const G = { ...L, talla: {} }, F = plano(G), p = piezas(G, F, { t: 2.6, aire: 0, boca: 0 }).find(q => q.id === 'cabeza'), c = [-26, -43]; x.setTransform(k, 0, 0, k, i * w - c[0] * k, -c[1] * k); const P = pintor(x, PAL), o = F.cab([0, 0]); x.save(); x.beginPath(); x.rect(c[0], c[1], 51, 51); x.clip(); x.translate(-o[0], -o[1]); P.halo(p.halo); p.relleno(P); x.restore(); }); return { l, datos: { n: C.length } }; }
export const TODOS = { ...ELENCO, conejo: CONEJO, ...Object.fromEntries(Object.keys(MUSICOS).map((m, i) => ['m-' + m, musico(m, [4, 5, 13, 7, 8][i])])) };
export async function hornea(n, k, q = n === 'publico' ? .8 : .88) { const { l, datos } = n === 'publico' ? publico(12, k) : n === 'mascaras' ? mascaras(k) : figura(TODOS[n], k), b = await new Promise(r => l.toBlob(r, 'image/webp', q)), f = new FileReader(); f.readAsDataURL(b); await new Promise(r => { f.onload = r; }); return { datos, url: f.result }; }
