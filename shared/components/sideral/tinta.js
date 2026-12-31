// sideral · la tinta: las anotaciones que hace el Cuaderno sobre el cielo, como las de quien medía las placas de vidrio.
// Un lienzo aparte, en las tintas de la página, que solo existe mientras un documento anota algo. Todo se da en lugares
// del mapa y se proyecta en cada cuadro, así las marcas se quedan sobre sus estrellas.
import { V, az, cssVar, clamp } from './kit.js';
import { enCurva } from './hilos.js';

const { min, max, abs, hypot, cos, sin, PI, round } = Math, CERCA = 1e-3, LEJOS = 4e3;
export function creaTinta(lienzo, cam) {
  const g = lienzo.getContext('2d'), pr = {}, a = V(), b = V(); let k = 1, W = 0, H = 0, letra = '', tintas = {}, limpio = true;
  const color = n => tintas[n] ||= cssVar(n), enCamara = (p, sal) => sal.copy(p).sub(cam.C).applyQuaternion(giro), giro = cam.qv.clone();
  function recorta([x0, y0], [x1, y1]) { // Liang y Barsky: lo que cae lejos de la pantalla no se le pide al lienzo, que se congela con trazos de millones de pixeles
    let u = 0, v = 1; const dx = x1 - x0, dy = y1 - y0; for (const [p, q] of [[-dx, x0 + LEJOS], [dx, LEJOS - x0], [-dy, y0 + LEJOS], [dy, LEJOS - y0]]) { if (!p) { if (q < 0) return null; continue; } const t = q / p; if (p < 0) u = max(u, t); else v = min(v, t); if (u > v) return null; } return [x0 + u * dx, y0 + u * dy, x0 + v * dx, y0 + v * dy];
  }
  const px = v => [cam.cx + v.x / -v.z * cam.F1, cam.cy - v.y / -v.z * cam.F1], pinta = (tinta, ancho, alfa = 1) => { g.strokeStyle = g.fillStyle = color(tinta); g.lineWidth = ancho; g.globalAlpha = alfa; };
  const yo = {
    mide() { k = min(devicePixelRatio, 2); W = cam.W; H = cam.H; lienzo.width = round(W * k); lienzo.height = round(H * k); limpio = true; }, viste() { tintas = {}; letra = ''; },
    limpia() { if (limpio) return; limpio = true; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); lienzo.hidden = true; },
    empieza() { lienzo.hidden = false; limpio = false; giro.copy(cam.qv).invert(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round'; },
    en: p => { cam.proyecta(p, pr); return pr.ve ? [pr.x, pr.y] : null; },
    // Un trazo recto entre dos lugares, a mano: se comba apenas y deja libre la estrella en cada punta.
    tramo(p, q, { tinta = '--text', ancho = 1.2, alfa = 1, libre = 9 } = {}) {
      enCamara(p, a); enCamara(q, b); const n = -CERCA * max(a.length(), b.length()); if (a.z > n && b.z > n) return; if (a.z > n) a.lerp(b, (a.z - n) / (a.z - b.z)); else if (b.z > n) b.lerp(a, (b.z - n) / (b.z - a.z)); // lo que queda detrás de la cámara se corta
      const r = recorta(px(a), px(b)); if (!r) return; const [x0, y0, x1, y1] = r, l = hypot(x1 - x0, y1 - y0); if (l < libre * 2.4) return; const ux = (x1 - x0) / l, uy = (y1 - y0) / l, c = (az(`${p.x}`) - .5) * min(9, l * .035); pinta(tinta, ancho, alfa);
      g.beginPath(); g.moveTo(x0 + ux * libre, y0 + uy * libre); g.quadraticCurveTo((x0 + x1) / 2 - uy * c, (y0 + y1) / 2 + ux * c, x1 - ux * libre, y1 - uy * libre); g.stroke();
    },
    curva(P, hasta, { tinta = '--accent', ancho = 1.5, alfa = 1 } = {}) { // la de un hilo, hasta donde haya llegado
      pinta(tinta, ancho, alfa); g.beginPath(); let sigue = false; const N = 48; for (let i = 0; i <= N; i++) { const t = i / N; if (t > hasta) break; cam.proyecta(enCurva(P, t, a), pr); if (!pr.ve) { sigue = false; continue; } if (abs(pr.x) > LEJOS || abs(pr.y) > LEJOS) { sigue = false; continue; } sigue ? g.lineTo(pr.x, pr.y) : g.moveTo(pr.x, pr.y); sigue = true; } g.stroke();
    },
    aro([x, y], r, { tinta = '--accent', ancho = 1.5, alfa = 1, lleno = 0 } = {}) { // lleno: 0 vacío, .5 a la mitad, 1 completo
      pinta(tinta, ancho, alfa); g.beginPath(); g.arc(x, y, r, 0, 2 * PI); if (lleno) { g.save(); g.fillStyle = color('--bg'); g.fill(); g.restore(); } g.stroke(); if (!lleno) return; g.beginPath(); lleno < 1 ? g.arc(x, y, r, PI / 2, PI * 1.5) : g.arc(x, y, r, 0, 2 * PI); g.fill();
    },
    corona([x, y], r, s, alfa = 1) { // el sol tapado: disco sin luz y rayos desiguales
      pinta('--accent', 1.3, alfa); for (let i = 0; i < 28; i++) { const t = i / 28 * 2 * PI + az(s + i) * .12, l = r * (.35 + .9 * az(i + s) ** 1.6), o = r + 3; g.beginPath(); g.moveTo(x + cos(t) * o, y + sin(t) * o); g.lineTo(x + cos(t) * (o + l), y + sin(t) * (o + l)); g.stroke(); }
      g.fillStyle = color('--bg'); g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); g.stroke();
    },
    linea(xs, { tinta = '--dim', ancho = 1, alfa = 1 } = {}) { pinta(tinta, ancho, alfa); g.beginPath(); xs.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); },
    texto(t, [x, y], { cuerpo = 15, tinta = '--text', alfa = 1, al = 'left', base = 'alphabetic', giro: r = 0, tenue = false } = {}) {
      letra ||= cssVar('--letra'); g.save(); g.translate(x, y); g.rotate(r); g.font = `${cuerpo}px ${letra}`; g.textAlign = al; g.textBaseline = base; g.globalAlpha = clamp(alfa, 0, 1); g.lineWidth = 4; g.strokeStyle = color('--orla'); g.strokeText(t, 0, 0); g.fillStyle = color(tenue ? '--dim' : tinta); g.fillText(t, 0, 0); g.restore();
    },
  };
  return yo;
}
