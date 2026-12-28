import { gsap } from 'gsap'
import { chapters, allStars } from '../data/story'
import { art } from '../config/site'
import { announce, content, dialog, touch, url, visuals, type Media } from '../utils/runtime'
import { btn, esc, get, icon, reduced } from '../utils/ui'
const date = (m: Media) =>
  m.date ||
  allStars.find((s) => s.id === m.event)?.date ||
  chapters.find((c) => c.id === m.chapter)?.year ||
  'Sin fecha registrada'
export const caption = (m: Media) =>
  m.description || allStars.find((s) => s.id === m.event)?.name || m.category || 'Un recuerdo nuestro'
export const picture = (m: Media, small = false) =>
  `<img ${small ? 'loading="lazy"' : ''} decoding="async" src="${url(m, small)}" alt="${esc(caption(m))}"/>`
function illustration(index: number) {
  return `<div class="souvenir" aria-hidden="true"><img src="${art(['tovi', 'sol', 'cielo'][index % 3])}" alt=""></div>`
}
export function gallery(selected = '', filter = '') {
  const main = content()
  let list = visuals(),
    index = Math.max(
      0,
      list.findIndex((m) => m.id === selected),
    ),
    slide = 0,
    grid = false,
    zoom = false
  let category = '',
    chapter = filter
  const options = (a: string[]) =>
    Array.from(new Set(a.filter(Boolean)))
      .map((v) => `<option value="${esc(v)}">${esc(v)}</option>`)
      .join('')
  main.innerHTML = `<div class="bar filters">
  ${
    visuals().some((m) => m.chapter)
      ? '<select id="year" aria-label="Año"><option value="">Todos los años</option>' +
        chapters
          .filter((c) => visuals().some((m) => m.chapter === c.id))
          .map((c) => `<option value="${c.id}" ${c.id === chapter ? 'selected' : ''}>${c.year}</option>`)
          .join('') +
        '</select>'
      : ''
  }
  ${visuals().some((m) => m.category) ? '<select id="cat" aria-label="Categoría"><option value="">Todas las categorías</option>' + options(visuals().map((m) => m.category || '')) + '</select>' : ''}
  <button class="pill" id="grid">${icon('Images')} Mosaico</button><button class="pill" id="slide">${icon('Play', 16)} Presentación</button>
  <button class="pill" data-go="album">${icon('BookOpen')} Álbum</button>
 </div><div id="exhibit"></div>`
  const root = get('#exhibit'),
    show = get('#slide'),
    mosaic = get('#grid')
  function stop() {
    clearInterval(slide)
    slide = 0
    show.innerHTML = icon('Play', 16) + ' Presentación'
  }
  function move(dir: number) {
    if (grid || !list.length) return
    index = (index + dir + list.length) % list.length
    zoom = false
    display(dir)
  }
  function display(direction = 0) {
    const m = list[index]
    mosaic.innerHTML = grid ? icon('Orbit') + ' Órbita' : icon('Images') + ' Mosaico'
    if (!m) {
      root.innerHTML = '<p>No hay recuerdos con esta combinación.</p>'
      stop()
      return
    }
    const thumb = (item: Media, i: number, side = '') =>
      `<button class="photo ${side}" data-index="${i}" aria-label="Ver recuerdo ${i + 1}">${picture(item, true)}${item.type === 'video' ? icon('Film') : ''}</button>`
    if (grid) {
      root.innerHTML = '<div class="collage">' + list.map((item, i) => thumb(item, i)).join('') + '</div>'
      return
    }
    const left = (index + list.length - 1) % list.length,
      right = (index + 1) % list.length
    root.innerHTML = `<div class="carousel ${zoom ? 'zoom' : ''}">
   ${list.length > 1 ? thumb(list[left], left, 'left') : ''}
   ${
     m.type === 'video'
       ? `<video controls playsinline preload="metadata" poster="${url(m, true)}" src="${url(m)}" aria-label="${esc(caption(m))}"></video>`
       : `<button class="photo front" aria-label="${zoom ? 'Reducir fotografía' : 'Ampliar fotografía'}" data-zoom>${picture(m)}${icon(zoom ? 'Minus' : 'ZoomIn')}</button>`
   }
   ${list.length > 2 ? thumb(list[right], right, 'right') : ''}
  </div>
  <div class="bar center">${btn('ChevronLeft', 'Anterior', 'id="prev"')}<span>${index + 1} / ${list.length}</span>${btn('ChevronRight', 'Siguiente', 'id="next"')}</div>
  <p class="caption">${esc(caption(m))} · ${esc(date(m))}</p>
  ${m.chapter ? `<button class="plain" data-go="${m.chapter}/${m.event || ''}">Volver a ${chapters.find((c) => c.id === m.chapter)?.name} ${icon('ArrowRight')}</button>` : ''}`
    const video = get<HTMLVideoElement>('video', root)
    if (video) video.onplay = stop
    if (!reduced()) {
      // Approach the central frame from the side of the previous orbital slot.
      const sign = direction === 0 ? 0 : Math.sign(direction)
      gsap.from(root.querySelectorAll('.front,video'), {
        opacity: 0.65,
        xPercent: sign * 47,
        rotationY: -sign * 48,
        z: -160,
        duration: 0.66,
        ease: 'power3.out',
      })
      if (sign)
        gsap.from(root.querySelectorAll(sign > 0 ? '.left' : '.right'), {
          opacity: 0.95,
          xPercent: sign * 77,
          z: 80,
          rotationY: 0,
          duration: 0.61,
          ease: 'power3.out',
        })
    }
    announce('Recuerdo ' + (index + 1) + ' de ' + list.length + '. ' + caption(m))
  }
  root.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (!b || b.dataset.go) return
    stop()
    if (b.hasAttribute('data-zoom')) {
      zoom = !zoom
      display()
      get('.front').focus({ preventScroll: true })
      get('.carousel').scrollIntoView({ block: 'center' })
    }
    if (b.dataset.index !== undefined) {
      const direction = grid ? 0 : b.classList.contains('left') ? -1 : 1
      index = Number(b.dataset.index)
      grid = false
      zoom = false
      display(direction)
      get('.front,video', root)?.focus({ preventScroll: true })
    }
    if (b.id === 'prev' || b.id === 'next') {
      move(b.id === 'prev' ? -1 : 1)
      get('#' + b.id).focus({ preventScroll: true })
    }
  }
  function filterList() {
    category = get<HTMLSelectElement>('#cat')?.value || ''
    chapter = get<HTMLSelectElement>('#year')?.value || ''
    list = visuals().filter(
      (m) => (!chapter || chapter === m.chapter) && (!category || category === m.category),
    )
    index = 0
    zoom = false
    stop()
    display()
  }
  main.onchange = filterList
  if (filter) filterList()
  mosaic.onclick = () => {
    grid = !grid
    stop()
    display()
  }
  show.onclick = () => {
    if (slide) {
      stop()
      return
    }
    if (!list.length) return
    grid = false
    zoom = false
    display()
    show.innerHTML = icon('Pause') + ' Pausar'
    slide = window.setInterval(() => move(1), 5500)
  }
  touch(root, (d) => {
    stop()
    move(d)
  })
  main.onkeydown = (e) => {
    if ((e.target as Element).matches('video,select') || grid || !list.length) return
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      stop()
      move(e.key === 'ArrowLeft' ? -1 : 1)
      get('#next').focus({ preventScroll: true })
    }
  }
  display()
  return stop
}
export function emptyMuseum() {
  content().innerHTML = `<div class="empty"><img src="${art('tovi')}" alt=""><p>Las fotos se guardan en privado por ahora. Dejé nuestras historias en las páginas del álbum.</p><button data-go="album" class="primary">Abrir el álbum ${icon('BookOpen')}</button></div>`
}
export function album() {
  const pictures = visuals().filter((m) => m.type === 'photo')
  const pages = pictures.some((m) => m.album) ? pictures.filter((m) => m.album) : pictures
  const fallback = allStars.filter((s) =>
    ['guias', 'tepeyac', 'graduacion', 'album', 'helado'].includes(s.id),
  )
  const length = pages.length || fallback.length
  const main = content()
  let index = 0,
    reading = false
  const page = (i: number) => {
    const m = pages[i]
    const s = m ? allStars.find((s) => s.id === m.event) : fallback[i]
    const year = m ? date(m) : s?.date || chapters.find((c) => c.stars.includes(s!))?.year
    return `<article class="book">
   ${m ? `<button class="print" data-go="museum/${m.id}">${picture(m, reading)}</button>` : illustration(i)}
   <div><small>${esc(year)}</small><h3>${esc(m ? caption(m) : s?.name)}</h3>
    <p>${esc(s?.text || 'Un pedacito de nuestra historia que quise guardar en estas páginas, Dannita.')}</p>
    <span>${i + 1} / ${length}</span></div></article>`
  }
  function show(d = 0) {
    main.innerHTML = `<p class="caption">Inspirado en el álbum que te regalé en diciembre de 2025.</p>
   <div id="pages">${reading ? Array.from({ length }, (_, i) => page(i)).join('') : page(index)}</div>
   <div class="bar center">${reading ? '' : btn('ChevronLeft', 'Página anterior', 'id="prev"')}
<button id="reading" class="pill">${icon('BookOpen')}${reading ? 'Volver al libro' : 'Lectura continua'}</button>${reading ? '' : btn('ChevronRight', 'Página siguiente', 'id="next"')}</div>`
    if (!reading && d && !reduced())
      gsap.from('.book', {
        transformPerspective: 1300,
        rotationY: d * 65,
        transformOrigin: d === 1 ? 'left' : 'right',
        duration: 0.58,
        ease: 'power2.out',
        opacity: 0.25,
      })
  }
  function move(d: number) {
    if (reading) return
    index = (index + d + length) % length
    show(d)
    get(d > 0 ? '#next' : '#prev').focus({ preventScroll: true })
    announce('Página ' + (index + 1))
  }
  main.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (!b) return
    if (b.id === 'reading') {
      reading = !reading
      show()
      dialog.scrollTop = 0
      get('h2').focus({ preventScroll: true })
    }
    if (b.id === 'prev' || b.id === 'next') move(b.id === 'prev' ? -1 : 1)
  }
  main.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) move(e.key === 'ArrowLeft' ? -1 : 1)
  }
  touch(main, move)
  show()
}
