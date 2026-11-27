// Convierte los prouns de la colección en cartones de vitral para rem.
// Uso, desde la raíz: node assets/data/rem/build.mjs [tema ...]
//
// 1. Zootropo (58.Zootropo) vectoriza cada proun en regiones de color
//    (k-means determinista, regiones conexas, manchas chicas absorbidas).
// 2. Aquí cada color de la paleta cuantizada se lleva al vidrio de rem por
//    matiz: cobalto, rubí, verde, ámbar o morado; lo casi gris pasa a grisalla
//    y lo casi negro a vidrio ahumado. La luminosidad relativa del original se
//    conserva en parte, para que el proun siga reconociéndose.
// 3. Sale assets/img/rem/<tema>.svg (solo rellenos) y <tema>.webp (el original
//    a 1280 × 720, con Pillow: de ahí salen la grisalla y el mosaico). La emplomadura (o la junta
//    del mosaico) la pone shared/components/rem/vitral.js al dibujarlo, porque
//    depende del tamaño de los vidrios y del modo.
//
// Las fuentes son src/img/prouned_<tema>_dark.png (fuera de git; las oscuras
// porque son más saturadas, más vidrio); el resultado sí va
// en git. Si ZOOTROPO no apunta al binario, se usa la ruta hermana del repo.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const bin = process.env.ZOOTROPO || resolve(root, '../58.Zootropo/target/release/zootropo.exe');
const outDir = join(root, 'assets/img/rem');

// Un proun por tema (mirai no tiene; forge todavía no tiene PNG). Cada obra
// trae su corte en obras.js: pocas regiones y grandes, porque el plomo solo
// separa los colores mayores y el dibujo va encima como grisalla.
import { OBRAS } from './obras.js';
const opts = ({ colores, area, tolerancia }) => ['--colores', String(colores), '--area-minima', String(area), '--tolerancia', String(tolerancia), '--con-fondo'];

// Vidrio de rem (rem/muestras.html). h en grados, s y l en [0,1].
const GLASS = [
  { name: 'cobalto', h: 230, s: 0.75, l: 0.38 },
  { name: 'rubi', h: 350, s: 0.72, l: 0.40 },
  { name: 'verde', h: 110, s: 0.50, l: 0.32 },
  { name: 'ambar', h: 40, s: 0.85, l: 0.52 },
  { name: 'morado', h: 290, s: 0.45, l: 0.32 },
];
const GRISALLA = { name: 'grisalla', h: 50, s: 0.14, l: 0.80 };
const AHUMADO = { name: 'ahumado', h: 260, s: 0.14, l: 0.14 };

const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function rgbToHsl([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}
function hslToHex({ h, s, l }) {
  const a = s * Math.min(l, 1 - l);
  const f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(Math.min(0.98, Math.max(0.03, v)) * 255).toString(16).padStart(2, '0')).join('');
}
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// Mezcla de ángulos por el camino corto.
const lerpHue = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return (a + d * t + 360) % 360; };
const PULL = 0.4; // cuánto se jala el matiz del proun hacia el vidrio más cercano

function toGlass(hex) {
  const c = rgbToHsl(hexToRgb(hex));
  if (c.l < 0.08) return { hex: hslToHex({ ...AHUMADO, l: 0.1 }), glass: AHUMADO.name };
  if (c.s < 0.08) {
    const g = c.l > 0.5 ? GRISALLA : AHUMADO;
    return { hex: hslToHex({ h: g.h, s: g.s, l: 0.12 + c.l * 0.7 }), glass: g.name };
  }
  const g = GLASS.reduce((best, x) => (hueDist(c.h, x.h) < hueDist(c.h, best.h) ? x : best));
  // El matiz se queda cerca del proun; la saturación sube a la del vidrio
  // y la luminosidad cae en el rango donde el vidrio todavía se ve vidrio.
  const s = Math.min(0.85, Math.max(0.4, c.s * 1.5, g.s * 0.7));
  const l = 0.16 + Math.min(1, c.l) * 0.5;
  return { hex: hslToHex({ h: lerpHue(c.h, g.h, PULL), s, l }), glass: g.name };
}

function build({ id: theme, cut }) {
  const src = join(root, `src/img/prouned_${theme}_dark.png`);
  if (!existsSync(src)) { console.warn(`· ${theme}: falta ${src}`); return; }
  const tmp = join(tmpdir(), `rem-${theme}-${process.pid}.svg`);
  execFileSync(bin, ['vectorizar', src, '-o', tmp, ...opts(cut)], { stdio: ['ignore', 'pipe', 'inherit'] });
  let svg = readFileSync(tmp, 'utf8');
  unlinkSync(tmp);
  const map = new Map(), used = {};
  svg = svg.replace(/fill="(#[0-9a-f]{6})"/gi, (_, hex) => {
    if (!map.has(hex)) map.set(hex, toGlass(hex.toLowerCase()));
    const g = map.get(hex);
    used[g.glass] = (used[g.glass] || 0) + 1;
    return `fill="${g.hex}" data-glass="${g.glass}"`;
  });
  svg = svg.replace(/ width="\d+" height="\d+"/, '').replace('<svg ', `<svg data-proun="${theme}" `);
  writeFileSync(join(outDir, `${theme}.svg`), svg);
  const n = (svg.match(/<path/g) || []).length;
  // El original en chico, para la grisalla y las teselas del mosaico.
  execFileSync('python', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").resize((1280,720),Image.LANCZOS).save(sys.argv[2],quality=82,method=6)', src, join(outDir, `${theme}.webp`)]);
  console.log(`✓ ${theme}: ${n} vidrios · ${Object.entries(used).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}

if (!existsSync(bin)) { console.error(`No encuentro Zootropo en ${bin} (define ZOOTROPO).`); process.exit(1); }
mkdirSync(outDir, { recursive: true });
const pick = process.argv.slice(2);
OBRAS.filter(o => !pick.length || pick.includes(o.id)).forEach(build);
