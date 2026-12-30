// Lo que comparten las fichas: escapar texto y copiar al portapapeles con respuesta en el mismo botón.
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const copia = async (b, texto) => { const t = b.textContent; try { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => { b.textContent = t; }, 1600); };
