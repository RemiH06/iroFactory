// sideral · cómo estaba cada estrella en una fecha: con los commits de cada mes se repite, hacia atrás, la misma cuenta
// de `fisica.js`. Un repositorio nace con su primer commit, arde mientras se trabaja en él y se enfría si se deja.
import { lerp, smooth } from './kit.js';
import { APAGADA, calor, tinte, brillo, talla } from './fisica.js';

const { min, max, floor, exp } = Math, DIAS = 30.44;
// Las fechas son un solo número: meses desde el año 0, con el día como fracción.
export const mesDe = f => +f.slice(0, 4) * 12 + +f.slice(5, 7) - 1 + (+(f.slice(8, 10) || 1) - 1) / 31;
export const nombraMes = m => new Date(Date.UTC(floor(m / 12), floor(m) % 12, 15)).toLocaleDateString('es-MX', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function luzEn(r, m, hoy) { // lo que `fisica.js` pregunta de un repositorio, a la fecha m
  let c = 0, fin = r.nace; for (const [k, n] of r.serie) { if (k >= m) break; const a = max(k, m - 3), b = min(k + 1, m); if (b > a) c += n * (b - a); fin = min(k + 1, m); }
  const q = smooth(hoy - 1, hoy, m), quieta = max(0, m - min(fin, r.fin)) * DIAS; return { commits90: lerp(c < .5 ? 0 : c, r.commits90, q), dias: lerp(quieta, r.dias, q), kb: r.kb };
}
export function creaPasado(mapa, ASTRO) {
  const { astros, universo, mundos, datos } = mapa, hoy = mesDe(datos.bajado);
  for (const r of datos.repos) { r.nace = mesDe(r.primero); r.fin = mesDe(r.ultimo); r.serie = Object.entries(r.meses).map(([k, n]) => [mesDe(k), n]); }
  const naceDe = s => s.repo ? s.repo.nace : min(...s.hijos.map(w => w.repo.nace)), nac = (n, m) => m >= hoy ? 1 : smooth(n - .03, n + .3, m);
  const reposDe = n => n.tipo === 'universo' ? datos.repos : n.tipo === 'area' ? n.repos : n.repo ? [n.repo] : n.hijos.map(w => w.repo);
  return {
    hoy, inicio: floor(min(...datos.repos.map(r => r.nace))), reposDe,
    pon(m) { // null o una fecha por venir es hoy
      const ya = m == null || m >= hoy; mapa.cuando = ya ? null : m;
      for (const s of astros) {
        const l = ya || !s.repo ? s.luz : luzEn(s.repo, m, hoy), n = naceDe(s); s.ahora = ya || !s.repo ? null : l; s.nac = ya ? 1 : nac(n, m); s.calor = calor(l); s.tinte = tinte(l); s.r = ASTRO * talla(l); s.viva = !!s.cinturon || l.dias <= APAGADA;
        s.brillo = brillo(l) * (ya || m < n ? 1 : 1 + 1.7 * exp(-(m - n) / .45) * smooth(0, .8, hoy - m)); // al nacer da un destello
        for (const w of s.hijos) w.nac = w.asteroide ? ya ? 1 : nac(w.repo.nace, m) : s.nac;
      }
      for (const a of universo.hijos) { const f = a.hijos.reduce((t, s) => t + s.nac, 0) / a.hijos.length; a.nac = f > 0 ? min(1, f * 3) : 0; a.luz = f ** .6; } // una galaxia se enciende con sus repositorios
    },
    cuenta(n, m) { const rs = reposDe(n).filter(r => r.nace <= m), k = floor(m); let c = 0; for (const r of rs) for (const [q, x] of r.serie) if (q === k) c += x; return { repos: rs.length, areas: new Set(rs.map(r => r.area)).size, commits: c }; },
    curva(n) { const t = new Map(); for (const r of reposDe(n)) for (const [k, c] of r.serie) t.set(k, (t.get(k) || 0) + c); return t; },
  };
}
