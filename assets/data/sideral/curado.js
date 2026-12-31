// sideral · lo que GitHub no dice y se decide a mano: el área de cada repositorio, una frase que lo describe, de qué
// está hecho y con cuáles se relaciona. `bajar.mjs` lo junta con lo público de GitHub y escribe `universo.json`.
// El área, el estado y las herramientas de lo que ya está en el portafolio salen de su `sw.json`; aquí solo va lo que falta.

export const USUARIO = 'RemiH06';
export const PORTAFOLIO = 'https://raw.githubusercontent.com/RemiH06/Portfolio/main/docs/json/sw.json';

// Las ocho primeras son las categorías del portafolio, con sus nombres. Las tres últimas solo existen aquí.
// semilla: el azar que dibuja la galaxia sale del id; al cambiarle el nombre a un área, se deja aquí el anterior para que no cambie de forma.
export const AREAS = [
  { id: 'obras', nombre: 'Obras', dice: 'Los proyectos más grandes, cada uno con su propio sitio o servicio.' },
  { id: 'investigacion', nombre: 'Investigación', dice: 'Experimentos y preguntas abiertas: modelos, lenguajes y análisis de datos.' },
  { id: 'data', nombre: 'Data', dice: 'Proyectos que reúnen, ordenan o relacionan datos.' },
  { id: 'kaggle', nombre: 'Kaggle', dice: 'Soluciones para competencias de Kaggle.' },
  { id: 'apps', nombre: 'Apps', dice: 'Aplicaciones para teléfono y bots.' },
  { id: 'herramientas', nombre: 'Herramientas', dice: 'Infraestructura y utilidades que usan los demás proyectos.' },
  { id: 'diseno', nombre: 'Diseño', dice: 'Temas, imágenes, tipografía y animación.' },
  { id: 'diversiones', nombre: 'Diversiones', dice: 'Juegos y juguetes.' },
  { id: 'academico', semilla: 'escuela', nombre: 'Académico', dice: 'Cursos, laboratorios y entregas de la carrera.' },
  { id: 'perfil', nombre: 'Perfil', dice: 'Las páginas que presentan a los demás repositorios.' },
  { id: 'escritura', nombre: 'Escritura', dice: 'Libros y ensayos con su repositorio público.' },
];

// Un cinturón junta las entregas de un curso que no tiene repositorio propio.
export const CINTURONES = [
  { id: 'modelos-no-lineales', nombre: 'Modelos no lineales', area: 'academico', dice: 'Las entregas del curso de modelos no lineales para pronóstico, del otoño de 2025.' },
];

// dice: qué es, en una frase · area y hecho: solo si no está en el portafolio · dentro: es una entrega o un pedazo de
// otro repositorio (o de un cinturón) y se dibuja como asteroide · autor: quién escribió su README, si no es de esta
// cuenta · sinLeeme: por qué no se incluye su README (plantilla: es el que trae el framework · aparte: se dejó fuera a mano)
export const REPOS = {
  // Obras
  'Crisantemo': { dice: 'Analiza la voz para acompañar a personas trans en su práctica, con una puntuación basada en rasgos acústicos que se pueden interpretar.' },
  'LinNeo': { dice: 'Grafo de biodiversidad con unos 2.5 millones de especies, su clasificación y su distribución geográfica.' },
  'mapoDoufu': { dice: 'Mapo cruza datos abiertos de México para decidir dónde conviene un negocio o qué zonas quedaron lejos de un servicio.' },
  'Mapo': { area: 'obras', dice: 'Primera versión de Mapo: un tablero para consultar los indicadores del INEGI por estado y por tema.', hecho: ['Python', 'R', 'Streamlit', 'Shiny', 'pandas', 'Playwright'] },
  'tanGo-legacy': { dice: 'Primera versión de tanGo, que coordina semáforos con aprendizaje por refuerzo. Sus resultados no son válidos y el desarrollo sigue en una versión nueva.' },
  // Investigación
  'CreamBasedDialectV2': { dice: 'Lenguaje de programación con un intérprete en C#, inspirado en la sencillez de ASM, BASIC y ALGOL.' },
  'Joule-Shadow-Price': { dice: 'Criterio de selección de modelos que compara su error con la energía que cuesta entrenarlos y usarlos.' },
  'Lithomancer': { dice: 'Intento de predecir sismos con el catálogo histórico del Servicio Sismológico Nacional. Es una demostración y no un sistema de alerta.' },
  'Quetz': { dice: 'Lenguaje de programación para escribir música, en el que la misma fuente siempre da el mismo audio.' },
  'RDRK': { area: 'investigacion', dice: 'Exploración inicial de los datos de un hackathon sobre una enfermedad genética poco común.', hecho: ['Jupyter', 'pandas', 'Hugging Face'] },
  // Data
  'Anime-Scraper': { dice: 'Busca el enlace de cada episodio en el HTML de un sitio y descarga series completas, con una interfaz en CustomTkinter.' },
  'Gaiarda': { dice: 'Descarga los datos abiertos oficiales de México a una base propia, los pone en un mapa y calcula rutas por carretera.' },
  'Grapheme': { dice: 'Grafo de radicales, kanji y hanzi que también encuentra un carácter dibujado a mano.' },
  'Image-Dataset-Factory': { dice: 'Descarga imágenes por tema y las separa en entrenamiento y prueba para aprendizaje supervisado.' },
  'Ryoko': { dice: 'Registra cada día el precio de los mismos vuelos para saber cuándo conviene comprar.' },
  // Kaggle
  'RSNA-Knee-Abnormality-Detection': { dice: 'Solución para una competencia que detecta doce hallazgos en resonancias de rodilla.' },
  'Store-Sales-Forecasting': { dice: 'Pronóstico de ventas para una competencia, con modelos que van de SNAIVE a CatBoost.' },
  // Apps
  'CommonStatsMaxxing': { dice: 'App de ejercicio y alimentación para personas en terapia hormonal. Por ahora es un esqueleto.', sinLeeme: 'plantilla' },
  'Meteoroglyph': { dice: 'Asistente de clima y ropa para teléfonos Nothing, que también dibuja el clima en sus luces Glyph.' },
  'RemsGlyphToys': { dice: 'Juguetes para la matriz de luces del Nothing Phone (3): agua simulada, una galería y formas que siguen el audio.' },
  'SaveTrack': { dice: 'App de finanzas personales para Android con cuentas, calendario y gráficas de gastos.' },
  'Senku': { dice: 'Bot de Discord que contesta preguntas con modelos locales.' },
  // Herramientas
  'Ariadne': { dice: 'Analiza un proyecto de código y genera un mapa interactivo de sus archivos, dependencias y clases.' },
  'Bakery': { dice: 'Homelab que hospeda estos proyectos y sirve modelos de lenguaje locales dentro de una red privada.' },
  'Doll': { dice: 'Busca y contesta sobre notas en Markdown con un modelo local, y comprueba que cada cita exista en el texto original.' },
  'Faro': { dice: 'Ordena los momentos de un video en los que podría aparecer una persona a partir de su ropa, para que alguien los revise. No usa reconocimiento facial.' },
  'QScheduler': { dice: 'Reservaba cubículos en el campus del ITESO. Dejó de funcionar en agosto de 2025, cuando el sistema empezó a pedir doble factor.' },
  'ReadMyWidgets': { dice: 'Acción de GitHub que genera insignias, fichas y widgets en SVG para los README.' },
  'SpiderNet': { dice: 'Bloqueo de anuncios para la red de una casa, con un servidor DNS que se instala en una Raspberry Pi.' },
  'Sulfur': { dice: 'Gestor de contraseñas de terminal que le da a cada entrada un color propio.' },
  'Wicker': { dice: 'API que reparte una sola GPU entre varios clientes, cada uno con su llave, su prioridad y sus cuotas.' },
  'Yutubify': { dice: 'Convierte listas de Spotify en listas de YouTube y descarga listas para verlas sin conexión.' },
  // Diseño
  'Fontificar': { dice: 'Agrega ñ, acentos y otros símbolos a una fuente a partir de los glifos que ya trae.' },
  'GlyphFactory': { dice: 'Editor de matrices de puntos en el navegador para diseñar glifos al estilo de los teléfonos Nothing.' },
  'iroFactory': { dice: 'Colección de temas web para documentar proyectos. Esta página es uno de ellos.' },
  'Proun': { dice: 'Generador de fotomontajes constructivistas a partir de las fotos de una carpeta.' },
  'things': { area: 'diseno', dentro: 'Wallpapers', dice: 'Un fondo de pantalla guardado para abrirlo desde cualquier equipo.', hecho: [] },
  'Wallpapers': { dice: 'Fondos animados con cubos e icosaedros que ponen a prueba cuánto 3D aguanta el navegador.' },
  'Zootropo': { dice: 'Taller de imagen y animación hecho con matemáticas y algoritmos clásicos, sin inteligencia artificial generativa.' },
  // Diversiones
  'GitHub-Wrapped': { dice: 'Resumen anual de la actividad de una cuenta de GitHub, armado con experimentos de CSS y JavaScript.' },
  'Metropoly': { dice: 'Generador de tableros estilo Monopoly sobre la Zona Metropolitana de Guadalajara, listos para imprimir.' },
  'Persos': { dice: 'Arma equipos parejos para partidas personalizadas de League of Legends entre amistades.' },
  'Skystones': { area: 'diversiones', dice: 'Clon multiplataforma del juego de tablero Skystones.', hecho: ['Kotlin', 'Compose Multiplatform'], sinLeeme: 'plantilla' },
  'Tamauijetto': { dice: 'Mascota virtual que vive de la actividad de una cuenta de GitHub.' },
  // Escuela
  'AdR': { area: 'academico', dice: 'Apuntes, tareas y proyecto del curso de Análisis de Regresión.', hecho: ['Jupyter', 'pandas', 'statsmodels', 'scikit-learn', 'SciPy', 'lifelines'] },
  'AEM': { area: 'academico', dice: 'Prácticas y exámenes del curso de Análisis Estadístico Multivariado.', hecho: ['Jupyter', 'pandas', 'statsmodels', 'SciPy', 'scikit-learn', 'Pingouin'] },
  'Campus-Lab': { area: 'academico', dice: 'Código y documentación de los activos digitales de Campus Lab, el proyecto del ITESO sobre la biodiversidad de su campus.', hecho: ['Python', 'JavaScript', 'HTML/CSS', 'FastAPI', 'SQLite', 'pandas', 'PyTorch', 'Pillow'] },
  'Data-Engineering-Project': { area: 'academico', dice: 'Material y ejercicios del curso de Ingeniería de Datos, por semana.', hecho: ['Python', 'Jupyter', 'pandas'] },
  'Data-Modeling-Lab': { area: 'academico', dice: 'Prácticas del laboratorio de modelado de datos: regresión, clasificación, agrupamiento y un proyecto final.', hecho: ['Jupyter', 'pandas', 'scikit-learn', 'TensorFlow', 'statsmodels'] },
  'Data-Proc-Lab': { area: 'academico', dice: 'Prácticas del laboratorio de procesamiento de datos.', hecho: ['Jupyter', 'pandas', 'scikit-learn', 'GeoPandas'] },
  'Feature-Engineering': { area: 'academico', dice: 'Cuadernos del curso de ingeniería de características, por módulo.', hecho: ['Jupyter', 'pandas', 'scikit-learn', 'SciPy'] },
  'MdG': { area: 'academico', dice: 'Apuntes, prácticas y exámenes del curso de Minería de Grafos.', hecho: ['Neo4j', 'Jupyter', 'pandas'] },
  'mebo2024': { area: 'academico', dice: 'Notas y ejercicios del curso de Métodos Estadísticos Bayesianos.', hecho: ['Jupyter', 'PyMC', 'SciPy', 'scikit-learn'], autor: 'quien imparte el curso' },
  'Numerical-Lineal-Algebra': { area: 'academico', dice: 'Laboratorios del curso de álgebra lineal numérica y una implementación del algoritmo CORDIC.', hecho: ['Python', 'Jupyter'] },
  'Optimal-Estimation': { area: 'academico', dice: 'Tareas y exámenes del curso de Estimación Óptima.', hecho: ['Jupyter', 'PuLP', 'scikit-learn', 'pandas'] },
  'pcd-entregas-2026': { area: 'academico', dice: 'Actividades y tareas de la materia Proyecto de Ciencia de Datos de 2026, de una API de predicción a un pipeline con Prefect.', hecho: ['Python', 'FastAPI', 'MLflow', 'Optuna', 'Prefect', 'Streamlit', 'scikit-learn', 'pandas', 'uv'] },
  'PiggyBank': { area: 'academico', dice: 'Aplicación web de un banco en C#, con cuentas, préstamos y rifas.', hecho: ['C#', '.NET', 'HTML/CSS'] },
  'SIG': { area: 'academico', dice: 'Tutoriales y tareas del curso de Sistemas de Información Geográfica.', hecho: ['ArcGIS Pro', 'QGIS'] },
  'Text-Mining': { area: 'academico', dice: 'Prácticas y proyectos del curso de minería de textos: alineación de secuencias, análisis de sentimiento y transformers.', hecho: ['Jupyter', 'Python', 'Hugging Face', 'PyTorch', 'scikit-learn', 'spaCy', 'pandas'] },
  'Time-Series': { area: 'academico', dice: 'Documentos del curso de Series de Tiempo.', hecho: ['R', 'Quarto', 'fable', 'tidyverse', 'Plotly'] },
  'etl_jobs_tlaquanet': { area: 'academico', dentro: 'Data-Engineering-Project', dice: 'Procesos ETL para tlaquaNet, el caso de práctica del curso de Ingeniería de Datos.', hecho: ['Python', 'Spark', 'Snowflake', 'Airflow', 'Docker'] },
  'examen-final-pcd-2026': { area: 'academico', dentro: 'pcd-entregas-2026', dice: 'Examen final de la materia Proyecto de Ciencia de Datos: un clasificador de mensajes SMS con su API, su interfaz y su despliegue.', hecho: ['Python', 'Jupyter', 'MLflow', 'Optuna', 'Prefect', 'FastAPI', 'Streamlit', 'scikit-learn', 'Docker'], autor: 'quien imparte el curso: es el enunciado del examen' },
  'F1_and_ARIMA': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Modelos ARIMA sobre la velocidad de dos pilotos durante una carrera de Fórmula 1.', hecho: ['Jupyter', 'FastF1', 'pmdarima', 'Plotly'] },
  'Optimization-using-FFNN': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Predicción del precio de una acción con una red neuronal y ajuste de sus parámetros.', hecho: ['Jupyter', 'TensorFlow', 'scikit-learn', 'Plotly', 'yfinance'] },
  'Examen_2_ModelosNoLineales': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Segundo examen del curso: pronóstico de una acción con una red neuronal y un modelo SARIMAX.', hecho: ['Jupyter', 'TensorFlow', 'statsmodels', 'scikit-learn', 'Plotly', 'yfinance'] },
  'CNN_multivar': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Red convolucional que pronostica el clima a partir de varias series de tiempo.', hecho: ['Jupyter', 'TensorFlow', 'scikit-learn', 'pandas', 'Plotly'] },
  'LSTM': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Cuadernos de clase sobre redes LSTM para series de tiempo.', hecho: ['Jupyter', 'TensorFlow', 'Plotly'] },
  'Final_NLFM': { area: 'academico', dentro: 'modelos-no-lineales', dice: 'Proyecto final del curso: pronóstico de series de Banxico con una red LSTM y un transformer.', hecho: ['Python', 'Jupyter', 'TensorFlow', 'statsmodels', 'Plotly', 'pandas'] },
  // Perfil
  'Portfolio': { area: 'perfil', dice: 'Código del portafolio, con la ficha de cada proyecto y las herramientas con las que está hecho.', hecho: ['JavaScript', 'HTML/CSS', 'Python'] },
  'RemiH06': { area: 'perfil', dice: 'README del perfil y código de remlam.dev, la página personal.', hecho: ['JavaScript', 'HTML/CSS', 'Three.js', 'Python'] },
  'RemiH06.github.io': { area: 'perfil', dice: 'Índice de docs.remlam.dev, el dominio de las páginas de documentación.', hecho: ['HTML/CSS'] },
  // Escritura
  'Axiomas-de-una-Sociedad-Indiferente': { area: 'escritura', dice: 'Ensayo de crítica social en seis partes, con sus ediciones.', hecho: ['Python'] },
};

// Documentos de una carpeta que tampoco se incluyen, con su motivo.
export const SIN_LEEME = { 'mapoDoufu/mapo': 'plantilla' };

// Cómo se lee cada relación, de ida y de regreso.
export const VERBOS = {
  usa: ['Usa', 'Lo usa'], hospeda: ['Corre en', 'Hospeda a'], piel: ['Toma su aspecto de', 'Le da su aspecto a'],
  mapa: ['Documenta su código con', 'Documenta el código de'], sigue: ['Continúa a', 'Sigue en'], curso: ['Es entrega de', 'Tiene como entrega a'],
};

// [quién, relación, con quién, en qué se nota, archivo público que lo prueba]. `bajar.mjs` abre cada archivo y
// revisa que nombre al otro; una relación sin prueba no pasa. «descripción» es la del repositorio en GitHub.
export const RELACIONES = [
  ['Senku', 'usa', 'Wicker', 'Contesta con los modelos locales a través de su API.', 'README.md'],
  ['LinNeo', 'usa', 'Wicker', 'Las preguntas sobre especies pasan por su API.', 'backend/app/rag.py'],
  ['Wicker', 'usa', 'Doll', 'Un cliente atado a una colección recibe solo citas que Doll comprobó.', 'README.md'],
  ['Doll', 'usa', 'Bakery', 'Su modelo y la búsqueda por sentido salen del servidor de modelos.', 'README.md'],
  ['Bakery', 'usa', 'Doll', 'El panel contesta preguntas sobre las notas.', 'bakers/README.md'],
  ['Bakery', 'usa', 'Wicker', 'El panel muestra el turno y administra a sus clientes.', 'bakers/README.md'],
  ['Bakery', 'usa', 'Yutubify', 'El panel pide y muestra las listas de video.', 'bakers/src/bakers/yutubify.py'],
  ['Bakery', 'usa', 'SpiderNet', 'El panel vigila su servidor DNS.', 'bakers/src/bakers/agente.py'],
  ['mapoDoufu', 'usa', 'Gaiarda', 'El código que descarga los datos viene de ahí, adaptado.', 'README.md'],
  ['LinNeo', 'usa', 'Proun', 'Las texturas de papel de su sitio se generaron con sus efectos.', 'frontend/scripts/texturas.py'],
  ['Zootropo', 'usa', 'Proun', 'Copia su contrato de efectos para que los dos den el mismo resultado.', 'contrato/ORIGEN.md'],
  ['Quetz', 'usa', 'Zootropo', 'Su logo se vectorizó ahí.', 'assets/logo/armar.js'],
  ['iroFactory', 'usa', 'Proun', 'Casi todos los temas llevan un fotomontaje hecho con él.', 'rem/index.html'],
  ['iroFactory', 'usa', 'Zootropo', 'Los vitrales del tema rem salen de su vectorización.', 'rem/index.html'],
  ['iroFactory', 'usa', 'Tamauijetto', 'En el tema sherry camina una mascota con sus mismas reglas.', 'shared/components/sherry/pet.js'],
  ['ReadMyWidgets', 'usa', 'iroFactory', 'Sus modelos en 3D parten de uno de sus componentes.', 'src/model.js'],
  ['ReadMyWidgets', 'usa', 'GlyphFactory', 'Su matriz de luces escribe con sus letras.', 'src/matrix.js'],
  ['ReadMyWidgets', 'usa', 'RemsGlyphToys', 'La forma de su matriz de luces viene de ahí.', 'src/matrix.js'],
  ['RemiH06', 'usa', 'ReadMyWidgets', 'Genera los widgets del README del perfil.', '.github/workflows/widgets.yml'],
  ['RemsGlyphToys', 'usa', 'GlyphFactory', 'Sus íconos se pueden editar ahí.', 'tools/generate_glyph_icons.py'],
  ['Meteoroglyph', 'usa', 'GlyphFactory', 'Sus íconos de puntos se diseñaron ahí.', 'README.md'],
  ['Senku', 'hospeda', 'Bakery', 'Se despliega solo desde ahí.', '.github/workflows/ci.yml'],
  ['Proun', 'hospeda', 'Bakery', 'Se despliega solo desde ahí.', '.github/workflows/ci.yml'],
  ['Ryoko', 'hospeda', 'Bakery', 'Se despliega solo desde ahí.', 'README.md'],
  ['mapoDoufu', 'hospeda', 'Bakery', 'Se despliega solo desde ahí.', 'docs/despliegue.md'],
  ['LinNeo', 'hospeda', 'Bakery', 'Un vigía avisa si el sitio se cae.', 'ops/vigia/linneo-vigia.sh'],
  ['Wicker', 'hospeda', 'Bakery', 'Reparte los modelos que sirve el homelab.', 'README.md'],
  ['Bakery', 'piel', 'iroFactory', 'Su panel parte del tema forge.', 'bakers/src/bakers/web/panel.css'],
  ['Doll', 'piel', 'iroFactory', 'Su documentación usa el tema forge.', 'docs/index.html'],
  ['Wicker', 'piel', 'iroFactory', 'Su documentación usa el tema forge.', 'docs/index.html'],
  ['Sulfur', 'piel', 'iroFactory', 'Su documentación usa el tema sherry.', 'docs/index.html'],
  ['RemsGlyphToys', 'piel', 'iroFactory', 'Su documentación usa el tema sherry.', 'docs/index.html'],
  ['Tamauijetto', 'piel', 'iroFactory', 'Su tarjeta usa el tema sherry.', 'src/render.js'],
  ['Fontificar', 'piel', 'iroFactory', 'Su documentación usa el tema bookworm.', 'docs/index.html'],
  ['Ariadne', 'piel', 'iroFactory', 'Su documentación usa partes del tema shui.', 'docs/ariadne-docs.css'],
  ['Gaiarda', 'piel', 'iroFactory', 'Su tablero usa los temas metro y odysseus.', 'gaiarda-dashboard/src/styles/metro.css'],
  ['Meteoroglyph', 'piel', 'iroFactory', 'Su documentación usa el tema metro.', 'README.md'],
  ['iroFactory', 'mapa', 'Ariadne', 'Los temas elixir y metro muestran el mapa del repositorio.', 'metro/index.html'],
  ['Proun', 'mapa', 'Ariadne', 'Su documentación incluye el mapa de su código.', 'docs/index.html'],
  ['Sulfur', 'mapa', 'Ariadne', 'Su documentación incluye el mapa de su código.', 'docs/index.html'],
  ['RemsGlyphToys', 'mapa', 'Ariadne', 'Su documentación incluye el mapa de su código.', 'docs/index.html'],
  ['mapoDoufu', 'sigue', 'Mapo', 'Retoma la idea con más fuentes de datos y desde cero.', 'README.md'],
  ['tanGo-legacy', 'curso', 'Data-Engineering-Project', 'Fue el proyecto final de Ingeniería de Datos.', 'README.md', 'Ingeniería de Datos'],
  ['Store-Sales-Forecasting', 'curso', 'Time-Series', 'Fue la entrega de la clase en la primavera de 2025.', 'descripción', 'Time Series class'],
  ['RSNA-Knee-Abnormality-Detection', 'curso', 'AEM', 'Fue la entrega de la clase en el otoño de 2026.', 'descripción', 'Multivariate Statistical Analysis'],
];

// Qué le pasa a cada repositorio si se apaga aquel del que depende. Lo usa Eclipse y hay que revisarlo a mano.
//   detiene: deja de funcionar, y la sombra sigue hacia quienes dependen de él
//   pierde:  sigue funcionando sin una parte, y la sombra se detiene ahí
//   nada:    ya trae su propia copia
// Toda relación «usa» u «hospeda» necesita su renglón. Las demás usan el de su tipo, salvo que tengan uno propio.
export const EFECTOS = {
  'Senku > Bakery': ['detiene', 'El bot se desconecta de Discord.'],
  'Proun > Bakery': ['detiene', 'Su editor en línea deja de abrir. El código se puede instalar en otra máquina.'],
  'Ryoko > Bakery': ['detiene', 'Deja de registrar precios y su página no abre.'],
  'mapoDoufu > Bakery': ['detiene', 'Su sitio deja de abrir.'],
  'LinNeo > Bakery': ['detiene', 'Su sitio y su API dejan de abrir.'],
  'Wicker > Bakery': ['detiene', 'Se queda sin los modelos que reparte.'],
  'Doll > Bakery': ['pierde', 'Ya no redacta respuestas ni busca por sentido. La búsqueda por palabras funciona sin él.'],
  'Senku > Wicker': ['pierde', 'Deja de contestar preguntas. Los comandos instantáneos siguen.'],
  'LinNeo > Wicker': ['pierde', 'Se apagan las preguntas en lenguaje libre, que son de uso privado. El sitio sigue.'],
  'Bakery > Wicker': ['pierde', 'El panel deja de mostrar el turno de la GPU y de administrar clientes.'],
  'Wicker > Doll': ['pierde', 'Los clientes atados a una colección reciben un error 503. Los demás siguen.'],
  'Bakery > Doll': ['pierde', 'El panel ya no contesta preguntas sobre las notas. El filtro literal sigue.'],
  'Bakery > Yutubify': ['pierde', 'La cola de videos del panel deja de responder.'],
  'Bakery > SpiderNet': ['pierde', 'El panel deja de mostrar cuántas consultas pasan por el servidor DNS.'],
  'RemiH06 > ReadMyWidgets': ['pierde', 'Los widgets del perfil dejan de actualizarse. Los últimos siguen a la vista.'],
  'mapoDoufu > Gaiarda': ['nada', 'El código está copiado y adaptado adentro de Mapo.'],
  'LinNeo > Proun': ['nada', 'Las texturas ya están en su repositorio. Para generar otras haría falta Proun.'],
  'Zootropo > Proun': ['nada', 'Trae una copia completa del contrato. Los efectos nuevos se definen primero en Proun.'],
  'Quetz > Zootropo': ['nada', 'El logo ya está en su repositorio.'],
  'iroFactory > Proun': ['nada', 'Las imágenes ya están en su repositorio. Un tema nuevo se quedaría sin fotomontaje.'],
  'iroFactory > Zootropo': ['nada', 'Los vitrales ya están en su repositorio.'],
  'iroFactory > Tamauijetto': ['nada', 'Las reglas y los dibujos están copiados en el tema sherry.'],
  'ReadMyWidgets > iroFactory': ['nada', 'El componente está reescrito en su propio código.'],
  'ReadMyWidgets > GlyphFactory': ['nada', 'Las letras están copiadas en su código.'],
  'ReadMyWidgets > RemsGlyphToys': ['nada', 'Las medidas de la matriz están copiadas en su código.'],
  'RemsGlyphToys > GlyphFactory': ['nada', 'Los íconos se generan en su propio repositorio. Ya no se podrían editar en el navegador.'],
  'Meteoroglyph > GlyphFactory': ['nada', 'Los íconos están guardados en su repositorio.'],
};
export const EFECTO_DE = {
  piel: ['nada', 'Lleva su propia copia de los estilos.'], mapa: ['nada', 'El mapa ya está generado. Para actualizarlo haría falta Ariadne.'],
  sigue: ['nada', 'No lo necesita para funcionar.'], curso: ['nada', 'No lo necesita para funcionar.'],
};
// `bajar.mjs` encuentra solo los README que cargan insignias de este repositorio: si se apaga, se ven rotas.
export const INSIGNIAS = { de: 'ReadMyWidgets', dice: 'Su README enseña insignias que salen de aquí y se verían rotas.' };

// Recorridos ya trazados: [repositorio, una frase para esa parada].
export const CONSTELACIONES = [
  { id: 'bakery', nombre: 'Lo que corre en Bakery', dice: 'El homelab y los servicios que se detienen si se apaga.', paradas: [
    ['Bakery', 'El homelab. Hospeda a los demás dentro de una red privada y sirve los modelos de lenguaje.'], ['Wicker', 'Reparte la única GPU entre varios clientes, cada uno con su llave y su turno.'],
    ['Senku', 'Un bot de Discord que contesta con esos modelos a través de Wicker.'], ['LinNeo', 'El grafo de biodiversidad, con su sitio y su API.'], ['mapoDoufu', 'El mapa de datos abiertos de México.'], ['Ryoko', 'Registra precios de vuelos todos los días.'], ['Proun', 'El generador de fotomontajes, con su editor en línea.'],
  ] },
  { id: 'tema', nombre: 'Cómo se hace un tema', dice: 'Los proyectos que participan en un tema de iroFactory, en el orden en que se usan.', paradas: [
    ['Proun', 'Aquí se arma el fotomontaje que identifica a cada tema.'], ['Zootropo', 'Vectoriza esos fotomontajes. De ahí salieron los vitrales del tema rem.'], ['iroFactory', 'La colección de temas. Cada uno documenta un tipo de proyecto.'],
    ['Ariadne', 'Genera el mapa del código que muestran los temas elixir y metro.'], ['Sulfur', 'Un proyecto documentado con uno de ellos: usa el tema sherry.'],
  ] },
  { id: 'glifos', nombre: 'Los glifos', dice: 'Los proyectos que dibujan con matrices de puntos.', paradas: [
    ['GlyphFactory', 'El editor donde se diseñan los glifos, en el navegador.'], ['RemsGlyphToys', 'Juguetes para la matriz de luces del Nothing Phone (3).'], ['Meteoroglyph', 'Dibuja el clima con íconos de puntos diseñados en el editor.'], ['ReadMyWidgets', 'Lleva la misma matriz a los README, con las letras del editor.'],
  ] },
];

// Notas a mano de la bitácora. El resto de cada renglón sale de los commits.
export const BITACORA = {
  '2023-04': 'Es el primer mes con código público: una app de finanzas para Android y un banco de práctica en C#.',
  '2025-08': 'QScheduler dejó de funcionar este mes, cuando el sistema de reservaciones empezó a pedir doble factor.',
  '2025-12': 'Con Final_NLFM termina el curso de modelos no lineales.',
  '2026-04': 'Casi todo el mes fue para tanGo, el proyecto final de Ingeniería de Datos.',
  '2026-05': 'Empieza iroFactory, la colección a la que pertenece esta página.',
  '2026-12': 'En este mes se hizo este cielo.',
};

// Lo que se le pide a cada repositorio. menos: las áreas que no necesitan cumplir esa regla. Un fork no entra en la cuenta.
export const NORMA = [
  { id: 'dice', nombre: 'Descripción', pide: 'Una frase en GitHub que diga qué es.' },
  { id: 'leeme', nombre: 'README', pide: 'Un README propio, no la plantilla con la que se creó el proyecto.', menos: ['academico'] },
  { id: 'licencia', nombre: 'Licencia', pide: 'Un archivo de licencia que diga qué se puede hacer con el código.', menos: ['academico'] },
];
// Quién ve la lista de lo que le falta a cada uno: 'siempre', 'local' (solo al abrir la página en la propia máquina) o 'nunca'.
export const NORMA_DETALLE = 'local';
