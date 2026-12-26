// balam · «La función»: a dos de tres caídas, sin límite de tiempo. Un mural como la lámina 60
// del códice (campo rojo, plataforma, tres puntos arriba) donde la lucha sí corre. De día la
// decisiva es de los técnicos; de noche, de los rudos. También se arma una lucha a la carta.
import { reduceMotion, theme, onTheme, clamp } from '../../core/core.js';
import { FIGURAS } from './reparto.js';
import { LANCES, cuadro, espejo, sucesos, guardia, arriba, chico } from './lances.js';
import { entre } from './cuerpo.js';
import { compania, titere, cuida } from './titere.js';
import { lienzo, campo, borde, franja, dias, cuerda, poste, tarima, brasero, estandarte, en, orilla, TONO } from './muro.js';
import { alCambiar, fiesta } from './fiesta.js';
import { archivo } from './imagen.js';
import { ruido, curva } from './pincel.js';

const ORDEN = ['balam', 'mo', 'aak', 'soots', 'kaan', 'kimi', 'conejo'], TEC = ORDEN.slice(0, 3), RUD = ORDEN.slice(3, 6), VEZ = ['Primera', 'Segunda', 'Tercera'], N = k => FIGURAS[k].nombre, esTec = k => FIGURAS[k].bando === 'tecnico', deLos = k => (esTec(k) ? 'los técnicos' : 'los rudos');
const PROGRAMA = noche => (noche ? [[0, 'aak', 'kaan'], [1, 'soots', 'mo'], [2, 'kimi', 'balam']] : [[0, 'kaan', 'aak'], [1, 'mo', 'soots'], [2, 'balam', 'kimi']]);
const CUENTA = [a => `${a[0]} se le sienta en la espalda a ${a[1]} y jala de la barbilla.`, a => `${a[0]} se avienta desde el poste y le cae encima a ${a[1]}.`, a => `${a[0]} le ancla las piernas a ${a[1]}, lo toma de los brazos y se tira para atrás.`], FIN = [a => `${a[1]} se rinde.`, () => 'Uno, dos, tres.', a => `${a[1]} se rinde.`];
export const cara = k => `<i class="mascara" style="--m:${ORDEN.indexOf(k)}"></i>`;

// en la esquina: uno estira la mano por encima de la cuerda para pedir el relevo; el otro espera con las manos en el ceñidor
const calma = (x, m, n = 0) => (n ? { ...guardia(x, m), h: [x, -43.5], e: -2, c: 1, k: 3, g: .8, bn: [x - 1 * m, -46], bf: [x + 8 * m, -46.5], cn: -1, cf: 1, pn: [x - 10 * m, -4.6], pf: [x + 9 * m, -4.6], mn: 'puno', mf: 'puno' } : { ...guardia(x, m), h: [x, -42], e: 15, k: -4, bn: [x + 16 * m, -49], bf: [x + 36 * m, -70], pn: [x - 12 * m, -4.6], pf: [x + 7 * m, -4.6], mn: 'agarra', mf: 'abierta' }), goza = (x, m) => arriba(x, m), sufre = (x, m) => ({ ...calma(x, m, 1), e: -5, k: -8, bn: [x - 1 * m, -91], bf: [x + 11 * m, -90], mn: 'plana', mf: 'plana', cn: -1, boca: .8 });

export function mount({ el, voces }) {
  const $ = s => el.querySelector(s), muro = $('.muro'), [fondo, vivo, frente] = muro.querySelectorAll('canvas'), dice = $('.f-dice'), titulo = $('.f-llave'), vez = $('.f-vez'), boton = $('.f-juega'), son = $('.f-son'), forma = $('.f-arma'), discos = [...el.querySelectorAll('.f-caidas button')], golpes = [...el.querySelectorAll('.f-cuenta i')];
  let T = null, W = 0, V = 0, H = 0, k = 1, ox = 0, oy = 0, P = [], i = 0, t = -1.1, fase = 'espera', corre = false, cerca = false, dentro = false, manual = null, raf = 0, antes = 0, reloj = 0, gana = [], gente = [], anima = { tecnico: 0, rudo: 0 }, humor = { tecnico: ['calma', 0], rudo: ['calma', 0] }, polvo = null, suena = null, carta = null, Pf = null, Mf = null, borra = 0, fr = 30, I = null;
  const cuarto = () => (carta || P[i]), dark = () => theme.dark, modo = () => (dark() ? 'noche' : 'dia');

  // ── el muro ──
  // arriba, los días que corren hacia la fiesta
  const tira = () => { if (!Mf || !W) return; dias(Mf, V - 8, fr, fiesta()?.f, I); borde(Mf, 0, W, fr, 'estuco', { s: 2, alto: 4 }); };
  const arma = () => {
    W = muro.clientWidth; H = muro.clientHeight; if (!W) return; const dpr = Math.min(devicePixelRatio || 1, 2), g = clamp(H * .17, 62, 138); fr = clamp(H * .062, 26, 48); V = W - orilla(); k = Math.min(V / 254, (H - fr - g) / 190); ox = V / 2; oy = H - g - 27 * k; const M = Mf = lienzo(fondo, W, H, dpr, modo()), sobra = V / 2 / k;
    // el campo no se despinta donde va letra
    campo(M, W, oy + 36 * k, 'rojo', { s: 3, y0: fr - 2, libre: [[0, fr, V * .46, H * .22], [V * .4, fr, V * .2, H * .12], [V * .62, fr, V * .38, H * .15]] }); franja(M, -4, oy + 36 * k, W + 8, H, 'rojoh', 6); borde(M, 0, W, oy + 36 * k, 'papel', { s: 7, alto: 3 }); tira();
    en(M, ox, oy, k, () => { if (sobra > 192) en(M, -Math.min(204, sobra - 14), 36, 1.06, () => brasero(M)); if (sobra > 196) en(M, Math.min(204, sobra - 16), 36, 1.12, () => estandarte(M)); [[-47, 1.6, 1], [-33.4, 2.9, 5], [-19, 2, 9]].forEach(([y, cae, s]) => cuerda(M, [-122, y], [122, y - .6 + s * .1], 2.1, cae, s)); for (const [m, b] of [[-1, 'tecnico'], [1, 'rudo']]) poste(M, 122 * m, b); tarima(M, I, fiesta()?.f); });
    Pf = lienzo(frente, W, H, dpr, modo()); T?.mide(W, H, dpr); muro.style.setProperty('--fr', fr + 'px'); muro.style.setProperty('--piso', oy + 'px'); muro.style.setProperty('--u', k + 'px');
    // el público, de la cintura para arriba: técnicos a la izquierda, rudos a la derecha, con huecos, gente que platica y gente que señala
    const s = g / 90 / k; gente = []; for (const [f, y, e] of [[0, H - 5 * s * k, .92], [1, H + 27 * s * k, 1]]) { const paso = 41 * s * e * k; for (const lado of [-1, 1]) for (let j = 0, x = (f ? .34 : .75) * paso; x < V / 2 + paso * .4; j++) { const q = f * 5 + j * 7 + (lado > 0 ? 3 : 0), r = ruido(q * 5.3 + f), z = ruido(q * 2.9 + 11); if (r > -.7) gente.push({ g: ((q % 12) * 2) + (lado > 0 ? 1 : 0), x: lado * x / k, y: (y + 5 * z * s * k - oy) / k, k: s * e * (1 + .09 * z), m: z > .62 ? lado : -lado, bando: lado > 0 ? 'rudo' : 'tecnico', s: q * 1.7, quieto: r > .42 ? 2 : 0, alza: 0, f }); x += paso * (1 + .2 * r); } }
  };

  // ── la función ──
  const cartel = () => { const [l, a, b] = cuarto(), L = LANCES[l]; vez.textContent = carta ? 'Lucha a la carta' : `${VEZ[i]} caída`; titulo.textContent = L.nombre; $('.f-duelo').innerHTML = `${cara(a)}<b>${N(a)}</b><span>contra</span><b>${N(b)}</b>${cara(b)}`; };
  const marcas = () => discos.forEach((d, j) => { const w = gana[j], [l, a, b] = P[j]; d.className = w ? (esTec(w) ? 'tec' : 'rud') : ''; d.innerHTML = w ? cara(w) : '<i class="punto"></i>'; d.setAttribute('aria-current', String(!carta && j === i && fase !== 'espera')); d.setAttribute('aria-label', `${VEZ[j]} caída, ${LANCES[l].nombre.toLowerCase()}: ${N(a)} contra ${N(b)}${w ? `. Ganó ${N(w)}` : ''}`); });
  const juega = v => { corre = v; boton.textContent = v ? 'Pausa' : fase === 'espera' ? 'Que empiece' : fase === 'triunfo' && t > 5 ? 'Otra función' : 'Seguir'; boton.setAttribute('aria-pressed', String(v)); echa(); };
  const sosiega = () => { anima = { tecnico: 0, rudo: 0 }; humor = { tecnico: ['calma', 0], rudo: ['calma', 0] }; polvo = null; borra = 0; Pf?.x.clearRect(0, 0, W, H); };
  const reinicia = () => { sosiega(); carta = null; P = PROGRAMA(dark()); i = 0; t = -1.1; fase = 'espera'; gana = []; cuenta(0); cartel(); marcas(); dice.textContent = `${N(P[2][1])} y ${N(P[2][2])} encabezan la lucha estelar.`; };
  const salta = j => { sosiega(); carta = null; i = j; t = -1.1; fase = 'caida'; gana = gana.slice(0, j); for (let q = 0; q < j; q++) gana[q] = P[q][1]; cuenta(0); cartel(); marcas(); presenta(); }, presenta = () => { const [, a, b] = cuarto(); dice.textContent = `${carta ? 'Lucha a la carta' : `${VEZ[i]} caída`}: ${N(a)} contra ${N(b)}.`; };
  const cuenta = n => { golpes.forEach((g, j) => g.classList.toggle('va', j < n)); };
  const animo = (bando, tipo, e) => { humor[bando] = [tipo, reloj + e]; if (tipo === 'goza') anima[bando] = Math.max(anima[bando], e); };
  const suceso = s => {
    const [l, a, b] = cuarto(), A = FIGURAS[a].bando, B = FIGURAS[b].bando;
    if (s.golpe) { const m = s.golpe * (reduceMotion.matches ? 0 : 1); if (m) muro.animate([{ transform: 'none' }, { transform: `translateY(${3.5 * m}px)`, offset: .2 }, { transform: `translateY(${-1.5 * m}px)`, offset: .55 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); suena?.tambor(suena.ya(), s.cuenta > 0); if (s.golpe >= 1) { animo(A, 'goza', 2.2); if (A !== B) animo(B, 'sufre', 2.2); } }
    if (s.polvo) polvo = { t0: reloj, x: lado() * s.polvo[0], w: s.polvo[1] }; if (s.cuenta) { cuenta(s.cuenta); suena?.sonaja(suena.ya(), true); }
    if (s.fin) { borra = reloj + .7; suena?.caracol(suena.ya() + .15, true); animo(A, 'goza', 4.5); if (A !== B) animo(B, 'sufre', 3.5); if (!carta) { gana[i] = a; marcas(); } dice.textContent = `${FIN[l]([N(a), N(b)])} Gana ${N(a)}, de ${deLos(a)}.`; }
  };
  const lado = () => (esTec(cuarto()[1]) ? 1 : -1), MITAD = [7.2, 4.6, 7];
  const avanza = dt => { // el tiempo de la función
    if (fase === 'espera') return; const a = t; t += dt; if (fase === 'triunfo') { if (a <= 5 && t > 5) { juega(false); } return; }
    const L = LANCES[cuarto()[0]], [l, x, y] = cuarto(); if (a < MITAD[l] && t >= MITAD[l]) dice.textContent = CUENTA[l]([N(x), N(y)]); for (const s of sucesos(L, Math.max(0, a), t)) suceso(s);
    if (t > L.dura + .9) { cuenta(0); if (carta) { t = L.dura - .01; juega(false); return; } gana[i] ??= x; if (i < 2) { i++; t = -1.1; cartel(); marcas(); presenta(); } else { fase = 'triunfo'; t = 0; const w = gana[2]; animo(FIGURAS[w].bando, 'goza', 6); vez.textContent = 'Dos de tres caídas'; titulo.textContent = `Ganan ${deLos(w)}`; dice.textContent = `Se acabó la función: ganan ${deLos(w)}, dos caídas a una.`; } }
  };
  const vida = (p, tt) => ({ t: tt, aire: p.aire || 0, boca: p.boca, ojo: p.ojo, piso: 0, capa: false });
  const pinta = () => {
    if (!T) return; const G = [], [l, a, b] = cuarto(), L = LANCES[l], tt = clamp(t, 0, L.dura), solo = fase === 'triunfo', ver = solo ? 0 : fase === 'espera' ? 1 : t < 0 ? clamp((t + 1.1) / 1.05, 0, 1) : clamp((L.dura + .9 - t) / .85, 0, 1); let S = cuadro(L, tt); const dq = lado(); if (dq < 0) S = espejo(S);
    // las esquinas: quien no lucha se agarra de la cuerda, festeja o se lleva las manos a la cabeza
    const w = solo && gana[2]; for (const [E, m] of [[TEC, 1], [RUD, -1]]) { const q = FIGURAS[E[0]].bando, [tipo, fin] = humor[q], u = clamp((fin - reloj) * 3, 0, 1) * clamp(humorDesde(q) * 5, 0, 1); let n = 0; for (const f of E) { if (!solo && (f === a || f === b)) continue; const tr = solo && q === FIGURAS[w].bando; let x = -(tr ? 0 : 140 + n * 29) * m, p; if (tr) { x = (n - 1) * 44; const h = Math.abs(Math.sin(reloj * 4.4 + n)) * 9; p = arriba(x, m); p = { ...p, h: [p.h[0], p.h[1] - h], pn: [p.pn[0], p.pn[1] - h], pf: [p.pf[0], p.pf[1] - h], bn: [p.bn[0], p.bn[1] - h + Math.sin(reloj * 6 + n) * 3], bf: [p.bf[0], p.bf[1] - h], aire: -.15 }; } else { const c = calma(x, m, n), o = tipo === 'goza' ? goza(x, m) : tipo === 'sufre' ? sufre(x, m) : c; p = entre(c, o, u * u * (3 - 2 * u)); const r = Math.sin(reloj * 1.9 + n * 2 + m); p.e += r * 1.2; if (tipo === 'goza') { const h = Math.abs(Math.sin(reloj * 7 + n)) * 6 * u; for (const z of ['h', 'pn', 'pf', 'bn', 'bf']) p[z] = [p[z][0], p[z][1] - h]; } } n++; if (Math.abs(x) - 30 > V / 2 / k) continue; G.push([{ quien: f, pose: p, vida: vida(p, reloj + n), k: tr ? 1 : .94, ver: tr ? clamp(t * 1.4, 0, 1) : 1 }]); } }
    if (!solo) { const q = (quien, p, z = 0, kk = 1, v = ver) => ({ quien, pose: p, z, k: kk, vida: vida(p, reloj), ver: v }); G.push([q('conejo', S.R, 0, .84, 1)]); G.push([q(b, S.B), q(a, S.A, .5)]); }
    // la gente brinca cuando gana su bando
    for (const g of gente) { const e = clamp(anima[g.bando], 0, 1), s = Math.sin(reloj * 6.2 + g.s), alto = Math.abs(s) * 9 * e; if (Math.abs(s) < .3) g.alza = e > .2 && ruido(g.s * 3.1 + Math.floor(reloj / 2)) > -.55 ? 1 : g.quieto; g.yy = g.y - alto + Math.sin(reloj * 1.3 + g.s) * .5; }
    for (const f of [0, 1]) G.push(gente.filter(g => g.f === f).map(g => ({ g: g.g, alza: g.alza, x: g.x, y: g.yy, k: g.k, m: g.m }))); T.pinta(k, ox, oy, G);
    if (polvo) { const u = (reloj - polvo.t0) / .75, x = Pf.x; x.clearRect(0, 0, W, H); if (u >= 1 || u < 0) { polvo = null; return; } x.save(); x.globalAlpha = 1 - u * u; for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const r = (4 + j * 2.4) * (1 - .3 * u), X = ox + (polvo.x + s * (polvo.w * .42 + j * 9 + u * 22)) * k, Y = oy - (2 + j * 3.4 + u * 7 * (j + 1) * .6) * k, c = curva(Array.from({ length: 9 }, (_, q) => { const z = q / 8 * 4.6, R = r * (1 - q / 11) * k; return [X + s * Math.cos(z + 2.6) * R, Y - Math.sin(z + 2.6) * R * .8]; }), false, 3); Pf.tinta(c, { g: 3.4 * k, s: j, fin: .5 }); Pf.tinta(c, { g: 2 * k, s: j, c: 'papel', fin: .5 }); } x.restore(); }
  };
  const desde = { tecnico: ['calma', 0], rudo: ['calma', 0] }, humorDesde = q => { if (desde[q][0] !== humor[q][0] + humor[q][1]) desde[q] = [humor[q][0] + humor[q][1], reloj]; return reloj - desde[q][1] + .02; };
  const paso = now => { raf = 0; const dt = clamp((now - antes) / 1000, 0, .05); antes = now; reloj += dt; if (corre) avanza(dt); if (borra && reloj > borra) { borra = 0; cuenta(0); } for (const q in anima) anima[q] = Math.max(0, anima[q] - dt); pinta(); if (dentro && !document.hidden && (corre || !reduceMotion.matches)) raf = requestAnimationFrame(paso); };
  const echa = () => { if (!raf && dentro && T) { antes = performance.now(); raf = requestAnimationFrame(paso); } };

  // ── mandos ──
  boton.addEventListener('click', () => { manual = !corre; if (!corre) { if (fase === 'triunfo' || (carta && t >= LANCES[carta[0]].dura - .1)) reinicia(); if (fase === 'espera') { fase = 'caida'; t = 0; marcas(); presenta(); } } juega(!corre); });
  discos.forEach((d, j) => d.addEventListener('click', () => { manual = true; salta(j); juega(true); }));
  son.addEventListener('click', () => { const v = son.getAttribute('aria-pressed') !== 'true'; if (v && !suena) { const ctx = new (window.AudioContext || window.webkitAudioContext)(), g = ctx.createGain(); g.gain.value = .6; g.connect(ctx.destination); son.ctx = ctx; son.voz = { ...voces(ctx, g), ya: () => ctx.currentTime + .01 }; } if (v) { son.ctx.resume(); suena = son.voz; suena.tambor(suena.ya(), false); } else suena = null; son.setAttribute('aria-pressed', String(v)); son.textContent = v ? 'Sin sonido' : 'Con sonido'; });
  const uno = forma.elements.gana, otro = forma.elements.pierde, distintos = () => { [...otro.options].forEach(o => { o.disabled = o.value === uno.value; }); if (otro.value === uno.value) otro.value = [...otro.options].find(o => !o.disabled && esTec(o.value) !== esTec(uno.value)).value; }; uno.addEventListener('change', distintos); distintos();
  forma.addEventListener('submit', e => { e.preventDefault(); sosiega(); carta = [+forma.elements.llave.value, uno.value, otro.value]; fase = 'caida'; t = -1.1; cuenta(0); cartel(); marcas(); presenta(); manual = true; muro.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' }); juega(true); });

  P = PROGRAMA(dark()); reinicia(); arma(); let fe = +fiesta()?.f; alCambiar(() => { const f = +fiesta()?.f; if (f !== fe) { fe = f; arma(); pinta(); } }); const pieza = n => archivo(new URL(`../../../assets/img/balam/${n}.webp`, import.meta.url)).then(a => a.im); Promise.all(['signos', 'numeros', 'murales/tarima', 'cosas'].map(pieza)).then(([signos, num, t, cosas]) => { I = { signos, num, tarima: t, cosas }; arma(); pinta(); }, () => { /* sin calcos queda la tarima lisa */ }); let w0 = W; new ResizeObserver(() => { if (Math.abs(muro.clientWidth - w0) > 1 || Math.abs(muro.clientHeight - H) > 1) { w0 = muro.clientWidth; arma(); pinta(); } }).observe(muro);
  onTheme(() => { arma(); if (T) T.tono = TONO[modo()]; const v = corre; reinicia(); if (v) { fase = 'caida'; t = 0; marcas(); presenta(); juega(true); } else juega(false); pinta(); });
  const trae = async () => { try { const dpr = Math.min(devicePixelRatio || 1, 2), C = await compania([...ORDEN, 'publico'], { media: k * dpr < 4.2 }); T = titere(vivo, C, { alPerder: () => { T = null; el.classList.add('sin-gl'); } }) || await import('./respaldo.js').then(m => m.respaldo(vivo)); if (!T) throw new Error('sin WebGL 2'); T.mide(W, H, dpr); T.tono = TONO[modo()]; for (const n of [...ORDEN, 'publico']) { await new Promise(r => setTimeout(r, 16)); T?.sube(n); } el.classList.add('pintado'); cuida(muro, () => T, () => [...ORDEN, 'publico']); pinta(); echa(); } catch (e) { console.warn(e); el.classList.add('sin-gl'); dice.textContent = 'Este navegador no puede animar la función.'; } };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting && !cerca) { cerca = true; o.disconnect(); trae(); } }, { rootMargin: '900px 0px' }).observe(muro);
  new IntersectionObserver(([e]) => { dentro = e.isIntersecting; if (dentro) { if (e.intersectionRatio > .5 && manual === null && !corre && !reduceMotion.matches && fase === 'espera') { fase = 'caida'; t = 0; marcas(); presenta(); juega(true); } echa(); } }, { threshold: [0, .55] }).observe(muro);
  return { ve: (j, s) => { salta(j); t = s; corre = false; dentro = true; pinta(); }, get T() { return T; } };
}
