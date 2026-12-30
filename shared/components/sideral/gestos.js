// sideral · ratón, dedos y teclas: clic para volar, arrastrar para girar, Mayús o botón derecho para desplazar, rueda o
// pellizco para acercar; + y −, flechas, Enter y Escape hacen lo mismo desde el teclado.
import { lerp, clamp } from './kit.js';

const RUEDA = .0045, PELLIZCO = .012, { abs, log, max, min, hypot } = Math; // cuánto acercan
export function escucha(lienzo, cam, viaje, { despierta, sube, universo }) {
  const dedos = new Map(), { cursor, giro } = viaje; let toque = null, previo = 0;
  lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); viaje.suelta(); toque = dedos.size === 1 ? { x: e.clientX, y: e.clientY, t: e.timeStamp, movio: false } : null; previo = e.timeStamp; });
  lienzo.addEventListener('pointermove', e => {
    cursor.x = e.clientX; cursor.y = e.clientY; cursor.dentro = e.pointerType === 'mouse'; const p = dedos.get(e.pointerId);
    if (p) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (dedos.size === 2) { const o = [...dedos.entries()].find(([k]) => k !== e.pointerId)[1], a = hypot(p.x - o.x, p.y - o.y), b = hypot(e.clientX - o.x, e.clientY - o.y); if (a > 8 && b > 8) viaje.empuja(-log(b / a) * 1.6, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2); viaje.mueve(dx / 2, dy / 2, universo.dom); }
      else {
        if (toque && !toque.movio && hypot(e.clientX - toque.x, e.clientY - toque.y) > 5) { toque.movio = true; lienzo.classList.add('arrastra'); }
        if (!toque || toque.movio) { if (e.buttons & 2 || e.shiftKey) viaje.mueve(dx, dy, universo.dom); else { const k = 4 / min(cam.W, cam.H), dt = max(1, e.timeStamp - previo) / 1000; viaje.gira(dx * k, dy * k); giro.x = lerp(giro.x, dx * k / dt, .4); giro.y = lerp(giro.y, dy * k / dt, .4); } }
      }
      p.x = e.clientX; p.y = e.clientY; previo = e.timeStamp;
    }
    despierta();
  });
  const suelta = e => { if (!dedos.delete(e.pointerId)) return; lienzo.classList.remove('arrastra'); if (e.timeStamp - previo > 60) giro.x = giro.y = 0;
    if (e.type === 'pointerup' && toque && !toque.movio && e.button === 0 && e.timeStamp - toque.t < 500) { const n = cam.paraClic(e.clientX, e.clientY); if (n) viaje.vuela(n); }
    toque = null; despierta(); };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('pointerleave', () => { cursor.dentro = false; despierta(); });
  lienzo.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => {
    if (!e.ctrlKey && e.target.closest?.('.suelo.firme')) return; // en el suelo, la rueda lee; sobre el cielo, despega
    e.preventDefault(); const y = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY; viaje.empuja(clamp(y, -260, 260) * (e.ctrlKey && abs(y) < 50 ? PELLIZCO : RUEDA), e.clientX, e.clientY);
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') return sube(); if (e.target !== lienzo && e.target !== document.body) return;
    const k = { '+': -.5, '=': -.5, '-': .5 }[e.key], g = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
    if (k) viaje.empuja(k, cam.W / 2, cam.H / 2); else if (g) { e.preventDefault(); viaje.corta(); giro.x += g[0] * 6; giro.y += g[1] * 6; despierta(); } else if (e.key === 'Enter' && e.target === lienzo) { const n = cam.paraClic(cam.W / 2, cam.H / 2); if (n) viaje.vuela(n); }
  });
  return dedos;
}
