# English Master · Academia Autónoma (A1 → C2)

WebApp 100 % autónoma, sin dependencias externas ni servidores de pago, diseñada para dominar el inglés desde el **nivel A1 hasta el C2 (MCER)** en un único repositorio.

## Estructura del proyecto
- `index.html` · Punto de entrada con los enlaces a los niveles.
- `css/styles.css` · Estilos responsivos, modo claro/oscuro y selector A1–C2.
- `js/levels.js` · Definición de los 6 niveles MCER (A1–C2) y su hoja de ruta.
- `js/storage.js` · Guardado en `localStorage`, XP, rachas, SRS, Banco de Fallos y exportación `.json`.
- `js/audio.js` · Pronunciación US/UK (Web Speech API) y reconocimiento de voz.
- `js/exercises.js` · Motor de las 10 actividades y juegos interactivos.
- `js/app.js` · Navegación, selector de niveles y paneles.
- `data/a1/` … `data/c2/` · Carpetas de unidades separadas por nivel.

## Cómo subirla gratis a GitHub Pages
1. Crea un repositorio público llamado `english-master`.
2. Sube todo el contenido de la carpeta `english-master` (`index.html`, `manifest.json`, `README.md`, `css/`, `js/`, `data/`).
3. Ve a **Settings → Pages**, selecciona rama `main` y carpeta `/ (root)`, y guarda.

## Cómo añadir unidades de A2 a C2
1. Coloca el archivo de la unidad en su carpeta (por ejemplo `data/a2/unit01.js`) con `"cefr": "A2"` e `"id": "a2_unit01"`.
2. Añade `<script src="data/a2/unit01.js"></script>` en `index.html` dentro del bloque de NIVEL A2.
El selector A1–C2 detectará las nuevas unidades automáticamente y activará el nivel.

## Sincronización entre móvil y PC (Firebase Firestore · proyecto `idiomas`)
1. Crea tu proyecto gratuito `idiomas` en Firebase Console (`console.firebase.google.com`) y añade una app Web (`</>`).
2. Activa **Firestore Database** (Edición estándar, ID `(default)`, modo de producción).
3. En **Reglas** (*Rules*), publica los permisos para:
   - `en_progress/{profileId}` (progreso de inglés).
   - `profiles/{profileId}` (perfiles personalizados compartidos entre idiomas).
4. Pega los valores de tu `firebaseConfig` en `js/firebase-config.js`.
5. Sube los cambios a GitHub Pages y recarga con `Ctrl + Shift + R`.

El progreso se sigue guardando también en `localStorage` como caché local y respaldo sin conexión. Cuando añadas otros idiomas al mismo proyecto `idiomas`, puedes compartir `profiles` y crear colecciones separadas como `fr_progress`, `de_progress`, etc.
