// balam · «La noche»: el calendario se toca. Dos ruedas corren al mismo pulso, una de 13
// golpes y otra de 20; solo vuelven a empezar juntas cada 260. Arranca en el día de hoy, un
// golpe por día, así que llega a la fiesta cuando se acaban los días que faltan.
import { reduceMotion } from '../../core/core.js';
import { maya, mas, deFecha, SIGNOS } from './calendario.js';
import { cantidad, dia, signoDe } from './glifos.js';
import { alCambiar, fiesta, lee, guarda, corto } from './fiesta.js';

const VOZ = ['', 'tambor', 'sonaja', 'caracol'], LETRA = { '.': 0, t: 1, s: 2, c: 3 };
const RITMOS = [['t.s.t.s.t.sst', 't...s...t...s...t.c.'], ['t..t.s..t..s.', 's.s.t.s.s.s.t.s.s.sc'], ['t.tts.t.tts.s', 'c.........t.t.......'], ['s.s.s.s.s.s.s', 't..t..t.t..t..t.t..t']];
const lee0 = r => r.map(s => [...s].map(c => LETRA[c]));

export function voces(ctx, sal) {
  const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const gan = (t, v, dur, a = .003) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(sal); return g; }, soplo = (t, dur, f, q, tipo, v, a) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ruido; b.type = tipo; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(gan(t, v, dur, a)); s.start(t, Math.random() * .5); s.stop(t + dur); };
  return {
    // tambor de parche: el tono cae y el golpe trae piel
    tambor(t, alto) { const o = ctx.createOscillator(), f = alto ? 128 : 84; o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); o.connect(gan(t, .9, .42)); o.start(t); o.stop(t + .45); soplo(t, .05, 900, .7, 'bandpass', .5); },
    // sonaja: muchas semillas que pegan casi juntas
    sonaja(t, alto) { for (let i = 0; i < 9; i++) soplo(t + i * .009 + Math.random() * .008, .03, alto ? 6800 : 5200, 1.4, 'bandpass', .30 * Math.exp(-i * .28)); },
    // trompeta de caracol: entra soplando y sube un poco
    caracol(t, alto) { const f = alto ? 311 : 233, lp = ctx.createBiquadFilter(), g = gan(t, .30, 1.15, .13); lp.type = 'lowpass'; lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(1300, t + .3); lp.connect(g); [1, 1.004, 2.01].forEach((m, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); v.gain.value = [.6, .4, .16][i]; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m * .93, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .16); o.connect(v).connect(lp); o.start(t); o.stop(t + 1.2); }); soplo(t, .5, 900, .6, 'bandpass', .07, .08); },
  };
}

export function mount({ raiz, eclipse }) {
  const $ = s => raiz.querySelector(s), ruedas = [...raiz.querySelectorAll('.rueda')], tocar = $('.tocar'), pulso = $('[name=pulso]'), dice = $('.toca-dice'), va = $('.toca-dia'), hoy = deFecha(new Date()), H = maya(hoy);
  let P = lee0(RITMOS[0]), r = 0, ctx = null, V = null, sal = null, corre = false, n = 0, prox = 0, reloj = 0, cola = [], raf = 0; const g = lee('ritmo', null); if (g?.length === 2 && g[0].length === 13 && g[1].length === 20) P = g;
  const icono = v => (v ? `<i class="voz v-${VOZ[v]}"></i>` : '<i class="voz"></i>');
  ruedas.forEach((u, k) => { u.innerHTML = Array.from({ length: k ? 20 : 13 }, (_, i) => `<li><button type="button" data-k="${k}" data-i="${i}">${k ? signoDe(i + 1) : `<span class="n13">${cantidad(i + 1)}</span>`}<span class="cual"></span></button></li>`).join(''); });
  const pon = (k, i) => { const b = ruedas[k].children[i].firstChild, v = P[k][i]; b.querySelector('.cual').innerHTML = icono(v); b.dataset.v = VOZ[v]; b.setAttribute('aria-label', `${k ? SIGNOS[i] : i + 1}: ${VOZ[v] || 'silencio'}. Tocar para cambiar`); }, todas = () => P.forEach((l, k) => l.forEach((_, i) => pon(k, i)));
  const abre = () => { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); sal = ctx.createGain(); sal.gain.value = .75; sal.connect(c).connect(ctx.destination); V = voces(ctx, sal); } if (ctx.state === 'suspended') ctx.resume(); };
  const golpe = (t, q) => { const a = P[0][(H.num - 1 + q) % 13], b = P[1][(H.signo - 1 + q) % 20]; if (a) V[VOZ[a]](t, true); if (b) V[VOZ[b]](t, false); };
  const agenda = () => { while (prox < ctx.currentTime + .14) { golpe(prox, n); cola.push([prox, n]); n++; prox += 60 / pulso.value / 2; } };
  const pinta = q => { const f = mas(hoy, q), m = maya(f), e = fiesta(), i = (H.num - 1 + q) % 13, j = (H.signo - 1 + q) % 20; raiz.querySelectorAll('.rueda .va').forEach(b => b.classList.remove('va')); [[0, i], [1, j]].forEach(([k, c]) => { const b = ruedas[k].children[c]; b.classList.add('va'); }); va.innerHTML = dia(m); const llega = e && q === e.faltan; dice.textContent = llega ? `Golpe ${q}: es ${e.nombre}.` : `Golpe ${q}, ${m.num} ${m.nombre}: ${corto(f)}.${e && q < e.faltan ? ` Faltan ${e.faltan - q} para la fiesta.` : ''}`; if (llega && !reduceMotion.matches) { raiz.classList.remove('llego'); void raiz.offsetWidth; raiz.classList.add('llego'); } if ((P[0][i] === 1 || P[1][j] === 1) && !reduceMotion.matches) eclipse?.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(5px) rotate(${q % 2 ? .5 : -.5}deg)`, offset: .25 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  const mira = () => { while (cola.length && cola[0][0] <= ctx.currentTime) pinta(cola.shift()[1]); raf = corre ? requestAnimationFrame(mira) : 0; };
  const para = () => { corre = false; clearInterval(reloj); cancelAnimationFrame(raf); cola = []; tocar.textContent = n ? 'Seguir' : 'Tocar'; tocar.setAttribute('aria-pressed', 'false'); }, sigue = () => { abre(); corre = true; prox = ctx.currentTime + .06; reloj = setInterval(agenda, 40); agenda(); raf = requestAnimationFrame(mira); tocar.textContent = 'Parar'; tocar.setAttribute('aria-pressed', 'true'); };
  tocar.addEventListener('click', () => (corre ? para() : sigue())); $('[data-hoy]').addEventListener('click', () => { const c = corre; para(); n = 0; pinta(0); tocar.textContent = 'Tocar'; if (c) sigue(); });
  $('[data-otro]').addEventListener('click', () => { r = (r + 1) % RITMOS.length; P = lee0(RITMOS[r]); todas(); guarda('ritmo', P); }); $('[data-calla]').addEventListener('click', () => { P = [Array(13).fill(0), Array(20).fill(0)]; todas(); guarda('ritmo', P); });
  ruedas.forEach(u => u.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k, i = +b.dataset.i; P[k][i] = (P[k][i] + 1) % 4; pon(k, i); guarda('ritmo', P); if (P[k][i] && !corre) { abre(); V[VOZ[P[k][i]]](ctx.currentTime + .02, !k); } }));
  pulso.addEventListener('input', () => { $('.pulso-dice').textContent = pulso.value; }); document.addEventListener('visibilitychange', () => { if (document.hidden && corre) para(); }); new IntersectionObserver(([e]) => { if (!e.isIntersecting && corre) para(); }).observe(raiz);
  todas(); pinta(0); alCambiar(() => { if (!corre) pinta(n ? n - 1 : 0); });
}
