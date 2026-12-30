// sideral · cómo se mueve la cámara: la rueda (un resorte sobre el logaritmo de la distancia), los vuelos (la ruta de
// van Wijk y Nuij aleja, cruza y acerca a velocidad visual constante) y el giro con inercia. Un vuelo se puede cortar
// en cualquier momento y sigue con la velocidad que llevaba.
import { V, clamp, lerp, smooth, quieto } from './kit.js';
import { Quaternion } from 'three';
import { SUELO, EJE_X, EJE_Y, EJE_Z, nivelada, angulos, sitio } from './camara.js';

const { max, min, log, exp, sqrt, abs, asinh, sinh, cosh, tanh, hypot } = Math, RHO = 1.2;

export function creaViaje(cam, { prepara, despierta, alSalir }) {
  const z = { falta: 0, v: 0 }, giro = { x: 0, y: 0 }, cursor = { x: 0, y: 0, dentro: false }, t1 = V(), t2 = V(), q1 = new Quaternion(); // z: resorte crítico sobre ln(d), lo que falta y su velocidad
  let ancla = null, aposta = false, tRueda = -1e9, cx = 0, cy = 0, vuelo = null;
  const topeDe = a => a.tipo === 'mundo' ? SUELO : 5, frena = () => { z.falta = z.v = 0; }; // altura mínima, en radios

  // ── Rueda ──
  function acerca(dz) {
    const { F, q, dir } = cam;
    if (dz < 0) {
      const a = ancla, P = a.pos, D = cam.C.distanceTo(P), suelo = topeDe(a), h = D / a.r - 1, h2 = max(suelo, h * exp(dz)); if (h <= suelo * 1.00001) return frena();
      const k = (1 + h2) / (1 + h), e = t1.copy(F).sub(P).multiplyScalar(k ** 1.45), D2 = (1 + h2) * a.r;
      if (a.tipo === 'mundo' && h < 40) { const f = 1 - log(h2 / suelo * 1.0001) / log(h / suelo * 1.0001); q.slerp(sitio(a, q), clamp(f * 1.5, 0, 1)); dir.copy(EJE_Z).applyQuaternion(q); e.multiplyScalar(1 - clamp(f, 0, 1)); }
      const ed = e.dot(dir); F.copy(P).add(e); cam.d = -ed + sqrt(max(0, ed * ed - e.lengthSq() + D2 * D2));
    } else {
      const n = cam.nivel, rr = n.tipo === 'mundo' ? n.r : 0, d2 = min(cam.tope, rr + max(cam.d - rr, 1e-9) * exp(dz)), lejos = F.distanceTo(n.pos);
      if (lejos > 0) F.lerp(n.pos, 1 - exp(-dz * .9 * min(1, (cam.d / lejos) ** 2)));
      if (!rr) { const [g, a] = angulos(q); q.slerp(nivelada(g, clamp(a, .3, 1.35)), 1 - exp(-dz * 1.1)); }
      cam.d = d2; if (d2 >= cam.tope * .99999) frena();
    }
  }
  function pasoRueda(dt) {
    if (abs(z.falta) < 1e-4 && abs(z.v) < 1e-3) { frena(); return false; }
    // lo que falta nunca pasa del tope, así el resorte frena antes de llegar
    if (z.falta > 0) z.falta = min(z.falta, log(cam.tope / cam.d)); else if (ancla) z.falta = max(z.falta, log(topeDe(ancla) / max(cam.C.distanceTo(ancla.pos) / ancla.r - 1, 1e-9)));
    const w = 13, y0 = z.falta, dy = -z.v, e = exp(-w * dt), b = dy + w * y0, y = (y0 + b * dt) * e; z.v = -(dy - w * b * dt) * e; z.falta = y;
    if (y < y0 && z.v >= 0) ancla = null; // ya va de salida: el próximo acercamiento elige destino de nuevo
    else ancla ||= cam.paraRueda(cursor.x || cam.W / 2, cursor.y || cam.H / 2, true); // viene frenando de un vuelo cortado
    acerca(y0 - y); cam.ubica(); return true;
  }
  const vale = a => { const n = cam.nivel; return n.tipo === 'mundo' ? a === n : n.tipo === 'sistema' && cam.d < 5 * n.dom ? a.padre === n || (a === n && aposta) : a.tipo === 'sistema'; };
  function empuja(dz, x, y) {
    corta(); const ahora = performance.now(), sigue = ahora - tRueda < 260;
    // el destino se conserva aunque haya pausas: al irse centrando se aleja del cursor, y volver a buscarlo daría otro
    if (dz < 0 && (!ancla || hypot(x - cx, y - cy) > 24 || !vale(ancla))) { ancla = cam.paraRueda(x, y, sigue); aposta = !sigue && ancla === cam.nivel; cx = x; cy = y; if (ancla.tipo === 'mundo') prepara(ancla); }
    if (dz * z.falta < 0) z.falta = 0; tRueda = ahora; z.falta = clamp(z.falta + dz, -3.2, 3.2); despierta();
  }

  // ── Vuelos ──
  function vuela(n, { historia = true, salta = false, orbita = false } = {}) {
    if (n.tipo === 'mundo') prepara(n); const D = cam.destino(n, orbita); ancla = null; frena(); giro.x = giro.y = 0; if (historia && !orbita) alSalir(n);
    if (salta || quieto.matches) { vuelo = null; cam.pon(D); return despierta(); }
    const r0 = cam.cerca.h < 11 ? cam.cerca.mundo.r : 0, w0 = max(cam.d - r0, 1e-9), w1 = D.d - D.r, F0 = cam.F.clone(), u1 = F0.distanceTo(D.F), R2 = RHO * RHO; let S, paso;
    if (u1 < 1e-7 * max(w0, w1)) { const k = log(w1 / w0); S = abs(k) / RHO; paso = s => [s / (S || 1), w0 * exp(k * s / (S || 1))]; }
    else {
      const b0 = (w1 * w1 - w0 * w0 + R2 * R2 * u1 * u1) / (2 * w0 * R2 * u1), b1 = (w1 * w1 - w0 * w0 - R2 * R2 * u1 * u1) / (2 * w1 * R2 * u1), a0 = -asinh(b0), a1 = -asinh(b1);
      S = (a1 - a0) / RHO; paso = s => [clamp(w0 / (R2 * u1) * (cosh(a0) * tanh(RHO * s + a0) - sinh(a0)), 0, 1), w0 * cosh(a0) / cosh(RHO * s + a0)];
    }
    const T = clamp(.5 + S * .5, .8, 8), a = min(.8 / T, .5), v = 1 / (1 - a), sube = t => v * a * ((t / a) ** 3 - (t / a) ** 4 / 2);
    vuelo = { n, D, F0, q0: cam.q.clone(), r0, t: 0, T, S, paso, avance: t => t < a ? sube(t) : t > 1 - a ? 1 - sube(1 - t) : v * (a / 2 + t - a) }; despierta();
  }
  function pasoVuelo(dt) {
    if (!vuelo) return false; const o = vuelo, antes = cam.d; o.t = min(1, o.t + dt / o.T); const p = o.avance(o.t), [u, w] = o.paso(p * o.S);
    if (o.t >= 1) { cam.F.copy(o.D.F); cam.d = o.D.d; cam.q.copy(o.D.q); vuelo = null; } else { cam.F.lerpVectors(o.F0, o.D.F, u); cam.d = w + lerp(o.r0, o.D.r, u); cam.q.slerpQuaternions(o.q0, o.D.q, smooth(0, 1, p)); }
    o.v = dt > 0 ? log(cam.d / antes) / dt : 0; cam.ubica(); return true;
  }
  function corta() { if (!vuelo) return; const v = clamp(vuelo.v || 0, -4, 4), n = vuelo.D.n; ancla = v < 0 ? (n.tipo === 'sistema' || n.tipo === 'mundo' ? n : cam.cerca.astro) : null; vuelo = null; z.v = v; z.falta = v / 13; }

  // ── Girar y desplazar ──
  function gira(x, y) { // radianes
    const { q, L } = cam; x *= 1 - L; y *= 1 - L;
    if (cam.nivel.tipo === 'mundo') q.multiply(q1.setFromAxisAngle(EJE_Y, -x)).multiply(q1.setFromAxisAngle(EJE_X, -y)).normalize();
    else { const [, a] = angulos(q), dy = clamp(a + y, .12, 1.5) - a; q.premultiply(q1.setFromAxisAngle(EJE_Z, -x)); q.multiply(q1.setFromAxisAngle(EJE_X, -dy)).normalize(); } cam.ubica();
  }
  const mueve = (x, y, r) => { const { F, q } = cam, k = cam.d / cam.F1 * (1 - cam.L); F.addScaledVector(t1.copy(EJE_X).applyQuaternion(q), -x * k).addScaledVector(t2.copy(EJE_Y).applyQuaternion(q), y * k); if (F.length() > r) F.setLength(r); cam.ubica(); };
  const pasoGiro = (dt, tocando) => { if (tocando || abs(giro.x) + abs(giro.y) < .01) { if (!tocando) giro.x = giro.y = 0; return false; } gira(giro.x * dt, giro.y * dt); const e = exp(-dt / .22); giro.x *= e; giro.y *= e; return true; };

  return {
    cursor, giro, empuja, vuela, corta, gira, mueve, suelta() { if (vuelo) corta(); ancla = null; frena(); giro.x = giro.y = 0; },
    paso: (dt, tocando) => pasoVuelo(dt) || pasoRueda(dt) || pasoGiro(dt, tocando),
    get vuelo() { return vuelo; }, get va() { return !!vuelo || !!z.falta || !!giro.x || !!giro.y; }, get falta() { return z.falta; }, get rumbo() { return ancla && z.falta < -.01 ? ancla : null; },
  };
}
