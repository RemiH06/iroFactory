// balam · el tzolk'in entero: 20 signos por 13 números, 260 días. Un camino de huellas va
// de hoy a la fiesta, como el que rodea el almanaque de 260 días del Códice de Madrid.
//
//   mount({ el, base, colores, alElegir }) → { ruta(hoy, dias), mira(num, signo), tema() }
import { reduceMotion, clamp } from '../../core/core.js';
import { maya, mas, SIGNOS } from './calendario.js';
import { archivo, mapa } from './imagen.js';

const img = async s => mapa(await archivo(s));
const tinte = (im, c) => { const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = im.width; l.height = im.height; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, l.width, l.height); return l; };

export function mount({ el, base, colores, alElegir = () => {} }) {
  const l = document.createElement('canvas'), x = l.getContext('2d'), J = {}; el.append(l); l.setAttribute('role', 'img');
  let W = 0, c = 0, dpr = 1, de = false, hoy = null, n = 0, k = 0, raf = 0, sobre = null, ini = null, T = {}, visto = false, listo = false;
  const az = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); };
  const sitio = (i, j) => (de ? [c * 1.55 + (j + .5) * c, c * 1.75 + (i + .5) * c] : [c * 1.25 + (i + .5) * c, c * 1.9 + (j + .5) * c]); // i: signo, j: número
  const mide = () => { const w = el.clientWidth; if (!w) return; de = w < 560; c = de ? w / 14.75 : w / 21.4; W = w; dpr = Math.min(devicePixelRatio || 1, 2); const h = de ? c * 21.9 : c * 15.1; l.style.height = h + 'px'; l.width = w * dpr; l.height = h * dpr; pinta(); };
  const pieza = (a, m, sx, sy, sw, sh, dx, dy, dw, dh) => x.drawImage(a, sx, sy, sw, sh, dx, dy, dw, dh);
  const signo = (s, X, Y, d) => { const a = J.signos; if (!a) return; const w = a.width / 5, h = a.height / 4, i = (s - 1) % 5, j = Math.floor((s - 1) / 5); if (T.rs) pieza(T.rs, 0, i * w, j * h, w, h, X - d / 2, Y - d / 2, d, d); pieza(T.s, 0, i * w, j * h, w, h, X - d / 2, Y - d / 2, d, d); };
  const numero = (v, X, Y, e, acostado) => { const a = J.num; if (!a) return; const u = a.width / 12, b = Math.floor(v / 5), p = v % 5, alto = (p ? 1 : 0) + b * .82; x.save(); x.translate(X, Y); if (!acostado) x.rotate(-Math.PI / 2); let y = -alto * e / 2; if (p) { for (let i = 0; i < p; i++) x.drawImage(T.n, ((v * 5 + i * 5) % 12) * u, 0, u, u, (i - (p - 1) / 2) * e * 1.05 - e / 2, y, e, e); y += e; } for (let i = 0; i < b; i++) { const q = (v + i * 3) % 8; x.drawImage(T.n, (q % 2) * a.width / 2, 96 + Math.floor(q / 2) * 96, a.width / 2, 96, -2.2 * e, y, 4.4 * e, e * .82); y += e * .82; } x.restore(); };
  // una huella: la planta y cinco dedos, un pie y luego el otro
  const huella = (X, Y, g, i, d, a) => { x.save(); x.translate(X, Y); x.rotate(g); x.translate(0, (i % 2 ? 1 : -1) * d * .13); x.scale(1, i % 2 ? 1 : -1); x.globalAlpha = a; x.beginPath(); x.moveTo(-d * .34, 0); x.bezierCurveTo(-d * .36, -d * .15, -d * .08, -d * .10, d * .10, -d * .17); x.bezierCurveTo(d * .30, -d * .20, d * .28, d * .12, d * .10, d * .12); x.bezierCurveTo(-d * .06, d * .10, -d * .30, d * .18, -d * .34, 0); x.fill(); for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(d * (.31 - q * q * .008), d * (-.16 + q * .075), d * (.060 - q * .006), d * (.038 - q * .003), .1, 0, 7); x.fill(); } x.restore(); };
  function pinta() {
    if (!W || !listo) return; const C = colores(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, 9999);
    for (let i = 0; i < 20; i++) { if (de) signo(i + 1, c * .78, c * 1.75 + (i + .5) * c, c * 1.02); else signo(i + 1, c * 1.25 + (i + .5) * c, c * .95, c * (i % 2 ? .98 : 1.02)); }
    for (let j = 0; j < 13; j++) { if (de) numero(j + 1, c * 1.55 + (j + .5) * c, c * .9, c * .2, true); else numero(j + 1, c * .62, c * 1.9 + (j + .5) * c, c * .21, true); }
    // las líneas que separan los renglones, a pulso
    x.fillStyle = C.roja; const recta = (x0, y0, x1, y1, g) => { x.beginPath(); const m = 36, q = []; for (let i = 0; i <= m; i++) { const t = i / m, e = (az(i, x0 + y0) - .5) * 1.1, z = g * (.7 + .6 * az(i, 9 + y1)); q.push([t, e, z]); } const h = y0 === y1; q.forEach(([t, e, z]) => (h ? x.lineTo(x0 + (x1 - x0) * t, y0 + e - z / 2) : x.lineTo(x0 + e - z / 2, y0 + (y1 - y0) * t))); q.reverse().forEach(([t, e, z]) => (h ? x.lineTo(x0 + (x1 - x0) * t, y0 + e + z / 2) : x.lineTo(x0 + e + z / 2, y0 + (y1 - y0) * t))); x.fill(); };
    if (de) recta(c * .2, c * 1.62, W - c * .1, c * 1.62, 3); else recta(c * .3, c * 1.68, W - c * .1, c * 1.68, 3.4);
    // un punto de tinta por día
    x.fillStyle = C.tinta; x.globalAlpha = .62; for (let i = 0; i < 20; i++) for (let j = 0; j < 13; j++) { const [X, Y] = sitio(i, j); x.beginPath(); x.ellipse(X + (az(i, j) - .5) * 1.6, Y + (az(j, i) - .5) * 1.6, c * (.05 + .022 * az(i, j + 40)), c * (.05 + .022 * az(j, i + 70)), 0, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (hoy) {
      const m = maya(hoy), g = Math.PI / 4, i0 = m.signo - 1, j0 = m.num - 1, a = Math.max(0, Math.floor(k) - 259), marca = (i, j, col, r) => { const [X, Y] = sitio(i, j); x.strokeStyle = col; x.lineWidth = Math.max(2.2, c * .09); x.beginPath(); for (let q = 0; q <= 24; q++) { const t = q / 24 * 6.5, e = r * (1 + .07 * Math.sin(t * 3 + i)); x.lineTo(X + Math.cos(t) * e, Y + Math.sin(t) * e); } x.stroke(); };
      x.fillStyle = C.tinta; for (let q = a; q <= Math.min(k, n - 1); q++) { if (!q) continue; const [X, Y] = sitio((i0 + q) % 20, (j0 + q) % 13); huella(X, Y, g, q, c * .92, .5 + .5 * clamp((q - a) / 20 + .3, 0, 1)); }
      const [X0, Y0] = sitio(i0, j0); x.fillStyle = C.tinta; x.beginPath(); x.arc(X0, Y0, c * .2, 0, 7); x.fill(); marca(i0, j0, C.tinta, c * .42);
      if (k >= n) { const I = (i0 + n) % 20, Jn = (j0 + n) % 13, [X, Y] = sitio(I, Jn); x.fillStyle = C.roja; x.beginPath(); x.arc(X, Y, c * .26, 0, 7); x.fill(); marca(I, Jn, C.roja, c * .46); }
    }
    if (sobre) { const [X, Y] = sitio(sobre[0], sobre[1]); x.strokeStyle = C.texto; x.lineWidth = 2; x.strokeRect(X - c / 2 + 1, Y - c / 2 + 1, c - 2, c - 2); }
  }
  const anda = () => { cancelAnimationFrame(raf); if (reduceMotion.matches || !visto) { k = visto || reduceMotion.matches ? n : 0; pinta(); return; } const t0 = performance.now(), T0 = clamp(n * 26, 500, 3600); const f = t => { const u = Math.min(1, (t - t0) / T0); k = n * u; if (u === 1) k = n; pinta(); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const celda = e => { const r = l.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, a = de ? [Math.floor((Y - c * 1.75) / c), Math.floor((X - c * 1.55) / c)] : [Math.floor((X - c * 1.25) / c), Math.floor((Y - c * 1.9) / c)]; return a[0] >= 0 && a[0] < 20 && a[1] >= 0 && a[1] < 13 ? a : null; };
  const di = (a, firme) => { if (!a || !hoy) return; for (let q = 0; q < 260; q++) { const f = mas(hoy, q), m = maya(f); if (m.signo === a[0] + 1 && m.num === a[1] + 1) { alElegir({ f, m, faltan: q }, firme); return; } } };
  l.addEventListener('pointermove', e => { const a = celda(e); l.style.cursor = a ? 'pointer' : ''; if (String(a) === String(sobre)) return; sobre = a || ini; if (!raf || k >= n) pinta(); if (a) di(a, false); }); l.addEventListener('pointerleave', () => { sobre = ini; pinta(); if (ini) di(ini, false); });
  l.addEventListener('click', e => { const a = celda(e); if (a) { ini = sobre = a; pinta(); di(a, true); } });
  const tintas = () => { const C = colores(); if (!J.signos) return; T = { s: tinte(J.signos, C.tintaSigno), rs: C.reserva ? tinte(J.fondo, C.reserva) : null, n: tinte(J.num, C.roja) }; };
  const nuevo = () => Promise.all([img(base + 'signos.webp'), img(base + 'signos-fondo.webp'), img(base + 'numeros.webp')]).then(([a, b, d]) => { J.signos = a; J.fondo = b; J.num = d; listo = true; tintas(); mide(); });
  new ResizeObserver(() => { if (Math.abs(el.clientWidth - W) > 1) mide(); }).observe(el);
  let trae = null; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); trae = nuevo().catch(() => {}); } }, { rootMargin: '1200px 0px' }).observe(el);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); visto = true; Promise.resolve(trae).then(anda); } }, { threshold: .15 }).observe(el);
  return {
    ruta(h, d) { hoy = h; n = d; const a = maya(h), b = maya(mas(h, d)); l.setAttribute('aria-label', `Tabla de los 260 días. El camino sale de hoy, ${a.num} ${a.nombre}, y llega en ${d} pasos a ${b.num} ${b.nombre}.`); if (listo) anda(); },
    mira(num, s) { ini = sobre = [s - 1, num - 1]; pinta(); di(ini, false); },
    tema() { tintas(); pinta(); }, nombres: SIGNOS,
  };
}
