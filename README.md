# Word List · Unit 1 (inglés)

Página para estudiar vocabulario en inglés. Muestra las palabras en tarjetas de 10 por página, las pronuncia con la voz del navegador (Web Speech API) y permite editar transcripciones que se guardan en `words.json`.

Este documento explica cómo está hecho el proyecto, cómo ejecutarlo y qué reglas seguir, para que cualquier persona o agente pueda continuar el trabajo.

---

## 1. Archivos del proyecto

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página completa: HTML, CSS y JavaScript en un solo archivo. |
| `words.json` | Los datos: una lista de palabras con sus transcripciones. Es la fuente de verdad. |
| `server.js` | Servidor local sin dependencias. Sirve la página y permite guardar cambios en `words.json`. Solo se usa en tu PC. |
| `reglas.json` | Reglas de formato de las transcripciones (AFS de inglés.com). |
| `1.pdf` | Material de origen (página 8 del libro). **No está en GitHub a propósito**: es contenido con derechos de autor. |
| `README.md` | Esta documentación. |

Carpeta local: `C:\Users\carlo\OneDrive\Escritorio\ingles`
Repositorio: `https://github.com/carlosb-22/ingles` (rama `main`)

---

## 2. Formato de `words.json`

Es un arreglo de objetos, uno por palabra, en el orden en que aparecen en la página:

```json
{
  "word": "breakfast",
  "pron": "BREHK-fihst",
  "respelling": "brek'·fust",
  "custom": "BREHK-fihst"
}
```

| Campo | Qué es | ¿Editable en la página? |
|---|---|---|
| `word` | La palabra en inglés. Al hacer clic se escucha. | No (se escucha con clic) |
| `pron` | Transcripción **AFS real de inglés.com** (versión EUA). | **No**, solo lectura |
| `respelling` | Pronunciación en estilo respelling (`·` entre sílabas, `'` en la sílaba tónica). | **No**, solo lectura |
| `custom` | La interpretación propia del usuario. Empieza igual que `pron`. | **Sí**, editable |

Las palabras nuevas se agregan como objetos nuevos al final del arreglo. La página calcula las páginas sola: 10 palabras por página.

---

## 3. Reglas de transcripción (importante)

Fuente: `https://www.ingles.com/pronunciacion/<palabra>` → sección **Alfabeto fonético simplificado (AFS)**, versión **EUA** (la primera que aparece).

Reglas:

1. **Usar el AFS real de inglés.com**, no transcripciones propias ni IPA.
2. Separar sílabas con **guion** (`-`).
3. La sílaba de mayor énfasis va en **MAYÚSCULAS** (en inglés.com aparece en negrita; en texto plano usamos mayúsculas).
4. Ejemplo: `breakfast` → `BREHK-fihst`.

Las transcripciones tipo `respelling` (`uh·gree'`) son un estilo distinto que el usuario quiso conservar como referencia. Se escribieron a mano, no las copió de Google.

Para una **palabra nueva**: consultar la página de inglés.com, copiar el AFS de EUA en `pron` y `custom`, y escribir un `respelling` en el estilo de arriba.

---

## 4. Funciones de la página

- **Tarjetas:** número, palabra, AFS (solo lectura), respelling (solo lectura) y `custom` (editable, a la derecha, centrado verticalmente).
- **Escuchar:** clic en la palabra. Usa **Web Speech API** (`speechSynthesis`) con `lang = en-US`, velocidad 0.9 y la voz elegida en el selector.
- **Selector de voz:** en la parte superior derecha. Muestra las voces en inglés del navegador, con prioridad a las "Natural" y a "Google". La elección se guarda en `localStorage`.
- **Paginación:**
  - Flechas laterales izquierda y derecha, fijas al centro vertical. También funcionan con las teclas ← y →.
  - Barra de progreso con un **punto azul**: clic en el punto avanza una página (tras la última vuelve a la primera); arrastrar el punto cambia a la página más cercana.
- **Descargar words.json:** botón en la parte superior. Descarga el arreglo actual para subirlo al repositorio.
- **Edición:** el campo `custom` se guarda al salir del campo o con Enter.

---

## 5. Cómo ejecutar

### En tu PC (con guardado directo en `words.json`)

1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta `node server.js` (necesitas Node.js). Debe mostrar `Abre http://localhost:3000 en el navegador`.
3. Abre **`http://localhost:3000`** (no hagas doble clic en `index.html`).

En este modo, cada cambio se escribe en `words.json` al instante.

### En GitHub Pages (versión publicada)

URL esperada: `https://carlosb-22.github.io/ingles/`

- Configuración: en GitHub, **Settings → Pages → Deploy from a branch → main / (root)**.
- La página carga `words.json` del repositorio.
- **Las ediciones solo se guardan en el navegador** (`localStorage`), porque Pages no puede escribir en el repositorio.
- Para hacerlas permanentes: pulsa **Descargar words.json**, reemplaza el archivo en la carpeta local y sube el cambio (ver sección 6).

Detección del modo: la página intenta `/api/words`. Si responde, usa el modo servidor. Si no, usa el modo estático.

---

## 6. Publicar cambios en GitHub

Desde la carpeta del proyecto (el repositorio ya está inicializado y conectado):

```
git add index.html server.js words.json reglas.json README.md
git commit -m "Descripción del cambio"
git push origin HEAD:main
```

Notas:

- `1.pdf` no se sube. Git lo muestra como `?? 1.pdf`; es normal.
- Git muestra avisos de CRLF/LF. No son errores.
- `gh` (GitHub CLI) no está instalado. Git usa el gestor de credenciales de Windows.

---

## 7. Decisiones y motivos

- **Audio:** se probó la Free Dictionary API. Las URLs de audio que devolvía respondían **404** en las palabras del proyecto, así que se cambió a Web Speech API, como pidió el usuario.
- **Voces:** las voces instaladas en Windows (SAPI, p. ej. "Microsoft Zira") suenan robóticas. Las mejores ("Natural") vienen con **Microsoft Edge**; por eso se recomienda abrir la página en Edge y elegir la voz en el selector.
- **Formato:** el usuario pidió primero respelling, luego AFS real de inglés.com. Hoy: `pron` = AFS, `respelling` = estilo propio, `custom` = interpretación del usuario.
- **Sin pie de página:** los controles se movieron a flechas laterales y a la barra de progreso.
- **Título:** se quitó la etiqueta "Unit 1" del encabezado a petición del usuario.

---

## 8. Limitaciones conocidas

- El AFS marca la tónica en mayúsculas, no en negrita como inglés.com.
- Las ediciones en GitHub Pages no se comparten entre navegadores ni equipos. Hay que descargar `words.json` y subirlo.
- Si cambias `words.json` en el repositorio pero el navegador tiene ediciones guardadas en `localStorage`, la página muestra las del navegador. Para ver la versión del repositorio, borra los datos del sitio o `localStorage` de esa dirección.
- El arrastre del punto se probó con eventos simulados, no con el mouse real.
- No se pudo verificar la página publicada en GitHub Pages durante el desarrollo.

---

## 9. OpenCode (herramientas de desarrollo, fuera de este proyecto)

Se instaló el plugin **OpenCode Design Mode** de forma global (no forma parte de este proyecto):

- Versión de OpenCode Desktop: 2.4.2 (el plugin pide 2.2.7 o superior).
- Plugin clonado en `C:\Users\carlo\opencode-plugins\opencode-design` (no borrar; el plugin depende de esa carpeta).
- Configuración global: `C:\Users\carlo\.config\opencode\opencode.jsonc`, con la ruta del plugin en `plugin`.
- Copia de seguridad previa: `opencode.jsonc.backup-20261127-230554` en la misma carpeta.
- Uso: en el navegador integrado de OpenCode Desktop, abre `http://localhost:3000` y pulsa **Start visual feedback** (o `Ctrl + Shift + D`).
- El README del plugin solo confirma Linux; en Windows no se verificó la parte gráfica.

No guardar contraseñas ni tokens en este documento. El archivo `service.json` de la carpeta de configuración contiene credenciales: no subirlo ni copiarlo.

---

## 10. Historial resumido

1. Lectura de `1.pdf` (página 8) y creación de la primera versión de la lista.
2. Pronunciación: Free Dictionary API → 404 → Web Speech API con selector de voz.
3. Diseño: encabezado limpio, tarjetas, paginación con flechas y barra de progreso con punto movible.
4. Carga de palabras de la unidad (40 en total) con transcripciones respelling y después AFS real de inglés.com.
5. Campo `custom` editable, AFS y respelling de solo lectura.
6. Publicación en GitHub y modo estático para GitHub Pages.
7. Instalación del plugin Design Mode para OpenCode (fuera del proyecto).
