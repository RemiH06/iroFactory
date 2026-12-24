// ══════════════════════════════════════════════════════
// Silueta · la navegación de empress. El jarrón dibujado de perfil, con una
// franja por sección: chico en la barra, encendido donde uno está; al
// tocarlo se abre grande, con los nombres a la altura de su franja.
//   mount({ boton, secciones: [{ id, nombre, franja }] })
//   franja: id de perfil.js, o null si la sección es el jarrón completo
// ══════════════════════════════════════════════════════
import { FRANJAS, puntos, radio, ALTO } from './perfil.js';
const PTS = puntos(90);
const tramo = (y0, y1) => { const p = [[radio(y1), y1], ...PTS.filter(([, y]) => y > y1 && y < y0), [radio(y0), y0]]; const d = p.map(([r, y]) => `${r.toFixed(3)} ${(ALTO - y).toFixed(3)}`), z = [...p].reverse().map(([r, y]) => `${(-r).toFixed(3)} ${(ALTO - y).toFixed(3)}`); return `M${[...d, ...z].join('L')}Z`; };
const dibujo = secciones => `<svg viewBox="-2.3 -.15 4.6 10.3" aria-hidden="true">${FRANJAS.map(f => { const s = secciones.find(x => x.franja === f.id); return `<path d="${tramo(f.y0, f.y1)}"${s ? ` data-id="${s.id}"` : ''}/>`; }).join('')}</svg>`;

export function mount({ boton, secciones }) {
  const b = typeof boton === 'string' ? document.querySelector(boton) : boton; if (!b) return;
  b.classList.add('silueta-btn'); b.setAttribute('aria-haspopup', 'dialog'); b.innerHTML = `${dibujo(secciones)}<span></span>`;
  const dlg = document.createElement('dialog'); dlg.className = 'silueta'; dlg.setAttribute('aria-label', 'Secciones');
  const alto = s => { const f = FRANJAS.find(x => x.id === s.franja); return f ? (ALTO - (f.y0 + f.y1) / 2) / ALTO : null; };
  dlg.innerHTML = `<div class="silueta-caja"><button type="button" class="btn silueta-x">Cerrar</button><div class="silueta-mapa">${dibujo(secciones)}<nav>${secciones.map((s, i) => { const y = alto(s) ?? (i ? 1.07 : -0.045); return `<a href="#${s.id}" data-id="${s.id}" style="--y:${y.toFixed(3)}">${s.nombre}</a>`; }).join('')}</nav></div></div>`;
  document.body.append(dlg);
  const todos = () => [...document.querySelectorAll('.silueta-btn [data-id], .silueta [data-id]')];
  const marca = (id, clase) => todos().forEach(n => n.classList.toggle(clase, n.dataset.id === id));
  b.addEventListener('click', () => { dlg.showModal(); dlg.querySelector('a.es-aqui')?.focus(); });
  dlg.addEventListener('click', e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id || e.target === dlg || e.target.closest('.silueta-x')) dlg.close(); if (id && e.target.tagName !== 'A') location.hash = id; });
  dlg.addEventListener('pointerover', e => marca(e.target.closest('[data-id]')?.dataset.id, 'es-sobre'));
  const aqui = s => { marca(s.id, 'es-aqui'); b.querySelector('span').textContent = s.nombre; b.setAttribute('aria-label', `Secciones. Estás en ${s.nombre}`); dlg.querySelectorAll('a').forEach(a => (a.dataset.id === s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) aqui(secciones.find(s => s.id === e.target.id)); }), { rootMargin: '-50% 0px -49.9% 0px' });
  secciones.forEach(s => io.observe(document.getElementById(s.id))); aqui(secciones[0]);
}
