// balam · «La entrada»: el friso azul donde llegan los músicos, el réferi y los seis. Caminan
// con el scroll (o arrastrando el muro) y se detienen a medio paso, como en una pintura.
import { reduceMotion, theme, onTheme, clamp } from '../../core/core.js';
import { FIGURAS } from './reparto.js';
import { compania, titere, cuida } from './titere.js';
import { lienzo, campo, borde, greca, franja, orilla, TONO } from './muro.js';

const TAU = Math.PI * 2;
// quién va y a cuánto del que va adelante; los brazos de cada quien: (x, compás, tiempo) → manos
const meneo = (x, c, k = 11) => ({ bn: [x - 1 - k * Math.cos(c), -44 - 3 * Math.abs(Math.cos(c))], bf: [x + 4 + k * Math.cos(c), -45 - 3 * Math.abs(Math.cos(c))], mn: 'puno', mf: 'puno' });
const FILA = [
  ['m-trompeta', 0, (x, c, t) => ({ bn: [x + 13, -71], bf: [x + 27, -75 + Math.sin(t * 1.3)], mn: 'agarra', mf: 'agarra', k: -14, boca: 0 })],
  ['m-caparazon', 62, (x, c, t) => ({ bn: [x + 11 + 2 * Math.sin(t * 7), -50 + 2 * Math.cos(t * 7)], bf: [x + 15, -43], mn: 'puno', mf: 'abierta', k: 2 })],
  ['m-sonajas', 118, (x, c, t) => ({ bn: [x + 15, -52 + 4 * Math.sin(t * 9)], bf: [x + 27, -66 - 4 * Math.sin(t * 9)], k: -4, boca: .8 })],
  ['conejo', 176, (x, c, t) => ({ bn: [x - 4, -41], bf: [x + 21, -83 + 2 * Math.sin(t * 2)], mn: 'puno', mf: 'plana', boca: .6 })],
  ['balam', 246, (x, c, t) => ({ ...meneo(x, c), bf: [x + 19, -91 + 2 * Math.sin(t * 2.4)], mf: 'abierta', k: -4 })],
  ['mo', 326, (x, c, t) => ({ bn: [x - 25, -68 + 4 * Math.sin(t * 2)], bf: [x + 26, -70 + 4 * Math.sin(t * 2 + .4)], mn: 'abierta', mf: 'abierta', cn: -1, boca: .5 })],
  ['aak', 408, (x, c) => ({ ...meneo(x, c, 13), k: -2 })],
  ['m-abanico', 482, (x, c, t) => ({ bn: [x - 2, -41], bf: [x + 23, -58 + 1.5 * Math.sin(t * 2)], k: 0 })],
  ['soots', 552, (x, c, t) => ({ bn: [x + 13, -54], bf: [x + 23, -84 + 2 * Math.sin(t * 2.2)], mn: 'puno', mf: 'agarra', boca: .8 })],
  ['kaan', 632, (x, c) => ({ ...meneo(x, c), bf: [x + 26, -65], mf: 'senala', k: 4 })],
  ['kimi', 712, (x, c, t) => ({ bn: [x - 17, -86 + 2 * Math.sin(t * 1.8)], bf: [x + 21, -88 + 2 * Math.sin(t * 1.8 + 1)], mn: 'agarra', mf: 'agarra', cn: -1, k: -6, boca: .8 })],
];
// un pie: tres quintos del compás en el suelo y dos en el aire
const S = 15, VUELTA = 2 * S / .6, pie = u => { u -= Math.floor(u); if (u < .6) return [S * (1 - 2 * u / .6), 0, u > .45 ? (u - .45) * 150 : u < .06 ? -12 * (1 - u / .06) : 0]; const v = (u - .6) / .4, e = v * v * (3 - 2 * v); return [-S + 2 * S * e, -8.5 * Math.sin(Math.PI * v), 22 * (1 - v) * (1 - v) - 14 * v]; };
export function camina(x, dist, t, brazos, m = 1) { const u = dist / VUELTA, a = pie(u), b = pie(u + .5), c = u * TAU, y = -42.4 - 1.3 * Math.cos(c * 2); return { m, e: 6, c: .9, k: 0, g: .88, cn: 1, cf: 1, rn: 1, rf: 1, ojo: 0, boca: 0, h: [x, y], pn: [x + a[0] * m, -4.6 + a[1]], pf: [x + b[0] * m, -4.6 + b[1]], tn: a[2], tf: b[2], ...brazos(x, c, t) }; }

export function mount({ el }) {
  const muro = el.querySelector('.muro'), [fondo, vivo] = muro.querySelectorAll('canvas'), nombres = [...el.querySelectorAll('.e-nombres li')], VAN = FILA.filter(f => FIGURAS[f[0]]); let T = null, W = 0, V = 0, H = 0, k = 1, oy = 0, x = 0, meta = 0, mano = 0, vel = 0, raf = 0, antes = 0, t = 0, dentro = false, llegan = {}, jala = null; const modo = () => (theme.dark ? 'noche' : 'dia');
  const arma = () => {
    W = muro.clientWidth; H = muro.clientHeight; if (!W) return; const dpr = Math.min(devicePixelRatio || 1, 2), fr = clamp(H * .085, 20, 38), piso = clamp(H * .15, 44, 74); V = W - orilla(); k = (H - fr - piso) / 118; oy = H - piso + 2; const M = lienzo(fondo, W, H, dpr, modo());
    campo(M, W, oy + 2, 'azul', { s: 11, y0: fr * .9, cae: 1.3 }); borde(M, 0, W, fr * 1.12, 'estuco', { s: 3, alto: 4 }); greca(M, 0, W, 0, fr, ['rojo', 'papel', 'ocre']); franja(M, -4, oy, W + 8, piso + 6, 'rojoh', 3); borde(M, 0, W, oy, 'rojoh', { s: 8, alto: 4, arriba: true }); franja(M, -4, oy, W + 8, Math.max(4, piso * .1), 'papel', 5, 1.2); franja(M, -4, H - piso * .1, W + 8, piso * .12, 'ocre', 8);
    T?.mide(W, H, dpr); el.classList.toggle('corto', 78 * k < 215); muro.style.setProperty('--piso', piso * .87 + 'px');
  };
  // dónde va la fila según el scroll; `mano` es lo que se arrastró
  cuida(muro, () => T, () => Object.keys(llegan)); const largo = FILA.at(-1)[1], lee = () => { const r = el.getBoundingClientRect(), u = clamp((innerHeight - r.top) / (innerHeight + r.height * .55), 0, 1.2), a = V / k * .3; meta = a + (largo + V / k * .22 - a) * u; }, tope = () => { const a = V / k * .3 - meta, b = largo + V / k * .5 - meta; mano = clamp(mano, Math.min(a, b), Math.max(a, b)); };
  const pinta = () => {
    if (T) T.pinta(k, 0, oy, FILA.map(([q, d, brazos], i) => { const X = x - d; if (!llegan[q] || X < -80 || X > W / k + 80) return null; const p = camina(X, x + i * 19, t + i, brazos); return [{ quien: q, pose: p, k: q === 'conejo' ? .86 : 1, ver: llegan[q], vida: { t: t + i, aire: clamp(.12 + vel / 260, -.3, .8), boca: p.boca, ojo: 0, piso: 0 } }]; }).filter(Boolean));
    VAN.forEach(([q, d], i) => { nombres[i].style.transform = `translate3d(${((x - d) * k).toFixed(1)}px, 0, 0) translateX(-50%)`; });
  };
  const paso = now => { raf = 0; const dt = clamp((now - antes) / 1000, .001, .05); antes = now; t += reduceMotion.matches ? 0 : dt; let falta = false; for (const q in llegan) { llegan[q] = Math.min(1, llegan[q] + dt * (reduceMotion.matches ? 9 : .75)); if (llegan[q] < 1) falta = true; } const x0 = x; x += (meta + mano - x) * (1 - Math.exp(-dt * (jala ? 18 : 5))); vel += ((x - x0) / dt - vel) * .2; pinta(); if (dentro && !document.hidden && (!reduceMotion.matches || Math.abs(meta + mano - x) > .1 || falta)) raf = requestAnimationFrame(paso); };
  const echa = () => { if (!raf && dentro) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
  addEventListener('scroll', () => { if (dentro) { lee(); tope(); echa(); } }, { passive: true }); document.addEventListener('visibilitychange', echa);
  muro.addEventListener('pointerdown', e => { if (e.button) return; jala = { x: e.clientX, m: mano, id: e.pointerId }; muro.setPointerCapture(e.pointerId); muro.classList.add('jala'); }); muro.addEventListener('pointermove', e => { if (!jala || e.pointerId !== jala.id) return; mano = jala.m + (e.clientX - jala.x) / k; tope(); echa(); }); for (const s of ['pointerup', 'pointercancel']) muro.addEventListener(s, () => { jala = null; muro.classList.remove('jala'); });
  muro.addEventListener('keydown', e => { const d = { ArrowLeft: 60, ArrowRight: -60 }[e.key]; if (d) { e.preventDefault(); mano += d; tope(); echa(); } });
  arma(); lee(); x = meta; pinta(); new ResizeObserver(() => { if (muro.clientWidth !== W || muro.clientHeight !== H) { arma(); lee(); x = meta + mano; pinta(); } }).observe(muro); onTheme(() => { arma(); if (T) T.tono = TONO[modo()]; pinta(); });
  // cada quien se pinta en cuanto llega su dibujo, empezando por quien va adelante
  const trae = async () => { const C = {}, dpr = Math.min(devicePixelRatio || 1, 2), media = k * dpr < 4.2; T = titere(vivo, C, { alPerder: () => { T = null; el.classList.add('sin-gl'); } }) || await import('./respaldo.js').then(m => m.respaldo(vivo, false)); if (!T) { el.classList.add('sin-gl'); return; } T.mide(W, H, dpr); T.tono = TONO[modo()]; el.classList.add('pintado'); let fila = Promise.resolve();
    await Promise.all(FILA.map(async ([n]) => { try { const c = await compania([n], { media }); await (fila = fila.then(() => new Promise(r => setTimeout(r, 16)))); if (!T) return; C[n] = c[n]; T.sube(n); llegan[n] = .02; echa(); if (!dentro) pinta(); } catch (e) { console.warn(e); } })); if (!Object.keys(llegan).length) el.classList.add('sin-gl'); };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); trae(); } }, { rootMargin: '900px 0px' }).observe(muro); new IntersectionObserver(([e]) => { dentro = e.isIntersecting; if (dentro) { lee(); tope(); echa(); } }, { rootMargin: '60px 0px' }).observe(muro);
}
