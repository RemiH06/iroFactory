// balam · el cartel de la fiesta, dibujado en lienzo para que lo que se ve sea lo que se
// descarga. Una sola pieza se acomoda en cada formato: con el alto, la figura manda; con
// el ancho, el texto. Los glifos son los calcados del códice.
//
//   const C = await cartel({ base, copia, tonos }); C.dibuja(lienzo, w, h, { titulo, dato, figura, campo, e })
import { largo } from './fiesta.js';
import { archivo, mapa } from './imagen.js';
import { DUELOS, duelo, fondo } from './duelo.js';

const img = async s => { const a = await archivo(s), m = await mapa(a); m.clave = s; return m; }, respiro = () => new Promise(r => setTimeout(r, 0));
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`;
export const CAMPOS = { rojo: { v: '#8a2217', c: '#a32c1e', t: '#fbeed6', n: '#fbeed6', s: '#ecdfc2' }, azul: { v: '#3f98a3', c: '#58b0b8', t: '#1d1512', n: '#7c1c12', s: null }, ocre: { v: '#cb8330', c: '#e39a45', t: '#1d1512', n: '#8c1f13', s: null }, noche: { v: '#224a55', c: '#15323b', t: '#f0e4cb', n: '#f08a68', s: '#ead9b4' } };

export async function cartel({ base, copia, tonos }) {
  const [sig, sigF, num, mascara, papel, marco] = await Promise.all(['signos', 'signos-fondo', 'numeros', 'campo', 'papel', 'marco'].map(n => img(`${base}${n}.webp`))); await Promise.all(['700 80px "Gandhi Serif"', '400 40px "Gandhi Serif"', 'italic 400 40px "Gandhi Serif"'].map(f => document.fonts.load(f)));
  const tintes = new Map(), figs = new Map();
  const tinte = (im, c, w = im.width, h = im.height) => { const k = im.clave + c + w + 'x' + h; if (tintes.has(k)) return tintes.get(k); if (tintes.size > 40) tintes.clear(); const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = w; l.height = h; x.drawImage(im, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, w, h); tintes.set(k, l); return l; };
  const figura = (n, alto = 600) => { if (DUELOS[n]) { const h = [600, 1200, 2400].find(v => v >= alto) || 2400, k = n + h; if (!figs.has(k)) figs.set(k, duelo(n, h)); return figs.get(k); } if (!figs.has(n)) { const l = document.createElement('canvas'); figs.set(n, copia(n, l, 960, tonos).then(() => l)); } return figs.get(n); };
  const signo = (x, s, X, Y, d, tinta, fondo) => { const w = 256, h = 256, i = (s - 1) % 5, j = Math.floor((s - 1) / 5); if (fondo) x.drawImage(tinte(sigF, fondo), i * w, j * h, w, h, X, Y, d, d); x.drawImage(tinte(sig, tinta), i * w, j * h, w, h, X, Y, d, d); };
  // el número del día, de pie a la izquierda del signo
  const coef = (x, n, X, Y, e, c) => { const t = tinte(num, c), p = n % 5, b = Math.floor(n / 5); let u = X; if (p) { for (let i = 0; i < p; i++) x.drawImage(t, ((n + i * 5) % 12) * 96, 0, 96, 96, u, Y + (4.4 * e - p * e) / (p + 1) * (i + 1) + i * e, e, e); u += e * 1.08; } for (let i = 0; i < b; i++) { const q = (n + i * 3) % 8; x.save(); x.translate(u, Y + 4.4 * e); x.rotate(-Math.PI / 2); x.drawImage(t, (q % 2) * 576, 96 + Math.floor(q / 2) * 96, 576, 96, 0, 0, 4.4 * e, e * .84); x.restore(); u += e * .92; } return u - X; };
  const renglones = (x, t, ancho) => { const o = []; let r = ''; for (const p of t.split(/\s+/)) { const q = r ? r + ' ' + p : p; if (r && x.measureText(q).width > ancho) { o.push(r); r = p; } else r = q; } if (r) o.push(r); return o; };
  // el título más grande que quepa en la caja
  const cabe = (x, t, w, h, max, peso = 700) => { for (let s = max; s > 8; s *= .94) { x.font = `${peso} ${s}px "Gandhi Serif"`; const r = renglones(x, t, w); if (r.length * s * .98 <= h && r.every(q => x.measureText(q).width <= w)) { let a = w; while (r.length > 1 && a > s) { const q = renglones(x, t, a * .96); if (q.length > r.length) break; a *= .96; } return { s, r: renglones(x, t, a) }; } } return { s: 8, r: [t] }; };

  return {
    // los tintes de un campo y su figura, uno por tarea, para que el primer dibujo no detenga la página
    async entinta(campo, fg) { const K = CAMPOS[campo] || CAMPOS.rojo; for (const [im, c] of [[sig, css(tonos.tinta)], [sigF, K.s], [num, K.n], [marco, '#a32c1e']]) if (c) { await respiro(); tinte(im, c); } await respiro(); await figura(fg); },
    async dibuja(l, w, h, { titulo, dato, figura: fg, campo, e }) {
      const D = DUELOS[fg], F = await figura(fg, h * .62), K = CAMPOS[campo] || CAMPOS.rojo; if (l.width !== w || l.height !== h) { l.width = w; l.height = h; } const x = l.getContext('2d'), u = Math.sqrt(w * h) / 100, m = Math.min(w, h) * .055, ar = w / h, tinta = css(tonos.tinta), rojo = '#97291c';
      x.globalCompositeOperation = 'source-over'; x.fillStyle = '#efe5cc'; x.fillRect(0, 0, w, h);
      const pinta = (X, Y, W, H) => x.drawImage(tinte(mascara, K.c, Math.max(8, Math.round(W)), Math.max(8, Math.round(H))), X, Y), texto = (t, X, Y, s, f = '400', c = tinta, al = 'left') => { x.font = `${f} ${s}px "Gandhi Serif"`; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X, Y); };
      const pon = (H, X, Y) => { const k = H / F.height; x.drawImage(F, X, Y, F.width * k, H); return F.width * k; }, maya = `${e.m.num} ${e.m.nombre}`, cuando = largo(e.f), diaM = (X, Y, em) => { const a = coef(x, e.m.num, X, Y + em * .3, em, K.n); signo(x, e.m.signo, X + a + em * .25, Y, em * 5, tinta, K.s); return a + em * 5.2; };
      x.save();
      if (ar < 1.15) { // cartel, historia y post: el campo arriba con la figura, el título en el papel
        const alto = ar > .9 ? .60 : ar > .6 ? .66 : .62, H = h * alto; pinta(m, m, w - 2 * m, H - m); if (D) await fondo(x, m, m, w - 2 * m, H - m, K.v, campo); const baja = D?.abajo ? H - m - h * .035 - Math.max(u * 1.9, 0) * 8 : D ? w * .045 : 0, fh = Math.min((H - m) * 1.0, (w * (D ? (ar > .9 ? .82 : .95) : ar > .9 ? .56 : .74)) * F.height / F.width), fw = fh * F.width / F.height; pon(fh, D && ar <= .9 ? (w - fw) / 2 : w - m - fw - w * .035, H - fh + (ar > .9 ? h * .02 : h * .03));
        const em = Math.min(u * 2.9, (w - 2 * m - fw) * .95 / 8); diaM(m + w * .04, m + h * .035 + baja, Math.max(em, u * 1.9)); texto(maya, m + w * .04, m + h * .035 + baja + Math.max(em, u * 1.9) * 6.6, Math.max(u * 3, Math.max(em, u * 1.9) * 1.05), 'italic 400', K.t);
        const abajo = h - m - u * 3.4, t2 = u * 4.1, y0 = H + h * .035 + (D ? t2 * 1.25 : 0), T = cabe(x, titulo, w - 2 * m, abajo - y0 - t2 * 2.9, h * .2); if (D) texto(`${D.nombre}, a dos de tres caídas`, m, H + h * .035 + t2 * .8, Math.min(t2, (w - 2 * m) / 21), 'italic 400'); T.r.forEach((r, i) => texto(r, m, y0 + T.s * (.80 + i * .96), T.s, 700, rojo)); const yy = y0 + T.r.length * T.s * .96 + t2 * .95; texto(cuando, m, yy, Math.min(t2, (w - 2 * m) / 19), 700); texto(dato, m, yy + t2 * 1.25, Math.min(t2, (w - 2 * m) / Math.max(19, dato.length * .5)), '400');
        x.drawImage(tinte(marco, '#a32c1e'), m, h - m - u * 1.1, w - 2 * m, u * 2);
      } else { // banner: la figura sale del campo, a la derecha
        const an = h * .98; pinta(w - an - m, m * .6, an, h - m * 1.2); if (D) await fondo(x, w - an - m, m * .6, an, h - m * 1.2, K.v, campo); const baja = D?.abajo ? h * .57 : D ? h * .05 : 0, fh = D ? Math.min(h * .93, an * .98 * F.height / F.width) : h * 1.02, fw = fh * F.width / F.height; pon(fh, w - m - an / 2 - fw * (D ? .5 : .36), D ? h * .97 - fh : h * .01); const em = h * .032; diaM(w - an - m + h * .055, h * .13 + baja, em);
        const L = w - an - m * 3, T = cabe(x, titulo, L, h * .56, h * .42); let y = h * .13 + T.s * .8; T.r.forEach(r => { texto(r, m * 1.2, y, T.s, 700, rojo); y += T.s * .96; }); texto(cuando, m * 1.2, h * .80, Math.min(h * .085, L / 17), 700); texto(dato, m * 1.2, h * .905, Math.min(h * .078, L / Math.max(17, dato.length * .5)));
      }
      x.restore(); x.globalCompositeOperation = 'multiply'; const pt = x.createPattern(papel, 'repeat'), k = w / 1400; pt.setTransform(new DOMMatrix().scale(k)); x.fillStyle = pt; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
    },
  };
}
