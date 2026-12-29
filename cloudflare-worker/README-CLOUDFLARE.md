# ☁️ Despliegue del Corrector IA de Writings en Cloudflare Workers (0 €)

Este proxy gratuito mantiene **ocultas tus API keys** (nunca se suben a GitHub) y ejecuta una **cascada automática de 3 proveedores gratuitos**:

1. **Google Gemini API** (`gemini-2.5-flash`) — Principal
2. **Groq Cloud API** (`llama-3.3-70b-versatile`) — Respaldo ultrarrápido si Gemini llega al límite
3. **OpenRouter API** (`:free`) — Tercer salvavidas

*(No es obligatorio rellenar las 3 claves: con solo 1 ya funciona, y cuantas más añadas, mayor resistencia ante límites gratuitos).*

---

## Paso 1 · Consigue tus API keys gratuitas (sin tarjeta)

1. **Google Gemini (recomendada):** entra en https://aistudio.google.com/apikey → *Create API key*.
2. **Groq (respaldo):** entra en https://console.groq.com/keys → *Create API Key*.
3. **OpenRouter (opcional, 3.º respaldo):** entra en https://openrouter.ai/keys → *Create Key*.

---

## Paso 2 · Crea el Worker en Cloudflare (5 minutos, sin instalar nada)

1. Crea una cuenta gratuita en https://dash.cloudflare.com.
2. En el menú izquierdo entra en **Compute (Workers) → Workers & Pages → Create → Create Worker**.
3. Ponle un nombre (por ejemplo `english-master-ai`) y pulsa **Deploy**.
4. Pulsa **Edit code**, borra el código de ejemplo, **pega todo el contenido de `worker.js`** y pulsa **Deploy**.
5. Copia la URL de tu Worker (será algo como `https://english-master-ai.tu-subdominio.workers.dev`).

---

## Paso 3 · Añade tus claves como Secretos (ocultas)

1. Dentro de tu Worker, entra en **Settings → Variables and Secrets → Add**.
2. Añade cada clave eligiendo tipo **Secret**:
   * `GEMINI_API_KEY` → tu clave de Google AI Studio
   * `GROQ_API_KEY` → tu clave de Groq *(opcional)*
   * `OPENROUTER_API_KEY` → tu clave de OpenRouter *(opcional)*
   * *(Opcional)* `ALLOWED_ORIGIN` → la URL exacta de tu GitHub Pages (ej. `https://tuusuario.github.io`) si quieres bloquear peticiones desde otras webs.
3. Pulsa **Deploy** para guardar los secretos.

---

## Paso 4 · Conecta English Master a tu Worker

Tienes dos formas (puedes usar la que prefieras):

* **Automática para todos tus dispositivos (recomendada):** abre `js/ai-config.js`, pega tu URL en `workerUrl: 'https://english-master-ai.tu-subdominio.workers.dev'` y haz `git push`.
* **Al instante desde la app:** abre **⚙️ Ajustes → 🤖 Corrector IA de Writings**, pega la URL del Worker y pulsa **🔌 Probar conexión**.
