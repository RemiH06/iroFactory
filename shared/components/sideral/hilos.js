// sideral · los hilos: las relaciones del sistema en el que se está, trazadas en el cielo. Salen repartidas alrededor
// de la estrella, para que se lea cada nombre, y se doblan hacia el otro repositorio. El pulso va de quien depende a
// aquello de lo que depende. Seguir un hilo es volar por esa misma curva.
import { V, az, clamp, smooth } from './kit.js';

const { min, max, abs, log, exp, cos, sin, atan2, hypot, PI } = Math, MAX = 48, VUELTA = 2 * PI;
const reparte = (s, k) => s < .5 ? .5 * (exp(2 * k * s) - 1) / (exp(k) - 1) : 1 - .5 * (exp(2 * k * (1 - s)) - 1) / (exp(k) - 1);
export const enCurva = ([a, b, c, d], t, sal) => { const u = 1 - t; return sal.copy(a).multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); };

export function creaHilos(mapa, cam) {
  const { lazos } = mapa, trenzas = new Map(), vivas = new Map(), p = V(), pr = {}, lista = []; let resaltado = null;
  function trenza(n) { // la curva de cada relación de n, repartidas en ángulo sin que se crucen al salir
    if (trenzas.has(n)) return trenzas.get(n); const rs = lazos(n).filter(z => z.otro).map(z => ({ z, g: atan2(z.otro.pos.y - n.pos.y, z.otro.pos.x - n.pos.x) })).sort((a, b) => a.g - b.g), N = rs.length, abre = N ? min(VUELTA / N, .62) : 0;
    for (let i = 0; i < 60 && N > 1; i++) for (let j = 0; j < N; j++) { const a = rs[j], b = rs[(j + 1) % N], falta = abre - (b.g + (j === N - 1 ? VUELTA : 0) - a.g); if (falta > 1e-4) { a.g -= falta / 2; b.g += falta / 2; } }
    const dom = n.dom || n.padre.dom * .5, hs = rs.map(({ z, g }, i) => {
      const A = n.pos, B = z.otro.pos, D = A.distanceTo(B), sube = D * .10, P = [A, V(cos(g), sin(g), .10).multiplyScalar(max(D * .30, dom * 1.6)).add(A), A.clone().sub(B).multiplyScalar(.28).add(B).add(V(0, 0, sube)), B];
      return { tipo: 'hilo', de: n, a: z.otro, sale: z.sale, nombre: z.otro.nombre, nota: z.nota, P, dom, k: clamp(log(D / (dom * .22)), 1, 8), fase: az(n.nombre + z.otro.nombre + z.tipo), tR: dom * 1.2 / (3 * P[0].distanceTo(P[1])), rot: { e: null, a: 0, ve: false, w: 0 }, luz: 0 };
    });
    trenzas.set(n, hs); return hs;
  }
  return {
    MAX, lista, trenza, get hay() { return vivas.size > 0; }, resalta(n) { resaltado = n; }, get resaltado() { return resaltado; },
    olvida() { trenzas.clear(); vivas.clear(); }, // las estrellas cambiaron de lugar
    hacia: (n, otro) => trenza(n).find(h => h.a === otro),
    // Qué se dibuja: lo del sistema o asteroide donde se está, o lo de la estrella a la que se apunta desde lejos.
    paso(dt, foco, vuelo) {
      const { nivel, L } = cam, n = vuelo?.hilo ? vuelo.hilo.de : nivel.tipo === 'sistema' || nivel.asteroide ? nivel : nivel.tipo === 'mundo' ? nivel.padre : foco?.tipo === 'sistema' && !vuelo ? foco : null; if (n && !vivas.has(n) && trenza(n).length) vivas.set(n, 0);
      let mueve = false; for (const [m, a] of vivas) { const va = m === n && m.nac !== 0 ? 1 - smooth(.05, .5, L) : 0, b = abs(va - a) < .01 ? va : a + (va - a) * (1 - exp(-dt * (va > a ? 5 : 9))); if (b !== a) mueve = true; if (b <= 0 && m !== n) vivas.delete(m); else vivas.set(m, b); }
      return mueve;
    },
    // Las curvas llegan a la tarjeta restadas a la cámara, como todo lo demás.
    pinta(C, k) { lista.length = 0; for (const [n, a] of vivas) for (const h of trenza(n)) { if (lista.length === MAX || h.a.nac === 0) continue; const f = h === resaltado || h.a === resaltado ? 1 : 0; lista.push({ P: h.P.map(q => [(q.x - C.x) * k, (q.y - C.y) * k, (q.z - C.z) * k]), k: h.k, sentido: h.sale ? 1 : -1, fuerza: a * (resaltado && !f ? .45 : 1), f, dom: h.dom * k, fase: h.fase }); } return lista; },
    // Los nombres van sobre el hilo, justo afuera del sistema; solo cuando se está en él.
    rotulos(pon) { for (const [n, a] of vivas) if (n === cam.nivel) for (const h of trenza(n)) if (h.a.nac !== 0) { cam.proyecta(enCurva(h.P, h.tR, p), pr); if (pr.ve) pon(h, a, pr, pr.x < cam.cx ? -1 : 1); } },
    bajo(x, y, tope = 9) { // el hilo que pasa bajo el cursor
      let m = null, dm = tope; for (const [n] of vivas) for (const h of trenza(n)) { if (h.a.nac === 0) continue; let ax, ay; for (let i = 0; i <= 40; i++) { cam.proyecta(enCurva(h.P, reparte(i / 40, h.k), p), pr); if (!pr.ve) { ax = undefined; continue; } if (ax !== undefined) { const dx = pr.x - ax, dy = pr.y - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = hypot(ax + dx * t - x, ay + dy * t - y); if (d < dm) { dm = d; m = h; } } ax = pr.x; ay = pr.y; } } return m;
    },
  };
}
