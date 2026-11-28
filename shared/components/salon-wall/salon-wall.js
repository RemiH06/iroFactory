// ══════════════════════════════════════════════════════
// SALON WALL · muro de salón a escala: las piezas se cuelgan con su medida
// real (cm) sobre una pared, se arrastran (puntero, dedo o flechas) y se
// alinean a la altura de ojo (145 cm al centro, el estándar de museo). La
// disposición se guarda en el navegador y sale en Markdown o JSON.
//   mount({ el, wall: { w, h } (cm), eye: 145, snap: 5,
//           pieces: [{ id, title, w, h, src }], layout: { id: { x, y } } (cm, esquina de arriba
//           a la izquierda; y desde el piso hacia arriba en la exportación), storage })
// Teclado: Tab entre piezas, flechas mueven 5 cm (Mayús: 1 cm).
// ══════════════════════════════════════════════════════
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function mount({ el, wall = { w: 600, h: 360 }, eye = 145, snap = 5, pieces, layout: initial = {}, storage } = {}) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root || !pieces?.length) return null;
  // Posiciones en cm, con y medida desde arriba de la pared.
  const auto = () => { const pos = {}; let x = 20; pieces.forEach(p => { pos[p.id] = { x, y: wall.h - eye - p.h / 2 }; x += p.w + 15; }); return pos; };
  let pos = { ...auto(), ...initial };
  try { const s = storage && JSON.parse(localStorage.getItem(storage) || 'null'); if (s) pos = { ...pos, ...s }; } catch { /* en memoria */ }

  root.innerHTML = `
    <div class="sw-wall" style="aspect-ratio:${wall.w} / ${wall.h}">
      <div class="sw-eye" style="top:${((wall.h - eye) / wall.h) * 100}%"><span>altura de ojo · ${eye} cm</span></div>
      ${pieces.map(p => `<button type="button" class="sw-piece" data-id="${esc(p.id)}" style="width:${(p.w / wall.w) * 100}%;height:${(p.h / wall.h) * 100}%" aria-label="${esc(p.title)}, ${p.w} × ${p.h} cm"><img src="${esc(p.src)}" alt="" draggable="false"><span class="sw-tag">${esc(p.title)}</span></button>`).join('')}
      <div class="sw-ruler" aria-hidden="true">${Array.from({ length: Math.floor(wall.w / 100) + 1 }, (_, i) => `<span style="left:${(i * 100 / wall.w) * 100}%">${i} m</span>`).join('')}</div>
    </div>
    <div class="sw-actions"><button type="button" class="sw-btn" data-act="eye">Centrar a la altura de ojo</button><button type="button" class="sw-btn" data-act="md">Copiar Markdown</button><button type="button" class="sw-btn" data-act="json">Descargar JSON</button><button type="button" class="sw-btn quiet" data-act="reset">Ordenar de nuevo</button></div>
    <p class="sw-status" role="status"></p>`;
  const wallEl = root.querySelector('.sw-wall'), status = root.querySelector('.sw-status');
  const piece = id => pieces.find(p => p.id === id);
  const clampPos = (p, x, y) => ({ x: Math.max(0, Math.min(wall.w - p.w, x)), y: Math.max(0, Math.min(wall.h - p.h, y)) });

  function place(id) {
    const p = piece(id), b = wallEl.querySelector(`[data-id="${CSS.escape(id)}"]`), q = pos[id];
    b.style.left = `${(q.x / wall.w) * 100}%`; b.style.top = `${(q.y / wall.h) * 100}%`;
    const center = Math.round(wall.h - q.y - p.h / 2);
    b.classList.toggle('on-eye', Math.abs(center - eye) <= 2);
    b.title = `${p.title} · centro a ${center} cm del piso`;
  }
  const save = () => { try { if (storage) localStorage.setItem(storage, JSON.stringify(pos)); } catch { /* igual */ } };
  const rows = () => pieces.map(p => { const q = pos[p.id]; return { id: p.id, titulo: p.title, ancho: p.w, alto: p.h, izquierda: Math.round(q.x), centro_desde_piso: Math.round(wall.h - q.y - p.h / 2) }; }).sort((a, b) => a.izquierda - b.izquierda);
  const markdown = () => ['# Muro de salón', '', `Pared de ${wall.w} × ${wall.h} cm; altura de ojo a ${eye} cm.`, '', '| Pieza | Medidas (cm) | Desde la izquierda (cm) | Centro desde el piso (cm) |', '|---|---|---|---|', ...rows().map(r => `| ${r.titulo} | ${r.ancho} × ${r.alto} | ${r.izquierda} | ${r.centro_desde_piso} |`), ''].join('\n');

  // Arrastrar: el puntero mueve la pieza en cm, con imán de `snap` cm.
  let drag = null;
  wallEl.addEventListener('pointerdown', e => {
    const b = e.target.closest('.sw-piece'); if (!b) return;
    const r = wallEl.getBoundingClientRect(), k = wall.w / r.width;
    drag = { id: b.dataset.id, b, k, x0: e.clientX, y0: e.clientY, p0: { ...pos[b.dataset.id] } };
    b.setPointerCapture(e.pointerId); b.classList.add('is-drag'); e.preventDefault();
  });
  wallEl.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = piece(drag.id), s = v => Math.round(v / snap) * snap;
    pos[drag.id] = clampPos(p, s(drag.p0.x + (e.clientX - drag.x0) * drag.k), s(drag.p0.y + (e.clientY - drag.y0) * drag.k));
    place(drag.id);
  });
  const end = () => { if (!drag) return; drag.b.classList.remove('is-drag'); save(); drag = null; };
  wallEl.addEventListener('pointerup', end); wallEl.addEventListener('pointercancel', end);
  wallEl.addEventListener('keydown', e => {
    const b = e.target.closest('.sw-piece'); if (!b) return;
    const d = e.shiftKey ? 1 : snap, k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (!k) return;
    e.preventDefault();
    const id = b.dataset.id; pos[id] = clampPos(piece(id), pos[id].x + k[0], pos[id].y + k[1]); place(id); save();
    status.textContent = b.title;
  });
  root.querySelector('.sw-actions').addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.act; if (!act) return;
    if (act === 'eye') { pieces.forEach(p => { pos[p.id] = clampPos(p, pos[p.id].x, wall.h - eye - p.h / 2); place(p.id); }); save(); status.textContent = `Todas las piezas, con el centro a ${eye} cm del piso.`; }
    if (act === 'reset') { pos = auto(); pieces.forEach(p => place(p.id)); save(); status.textContent = 'Piezas en fila, a la altura de ojo.'; }
    if (act === 'md') (navigator.clipboard ? navigator.clipboard.writeText(markdown()) : Promise.reject()).then(() => { status.textContent = 'Montaje copiado como Markdown.'; }, () => { status.textContent = 'No se pudo copiar: el navegador no dio permiso.'; });
    if (act === 'json') { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify({ pared: wall, altura_de_ojo: eye, piezas: rows() }, null, 2)], { type: 'application/json' })), download: 'muro.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); status.textContent = 'Se descargó muro.json.'; }
  });
  pieces.forEach(p => place(p.id));
  return { markdown };
}
