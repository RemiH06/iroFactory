// rem · el proceso de una obra, con una lente de reflectografía: sobre la
// obra terminada se pasa una lente y adentro se ve la etapa del taller que se
// elija (como los conservadores miran debajo de la pintura). Las etapas son
// reales: las hornea assets/data/rem/hornear.mjs con el mismo vitral.js.
// Debajo, los pasos con la receta de esa obra (obras.js).
//
// mount({ el, obras, base, onSelect }) → { select(id) }
// Teclado: con la vista enfocada, las flechas mueven la lente (Mayús: más
// rápido) y 1 a 5 eligen la etapa.

export function mount({ el, obras, base = '..', onSelect = () => {} }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root) return null;
  let obra = obras[0], stage = 1, lx = 0.5, ly = 0.5;

  const STAGES = o => {
    const m = o.paint.style === 'mosaico';
    return [
      ['Original', 'El proun del tema, tal cual.'],
      ['Color', m ? 'Teselas de Voronoi de 1/90 del ancho; cada una toma el color del original en su centro, un poco más saturado.'
        : `Zootropo cuantiza a ${o.cut.colores} colores (k-means sin azar), absorbe manchas menores de ${o.cut.area.toLocaleString('es-MX')} px y simplifica los bordes con tolerancia ${o.cut.tolerancia}. Cada color se lleva al vidrio por matiz.`],
      [m ? 'Junta' : 'Plomo', m ? 'Entre tesela y tesela va la junta, de 1/1100 del ancho.'
        : `El plomo separa los colores grandes${o.paint.regionLead ? '' : ' (aquí no: las fronteras eran difusas)'}; ningún vidrio pasa de ${fraction(o.paint.cell)} del ancho${o.paint.edges ? ', y el plomo sigue también los bordes fuertes del dibujo' : ''}${o.paint.circles.length ? `; ${o.paint.circles.length} plomos circulares rodean las formas redondas` : ''}.`],
      [m ? 'Bisel' : 'Grisalla', m ? 'Cada tesela recibe luz por el lado que mira arriba a la izquierda.'
        : `El dibujo va pintado encima, medido contra cada pieza en cuatro capas de pintura; el vidrio toma ${Math.round(o.paint.mix * 100)} % del color del original${o.paint.lift ? ' y el que el original deja casi negro se aclara sin perder su matiz' : ''}.`],
      ['Luz', 'El vidrio brilla al centro y se apaga junto al plomo; cada pieza tiene su tono y su grano.'],
    ];
  };
  const src = (o, i) => (i === 0 ? `${base}/assets/img/rem/${o.id}.webp` : i === 4 ? `${base}/assets/img/rem/vitral/${o.id}.webp` : `${base}/assets/img/rem/vitral/capas/${o.id}-${i}.webp`);

  const uid = 'pr-' + Math.random().toString(36).slice(2, 7);
  root.innerHTML = `
    <div class="pr-bar"><label for="${uid}">Obra</label><select id="${uid}">${obras.map(o => `<option value="${o.id}">${o.id} · ${o.paint.style}</option>`).join('')}</select></div>
    <div class="pr-view" tabindex="0" role="img">
      <img class="pr-base" alt="" width="1600" height="900">
      <div class="pr-lens" aria-hidden="true"></div>
    </div>
    <ol class="pr-steps"></ol>`;
  const sel = root.querySelector('select'), view = root.querySelector('.pr-view'), lens = root.querySelector('.pr-lens'), steps = root.querySelector('.pr-steps');

  function place() {
    const r = view.getBoundingClientRect(), R = lens.offsetWidth / 2;
    const x = lx * r.width, y = ly * r.height;
    lens.style.transform = `translate(${x - R}px, ${y - R}px)`;
    lens.style.backgroundSize = `${r.width}px ${r.height}px`;
    lens.style.backgroundPosition = `${R - x}px ${R - y}px`;
  }
  function paint() {
    const st = STAGES(obra);
    sel.value = obra.id;
    view.querySelector('.pr-base').src = src(obra, 4);
    lens.style.backgroundImage = `url("${src(obra, stage)}")`;
    view.setAttribute('aria-label', `${obra.id} terminada; la lente muestra la etapa ${stage + 1}, ${st[stage][0].toLowerCase()}. Flechas para moverla, 1 a 5 para cambiar de etapa.`);
    steps.innerHTML = st.map(([t, d], i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === stage}"><b>${i + 1} · ${t}</b><span>${d}</span></button></li>`).join('');
    place();
    [0, 1, 2, 3, 4].forEach(i => { const im = new Image(); im.src = src(obra, i); });   // las demás etapas, listas antes de pedirlas
  }
  const setStage = i => { stage = Math.max(0, Math.min(4, i)); paint(); };

  const fromEvent = e => { const r = view.getBoundingClientRect(); lx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); ly = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); place(); };
  view.addEventListener('pointermove', fromEvent);
  view.addEventListener('pointerdown', e => { fromEvent(e); view.setPointerCapture?.(e.pointerId); });
  view.addEventListener('keydown', e => {
    const d = e.shiftKey ? 0.08 : 0.025;
    const k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (k) { e.preventDefault(); lx = Math.max(0, Math.min(1, lx + k[0])); ly = Math.max(0, Math.min(1, ly + k[1])); place(); }
    if (/^[1-5]$/.test(e.key)) setStage(+e.key - 1);
  });
  sel.addEventListener('change', () => api.select(sel.value));
  steps.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) setStage(+b.dataset.i); });
  new ResizeObserver(place).observe(view);
  paint();

  const api = { select(id) { const o = obras.find(x => x.id === id); if (!o || o === obra) return; obra = o; paint(); onSelect(id); } };
  return api;
}

const fraction = x => { const n = Math.round(1 / x); return Math.abs(1 / n - x) < 1e-3 ? `1/${n}` : x.toFixed(2); };
