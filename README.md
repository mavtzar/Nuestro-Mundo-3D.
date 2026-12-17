# Nuestro Mundo 3D

Un pequeño mundo 3D individual para explorar desde el navegador. No es multijugador y no necesita un servidor propio.

## Contenido
- Isla low-poly con mar, colinas, árboles, rocas y una cabaña.
- Avatar femenino único en tercera persona.
- Cuatro regalos editables con títulos y mensajes personalizados, guardados en este dispositivo.
- Colisiones con árboles, rocas y cabaña para evitar atravesar objetos.
- Flores, faroles y detalles decorativos.
- Cuatro regalos editables desde el botón «Personalizar regalos»; los cambios se guardan en el navegador.
- Controles táctiles para móviles.

## Cómo jugar
Abre `index.html` en un navegador moderno. Se necesita conexión a internet para cargar Three.js desde jsDelivr.

Para una ejecución local más fiable, sirve esta carpeta con cualquier servidor estático (por ejemplo, la extensión Live Server de Visual Studio Code) y abre la dirección local que te indique.

## Controles
- `W`, `A`, `S`, `D` o flechas: moverse.
- Arrastrar con el ratón o deslizar en la pantalla: mover la cámara.
- En móvil: usa la cruceta táctil para caminar.

## Archivos
- `index.html`: estructura de la página y carga del juego.
- `style.css`: interfaz y estilos adaptables.
- `game.js`: escena 3D, avatar femenino, colisiones, regalos y controles.
- `.gitignore`: exclusiones comunes de archivos locales.

El progreso se guarda en el navegador del dispositivo mediante `localStorage`. Si cambias de navegador o borras sus datos, el progreso puede reiniciarse.


