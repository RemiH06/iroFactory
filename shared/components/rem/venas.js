// rem · las raíces rojas de la portada: suben desde el borde de abajo y se
// ramifican como venas, más delgadas y más claras hacia la punta. Crecen al
// arrancar y, al bajar, se recogen hacia el suelo en el orden inverso (hasta
// desaparecer cuando la sección `until` llega a la pantalla); al subir vuelven
// a crecer. Así nunca se cortan con el borde de una sección. Con reduced motion
// aparecen ya completas. Canvas 2D: es un dibujo plano, no hace falta más.
//
// Rendimiento: mientras crecen, cada cuadro dibuja solo los trazos que nacieron
// desde el anterior, encima de lo ya dibujado (unas decenas, no miles). Al
// bajar, el canvas no se redibuja: se hunde en la tierra y se desvanece con
// transform y opacity, que resuelve el compositor sin repintar nada. Para redibujar todo (modo o
// tamaño) los trazos van en lotes: un Path2D por tramo de tiempo, color,
// opacidad y grosor.
//
// mount({ canvas, reduced, seed, until }) → { start(), dispose() }
// No crece hasta start(): el tema la arranca cuando la escena ya dibujó su
// primer cuadro, para que no compitan por el hilo principal.
import { cssVar } from '../../core/core.js';

export function mount({ canvas, reduced = false, seed = 7, until = null }) {
  const ctx = canvas.getContext('2d');
  let segs = [], W = 0, H = 0, dpr = 1, t0 = 0, raf = 0, drawn = 0, started = false, grown = false;
  const DUR = 3200, END = DUR + 300; // ms de crecimiento
  let deep = '#8e0f1e', bright = '#ea3e53';
  const BUCKETS = 48;
  let lots = [];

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
        segs.push({ x, y, nx, ny, w, birth });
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
    segs.forEach(s => { s.birth = (s.birth / maxBirth) * DUR; s.a = Math.min(1, (s.y / H) * 1.6); });   // más arriba, más transparente
    segs.sort((a, b) => a.birth - b.birth);
    // Lotes: BUCKETS tramos de tiempo; en cada uno, un Path2D por estilo.
    lots = Array.from({ length: BUCKETS }, () => new Map());
    for (const s of segs) {
      const b = Math.min(BUCKETS - 1, Math.floor((s.birth / END) * BUCKETS));
      const a = Math.round(s.a * 6) / 6, key = s.drop ? `d|${a}` : `${s.w > 3 ? 'd' : 'b'}|${a}|${Math.round(s.w)}`;
      let lot = lots[b].get(key);
      if (!lot) lots[b].set(key, lot = { path: new Path2D(), drop: !!s.drop, deep: s.drop || s.w > 3, a, w: Math.max(0.6, Math.round(s.w)) });
      if (s.drop) { lot.path.moveTo(s.x + s.w, s.y); lot.path.arc(s.x, s.y, s.w, 0, 6.283); }
      else { lot.path.moveTo(s.x, s.y); lot.path.lineTo(s.nx, s.ny); }
    }
  }

  // Dibuja los trazos de los índices [from, to) de segs (ordenados por nacimiento).
  function strokes(from, to) {
    ctx.lineCap = 'round';
    for (let i = from; i < to; i++) {
      const s = segs[i];
      if (s.drop) { ctx.globalAlpha = s.a * 0.8; ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(s.x, s.y, s.w, 0, 6.283); ctx.fill(); continue; }
      ctx.globalAlpha = s.a; ctx.strokeStyle = s.w > 3 ? deep : bright; ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.nx, s.ny); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const upto = t => { let lo = 0, hi = segs.length; while (lo < hi) { const m = (lo + hi) >> 1; if (segs[m].birth <= t) lo = m + 1; else hi = m; } return lo; };

  // Cuánto queda de raíz según el scroll: 1 arriba de todo, 0 al llegar a `until`.
  const left = () => (until ? Math.min(1, Math.max(0, 1 - scrollY / Math.max(1, until.offsetTop - innerHeight * 0.5))) : 1);

  // Redibujo completo hasta el tiempo t: los lotes enteros que ya nacieron y,
  // del tramo a medias, trazo por trazo.
  function full(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    deep = cssVar('--sangre-honda') || deep; bright = cssVar('--sangre') || bright;
    const whole = Math.max(0, Math.min(BUCKETS, Math.floor((t / END) * BUCKETS)));
    ctx.lineCap = 'round';
    for (let b = 0; b < whole; b++) for (const lot of lots[b].values()) {
      if (lot.drop) { ctx.globalAlpha = lot.a * 0.8; ctx.fillStyle = deep; ctx.fill(lot.path); continue; }
      ctx.globalAlpha = lot.a; ctx.strokeStyle = lot.deep ? deep : bright; ctx.lineWidth = lot.w; ctx.stroke(lot.path);
    }
    ctx.globalAlpha = 1;
    const from = upto((whole / BUCKETS) * END - 1e-6);
    drawn = upto(t);
    if (drawn > from) strokes(from, drawn);
    mask();
  }

  function tick(now) {
    const t = now - t0;
    const n = upto(t);
    if (n > drawn) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); strokes(drawn, n); drawn = n; mask(); }
    if (now - t0 < END) raf = requestAnimationFrame(tick);
    else { if (segs.length > drawn) { strokes(drawn, segs.length); drawn = segs.length; } grown = true; }   // ya está todo: no hace falta redibujar
  }

  // Al bajar o subir: las raíces se hunden y se desvanecen (cuánto queda, k).
  let pending = false;
  const mask = () => { const k = left(); canvas.style.transform = `translateY(${((1 - k) * 70).toFixed(2)}%)`; canvas.style.opacity = Math.min(1, k * 1.6).toFixed(3); canvas.style.visibility = k <= 0 || !drawn ? 'hidden' : ''; };
  const onScroll = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; mask(); }); } };
  addEventListener('scroll', onScroll, { passive: true });

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    grow();
    if (grown) full(END);
    else if (started) full(performance.now() - t0);
    mask();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  canvas.style.visibility = 'hidden';
  // El color sigue al modo.
  const mo = new MutationObserver(() => { if (grown) full(END); });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function start() {
    if (started) return;
    started = true;
    deep = cssVar('--sangre-honda') || deep; bright = cssVar('--sangre') || bright;
    if (reduced) { grown = true; full(END); mask(); return; }
    t0 = performance.now(); drawn = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    raf = requestAnimationFrame(tick);
  }
  return { start, dispose() { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); removeEventListener('scroll', onScroll); } };
}

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
