// ══════════════════════════════════════════════════════
// Ejemplos de una petición en curl, Python y JavaScript, y el documento
// OpenAPI 3.1 de una API descrita con los datos de doc-api. Sin DOM.
//   ejemplo(lenguaje, { metodo, url, cuerpo, llave }) → texto
//   openapi(api) → objeto
// ══════════════════════════════════════════════════════
export const LENGUAJES = [['curl', 'curl'], ['python', 'Python'], ['js', 'JavaScript']];

const py = (v, s = '') => {
  if (v === null) return 'None'; if (v === true) return 'True'; if (v === false) return 'False';
  if (Array.isArray(v)) return `[${v.map(x => py(x, s)).join(', ')}]`;
  if (typeof v === 'object') return `{\n${Object.entries(v).map(([k, x]) => `${s}    ${JSON.stringify(k)}: ${py(x, s + '    ')}`).join(',\n')}\n${s}}`;
  return JSON.stringify(v);
};
const sh = s => `'${String(s).replace(/'/g, `'\\''`)}'`;

export function ejemplo(lenguaje, { metodo, url, cuerpo, llave = 'EMPRESS_KEY' }) {
  if (lenguaje === 'curl') return [`curl ${metodo === 'GET' ? '' : `-X ${metodo} `}${sh(url)}`, `  -H "Authorization: Bearer $${llave}"`, ...(cuerpo ? [`  -H 'Content-Type: application/json'`, `  -d ${sh(JSON.stringify(cuerpo))}`] : [])].join(' \\\n');
  if (lenguaje === 'python') return `import os\nimport requests\n\nr = requests.${metodo.toLowerCase()}(\n    ${JSON.stringify(url)},\n    headers={"Authorization": f"Bearer {os.environ['${llave}']}"},${cuerpo ? `\n    json=${py(cuerpo, '    ')},` : ''}\n    timeout=10,\n)\nr.raise_for_status()\nprint(${metodo === 'DELETE' ? 'r.status_code' : 'r.json()'})`;
  return `const r = await fetch(${JSON.stringify(url)}, {${metodo === 'GET' ? '' : `\n  method: '${metodo}',`}\n  headers: {\n    Authorization: \`Bearer \${process.env.${llave}}\`${cuerpo ? `,\n    'Content-Type': 'application/json'` : ''}\n  }${cuerpo ? `,\n  body: JSON.stringify(${JSON.stringify(cuerpo, null, 2).replace(/\n/g, '\n  ')})` : ''}\n});\nif (!r.ok) throw new Error(\`\${r.status}\`);\nconsole.log(${metodo === 'DELETE' ? 'r.status' : 'await r.json()'});`;
}

const esquema = c => ({ type: c.tipo, ...(c.tipo === 'array' ? { items: { type: 'string' } } : {}), ...(c.opciones ? { enum: c.opciones } : {}) });
export function openapi(api) {
  const paths = {};
  for (const e of api.endpoints) (paths[e.ruta] ??= {})[e.metodo.toLowerCase()] = {
    summary: e.titulo, tags: [e.grupo], operationId: (e.metodo.toLowerCase() + e.ruta.replace(/^\/v\d+/, '').replace(/[{}]/g, '').replace(/\/(\w)/g, (_, l) => l.toUpperCase())),
    description: `Rango mínimo: ${api.rangos[e.rango].nombre}.`,
    ...(e.params ? { parameters: e.params.map(p => ({ name: p.nombre, in: p.en, required: p.en === 'path' || !!p.requerido, description: p.nota, schema: esquema(p) })) } : {}),
    ...(e.cuerpo ? { requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: e.cuerpo.filter(c => c.requerido).map(c => c.nombre), properties: Object.fromEntries(e.cuerpo.map(c => [c.nombre, { ...esquema(c), description: c.nota }])) } } } } } : {}),
    responses: {
      [e.estado]: { description: e.titulo, ...(e.respuesta ? { content: { 'application/json': { example: e.respuesta } } } : {}) },
      ...Object.fromEntries((e.errores || []).map(n => [n, { description: api.errores.find(x => x.codigo === n)?.titulo || String(n) }]))
    }
  };
  return { openapi: '3.1.0', info: { title: api.nombre, version: api.version }, servers: [{ url: api.base }], security: [{ llave: [] }], paths, components: { securitySchemes: { llave: { type: 'http', scheme: 'bearer' } } } };
}
