# Informe de entrega · Nuestro universo, Solecito

Verificación local del 28 de diciembre de 2026 en Windows con Node.js 24.14.0, npm 11.9.0 y Git 2.55.0.

## Estado

El proyecto de `Desktop\UNIVERSO DANNA` está implementado y compilado. El repositorio Git independiente apunta a `https://github.com/SebasTMC/Nuestro-Universo.git`. El directorio `dist` se compiló para `https://sebastmc.github.io/Nuestro-Universo/`, con salida estática y la misma base en desarrollo y vista previa. El flujo manual de Pages compila con el nombre del repositorio o la ruta especificada. No se ejecutó el flujo remoto, no hubo push y no se publicó el regalo.

## Qué se entregó

| Zona | Archivos principales | Resultado |
| --- | --- | --- |
| Portada | `src/pages/index.astro`, `src/layouts/Universe.astro`, `src/components/SkyMap.astro` | Mapa interactivo, nombre de cada año, accesos al viajero, las cartas y la música |
| Universo | `src/scenes/map.ts`, `src/scenes/renderer.ts`, `src/styles/`, `public/art/` | Sol con shader y partículas WebGL, constelaciones SVG, controles de cámara, gestos y alternativa 2D |
| Narración | `src/config/`, `src/data/story.ts`, `src/scenes/cinema.ts` | Introducción de 104 s, apodos, recuerdos, siete cartas, transcripción editable y secuencia final con voz opcional |
| Colección y deseos | `src/scenes/personal.ts`, `src/data/stats.json`, `src/utils/` | 27 estrellas entre recuerdos y deseos, biblioteca, charms, 993 puntos en Canvas, edición y exportación local |
| Museo y libro | `src/scenes/memories.ts` | Carrusel con perspectiva, mosaico, zoom, presentación, filtros cuando hay datos, video, paso de página y lectura continua |
| Medios | `scripts/`, `public/media/manifest.json`, `.gitignore` | Importación local, registro de incidencias, vista de revisión, aprobación explícita y verificación de copias |
| Entrega | `tests/`, `playwright.config.ts`, `astro.config.mjs`, `.github/workflows/pages.yml`, `README.md`, `docs/` | Pruebas reproducibles, guía de personalización y despliegue manual |

## Medios del equipo

- 16 JPG procesados, 16 WebP principales y 16 miniaturas. Cero duplicados y cero errores de lectura. Se corrigió una orientación en una copia y se normalizaron dos nombres de archivo entre las fotos y el audio. Las huellas SHA-256 de los 17 originales antes y después coinciden. Se verificó con Git la exclusión de los 17 archivos.
- Se preparó una copia MP3 de la pista AAC de la raíz para Armonía. Se comprobó que solo se solicita al reproducirla y que la música baja al abrir la carta y recupera su volumen al salir. No hay grabación de voz ni videos personales.
- El directorio de medios privados del editor ocupa unos 5.93 MB. Se comprobó la decodificación en Chromium de las 16 imágenes y de las 16 miniaturas. No se asignaron fechas o eventos por deducción.
- No hay ninguna foto autorizada para la distribución inicial. El manifiesto público es una lista vacía. Puedes probar asignaciones en [el editor de borradores](http://127.0.0.1:4321/Nuestro-Universo/_local/revision.html) sin incorporarlas a la distribución. La revisión para aprobación y el informe detallado están en `.local/revision.html` y `.local/report.json`. Sigue la [guía de personalización](personalizacion.md) para identificar la graduación, elegir fotos del álbum y la carta y aplicar una selección.

## Comprobaciones ejecutadas

| Comprobación | Resultado |
| --- | --- |
| `npm ci --no-fund` | Instalación limpia de 299 paquetes en el directorio final de Windows |
| `npm run import:media` | 17 recursos válidos, sin errores |
| `npm run check` | 28 archivos revisados por Astro, sin errores, avisos ni sugerencias. Estadísticas, escenas y manifiesto válidos |
| `npm run build` | Generación estática correcta y URL canónica verificada bajo el prefijo de proyecto |
| `npm test` con base de proyecto | 3 de 3 pruebas Node y 15 de 15 pruebas Playwright en Chromium |
| `node tests/compatibility.mjs` | Recorrido 2D móvil correcto en Firefox 162.0.1 y WebKit 27.2 |
| `npm audit` | Cero vulnerabilidades notificadas en el momento de la prueba |
| Inspección de distribución | 21 archivos y 1,349,272 bytes. Sin rutas originales, informes privados, música ni identificadores de las fotos. Solo el manifiesto vacío en `dist/media` |

Se probaron el modo WebGL, la pérdida de contexto, la ausencia de WebGL, la reducción de movimiento, la navegación por teclado, gestos simulados, anchos desde 320 px, recuperación ante una miniatura rota, introducción, carta, colección y deseos. Se verificó la transición al finalizar la introducción avanzando la línea de tiempo. Las pruebas de importación incluyeron carpetas vacías, imágenes repetidas y dañadas, orientación, metadatos, selección y aprobación en un directorio temporal aislado.

En el ensayo de subruta, el navegador registró 713,591 bytes de recursos decodificados en 2D sin cargar los módulos de Three.js. Las verificaciones automáticas de axe en la portada, el observatorio y Horizonte no detectaron infracciones en las reglas evaluadas.

## Alcance y límites

Las comprobaciones fueron locales con navegadores de escritorio y pantallas móviles emuladas. No se midió la velocidad en un teléfono físico ni se hizo una auditoría manual completa con lector de pantalla. La prueba WebGL permite renderizado por software. Se probó la reproducción de la pista local en un navegador silenciado. Video y sincronización de voz se probaron con medios sintéticos. Las pruebas de asignación de graduación se limitaron a selecciones de prueba desechables. Falta ajustar las marcas a una grabación real si se decide incorporarla. El libro se inspira en el álbum de diciembre de 2025. La carta escrita puede personalizarse antes de la entrega. La fecha no bloquea el acceso.
