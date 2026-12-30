// sideral · la tabla periódica: cada herramienta es un elemento, con su símbolo y su familia. Los nombres son los del
// portafolio. Dónde cae la línea principal de cada uno en el espectro lo reparte `bajar.mjs`, para que las que
// aparecen juntas en un mismo repositorio no se encimen.
export const FAMILIAS = {
  lenguajes: ['Lenguajes', { Python: 'Py', JavaScript: 'Js', TypeScript: 'Ts', 'HTML/CSS': 'Ht', Kotlin: 'Kt', Elixir: 'Ex', Rust: 'Rs', Bash: 'Ba', PowerShell: 'Ps', R: 'R', 'C#': 'C', Dart: 'Da', Haskell: 'Hs', PHP: 'Pp' }],
  datos: ['Análisis de datos', { Jupyter: 'Jp', pandas: 'Pd', NumPy: 'Np', SciPy: 'Sc', Quarto: 'Qu', statsmodels: 'Sm', fable: 'Fb', tidymodels: 'Td', tidyverse: 'Tv', lifelines: 'Lf', Pingouin: 'Pq', pmdarima: 'Ai', PyMC: 'Pm', GeoPandas: 'Ge', Spark: 'Sr', Airflow: 'Af', Prefect: 'Pf', Kaggle: 'Kg' }],
  aprendizaje: ['Aprendizaje automático', { 'scikit-learn': 'Sk', PyTorch: 'Pt', TensorFlow: 'Tf', LightGBM: 'Lg', XGBoost: 'Xg', CatBoost: 'Cb', Prophet: 'Po', timm: 'Tm', MONAI: 'Mo', 'Hugging Face': 'Hf', spaCy: 'Sa', YOLO: 'Yo', ByteTrack: 'Bt', 'faster-whisper': 'Fw', PettingZoo: 'Pz', Gymnasium: 'Gm', MLflow: 'Mf', Optuna: 'Op', ONNX: 'On', 'llama.cpp': 'Ll', MCP: 'Mc' }],
  bases: ['Bases de datos', { SQLite: 'Sq', PostgreSQL: 'Pg', PostGIS: 'Gi', MySQL: 'My', Neo4j: 'Ne', DuckDB: 'Du', Room: 'Ro', Snowflake: 'Sn' }],
  web: ['Web', { FastAPI: 'Fa', React: 'Re', Vite: 'Vi', 'Phoenix LiveView': 'Ph', Tailwind: 'Tw', 'Node.js': 'No', esbuild: 'Es', '.NET': 'Nt', Plug: 'Pu', Bandit: 'Bd', Finch: 'Fi', Pydantic: 'Pn', Streamlit: 'St', Shiny: 'Si', WebAssembly: 'Wa' }],
  imagen: ['Imagen, mapas y gráficas', { D3: 'D', 'Three.js': 'Th', 'anime.js': 'An', WebGL: 'Wg', ECharts: 'Ec', Plotly: 'Pl', MPAndroidChart: 'Mp', Leaflet: 'Le', MapLibre: 'Ma', Pillow: 'Pi', OpenCV: 'Cv', FFmpeg: 'Ff', fontTools: 'Ft', 'ArcGIS Pro': 'Ar', QGIS: 'Qg' }],
  apps: ['Teléfono y escritorio', { 'Android Studio': 'As', 'Jetpack Compose': 'Jc', 'Compose Multiplatform': 'Cm', Glance: 'Gl', 'Glyph SDK': 'Gy', Retrofit: 'Rt', Volley: 'Vo', Flutter: 'Fl', Tauri: 'Tu', CustomTkinter: 'Ct', 'Visual Studio': 'Vs' }],
  infraestructura: ['Infraestructura', { Docker: 'Dk', 'GitHub Actions': 'Gh', Cloudflare: 'Cf', Tailscale: 'Ta', Caddy: 'Cy', systemd: 'Sy', 'AdGuard Home': 'Ag', 'Raspberry Pi': 'Ra', uv: 'Uv', Cabal: 'Ca' }],
  servicios: ['Servicios y extracción', { Octokit: 'Ok', 'Spotify API': 'Sp', 'YouTube API': 'Yt', 'yt-dlp': 'Yd', 'Riot Games API': 'Ri', 'discord.py': 'Di', 'Outlook (pywin32)': 'Ou', Selenium: 'Se', Playwright: 'Pw', BeautifulSoup: 'Bs', requests: 'Rq', yfinance: 'Yf', FastF1: 'F' }],
  oficio: ['De un solo oficio', { OSRM: 'Os', 'OR-Tools': 'Or', PuLP: 'Lp', SUMO: 'Su', Shapely: 'Sh', librosa: 'Li', 'Praat (parselmouth)': 'Pr', pydicom: 'Dc', pynvml: 'Nv', clap: 'Cl', rayon: 'Ry', serde: 'Sd', pytest: 'Te' }],
};
// Cómo se llaman en el portafolio y en GitHub los que aquí llevan otro nombre.
export const ALIAS = { JS: 'JavaScript', HTML: 'HTML/CSS', 'Jupyter Notebook': 'Jupyter' };
