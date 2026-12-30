# Arquitectura de la experiencia

## Cliente y recorrido

Astro genera una única página estática. `src/pages/index.astro` contiene la portada y los controles. `src/layouts/Universe.astro` agrupa metadatos, fuentes locales y estilos. `src/components/SkyMap.astro` genera órbitas y estrellas vectoriales, con botones HTML reales para los puntos de interés. Así se mantienen el foco, los nombres y las áreas de interacción independientemente del renderizado 3D.

| Módulo en `src/scenes` | Responsabilidad |
| --- | --- |
| `app.ts` | Menú, pila de navegación, diálogo modal, foco, cierre, errores de imágenes y limpieza de escenas |
| `map.ts` | Arrastre, teclado, zoom, calidad, pérdida de contexto y carga dinámica |
| `renderer.ts` | Cámara de perspectiva, esfera solar con shader, polvo en un toro inclinado y partículas en profundidad |
| `memories.ts` | Galería de Recuerdos con perspectiva CSS 3D, mosaico numerado, presentación y filtros |
| `personal.ts` | Estrellas de cada año, colección, deseos, pulsera, cartas y estadísticas en Canvas 2D |
| `cinema.ts` | Líneas de tiempo GSAP, sonido opcional, sincronización de la voz y carta |
| `../utils/runtime.ts` | Manifiestos de recursos, rutas relativas a la base y gestos |
| `../utils/ui.ts` | Iconos Lucide, escape HTML, botones y almacenamiento local |

El navegador dibuja el mapa vectorial antes de cargar Three.js. En modo 3D añade una esfera, material GLSL, partículas y paralaje. El renderizador se pausa cuando se oculta la pestaña o se abre una escena. Libera geometrías, texturas, materiales y listeners al cambiar de modo o abandonar la página. Una pérdida de contexto devuelve el control al mapa 2D. En pantallas estrechas o con pocos núcleos limita la resolución y reduce la cantidad de partículas. Con movimiento reducido, la carga inicial evita WebGL. El museo monta la imagen actual y sus vecinas, con miniaturas diferidas para el mosaico. Las páginas de texto siguen disponibles sin fotografías.

La introducción y la despedida usan segundos relativos. La despedida admite avance manual, reproducción temporizada y sincronización por `currentTime` cuando existe una voz aprobada. La mezcla intenta bajar el volumen de la música al 16 % del valor elegido y restaurarlo al salir. En algunos navegadores móviles el volumen está bajo control del sistema. La música requiere una interacción expresa.

## Datos y publicación

El Observatorio usa la fecha del primer saludo de `src/data/story.ts` y las cifras de `src/data/stats.json`. El número de estrellas procede de la racha validada de 993 días. Cada frase se cuenta por remitente, con las palabras completas y sin distinguir mayúsculas. Si aparece varias veces en un mensaje, se contabilizan todas las apariciones y un solo mensaje. Las variantes con letras alargadas quedan fuera del conteo. El sitio solo recibe los totales.

Las cartas de **De Danna para Tovi** están en `reflections` dentro de `src/data/story.ts`. Cada pregunta abre o cierra su respuesta. La primera carta aparece abierta al entrar. En `answer`, dos saltos de línea separan párrafos. Si está vacío, se muestran dos líneas en blanco. El campo opcional `photo` identifica un recuerdo por su ID en el manifiesto. Si falta la foto, se puede leer la carta completa. La página no recoge respuestas.

Los deseos, el modo de visualización y los identificadores de recuerdos se guardan en `localStorage` bajo las claves `universo.wishes`, `universo.mode` y `universo.stars`. Los deseos se muestran como texto escapado. El botón de exportación genera un archivo JSON local con una URL temporal.

El importador recorre las carpetas en orden estable. Sharp orienta, limita el lado mayor a 1920 px y crea WebP y miniaturas de hasta 480 px sin conservar los metadatos. Compara el contenido optimizado para detectar duplicados de imagen. La deduplicación no intenta identificar fotos visualmente similares. Para audio y video usa FFprobe y FFmpeg locales, quita metadatos, capítulos, subtítulos y datos auxiliares, conserva el primer flujo necesario y convierte a MP3 o MP4 H.264 con audio AAC opcional. Genera una miniatura WebP de cada video. Informa si un archivo audiovisual optimizado supera 95 MiB.

`scripts/review.mjs` genera una página local a partir del informe y del catálogo de capítulos. Al aprobar, `scripts/approve.mjs` resuelve los identificadores contra el informe, valida las asociaciones y prepara una carpeta temporal que sustituye a `public/media` tras la verificación. El proceso no publica ni modifica los originales. La lista pública usa `id`, `type`, `src`, `thumb`, `width`, `height`, `chapter`, `event`, `date`, `description`, `category`, `order` y `final` según corresponda. Sin asignación no se considera confirmada ninguna fecha.

La compilación comprueba los medios públicos con `scripts/validate.mjs` y no invoca el importador. `deployment.mjs` define el origen y el prefijo comunes para Astro y Playwright. `astro.config.mjs` reserva `/_local/` para las copias optimizadas de imagen, audio y video y el editor privado desde loopback. Los originales de las carpetas personales, el AAC y los informes privados se excluyen del servidor de desarrollo. La configuración del borrador se aplica en memoria en modo de desarrollo. Los archivos privados no forman parte de los artefactos de GitHub Pages. El acceso público no tiene autenticación. La etiqueta de exclusión de indexación es una indicación a buscadores.

## Verificación reproducible

Ejecuta `npm run check` y `npm test`. El segundo comando compila con la base actual, prueba la importación en una carpeta temporal independiente y arranca el desarrollo y la vista previa para Playwright. Las pruebas multimedia utilizan imagen de color, video y silencio generados localmente. Algunos casos locales usan las copias privadas para comprobar la carga y descargar una selección temporal sin aplicarla. Las pruebas de accesibilidad de axe cubren la portada, el observatorio y Horizonte.

Para una comprobación adicional de móvil en modo 2D instala los motores con `npx playwright install firefox webkit` y, después de compilar, usa `node tests/compatibility.mjs`. Para regenerar los avisos de las dependencias distribuidas, ejecuta `node scripts/licenses.mjs`.
