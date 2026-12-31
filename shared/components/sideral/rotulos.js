// sideral · los nombres sobre el cielo y la mira que marca a dónde lleva un clic. Son HTML: se leen bien a cualquier
// zoom. Cada uno busca un lugar libre; si no lo hay, espera.
import { el, smooth, cssVar } from './kit.js';
import { GALAXIA } from './mapa.js';

const { max, min, abs, exp, hypot } = Math, MIRA = '<svg class="mira" viewBox="-50 -50 100 100"><path d="M-3-44C19-47 44-28 45-2 46 24 25 45-1 46-27 46-46 25-46-1-45-26-26-44 1-45 9-45 15-43 21-40"/></svg>'; // trazada a mano, como en la placa
export function creaRotulos(capa, mapa, cam, viaje, hilos) {
  capa.innerHTML = MIRA; const { universo, nodos } = mapa, mira = capa.firstChild, pr = {}, cajas = [], cand = [], mide = document.createElement('canvas').getContext('2d'), sueltos = new Set(); let señas = null, dedo = null, foco = null, tope = 0, letra = cssVar('--letra'), fuente = '';
  for (const n of nodos) if (n !== universo) n.rot = { e: null, a: 0, ve: false, w: 0 };
  const ancho = n => { const f = `${n.tipo === 'mundo' ? 'italic ' : ''}${n.tipo === 'area' ? 21 : 15}px ${letra}`; if (f !== fuente) mide.font = fuente = f; return mide.measureText(n.nombre).width; };
  const rotulo = n => { const r = n.rot; if (!r.e) { if (n.tipo === 'hilo') r.w = ancho(n) + 2; r.e = el('span', { className: 'rot ' + n.tipo, textContent: n.nombre }); if (n.nota) r.e.dataset.nota = n.nota; r.e.style.opacity = 0; capa.append(r.e); } return r; };
  // A qué se apunta: el nombre de un hilo, un cuerpo o el hilo mismo, en ese orden.
  function toca(x, y) { for (const h of sueltos) { const r = h.rot; if (r.ve && r.a > .4 && x > r.x - 6 && x < r.x + r.w + 6 && y > r.y - 5 && y < r.y + 24) return h; } return cam.paraClic(x, y) || (cam.L > .3 ? null : hilos.bajo(x, y)); }
  return {
    get foco() { return foco; }, señala(m) { señas = m?.size ? m : null; }, apunta(n) { dedo = n || null; }, // señas: lugares que un documento nombra desde lejos; dedo: el que se señala en la página
    toca, mide() { letra = cssVar('--letra'); fuente = ''; for (const n of [...nodos, ...sueltos]) if (n.rot) n.rot.w = ancho(n); }, // en un lienzo, para no forzar un acomodo de la página a medio vuelo
    pinta(dt, { ocupado, adentro, tocando }) { // devuelve si algo sigue apareciendo o apagándose
      const { cerca, nivel, L, W, H, F1, acostada } = cam, lejos = cam.acomodo?.h || 0, { cursor, vuelo } = viaje, sobre = cursor.dentro && !tocando; let vivo = false; cand.length = 0; cajas.length = 0; cajas.push(...ocupado);
      foco = L > .3 ? null : vuelo ? vuelo.n : viaje.rumbo || (sobre ? toca(cursor.x, cursor.y) : dedo); tope = 1 - smooth(.05, .4, L);
      cam.proyecta(cerca.mundo.pos, pr); const tapa = { D: pr.D, x: pr.x, y: pr.y, px: L < .02 && pr.ve ? cerca.mundo.r / pr.D * F1 : 0 }; // el planeta cercano tapa lo que tiene detrás
      const pon = (n, a, dx, dy, peso) => { if (a <= .02 || n.nac === 0 || vuelo?.salto && viaje.warp.fuerza > .03 && n !== vuelo.n || !pr.ve || (n !== cerca.mundo && pr.D > tapa.D && hypot(pr.x - tapa.x, pr.y - tapa.y) < tapa.px) || pr.x < -200 || pr.x > W + 60 || pr.y < -30 || pr.y > H + 30) return; cand.push({ n, a, x: pr.x + dx, y: pr.y + dy, peso: peso + (n === foco ? 1e9 : 0) + (n.rot.ve ? peso * .25 : 0) }); };
      for (const g of universo.hijos) {
        cam.proyecta(g.pos, pr); const px = g.dom / pr.D * F1, w = rotulo(g).w; pon(g, g === nivel ? 0 : (1 - smooth(230, 380, px)) * tope * (1 - adentro) * (1 - lejos), max(-w / 2 - 44, min(-w / 2, W - cam.tapa.x - (cam.cubre.x ? 12 : acostada ? 150 : 56) - w - pr.x)), px * .74 + 6, 1e6 + px);
        const v = smooth(105, 170, GALAXIA / pr.D * F1) * tope * (1 - adentro) * (1 - smooth(.42, .7, cam.d / cam.tope)); if (v > .02 || g === foco?.padre) for (const s of g.hijos) { if (señas?.has(s)) continue; cam.proyecta(s.pos, pr); const R = s.r / pr.D * F1; pon(s, max(v, s === foco ? tope : 0) * (1 - smooth(24, 70, R)), max(4, R) + 9, -9, 1e3 + 1e3 * s.dom / pr.D); }
      }
      if (señas || dedo?.asteroide) for (const [n, peso] of señas || [[dedo, 0]]) { cam.proyecta(n.pos, pr); const R = n.r / pr.D * F1, w = rotulo(n).w, o = max(4, R) + (peso >= 1e3 && señas.size > 1 ? 21 : 12); pon(n, tope * (1 - smooth(24, 70, R)), pr.x + o + w > W - cam.tapa.x - 8 ? -o - w : o, -9, 2e6 + peso); }
      { const s = cerca.astro; cam.proyecta(s.pos, pr); const v = smooth(90, 200, s.dom / pr.D * F1) * tope; if (v > .02) for (const w of s.hijos) { cam.proyecta(w.pos, pr); const px = w.r / pr.D * F1; pon(w, (w === nivel ? 0 : v) * (1 - smooth(H * .28, H * .45, px)), max(3, px) + 9, -9, 1e4 + px); } }
      hilos.rotulos((h, a, p, lado) => { const w = rotulo(h).w; sueltos.add(h); if (a * tope <= .02) return; const x = p.x + (lado < 0 ? -w - 8 : 8); if (x < 4 || x + w > W - cam.tapa.x - 4 || p.y < 40 || p.y > H - cam.tapa.y - 30) return; cand.push({ n: h, a: a * tope, x, y: p.y - 9, peso: 2e4 + (h === foco ? 1e9 : 0) + (h.rot.ve ? 5e3 : 0) }); });
      cand.sort((a, b) => b.peso - a.peso); const vistos = new Set();
      for (const c of cand) { const r = rotulo(c.n), b = [c.x - 4, c.y - 1, c.x + r.w + 4, c.y + (c.n.tipo === 'area' ? 24 : 19)]; if (cajas.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1])) continue; cajas.push(b); vistos.add(c.n); r.x = c.x; r.y = c.y; r.meta = c.a; }
      for (const lote of [nodos, sueltos]) for (const n of lote) {
        const r = n.rot; if (!r?.e) continue; r.ve = vistos.has(n); const m = r.ve ? r.meta : 0; if (!r.ve && r.a > 0 && n.pos) { cam.proyecta(n.pos, pr); if (!pr.ve) r.a = 0; }
        r.a = abs(m - r.a) < .02 ? m : r.a + (m - r.a) * (1 - exp(-dt * 12)); if (r.a !== m) vivo = true; if (r.a <= 0) { if (r.o !== 0) r.e.style.opacity = r.o = 0; if (n.tipo === 'hilo' && !r.ve) { r.e.remove(); r.e = null; r.o = r.f = undefined; sueltos.delete(n); } continue; }
        if (r.o !== r.a) r.e.style.opacity = r.o = r.a; if (r.f !== (n === foco)) r.e.classList.toggle('foco', r.f = n === foco); if (r.ve) r.e.style.transform = `translate3d(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px,0)`;
      }
      if (foco && foco.pos && foco.tipo !== 'area' && foco !== universo && !vuelo) { cam.proyecta(foco.pos, pr); const R = foco.r / pr.D * F1; mira.style.opacity = pr.ve && R < 60 ? 1 : 0; mira.style.setProperty('--d', (2 * max(3, R) + 26).toFixed(1) + 'px'); mira.style.transform = `translate3d(${pr.x.toFixed(2)}px,${pr.y.toFixed(2)}px,0)`; } else mira.style.opacity = 0;
      return vivo;
    },
  };
}
