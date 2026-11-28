// rem · el rosetón como mapa del recorrido. El óculo es la portada; el anillo de
// medallones, cada estación en orden (desde arriba, en el sentido del reloj); los
// pétalos de vidrio, los capítulos, cada uno tan ancho como sus estaciones. En la
// barra va un rosetón chico que se enciende donde uno está; al tocarlo se abre el
// grande. Un clic en un medallón, un pétalo o el óculo lleva hasta allá: el
// scroll se anima con su curva (la cámara lo sigue); con reduced motion, salta.
//
// mount({ button, sections, chapters: [[nombre, primera estación]], label(section), reduced })
// Teclado: con el rosetón abierto, flechas entre medallones, Inicio y Fin, Esc cierra.

const NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ button, sections, chapters, label, reduced = false }) {
  if (!button || sections.length < 3) return null;
  const hero = sections[0], ring = sections.slice(1);
  const N = ring.length, step = 360 / N;
  // capítulo de cada estación del anillo
  const chapterOf = ring.map((s, i) => { let c = 0; chapters.forEach(([, st], j) => { if (ring.findIndex(x => x.dataset.station === st) <= i) c = j; }); return c; });
  const span = chapters.map((_, j) => { const idx = chapterOf.map((c, i) => (c === j ? i : -1)).filter(i => i >= 0); return [idx[0], idx.at(-1)]; });

  const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
  const f = n => n.toFixed(2);
  // Un pétalo: sector entre r1 y r2 con la punta del borde de afuera en ojiva.
  const petal = (a0, a1, r1, r2) => {
    const [x0, y0] = P(r1, a0), [x1, y1] = P(r2, a0), [x2, y2] = P(r2, a1), [x3, y3] = P(r1, a1), [xm, ym] = P(r2 + 5, (a0 + a1) / 2);
    const big = a1 - a0 > 180 ? 1 : 0;
    return `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}Q${f(xm)} ${f(ym)} ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r1} ${r1} 0 ${big} 0 ${f(x0)} ${f(y0)}Z`;
  };
  const svg = (big) => {
    const petals = span.map(([i0, i1], j) => `<path class="rs-petal" data-chapter="${j}" d="${petal(i0 * step + 1.2, (i1 + 1) * step - 1.2, 25, 66)}"${big ? ` role="button" tabindex="-1" aria-label="${esc(chapters[j][0])}"` : ''}/>`).join('');
    const tracery = ring.map((_, i) => { const [x0, y0] = P(25, i * step), [x1, y1] = P(66, i * step); return `<line class="rs-lead thin" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`; }).join('');
    const roundels = ring.map((s, i) => { const [x, y] = P(80, (i + 0.5) * step); return `<circle class="rs-dot" data-i="${i + 1}" cx="${f(x)}" cy="${f(y)}" r="${big ? 7.4 : 6.6}"${big ? ` role="button" tabindex="-1" aria-label="${esc(label(s))}"` : ''}/>`; }).join('');
    // Solo los pétalos anchos llevan nombre; en los de dos estaciones no cabe.
    const names = big ? span.map(([i0, i1], j) => { if (i1 - i0 < 3) return ''; const [x, y] = P(46, ((i0 + i1 + 1) / 2) * step); return `<text class="rs-name" x="${f(x)}" y="${f(y)}">${esc(chapters[j][0])}</text>`; }).join('') : '';
    return `<svg viewBox="0 0 200 200" aria-hidden="${big ? 'false' : 'true'}"${big ? ' role="group" aria-label="Rosetón: el recorrido"' : ''}>
      <circle class="rs-frame" cx="100" cy="100" r="97"/>
      <circle class="rs-lead" cx="100" cy="100" r="89"/><circle class="rs-lead" cx="100" cy="100" r="71"/>
      ${petals}${tracery}${roundels}
      <circle class="rs-oculus" data-i="0" cx="100" cy="100" r="21"${big ? ' role="button" tabindex="-1" aria-label="Portada"' : ''}/>
      <text class="rs-r" x="100" y="101">R</text>${names}</svg>`;
  };

  button.innerHTML = svg(false);
  button.classList.add('rs-mini');
  button.setAttribute('aria-label', 'Abrir el rosetón: el mapa del recorrido');
  button.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('div');
  panel.className = 'rs-panel';
  panel.hidden = true;
  panel.innerHTML = `${svg(true)}<p class="rs-here" aria-live="polite"></p><p class="rs-hint">Toca un medallón para ir; las flechas recorren el anillo.</p>`;
  document.body.append(panel);
  const all = [hero, ...ring];

  // ── Dónde estoy ──
  let here = 0;
  const visited = new Set([0]);
  const paint = () => {
    for (const root of [button, panel]) {
      root.querySelectorAll('[data-i]').forEach(el => { const i = +el.dataset.i; el.classList.toggle('is-here', i === here); el.classList.toggle('is-seen', visited.has(i) && i !== here); });
      root.querySelectorAll('[data-chapter]').forEach(el => el.classList.toggle('is-here', here > 0 && chapterOf[here - 1] === +el.dataset.chapter));
    }
    panel.querySelector('.rs-here').textContent = here === 0 ? 'Estás en la portada' : `Estás en ${label(all[here])} · ${chapters[chapterOf[here - 1]][0]}`;
  };
  const locate = () => {
    const mid = scrollY + innerHeight * 0.5;
    let best = 0, d = Infinity;
    all.forEach((s, i) => { const c = s.offsetTop + s.offsetHeight / 2, dd = Math.abs(c - mid); if (dd < d) { d = dd; best = i; } });
    if (best !== here) { here = best; visited.add(best); paint(); }
  };
  let pending = false;
  const onScroll = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; locate(); }); } };
  addEventListener('scroll', onScroll, { passive: true });

  // ── Ir a una estación: el scroll se anima (la cámara lo sigue) ──
  let anim = 0;
  function go(i) {
    const s = all[i]; if (!s) return;
    const to = Math.max(0, s.offsetTop + s.offsetHeight / 2 - innerHeight / 2), from = scrollY, dist = to - from;
    cancelAnimationFrame(anim);
    if (reduced || Math.abs(dist) < 4) { scrollTo({ top: to, behavior: 'instant' }); return; }
    const dur = Math.min(2600, 700 + Math.abs(dist) * 0.18), t0 = performance.now();
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = now => { const t = Math.min(1, (now - t0) / dur); scrollTo({ top: from + dist * ease(t), behavior: 'instant' }); if (t < 1) anim = requestAnimationFrame(tick); };
    anim = requestAnimationFrame(tick);
  }
  // Una rueda o un toque durante el vuelo lo cancelan: manda quien desplaza.
  const cancel = () => cancelAnimationFrame(anim);
  addEventListener('wheel', cancel, { passive: true }); addEventListener('touchstart', cancel, { passive: true });

  // ── Abrir y cerrar ──
  let focusI = 0;
  const focusables = () => [...panel.querySelectorAll('.rs-oculus, .rs-dot')];
  const setFocus = i => { const els = focusables(); focusI = (i + els.length) % els.length; els.forEach((e, k) => (e.tabIndex = k === focusI ? 0 : -1)); els[focusI].focus(); };
  function open() {
    panel.hidden = false; button.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => panel.classList.add('is-open'));
    setFocus(here);
  }
  function close(back = true) {
    panel.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (button.getAttribute('aria-expanded') === 'false') panel.hidden = true; }, reduced ? 0 : 260);
    if (back) button.focus();
  }
  button.addEventListener('click', () => (panel.hidden ? open() : close()));
  panel.addEventListener('click', e => {
    const el = e.target.closest('[data-i], [data-chapter]'); if (!el) return;
    const i = el.dataset.i !== undefined ? +el.dataset.i : 1 + chapterOf.indexOf(+el.dataset.chapter);
    close(false); go(i);
  });
  panel.addEventListener('keydown', e => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (k) { e.preventDefault(); setFocus(focusI + k); }
    if (e.key === 'Home') { e.preventDefault(); setFocus(0); }
    if (e.key === 'End') { e.preventDefault(); setFocus(focusables().length - 1); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(false); go(focusI); }
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  // Un clic fuera lo cierra.
  const outside = e => { if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) close(false); };
  addEventListener('pointerdown', outside);

  locate(); paint();
  return { go, dispose() { removeEventListener('scroll', onScroll); removeEventListener('wheel', cancel); removeEventListener('touchstart', cancel); removeEventListener('pointerdown', outside); panel.remove(); } };
}
