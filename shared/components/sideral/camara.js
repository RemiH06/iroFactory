// sideral · la cámara: un foco F, una distancia d y un giro q, con C = F + q·z·d. Todo se guarda en doble precisión (los
// números de JS) y a la GPU solo llega la resta contra C, dividida entre d. Aquí se decide también en qué lugar se está.
import { Vector3, Quaternion, Matrix4 } from 'three';
import { V, clamp, smooth } from './kit.js';

const { max, min, log, exp, sqrt, abs, sin, cos, tan, asin, atan2, hypot, PI } = Math;
export const SUELO = .05, FOV = 45;                          // altura al aterrizar, en radios del mundo; ángulo de la cámara
const HORIZONTE = .3, SOL = 100 * PI / 180;                  // a qué fracción de la pantalla queda el horizonte; el astro asoma sobre él
export const EJE_X = V(1), EJE_Y = V(0, 1), EJE_Z = V(0, 0, 1);

const m4 = new Matrix4(), q1 = new Quaternion(), q2 = new Quaternion(), t3 = V(), v3 = V();
const base = (z, arriba, sal = new Quaternion()) => { const y = arriba.clone().addScaledVector(z, -arriba.dot(z)).normalize(), x = y.clone().cross(z); return sal.setFromRotationMatrix(m4.makeBasis(x, y, z)); };
export const nivelada = (giro, alto, sal) => base(V(cos(alto) * cos(giro), cos(alto) * sin(giro), sin(alto)), EJE_Z, sal);
export const angulos = q => { const z = t3.copy(EJE_Z).applyQuaternion(q); return [abs(z.z) > .999 ? -PI / 2 : atan2(z.y, z.x), asin(clamp(z.z, -1, 1))]; };
// Sitio de aterrizaje: el más cercano a donde ya está la cámara que deja al astro asomando sobre el horizonte.
export function sitio(m, desde) { const s = m.sol, z = EJE_Z.clone().applyQuaternion(desde), p = z.addScaledVector(s, -z.dot(s)); if (p.length() < .05) p.set(0, 0, 1); p.normalize(); return base(s.clone().multiplyScalar(cos(SOL)).addScaledVector(p, sin(SOL)), s); }

export function creaCamara({ universo, astros }) {
  const cam = {
    F: V(), q: new Quaternion(), qv: new Quaternion(), C: V(), dir: V(), d: 1, tope: 1, L: 0, // L: 0 en órbita, 1 en el suelo
    cerca: null, nivel: universo, reserva: 0, W: 1, H: 1, cx: .5, cy: .5,                      // reserva: px de abajo que tapa la máquina del tiempo; cx, cy: el centro de lo que se ve
    tapa: { x: 0, y: 0 }, cubre: { x: 0, y: 0 }, plano: false, blancos: null,                 // px que tapa el Cuaderno a la derecha o abajo, y los que va a tapar; plano: las estrellas están en el Diagrama; blancos: a qué se apunta desde el universo, si no es a las áreas
    F1: 1, estrecho: 1, acostada: true,             // F1: px por unidad de tangente
    ubica() { // de F, d, q a cámara, nivel e inclinación
      const { F, q, C } = cam; C.copy(F).addScaledVector(cam.dir.copy(EJE_Z).applyQuaternion(q), cam.d);
      let a = null, da = Infinity; for (const s of astros) { const x = C.distanceToSquared(s.pos); if (x < da) { da = x; a = s; } }
      let m = null, dm = Infinity; for (const w of a.hijos) { const x = C.distanceTo(w.pos) / w.r; if (x < dm) { dm = x; m = w; } }
      const cerca = cam.cerca = { astro: a, dAstro: sqrt(da), mundo: m, h: dm - 1 };
      let ga = null, df = Infinity; if (!cam.plano) for (const x of universo.hijos) { const k = F.distanceTo(x.pos) / x.dom; if (k < df) { df = k; ga = x; } } // el área es la que se mira, no la que queda más cerca
      cam.nivel = dm < 12 ? m : cerca.dAstro < 5 * a.dom * cam.estrecho ? a : df < 1.3 && cam.d < 3.6 * ga.dom * cam.estrecho ? ga : universo;
      cam.L = 1 - smooth(log(SUELO), log(1.3), log(max(cerca.h, 1e-6)));
      cam.qv.copy(q).multiply(q1.setFromAxisAngle(EJE_X, cam.L * max(0, asin(min(1, 1 / dm)) - atan2((.5 - HORIZONTE) * 2 * tan(FOV * PI / 360), 1))));
    },
    proyecta(p, sal) { v3.copy(p).sub(cam.C); const D = v3.length(); v3.applyQuaternion(q1.copy(cam.qv).invert()); sal.D = D; sal.z = -v3.z; sal.ve = v3.z < -1e-6 * D; sal.x = cam.cx + v3.x / -v3.z * cam.F1; sal.y = cam.cy - v3.y / -v3.z * cam.F1; return sal; },
    // A dónde llega la cámara para ver un lugar: en órbita se ve su lado de día y su noche; si no, un mundo es un aterrizaje.
    destino(n, orbita) {
      if (orbita) { const s = n.sol; return { n, F: n.pos, d: n.r * (n.es.anillo ? 6.6 : 3.7), r: n.r, q: nivelada(atan2(s.y, s.x) + .95, .24) }; }
      const [g] = angulos(cam.q);
      if (n.tipo === 'mundo') return { n, F: n.pos, d: n.r * (1 + SUELO), r: n.r, q: sitio(n, cam.nivel === n || cam.nivel === n.padre ? cam.q : nivelada(g, .6)) };
      const u = n === universo; return { n, F: n.pos, d: u ? cabe(cam.cubre).d : n.dom * (n.tipo === 'area' ? 2.95 : 2.7) * cam.estrecho, r: 0, q: nivelada(u ? (cam.acostada ? -PI / 2 : 0) : g, { universo: 1.08, area: .85, sistema: .62 }[n.tipo]) };
    },
    guarda: () => ({ F: cam.F.clone(), d: cam.d, q: cam.q.clone() }),
    pon({ F, d, q }) { cam.F.copy(F); cam.d = d; cam.q.copy(q); cam.ubica(); },
    mide(W, H) {
      Object.assign(cam, { W, H, F1: H / 2 / tan(FOV * PI / 360) }); cam.ajusta(); cam.encuadra();
    },
    ajusta() { const w = cam.W - cam.cubre.x, h = cam.H - cam.cubre.y; cam.estrecho = max(cam.H / h, .95 * cam.H / w); cam.acostada = w >= h; },
    final: () => cabe(cam.cubre),
    corre(k) { const { tapa, cubre } = cam; for (const e of ['x', 'y']) tapa[e] = abs(cubre[e] - tapa[e]) < .5 ? cubre[e] : tapa[e] + (cubre[e] - tapa[e]) * k; if (cam.d >= cam.tope * .85) cam.q.slerp(nivelada(cam.acostada ? -PI / 2 : 0, 1.08, q2), k); cam.encuadra(k); return tapa.x !== cubre.x || tapa.y !== cubre.y; }, // el centro se recorre hacia lo que queda libre
    encuadra(k = 1) { cam.cx = (cam.W - cam.tapa.x) / 2; cam.cy = (cam.H - cam.tapa.y) / 2; const antes = cam.tope, era = universo.pos.clone(), c = cabe(cam.tapa); cam.tope = antes + (1.12 * c.d - antes) * k; universo.pos.set(c.x, c.y, 0); if (cam.d >= antes * .85) { cam.d *= cam.tope / antes; cam.F.add(universo.pos).sub(era); } cam.ubica(); }, // si se ve todo el universo, sigue viéndose todo
  };
  function cabe(tapa) { // la distancia desde la que se ve el universo entero; en vertical se mira de lado, para que lo largo quede a lo alto
    const { H, acostada } = cam, w = cam.W - tapa.x, h = H - tapa.y, ty = tan(FOV * PI / 360) * h / H, tx = ty * w / h, s = sin(1.08), c = cos(1.08), alto = min(cam.cubre.x || cam.cubre.y ? .96 : acostada ? H < 480 ? .78 : 1 : .74, 1 - cam.reserva / h); let m = 0;
    for (const a of universo.hijos) { const [x, y] = acostada ? [a.pos.x, a.pos.y] : [a.pos.y, -a.pos.x], r = a.dom * 1.12; m = max(m, (abs(x + (acostada ? 14 : 0)) + r) / tx - y * c, (abs(y) * s + r) / (ty * alto) - y * c); }
    const sube = alto < 1 ? (.98 - alto) * m * ty / s : 0; return { d: m * (alto < 1 ? 1 : 1.06), x: acostada ? 0 : sube, y: acostada ? -sube : 0 }; // en un teléfono, la ficha o los controles ocupan la parte de abajo
  }

  // ── A dónde se apunta ──
  const pr = {};
  cam.busca = (lista, x, y, tope = Infinity) => { let m = null, dm = tope; for (const n of lista) { if (n.nac === 0) continue; cam.proyecta(n.pos, pr); if (!pr.ve) continue; const k = max(0, hypot(pr.x - x, pr.y - y) - n.r / pr.D * cam.F1); if (k < dm) { dm = k; m = n; } } return m; }; // el cuerpo más cercano al cursor en la pantalla
  cam.paraClic = (x, y) => {
    if (cam.L > .5) return null; if (cam.nivel === universo && cam.blancos) return cam.busca(cam.blancos, x, y, 22); if (cam.nivel === universo) { const a = cam.busca(astros, x, y, 60); return a && a.padre; }
    if (cam.nivel.tipo === 'area') return cam.busca(astros, x, y, 26); const s = cam.cerca.astro; return cam.busca(s.hijos, x, y, 26) || cam.busca([s], x, y, 10) || cam.busca(astros, x, y, 12);
  };
  cam.paraRueda = (x, y, sigue) => { // hacia dónde acerca la rueda: siempre hay un cuerpo, para no perderse en el vacío
    const n = cam.nivel; if (n.tipo === 'mundo') return n;
    if (n.tipo === 'sistema' && cam.d < 5 * n.dom) return (!sigue && cam.busca([n], x, y, 4)) || cam.busca(n.hijos, x, y) || n;
    return cam.busca(astros, x, y) || cam.cerca.astro;
  };
  return cam;
}
