// Deja un README como lo entrega GitHub en HTML sencillo: solo las etiquetas y los atributos de estas listas pasan.
// Quita las insignias (de qué está hecho ya lo dice el espectro), los íconos y los enlaces de una imagen a sí misma,
// y vuelve absolutas las rutas. Lo usa `bajar.mjs`.
const VAN = {
  p: ['align'], div: ['align'], h1: ['align', 'id'], h2: ['align', 'id'], h3: ['align', 'id'], h4: ['align', 'id'], h5: ['id'], h6: ['id'], a: ['href'], img: ['src', 'alt', 'width', 'height', 'align'], picture: [], source: ['media', 'srcset'],
  pre: ['data-lang'], code: [], span: ['class'], ul: [], ol: ['start'], li: ['class'], input: ['type', 'disabled', 'checked', 'aria-label'], hr: [], br: [], strong: [], b: [], em: [], i: [], del: [], sub: [], sup: [], kbd: [], blockquote: [], details: ['open'], summary: [],
  table: [], thead: [], tbody: [], tr: [], th: ['align'], td: ['align'], dl: [], dt: [], dd: [],
};
const SUELTAS = new Set(['img', 'source', 'input', 'hr', 'br']), CALLADAS = /<(script|style|svg|iframe|form|object|video|audio|template)\b[\s\S]*?<\/\1>/gi;
const INSIGNIA = /img\.shields\.io|forthebadge\.com|ReadMyWidgets\/main\/badges\/|badge\.svg/i;
const AVISO = { note: 'Nota', tip: 'Consejo', important: 'Importante', warning: 'Advertencia', caution: 'Cuidado' };
const atributos = t => Object.fromEntries([...t.matchAll(/([a-z][\w-]*)(?:="([^"]*)")?/gi)].map(m => [m[1].toLowerCase(), m[2] ?? '']));

export function limpia(h, { usuario, repo, rama, dir }) {
  const d = dir ? dir + '/' : '', base = `${usuario}/${repo}`, abs = (u, raiz) => /^([a-z]+:|\/\/|#)/i.test(u) ? u : u.startsWith('/') ? 'https://github.com' + u : raiz + d + u.replace(/^\.\//, '');
  const imagen = u => abs(u, `https://raw.githubusercontent.com/${base}/${rama}/`), enlace = u => u.startsWith('#') ? '#l-' + u.slice(1).replace(/^user-content-/, '') : abs(u, `https://github.com/${base}/blob/${rama}/`);
  h = h.replace(/\sdata-snippet-clipboard-copy-content="[^"]*"/g, '').replace(CALLADAS, '').replace(/<!--[\s\S]*?-->/g, '');
  h = h.replace(/<div class="markdown-heading"[^>]*><(h[1-6])([^>]*)>([\s\S]*?)<\/\1><a id="user-content-([^"]*)"[^>]*>\s*<\/a><\/div>/g, '<$1$2 id="l-$4">$3</$1>');
  h = h.replace(/<div class="markdown-alert markdown-alert-(\w+)"[^>]*>\s*<p class="markdown-alert-title"[^>]*>[\s\S]*?<\/p>([\s\S]*?)<\/div>/g, (_, t, x) => `<blockquote><p><strong>${AVISO[t]}</strong></p>${x}</blockquote>`);
  h = h.replace(/<div class="highlight highlight-(?:source|text)-([\w-]+)[^>]*>\s*<pre[^>]*>/g, '<div><pre data-lang="$1">').replace(/<pre lang="([\w-]+)"[^>]*>/g, '<pre data-lang="$1">');
  h = h.replace(/<a\b[^>]*>\s*(<img\b[^>]*>)\s*<\/a>/g, (todo, img) => { const a = atributos(img), o = atributos(todo.match(/<a\b([^>]*)>/)[1]).href; return INSIGNIA.test(a['data-canonical-src'] || a.src) ? '' : o === a.src || /camo\.githubusercontent/.test(o || '') ? img : todo; });
  h = h.replace(/<(\/?)([a-z][\w-]*)([^>]*)>/gi, (_, cierra, t, resto) => {
    t = t.toLowerCase(); if (!VAN[t]) return ''; if (cierra) return SUELTAS.has(t) ? '' : `</${t}>`;
    const a = atributos(resto); if (t === 'img') { a.src = a['data-canonical-src'] || a.src || ''; if (INSIGNIA.test(a.src)) return ''; a.src = imagen(a.src); }
    if (t === 'a') { if (!a.href || /^\s*javascript:/i.test(a.href)) return '<a>'; a.href = enlace(a.href); }
    if (t === 'source') a.srcset = a.srcset ? imagen(a.srcset) : ''; if (t === 'input' && a.type !== 'checkbox') return '';
    if (t === 'span' && !/^pl-/.test(a.class || '')) delete a.class; if (t === 'li' && a.class !== 'task-list-item') delete a.class;
    return `<${t}${VAN[t].filter(k => a[k] !== undefined && (a[k] !== '' || k === 'alt' || k === 'disabled' || k === 'checked' || k === 'open')).map(k => ` ${k}="${a[k]}"`).join('')}${t === 'img' ? ' loading="lazy" decoding="async"' : ''}>`;
  });
  h = h.replace(/<table>/g, '<div class="tabla"><table>').replace(/<\/table>/g, '</table></div>').replace(/<span>([^<]*)<\/span>/g, '$1');
  for (let antes; antes !== h;) { antes = h; h = h.replace(/<(p|div|span|a|em|strong|h[1-6])(?: (?!class="tabla")[^>]*)?>\s*(?:<br>\s*)*<\/\1>/g, '').replace(/<div>((?:(?!<\/?div)[\s\S])*)<\/div>/g, '$1'); }
  return h.replace(/\s*—\s*/g, ' · ').replace(/\n{3,}/g, '\n\n').trim() + '\n'; // en este repositorio no hay guiones largos
}
