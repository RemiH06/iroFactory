// Optimiza los modelos de Sketchfab de rem para la web.
// Uso, desde la raíz: node assets/data/rem/modelos.mjs [nombre ...]
//
// Los originales (descargados con la API de Sketchfab, ver creditos.json) viven
// en _dev/rem-modelos/, fuera de git. Aquí, con gltf-transform:
//   1. metalrough: el GLTFLoader de Three ya no lee especular-brillo.
//   2. gltfpack -sa (meshoptimizer agresivo) hasta el presupuesto de triángulos
//      de cada uno, según lo cerca que lo vea la cámara. El simplify de
//      gltf-transform no sirve aquí: la fotogrametría trae un vértice por cada
//      costura de textura y sin -sa casi no baja.
//   3. texturas a webp, al tamaño que hace falta.
//   4. geometría comprimida con meshopt (decoder en shared/vendor/three/addons/libs).
// Sale assets/models/rem/<nombre>.glb.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const src = join(root, '_dev/rem-modelos'), out = join(root, 'assets/models/rem');

// ratio: fracción de triángulos que se conserva; tex: lado máximo de textura.
const MODELOS = {
  'catedral-colonia': { ratio: 0.35, tex: 2048, papel: 'exterior del hero, de lejos' },
  'nave': { ratio: 0.4, tex: 1024, papel: 'interior, de cerca' },
  'boveda-senlis': { ratio: 0.2, tex: 1024, papel: 'crucero, al mirar arriba' },
  'roseton': { ratio: 0.4, tex: 512, papel: 'rosetón del crucero' },
  'arbol-viejo': { ratio: 1, tex: 1024, papel: 'bosque' },
  'robles': { ratio: 1, tex: 1024, papel: 'bosque' },
  'cruz-cementerio': { ratio: 0.12, tex: 512, papel: 'bosque, junto al sendero' },
  'candelabro': { ratio: 1, tex: 512, papel: 'ábside' },
  'velas': { ratio: 1, tex: 512, papel: 'ábside y nave' },
  'atril-grimorio': { ratio: 0.6, tex: 1024, papel: 'ábside, al final' },
  'cruz-altar': { ratio: 0.15, tex: 1024, papel: 'ábside' },
  'retablo': { ratio: 0.5, tex: 1024, papel: 'ábside' },
  'murcielago': { ratio: 1, tex: 512, papel: 'colonia (clones con su animación de vuelo)' },
};

const win = process.platform === 'win32';
const npx = (...args) => execFileSync(win ? 'npx.cmd' : 'npx', ['--yes', ...args], { stdio: ['ignore', 'pipe', 'pipe'], shell: win });
const gt = (...args) => npx('@gltf-transform/cli', ...args);
mkdirSync(out, { recursive: true });
const pick = process.argv.slice(2);
for (const [name, m] of Object.entries(MODELOS)) {
  if (pick.length && !pick.includes(name)) continue;
  const input = join(src, `${name}.glb`);
  if (!existsSync(input)) { console.warn(`· ${name}: falta ${input}`); continue; }
  const mr = join(out, `${name}.mr.tmp.glb`), lo = join(out, `${name}.lo.tmp.glb`), dst = join(out, `${name}.glb`);
  gt('metalrough', input, mr);
  // -kn conserva los nodos; -noq deja la geometría sin cuantizar para el paso siguiente.
  if (m.ratio < 1) npx('gltfpack', '-i', mr, '-o', lo, '-si', String(m.ratio), '-sa', '-kn', '-noq');
  gt('optimize', m.ratio < 1 ? lo : mr, dst,
    '--compress', 'meshopt', '--simplify', 'false',
    '--texture-compress', 'webp', '--texture-size', String(m.tex));
  for (const f of [mr, lo]) if (existsSync(f)) unlinkSync(f);
  console.log(`✓ ${name}: ${(statSync(input).size / 1e6).toFixed(1)} → ${(statSync(dst).size / 1e6).toFixed(1)} MB (${m.papel})`);
}
