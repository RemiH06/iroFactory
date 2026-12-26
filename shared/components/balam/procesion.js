// balam · los cargadores caminan con el scroll: avanzan hacia la izquierda, a pasos, y se
// detienen cuando se deja de bajar. Con movimiento reducido se quedan formados.
import { clamp, reduceMotion } from '../../core/core.js';
export function mount({ el }) {
  const fila = el.firstElementChild, P = [...fila.children]; let x = 0, meta = 0, raf = 0, t0 = 0;
  const lee = () => { const r = el.getBoundingClientRect(), k = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1), sobra = Math.max(0, fila.scrollWidth - el.clientWidth), aire = Math.min(el.clientWidth * .30, 420); meta = reduceMotion.matches ? 0 : aire - k * (sobra + aire * 1.6); };
  const f = t => { const dt = clamp((t - t0) / 1000, .001, .05); t0 = t; x += (meta - x) * (1 - Math.exp(-dt * 5)); fila.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; P.forEach((p, i) => { const a = x / 62 + i * 1.9; p.style.transform = `translateY(${(-Math.abs(Math.sin(a)) * 7 * clamp(Math.abs(meta - x) / 30, 0, 1)).toFixed(2)}px) rotate(${(Math.sin(a) * 1.1 * clamp(Math.abs(meta - x) / 30, 0, 1)).toFixed(2)}deg)`; }); raf = Math.abs(meta - x) > .3 ? requestAnimationFrame(f) : 0; };
  const va = () => { lee(); if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(f); } };
  let dentro = false; new IntersectionObserver(([e]) => { dentro = e.isIntersecting; if (dentro) va(); }, { rootMargin: '200px 0px' }).observe(el); addEventListener('scroll', () => { if (dentro) va(); }, { passive: true }); new ResizeObserver(va).observe(el); lee(); x = meta; va();
}
