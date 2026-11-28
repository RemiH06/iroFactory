// rem · las raíces rojas de la portada: suben desde el borde de abajo y se
// ramifican como venas, más delgadas y más claras hacia la punta. Crecen al
// cargar; con reduced motion aparecen ya completas. Canvas 2D: es un dibujo
// plano, no hace falta más.
//
// mount({ canvas, reduced, seed }) → { dispose }
import { cssVar } from '../../core/core.js';

export function mount({ canvas, reduced = false, seed = 7 }) {
  const ctx = canvas.getContext('2d');
  let segs = [], W = 0, H = 0, dpr = 1, t0 = 0, raf = 0, grown = reduced;
  const DUR = 3200; // ms de crecimiento

  function grow() {
    const r = rng(seed);
    segs = [];
    const trunks = Math.max(4, Math.round(W / 210));
    // Una raíz: avanza hacia arriba con un poco de deriva y se parte en dos de vez en cuando.
    const root = (x, y, ang, w, depth, birth) => {
      let len = 0;
      while (w > 0.35 && y > H * 0.04 && len < 900) {
        const step = 5 + r() * 6;
        ang += (r() - 0.5) * 0.42 + (Math.PI * -0.5 - ang) * 0.025;   // tiende a subir
        const nx = x + Math.cos(ang) * step, ny = y + Math.sin(ang) * step;
        segs.push({ x, y, nx, ny, w, birth, depth });
        x = nx; y = ny; len += step; birth += step * 2.2;
        w *= 0.986;
        if (r() < 0.055 && depth < 6) root(x, y, ang + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.6), w * 0.72, depth + 1, birth);
      }
    };
    for (let i = 0; i < trunks; i++) {
      const x = W * (i + 0.5) / trunks + (r() - 0.5) * W / trunks * 0.6;
      root(x, H + 4, -Math.PI / 2 + (r() - 0.5) * 0.9, 7 + r() * 7, 0, r() * 500);
    }
    // Gotas salpicadas cerca del suelo, como en la portada de referencia.
    for (let i = 0; i < W / 9; i++) segs.push({ drop: true, x: r() * W, y: H - Math.pow(r(), 2.2) * H * 0.55, w: 0.6 + r() * 2.2, birth: r() * DUR });
    const maxBirth = Math.max(...segs.map(s => s.birth));
    segs.forEach(s => (s.birth = (s.birth / maxBirth) * DUR));
  }

  function draw(now) {
    const t = grown ? Infinity : now - t0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const deep = cssVar('--sangre-honda') || '#8e0f1e', bright = cssVar('--sangre') || '#ea3e53';
    ctx.lineCap = 'round';
    for (const s of segs) {
      if (s.birth > t) continue;
      const k = Math.min(1, (t - s.birth) / 260);
      // Más arriba, más transparente: las raíces se pierden en la oscuridad.
      const a = Math.min(1, (s.y / H) * 1.6) * k;
      if (s.drop) { ctx.globalAlpha = a * 0.8; ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(s.x, s.y, s.w, 0, 6.283); ctx.fill(); continue; }
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.w > 3 ? deep : bright;
      ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + (s.nx - s.x) * k, s.y + (s.ny - s.y) * k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!grown && t < DUR + 300) raf = requestAnimationFrame(draw);
    else grown = true;
  }

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    grow();
    if (grown) draw(0);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  t0 = performance.now();
  if (!grown) raf = requestAnimationFrame(draw);
  // El color sigue al modo.
  const mo = new MutationObserver(() => { if (grown) draw(0); });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  return { dispose() { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); } };
}

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
