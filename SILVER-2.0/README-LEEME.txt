SILVER 2.0 - INSTRUCCIONES

IMPORTANTE
Esta carpeta contiene una nueva interfaz y un servidor preparado para conectar una IA.
La IA REAL NO estará activa solo por subir este ZIP a GitHub Pages. Hay que desplegar el servidor y configurar un proveedor de IA compatible con la API de Chat Completions.

1. COPIA DE SEGURIDAD
- No borres el repositorio antiguo.
- Descarga o conserva una copia de SILVER actual.
- Descomprime este ZIP en una carpeta nueva.

2. SUBIR LA WEB A GITHUB
- Entra en el repositorio público de SILVER.
- Sube el CONTENIDO de esta carpeta (index.html, css, js, iconos, manifest.webmanifest y sw.js).
- No subas la carpeta worker al repositorio público si luego vas a añadir archivos privados; el código del Worker no contiene claves, pero la clave del proveedor nunca debe estar en GitHub.
- GitHub Pages debe publicar desde la rama principal y la carpeta raíz.

3. CONEXIÓN DE IA: SERVIDOR
La carpeta worker contiene un servidor compatible con Cloudflare Workers.
Para desplegarlo se necesita una cuenta y la herramienta Wrangler:
  cd worker
  npm install -g wrangler
  wrangler login
  wrangler secret put AI_API_KEY
  wrangler secret put AI_BASE_URL
  wrangler secret put AI_MODEL
  wrangler deploy

AI_API_KEY: clave secreta del proveedor de IA.
AI_BASE_URL: URL base compatible con OpenAI, SIN /chat/completions al final.
AI_MODEL: identificador exacto del modelo admitido por el proveedor.

ATENCIÓN: no todos los proveedores ofrecen uso gratuito. Comprueba precios, límites y edad mínima antes de crear una cuenta o activar facturación. No introduzcas datos de pago sin permiso de tu madre, padre o tutor.

4. CONECTAR LA WEB AL SERVIDOR
Después del despliegue, el proveedor del Worker mostrará una URL HTTPS parecida a:
  https://silver-api.TU-CUENTA.workers.dev
Abre js/config.js y sustituye apiUrl vacío por esa URL:
  apiUrl: "https://silver-api.TU-CUENTA.workers.dev"
Guarda y sube el cambio a GitHub.

5. PRUEBAS
- Abre la web y actualízala.
- Prueba "Hola SILVER".
- En el panel Sistema comprueba el estado.
- Si no conecta, revisa la URL del Worker y los secretos configurados.
- El modo básico seguirá funcionando aunque no se configure la IA.

6. LO QUE TODAVÍA NO ESTÁ IMPLEMENTADO
- Gmail y Google Calendar: no conectados. No concedas permisos ni compartas credenciales.
- Memoria persistente en servidor: no incluida; el historial actual solo vive durante la sesión de la página.
- La voz depende de las funciones disponibles en el navegador.
- La búsqueda abre DuckDuckGo; no es una búsqueda integrada en el modelo.

SEGURIDAD
- Nunca publiques claves API, contraseñas, tokens OAuth ni archivos .env.
- No pegues claves en el chat.
- Si una clave se publica por error, revócala en el proveedor y crea otra.
- Mantén el repositorio privado si vas a añadir código o datos sensibles.
