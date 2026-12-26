// balam · «Las gradas»: la lista de invitados, sentada. Cada persona que viene (y quien la
// acompaña) toma lugar del lado de su bando; los «quizá» están a medio pintar.
//   const G = mount({ el, alTocar: id => … }); G.pon([{ id, name, va, mas, bando }])
import { reduceMotion, theme, onTheme, clamp } from '../../core/core.js';
import { compania, titere, cuida } from './titere.js';
import { lienzo, papel, campo, borde, flecos, escalon, franja, orilla, TONO } from './muro.js';
import { ruido } from './pincel.js';

const PIG = ['rojoh', 'ocre', 'azulh'];
export function mount({ el, alTocar }) {
  const muro = el.querySelector('.muro'), [fondo, vivo] = muro.querySelectorAll('canvas'), rot = [...el.querySelectorAll('.g-lado b')], dice = el.querySelector('.g-quien'); let T = null, W = 0, V = 0, H = 0, fr = 0, L = [], P = new Map(), forma = '', raf = 0, antes = 0, t = 0, dentro = false, bulla = [0, 0], pr = 1; const modo = () => (theme.dark ? 'noche' : 'dia');
  // el tamaño más grande con el que caben todas, y en cuántas filas
  const reparte = () => { const c = [0, 1].map(b => L.filter(p => p.b === b).length), n = Math.max(4, ...c), libre = H - fr * 1.1 - 36, mitad = V / 2; let F = null; for (let r = 1; r < 7; r++) { const cap = Math.ceil(n / r), s = Math.min(1.95, H / 190, libre / (56 * r + 50), mitad / (44 * (cap + (r > 1 ? .4 : 0)) + 34)); if (!F || s > F.s * 1.03) F = { s, r, cap }; } F.alto = Math.min((libre - 46 * F.s) / F.r, 70 * F.s); F.d = Math.min(64 * F.s, (mitad - 34 * F.s) / (F.cap + (F.r > 1 ? .4 : 0))); return F; };
  // muro, escalones y, al centro, la escalinata que separa a los bandos
  const muros = (F, dpr) => {
    const M = lienzo(fondo, W, H, dpr, modo()), cima = H - F.r * F.alto + F.alto * .48, m = 21 * F.s, u = F.s; campo(M, W, H, 'azulh', { s: 21, y0: fr * .5, libre: [[0, 0, V * .3, fr * 2 + 60], [V * .7, 0, V * .3, fr * 2 + 60]] }); papel(M, 0, 0, W, fr * .5, { s: 4 }); borde(M, 0, W, fr * .5, 'estuco', { s: 9, alto: 3 }); flecos(M, 0, W, fr * .42, fr * .82, ['rojo', 'ocre', 'papel', 'rojo', 'papel']); franja(M, -4, fr * .3, W + 8, fr * .2, 'rojo', 3);
    for (let i = F.r - 1; i >= 0; i--) { const y = H - (i + 1) * F.alto + F.alto * .48, h = F.alto + 6; escalon(M, W, y, h, PIG[(F.r - 1 - i) % 3], i * 3 + 2); }
    const n = Math.max(4, Math.round((H - cima) / (9.5 * u))), e = (H - cima + 6) / n; for (let i = 0; i < n; i++) franja(M, V / 2 - m + ruido(i * 2.1) * 1.5, cima + i * e, m * 2, e + 1, i % 2 ? 'papel' : 'estuco', i, 1.1); for (const s of [-1, 1]) franja(M, V / 2 + s * m - 3 * u, cima - 5 * u, 6 * u, H - cima + 12 * u, 'rojo', s + 3, 1.3);
  };
  const acomoda = nuevo => {
    if (!W) return; const F = reparte(), f = [F.s.toFixed(3), F.r, modo(), W, H].join(); if (f !== forma) { forma = f; pr = Math.min(devicePixelRatio || 1, 2); muros(F, pr); T?.mide(W, H, pr); } const lleva = [0, 0], vivos = new Set();
    // de adelante hacia atrás y del centro a la orilla
    for (const p of L) { const j = lleva[p.b]++, fila = Math.floor(j / F.cap), col = j % F.cap, m = p.b ? 1 : -1, q = { X: V / 2 + m * (30 * F.s + F.d * (col + .42 + (fila % 2) * .4)), Y: H - fila * F.alto - 4 * F.s, k: F.s * (p.chico ? .86 : 1) }; let a = P.get(p.id); if (!a) { a = { ...p, x: q.X + m * (nuevo ? 90 : 0), y: q.Y, ver: nuevo ? 0 : p.v, s: ruido(p.n * 3.7) * 9 }; P.set(p.id, a); if (nuevo) bulla[p.b] = 1.6; } Object.assign(a, p, q, { fila, m: ruido(p.n * 4.3 + 2) > .68 ? m : -m }); vivos.add(p.id); }
    for (const [id, a] of P) if (!vivos.has(id)) a.v = 0; echa(); };
  const pinta = () => { if (!T) return; const S = [...P.values()].sort((a, b) => b.fila - a.fila || a.X - b.X); T.pinta(1, 0, 0, [S.map(a => ({ g: a.g, alza: a.alza, x: a.x, y: a.y - (a.salto || 0), k: a.k, m: a.m, ver: a.ver }))]); };
  const paso = now => { raf = 0; const dt = clamp((now - antes) / 1000, .001, .05), q = reduceMotion.matches; antes = now; t += dt; let anda = false; for (const b of [0, 1]) bulla[b] = Math.max(0, bulla[b] - dt); for (const [id, a] of P) { const u = q ? 1 : 1 - Math.exp(-dt * 6); a.x += (a.X - a.x) * u; a.y += (a.Y - a.y) * u; a.ver += clamp(a.v - a.ver, -dt * 1.6 * (q ? 99 : 1), dt * 1.1 * (q ? 99 : 1)); if (a.v === 0 && a.ver <= .001) { P.delete(id); continue; } const e = q ? 0 : clamp(bulla[a.b] * 1.4, 0, 1), s = Math.sin(t * 6.4 + a.s); a.salto = (Math.abs(s) * 9 * e + (q ? 0 : Math.sin(t * 1.2 + a.s) * .5)) * a.k; if (Math.abs(s) < .3 || q) { const z = ruido(a.s * 5 + Math.floor(t / 3.4 + a.s)); a.alza = e > .25 || a.toca > t ? 1 : (q ? ruido(a.s * 2.3) : z) > .45 ? 2 : 0; } if (Math.abs(a.X - a.x) + Math.abs(a.Y - a.y) > .2 || Math.abs(a.v - a.ver) > .001) anda = true; } pinta(); if (dentro && !document.hidden && (anda || !q)) raf = requestAnimationFrame(paso); };
  const echa = () => { if (!raf && dentro) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
  const quien = e => { const r = muro.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let m = null, d = 1e9; for (const a of P.values()) { const dx = Math.abs(x - a.x - 3 * a.m * a.k), dy = Math.abs(y - a.y + 46 * a.k); if (dx < 21 * a.k && dy < 48 * a.k && dx + dy * .3 + a.fila * 9 < d) { d = dx + dy * .3 + a.fila * 9; m = a; } } return m; };
  const nombra = a => { dice.hidden = !a; if (!a) return; dice.textContent = a.de ? `Viene con ${a.de}` : a.v < 1 ? `${a.name}, quizá` : a.name; dice.style.transform = `translate(${clamp(a.x, 70, V - 70)}px, ${a.y - 100 * a.k}px) translate(-50%, -100%)`; };
  muro.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const a = quien(e); nombra(a); muro.style.cursor = a ? 'pointer' : ''; } }); muro.addEventListener('pointerleave', () => nombra(null)); muro.addEventListener('click', e => { const a = quien(e); nombra(a); if (a) { a.toca = t + 1.4; alTocar?.(a.g0); echa(); } });
  new ResizeObserver(() => { if (muro.clientWidth !== W || muro.clientHeight !== H) { W = muro.clientWidth; H = muro.clientHeight; V = W - orilla(); fr = clamp(H * .09, 18, 34); P.clear(); acomoda(false); pinta(); } }).observe(muro); onTheme(() => { acomoda(false); if (T) T.tono = TONO[modo()]; pinta(); });
  const trae = async () => { try { const C = await compania(['publico']); T = titere(vivo, C, { alPerder: () => { T = null; el.classList.add('sin-gl'); } }) || await import('./respaldo.js').then(m => m.respaldo(vivo)); if (!T) throw new Error('sin WebGL 2'); T.mide(W, H, pr); T.tono = TONO[modo()]; el.classList.add('pintado'); cuida(muro, () => T, () => ['publico']); pinta(); echa(); } catch (e) { console.warn(e); el.classList.add('sin-gl'); } };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); trae(); } }, { rootMargin: '900px 0px' }).observe(muro); new IntersectionObserver(([e]) => { dentro = e.isIntersecting; echa(); }).observe(muro);
  return {
    pon(G, nuevo = true) { const cuantos = [0, 0], usados = [0, 0]; L = []; for (const g of G) { if (g.va === 'no') continue; const b = g.bando === 'rudo' ? 1 : 0; for (let j = 0; j <= g.mas; j++) { const n = g.n * 10 + j; L.push({ id: `${g.id}.${b}.${j}`, g0: g.id, n, b, name: g.name, de: j ? g.name : '', chico: j > 1, v: g.va === 'si' ? 1 : .5, g: ((g.n * 5 + j * 7 + b * 3) % 12) * 2 + b }); usados[b]++; if (g.va === 'si') cuantos[b]++; } }
      rot.forEach((r, i) => { r.textContent = cuantos[i]; }); vivo.setAttribute('aria-label', `Las gradas: ${cuantos[0]} con los técnicos y ${cuantos[1]} con los rudos.`); acomoda(nuevo); },
  };
}
