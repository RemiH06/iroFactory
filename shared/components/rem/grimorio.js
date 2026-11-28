// rem · el grimorio del atril: un libro que se hojea. Las páginas vienen en el
// marcado (`.folio`, en orden) y se arman en hojas: cada hoja lleva una página
// al frente (derecha) y otra al reverso (izquierda, cuando ya se pasó). Pasar
// la hoja la gira sobre el lomo. Sin JS, las páginas se leen una tras otra.
//
// mount({ el, reduced }) → { go(n) }
// Teclado: con el libro enfocado, ← y → pasan las hojas.

export function mount({ el, reduced = false }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el;
  if (!root) return null;
  const folios = [...root.querySelectorAll('.folio')];
  if (folios.length < 2) return null;
  const leaves = [];
  const book = document.createElement('div');
  book.className = 'gr-book';
  book.innerHTML = '<div class="gr-cover-left" aria-hidden="true"></div>';
  for (let i = 0; i < folios.length; i += 2) {
    const leaf = document.createElement('div');
    leaf.className = 'gr-leaf';
    const front = document.createElement('div'), back = document.createElement('div');
    front.className = 'gr-face gr-front'; back.className = 'gr-face gr-back';
    front.append(folios[i]); if (folios[i + 1]) back.append(folios[i + 1]);
    leaf.append(front, back);
    book.append(leaf); leaves.push(leaf);
  }
  const nav = document.createElement('div');
  nav.className = 'gr-nav';
  nav.innerHTML = '<button type="button" class="gr-btn" data-d="-1" aria-label="Hoja anterior">‹</button><span class="gr-pos" aria-live="polite"></span><button type="button" class="gr-btn" data-d="1" aria-label="Hoja siguiente">›</button>';
  root.replaceChildren(book, nav);
  root.classList.add('is-book');
  if (reduced) root.classList.add('is-still');
  book.tabIndex = 0;
  book.setAttribute('role', 'group');
  book.setAttribute('aria-roledescription', 'libro');

  let at = 0; // hojas ya pasadas
  function paint() {
    leaves.forEach((l, i) => {
      const turned = i < at;
      l.classList.toggle('is-turned', turned);
      // las pasadas se apilan a la izquierda en orden; las que faltan, a la derecha al revés
      l.style.zIndex = turned ? i + 1 : leaves.length - i + 1;
      // solo las dos caras a la vista entran al orden del teclado y al lector
      l.querySelector('.gr-front').inert = !(i === at);
      l.querySelector('.gr-back').inert = !(i === at - 1);
    });
    // la hoja i lleva la página 2i + 1 al frente y la 2i + 2 al reverso
    const left = at > 0 ? at * 2 : 0, right = at < leaves.length && at * 2 + 1 <= folios.length ? at * 2 + 1 : 0;
    nav.querySelector('.gr-pos').textContent = [left, right].filter(Boolean).join(' y ') ? `páginas ${[left, right].filter(Boolean).join(' y ')} de ${folios.length}` : '';
    nav.querySelector('[data-d="-1"]').disabled = at === 0;
    nav.querySelector('[data-d="1"]').disabled = at === leaves.length;
    book.setAttribute('aria-label', `Grimorio, ${nav.querySelector('.gr-pos').textContent}`);
  }
  const go = n => { at = Math.max(0, Math.min(leaves.length, n)); paint(); };
  nav.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) go(at + +b.dataset.d); });
  book.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
  // Un clic en la mitad derecha pasa la hoja; en la izquierda, regresa.
  book.addEventListener('click', e => { if (e.target.closest('a, button, input, select, textarea')) return; const r = book.getBoundingClientRect(); go(at + (e.clientX > r.left + r.width / 2 ? 1 : -1)); });
  paint();
  return { go };
}
