# Nuestro universo, Solecito

Un regalo de Sebastián para Danna, pensado para la medianoche del 1 de enero de 2027 en Ciudad de México. La experiencia es estática. La fecha es una dedicatoria y el recorrido está abierto en cualquier momento.

## Abrir el regalo local

El directorio de trabajo es `$HOME\Desktop\UNIVERSO DANNA`. En esta máquina se instalaron las dependencias y se optimizaron los medios. Para iniciar el sitio desde PowerShell basta con ejecutar

```powershell
Set-Location -LiteralPath "$HOME\Desktop\UNIVERSO DANNA"
npm.cmd run dev
```

[Ver la aplicación](http://127.0.0.1:4321/Nuestro-Universo/) · [Editar las asignaciones privadas](http://127.0.0.1:4321/Nuestro-Universo/_local/revision.html)

## Instalar desde cero

Usa Node.js 24.14 o posterior de la rama 24 y npm. En PowerShell se puede escribir `npm.cmd` si la política de ejecución bloquea `npm.ps1`.

```powershell
npm ci
npx playwright install chromium --only-shell
npm run import:media
npm run dev
```

Abre [la vista de desarrollo](http://127.0.0.1:4321/Nuestro-Universo/). Toca el sol para leer la carta o al viajero para ver tu colección. **Explorar** abre todas las regiones. Puedes saltar la introducción, pausarla, repetirla o avanzar por la barra de tiempo. El menú convencional también está disponible en móvil. Tab y Enter recorren los botones. Escape vuelve al cielo. Con el mapa enfocado usa las flechas para moverlo, las teclas + y − para el zoom e Inicio para centrarlo.

## Qué incluye

- Una introducción opcional de 104 segundos, cuatro constelaciones históricas y Horizonte 2027. La portada da acceso directo a los ocho destinos del mapa.
- Recuerdos con galería orbital, [mosaico numerado](https://sebastmc.github.io/Nuestro-Universo/#mosaico), filtros y presentación.
- Armonía, pulsera, biblioteca, observatorio de 993 estrellas, siete cartas y colección local.
- El Observatorio cuenta los días desde el primer mensaje guardado, el 18 de diciembre de 2023. El contador cambia a medianoche en Ciudad de México. Toca la fecha para volver al saludo en Génesis.
- [En el Observatorio](https://sebastmc.github.io/Nuestro-Universo/#observatorio) puedes ver cuántas veces escribió cada persona «te amo» y «te amito» y en cuántos mensajes. En [De Danna para Tovi](https://sebastmc.github.io/Nuestro-Universo/#para-tovi) puedes tocar cada pregunta para leer la respuesta de Danna en forma de carta.
- Despedida con lectura manual, secuencia temporizada y voz opcional. Horizonte reúne los deseos para 2027 y permite guardar, editar, eliminar y exportar deseos personales.
- Modo WebGL con calidad adaptativa y alternativa completa en 2D. Las imágenes, tipografías y módulos de la aplicación se sirven desde el mismo sitio.

## Privacidad y medios

**Desarrollo** combina las copias aprobadas con fotos, videos y audio optimizados en la carpeta privada. Solo funciona desde la propia computadora. No compartas el servidor de desarrollo. **Producción** usa exclusivamente los recursos seleccionados en `public/media`. El manifiesto incluye 24 fotos WebP con sus miniaturas para Recuerdos. Los originales, las rutas de origen y los informes privados quedan fuera de Git y de la compilación.

Abre `.local/revision.html` después de la importación para preparar la selección. Puedes ver todos los pasos en la [guía de personalización](docs/personalizacion.md). En desarrollo, Armonía permite reproducir manualmente las pistas locales. La carta usa una grabación local si se reconoce una única pista de voz. La versión para Pages solo incorpora los archivos que se autoricen para publicación. No hay descarga de canciones, análisis de chats ni conexiones a servicios de seguimiento.

## Validar y compilar

```powershell
npm run check
npm run build
npm run preview
npm test
```

Detén la vista previa cuando termines. `npm test` reconstruye el sitio, comprueba el importador con archivos sintéticos y arranca dos servidores de prueba temporales en 4392 y 4393 para Playwright. Los casos que requieren fotos privadas se omiten si no existen. El servidor de vista previa de Astro muestra exactamente la versión de distribución.

## GitHub Pages

El flujo [pages.yml](.github/workflows/pages.yml) solo se ejecuta desde **Actions → Publicar Nuestro universo → Run workflow**. Para un futuro despliegue el repositorio debe usar **Settings → Pages → GitHub Actions**. Se instala con `npm ci`, se valida, se compila, se prueba y se entrega únicamente `dist`. No hay activación por push ni por fecha. Revisa la selección y el contenido antes de compartir el repositorio o activar el flujo. Tanto los archivos como los textos del sitio publicado pueden ser consultados y descargados por terceros.

La ruta en Actions se deduce del nombre del repositorio. El campo opcional de ejecución acepta otro prefijo o `/` para un dominio raíz. Para repetir la verificación de producción de forma explícita en PowerShell ejecuta

```powershell
$env:BASE_PATH = '/Nuestro-Universo'
$env:SITE_URL = 'https://sebastmc.github.io'
npm test
npm run preview
```

La configuración predeterminada de `deployment.mjs` coincide con el destino `https://sebastmc.github.io/Nuestro-Universo/` tanto en desarrollo como al compilar. El repositorio de destino es `https://github.com/SebasTMC/Nuestro-Universo.git`. Más detalles en la [documentación técnica](docs/arquitectura.md), la [guía de arte](docs/arte.md) y los [avisos de licencias](public/licencias.txt).
