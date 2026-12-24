// ══════════════════════════════════════════════════════
// Llaves de ejemplo · con prefijo, ambiente y seis caracteres de control
// (CRC-32 en base 36), para detectar una llave mal copiada sin preguntarle
// al servidor. Las que se generan aquí no abren nada.
//   generar(ambiente) → texto      revisar(texto) → { ok, mensaje }
//   mount({ el })  anatomía de una llave y su revisor
// ══════════════════════════════════════════════════════
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; // sin 0 O 1 l I
const crc = s => { let c = -1; for (const x of new TextEncoder().encode(s)) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xEDB88320 : 0); } return ((c ^ -1) >>> 0).toString(36).padStart(7, '0').slice(-6); };

export function generar(ambiente = 'prueba') {
  const base = `emp_${ambiente}_${[...crypto.getRandomValues(new Uint8Array(20))].map(b => ALFABETO[b % ALFABETO.length]).join('')}`;
  return base + crc(base);
}
export function revisar(t) {
  t = t.trim(); const mal = mensaje => ({ ok: false, mensaje });
  if (!t) return mal('Pega una llave para revisarla.');
  if (!t.startsWith('emp_')) return mal('No empieza con emp_: no es una llave de esta API.');
  const m = t.match(/^emp_([a-z]+)_(.*)$/);
  if (!m || !['prueba', 'real'].includes(m[1])) return mal('El ambiente debe ser prueba o real.');
  if (m[2].length !== 26) return mal(`Después del ambiente van 26 caracteres y hay ${m[2].length}.`);
  if (crc(t.slice(0, -6)) !== t.slice(-6)) return mal('El control no coincide: hay un carácter mal copiado.');
  return { ok: true, mensaje: `Bien escrita, de ambiente ${m[1]}. Que esté vigente solo lo sabe el servidor.` };
}

export function mount({ el }) {
  const root = typeof el === 'string' ? document.querySelector(el) : el; if (!root) return;
  const llave = generar(), p = [llave.slice(0, 4), llave.slice(4, 11), llave.slice(11, 31), llave.slice(31)];
  root.classList.add('llave');
  root.innerHTML = `<dl class="llave-partes">${[['Prefijo', p[0]], ['Ambiente', p[1]], ['Secreto', p[2]], ['Control', p[3]]].map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>
    <label for="llave-in">Revisar una llave</label><input id="llave-in" value="${llave}" autocomplete="off" spellcheck="false" aria-describedby="llave-out">
    <p id="llave-out" role="status"></p><button type="button" class="btn">Generar otra</button>`;
  const i = root.querySelector('input'), o = root.querySelector('[role="status"]'), pinta = () => { const r = revisar(i.value); o.textContent = r.mensaje; o.className = r.ok ? 'es-ok' : 'es-mal'; };
  i.addEventListener('input', pinta); root.querySelector('button').addEventListener('click', () => { i.value = generar(); pinta(); }); pinta();
}
