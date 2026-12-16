# Catálogo privado de discursos públicos

Aplicación web estática para consultar discursos públicos. Cada discurso
vive en su propio archivo HTML y se carga bajo demanda.

## Estructura
.
├── index.html
├── css/styles.css
├── js/
│ ├── catalog.js ← lista de títulos
│ └── app.js ← lógica de la app
└── discursos/
├── 75.html ← contenido del discurso #75
└── _plantilla.html


## Cómo añadir un discurso nuevo

1. Copia `discursos/_plantilla.html` a `discursos/NÚMERO.html`.
2. Pega dentro el contenido del discurso (solo el fragmento HTML,
   sin `<html>`, `<head>`, `<body>` ni `<style>`).
3. Comprueba que el título correspondiente esté en `js/catalog.js`.
   La posición del array + 1 es el número del discurso. Si añades uno
   al final, solo añade su título al final del array.

Eso es todo. El índice lo mostrará automáticamente.

## Probar en local

Los navegadores bloquean `fetch()` sobre `file://`, así que necesitas
servir los archivos con un servidor local:

```bash
# Opción 1: Python (viene instalado en la mayoría de sistemas)
python3 -m http.server 8000

# Opción 2: Node
npx serve .

Luego abre http://localhost:8000.

Publicar en GitHub Pages
Crea un repositorio público en GitHub (por ejemplo
catalogo-discursos).

Sube esta carpeta completa al repositorio (respeta la estructura
css/, js/, discursos/).

En Settings → Pages, elige la rama main y la carpeta / (root).

Guarda y espera unos minutos. Tu catálogo estará en
https://TU-USUARIO.github.io/catalogo-discursos/.

Seguridad
La contraseña está en js/app.js (CONFIG.password). Es una barrera
básica del lado del navegador, no un sistema de autenticación real.

Si necesitas privacidad real, usa un repositorio privado con
autenticación externa (Cloudflare Access, Netlify Identity, etc.).

text

---

## Flujo para añadir el discurso #76 en el futuro

1. Crea `discursos/76.html` copiando `_plantilla.html` y pega dentro.
2. Verifica que `js/catalog.js` ya tenga el título “¿Pueden los principios bíblicos ayudarnos a afrontar los problemas de nuestro tiempo?” en la posición 76 (ya está en tu lista, así que no hay que tocarlo).
3. Recarga la página y haz clic en **#76**.

Eso es todo: **un archivo = un discurso**. Los que no tengan archivo muestran automáticamente un aviso con instrucciones (como ocurre ahora con el #47 y #82, que están marcados como “No está disponible”).