# Personalización y revisión

## 1. Prepara los originales

El importador busca en la raíz del proyecto abierto, donde se encuentra `FOTOS`. Puedes elegir otra carpeta con `npm run import:media -- "D:\Mi carpeta"` o con la variable `UNIVERSO_SOURCE`. Se recorren las subcarpetas sin seguir enlaces simbólicos.

Para revisar solo fotos puedes pasar la carpeta `FOTOS` directamente. El importador conserva el orden de las fotos publicadas y coloca las nuevas al final según la hora de creación del archivo. Si hay varias copias idénticas, usa la hora más antigua. El editor permite corregir el orden antes de publicar. Las horas de los archivos nunca se usan como pies de foto.

```powershell
npm.cmd run import:media -- "$HOME\Desktop\UNIVERSO DANNA\FOTOS"
```

| Subcarpeta | Contenido |
| --- | --- |
| FOTOS | JPEG, PNG, WebP, AVIF, TIFF, GIF y HEIF/HEIC si el códec instalado lo admite |
| VIDEOS | MP4, M4V, MOV, MKV, AVI o WebM |
| MUSICA | Solo pistas locales con permiso de uso y publicación |
| VOZ | La grabación de la carta de Sebastián |
| RECUERDOS | Fotos o videos adicionales, incluidas imágenes del álbum físico |

Se reconocen MP3, AAC, M4A, Opus, OGG, FLAC, WAV y WebM para sonido. Una extensión reconocida no garantiza que el archivo esté sano o que el equipo pueda decodificarlo. Las imágenes animadas se importan como fotograma fijo. El audio situado en la raíz del proyecto se detecta como música para la reproducción local. Evita colocar chats, documentos y material sin permiso en estas carpetas.

## 2. Ensaya las asignaciones en privado

Con `npm run dev` activo, abre [el editor de borradores](http://127.0.0.1:4321/Nuestro-Universo/_local/revision.html). Escribe los pies de foto y selecciona las fotos de la carta y la de graduación si la identificas. Pulsa **Guardar borrador y ver el universo**. Las asignaciones quedan en `universo.borrador` en ese navegador y origen. La selección no modifica los originales ni el manifiesto de distribución. Puedes volver a editar esas asignaciones todas las veces que quieras.

## 3. Prepara una selección para publicar solo cuando decidas autorizarla

La selección pública se prepara por separado. El borrador del navegador no concede permisos. En este paso confirma también las asignaciones que quieras conservar en la versión pública.

1. Ejecuta `npm run import:media`. No modifica los originales. Lee `.local/report.json` para ver ausencias, errores, duplicados, nombres no aptos para URL, tamaño y orientación. Los nombres de archivo quedan dentro del informe y la página privada.
2. Abre `.local/revision.html` en el navegador. Se puede regenerar con `npm run review`. Incluye también los videos y audios disponibles para revisión. La selección previa se recupera del manifiesto público al regenerar esta página.
3. Marca las copias que se puedan hacer públicas. Verifica rostros, ubicaciones visibles, voces y derechos. Usa la descripción como pie y alternativa textual. Selecciona la constelación o el recuerdo confirmado. La fecha es texto libre. Si solo existe una estimación, escribe por ejemplo «Aprox. 2025». Si la desconoces, deja el campo vacío. No se infieren fechas por el nombre del archivo, su EXIF o su apariencia.
4. Para la graduación elige el recuerdo **Mi graduación** en la foto identificada. Se asignará a Infinito. Puedes marcar fotos para la carta final y establecer su orden con números. Comprueba los números en el [mosaico local](http://127.0.0.1:4321/Nuestro-Universo/#mosaico).
5. Descarga la selección como `revision.json`. **El archivo representa la selección completa**. Para reemplazar las copias publicables ejecuta

```powershell
npm run approve:media -- "$HOME\Downloads\revision.json"
npm run check
npm run build
npm run preview
```

La aprobación solo modifica archivos locales. La selección anterior se conserva como respaldo privado en `.local/backup-*`. Se rechazan selecciones vacías, duplicadas, inconsistentes o con varias grabaciones de voz. Para volver al modo sin medios, aparta las copias de `public/media` en una carpeta privada y deja solo `manifest.json` con `[]`. Si alguna vez publicas, recuerda que retirar una foto de la versión actual no elimina las copias previas ni el historial de Git.

## 4. Ajusta los textos

| Archivo | Personalización |
| --- | --- |
| `src/config/site.ts` | Nombres, título, zona horaria, fecha del regalo y calidad |
| `src/config/cinema.ts` | Introducción, transcripción editable, duración y marcas `at` en segundos |
| `src/data/story.ts` | Capítulos, recuerdos, apodos, cartas, charms y biblioteca |
| `src/data/stats.json` | Estadísticas agregadas y corte temporal |
| `src/components/SkyMap.astro` | Trazados y ubicación de las constelaciones históricas |
| `src/styles/main.css` y `src/styles/scenes.css` | Paleta, tipografías, escenario y adaptaciones |

La carta es un borrador personalizable. Cuando tengas la voz, ajusta cada inicio en segundos con respecto a la grabación, empezando por cero y en orden creciente. Marca «Carta final» solo en las imágenes que quieras que acompañen esa lectura. Se distribuyen en el orden indicado entre las frases. Sin imágenes seleccionadas se emplean el viajero, el cielo y el sol.

Para agregar una estrella, añade a `stars` en el capítulo correspondiente un objeto con `id` único y estable, `name` y `text`. Puedes añadir `date` y `quote`. El menú de recuerdos, la colección y la revisión se actualizan desde estos datos. Vuelve a generar la revisión. Cambiar un identificador requiere revisar las asignaciones existentes.

## 5. Datos en el navegador

Los deseos y el progreso están vinculados al navegador y al origen del sitio. Borrar los datos del navegador o usar navegación privada puede hacer que se pierdan. El botón de descarga conserva una copia JSON de los deseos. Reiniciar la colección solo borra las estrellas. Nada de esto se envía al autor.
