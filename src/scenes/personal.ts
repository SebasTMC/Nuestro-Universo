import {
  allStars,
  chapters,
  firstHello,
  hiddenLetter,
  library,
  reflections,
  refugio,
  treasures,
  type Chapter,
} from '../data/story'
import stats from '../data/stats.json'
import { art, identity } from '../config/site'
import { get, read, save, esc, icon, btn, type Icon } from '../utils/ui'
import { picture } from './memories'
import { announce, content, ready, visuals } from '../utils/runtime'
import { gsap } from 'gsap'
import { reduced } from '../utils/ui'

function storedList(key: string) {
  const values = read<unknown>(key, [])
  return Array.isArray(values) ? values.filter((value): value is string => typeof value === 'string') : []
}
const found = new Set(storedList('stars').filter((id) => allStars.some((s) => s.id === id)))
export function count() {
  get('#count').textContent = String(found.size)
}
export function chapter(c: Chapter, selected: string) {
  const main = content()
  const list = visuals().filter((m) => m.chapter === c.id)
  main.innerHTML = `<p class="caption">${c.subtitle}</p><div class="chapter">
   <div class="starlist">${c.stars.map((s) => `<button data-star="${s.id}"><span aria-hidden="true">✦</span>${s.name}</button>`).join('')}</div>
   <article class="memory" aria-live="polite"></article>
 </div>${list.length ? `<button class="pill" data-go="museum//${c.id}">${icon('Images')} Ver fotos y videos de ${c.year}</button>` : ''}
 ${c.id === 'horizonte' ? '<section id="wishes"></section>' : ''}`
  const story = get('.memory')
  function select(id: string) {
    const s = c.stars.find((s) => s.id === id) || c.stars[0]
    const images = list.filter((m) => m.event === s.id)
    const nickname = ['tovi', 'solecito'].includes(s.id)
    found.add(s.id)
    save('stars', [...found])
    count()
    for (const button of main.querySelectorAll<HTMLButtonElement>('[data-star]')) {
      button.ariaPressed = String(button.dataset.star === s.id)
      button.classList.toggle('found', found.has(button.dataset.star!))
      button.onclick = () => select(button.dataset.star!)
    }
    story.innerHTML = `${nickname ? `<div class="duo"><img src="${art('tovi')}" alt="Tovi"><i>✧ · ✧</i><img src="${art('sol')}" alt="Solecito"></div>` : ''}
   ${s.date ? `<div class="eyebrow">${s.date}</div>` : ''}<h3>${s.name}</h3>
   ${s.quote ? `<blockquote>“${s.quote}”</blockquote>` : ''}
   ${images.length ? `<div class="eventphotos">${images.map((m) => `<button data-go="museum/${m.id}">${picture(m, true)}</button>`).join('')}</div>` : ''}
   <p>${s.text}</p>
   ${s.id === 'album' ? '<button class="plain" data-go="museum">Ver Recuerdos →</button>' : s.id === 'conciertos' ? '<button data-go="music" class="plain">Visitar Armonía →</button>' : s.id === 'regalos' ? '<button class="plain" data-go="treasures">Ver la pulsera →</button>' : ''}`
    if (!reduced()) {
      gsap.from(story, { opacity: 0.35, y: 8, duration: 0.43 })
      if (nickname) gsap.from('.duo img', { scale: 0.4, stagger: 0.25, duration: 1.2, ease: 'power2.out' })
    }
  }
  select(selected)
  if (c.id === 'horizonte') wishes()
}
export function collection() {
  const main = content()
  main.innerHTML = `<img class="tiny" src="${art('tovi')}" alt=""><p>${found.size} de ${allStars.length} estrellas. Cada recuerdo que abres deja aquí un fragmento de la historia.</p>
 <div class="fragments">${chapters.map((c) => `<div style="--tint:${c.color}"><h3>${c.name}</h3>${c.stars.map((s) => `<button title="${s.name}" aria-label="${s.name}, ${found.has(s.id) ? 'descubierta' : 'por descubrir'}" class="${found.has(s.id) ? 'found' : ''}" data-go="${c.id}/${s.id}">${icon('Star', 23)}</button>`).join('')}</div>`).join('')}</div>
 <button id="reset" class="pill">${icon('RotateCcw')} Reiniciar recorrido</button>`
  get('#reset').onclick = () => {
    get('#reset').outerHTML =
      '<p>¿Borrar solo las estrellas descubiertas? Tus deseos se conservan.</p><div class="bar center"><button class="pill" id="cancel">Cancelar</button><button class="pill" id="clear">Borrar estrellas</button></div>'
    get('#cancel').focus()
    get('#cancel').onclick = collection
    get('#clear').onclick = () => {
      found.clear()
      save('stars', [])
      count()
      collection()
      announce('Colección reiniciada')
    }
  }
}
function wishes() {
  const items = storedList('wishes')
  let editing = -1
  const section = get('#wishes')
  section.innerHTML = `<h3>Tus deseos, Dannita</h3><p>Solo se guardan en este navegador. Nadie los recibe.</p>
  <form><label for="wish">Un deseo para 2027</label><textarea required maxlength="1200" id="wish" rows="3"></textarea>
  <div class="bar"><button class="primary">Guardar deseo</button><button type="button" class="plain" id="cancel" hidden>Cancelar</button></div></form>
  <div id="saved"></div><button id="export" class="pill">${icon('Download')} Descargar mis deseos</button>`
  const input = get<HTMLTextAreaElement>('#wish'),
    saved = get('#saved')
  function reset() {
    input.value = ''
    editing = -1
    get('#cancel').hidden = true
  }
  get('#cancel').onclick = reset
  function render() {
    saved.innerHTML = items
      .map(
        (w, i) =>
          `<div><p>${esc(w)}</p>${btn('Pencil', 'Editar deseo ' + (i + 1), 'data-edit="' + i + '"')}${btn('Trash2', 'Eliminar deseo ' + (i + 1), 'data-remove="' + i + '"')}</div>`,
      )
      .join('')
    get('#export').hidden = !items.length
  }
  function update() {
    const ok = save('wishes', items)
    render()
    reset()
    announce(ok ? 'Deseos actualizados' : 'No se pudo guardar. Descarga tus deseos antes de salir.')
  }
  get<HTMLFormElement>('form', section).onsubmit = (e) => {
    e.preventDefault()
    const value = input.value.trim()
    if (!value) {
      input.focus()
      return
    }
    if (editing < 0) items.push(value)
    else items[editing] = value
    update()
  }
  saved.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (!b) return
    if (b.dataset.edit) {
      editing = Number(b.dataset.edit)
      input.value = items[editing]
      get('#cancel').hidden = false
      input.focus()
    }
    if (b.dataset.remove) {
      items.splice(Number(b.dataset.remove), 1)
      update()
      input.focus()
    }
  }
  get('#export').onclick = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }))
    link.download = 'mis-deseos-2027.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 3000)
  }
  render()
}
const seal = `<span class="wax" aria-hidden="true">${esc(identity.traveler[0])}<i>&amp;</i>${esc(identity.sun[0])}</span>`
export function secret() {
  content().innerHTML = `<article class="secret-letter">
    <div class="towers" aria-hidden="true"></div>
    <div class="stationery">
      ${seal}
      <p>${esc(hiddenLetter.text)}</p>
      <em>${esc(hiddenLetter.closing)}<br>— ${esc(identity.traveler)}</em>
    </div>
  </article>
  <button class="plain" data-go="genesis/guias">${icon('Star', 17)} Volver al día de las guías ${icon('ArrowRight', 16)}</button>`
}
export function refuge() {
  const main = content()
  main.innerHTML =
    '<div class="letters">' +
    refugio
      .map(
        ([title, text]) =>
          `<details>
            <summary><span class="envelope" aria-hidden="true">${seal}</span>${esc(title)}</summary>
            <div class="stationery"><p>${esc(text)}</p><em>Con cariño, Tovi</em></div>
          </details>`,
      )
      .join('') +
    '</div>'
}
export function forTovi() {
  const main = content()
  const notes = reflections.map(({ title, question, answer, photo }, i) => {
    const label = `<span class="note-title"><span class="note-number" aria-hidden="true">0${i + 1}</span>${esc(title)}</span>
      <span class="note-question">${esc(question)}</span>`
    if (!answer) return `<li><h3>${label}</h3><div class="blank-lines" aria-hidden="true"></div></li>`
    const paragraphs = answer
      .split('\n\n')
      .map((p) => `<p>${esc(p)}</p>`)
      .join('')
    return `<li>
      <h3><button type="button" aria-expanded="${i === 0}" aria-controls="answer-${i}">
        ${label}${icon('ChevronRight', 22)}
      </button></h3>
      <div class="note-paper" id="answer-${i}" ${i === 0 ? '' : 'hidden'}>
        <div>${paragraphs}</div>
        ${photo ? `<div class="note-photo" data-photo="${esc(photo)}" hidden></div>` : ''}
        <div class="note-signature">${esc(identity.friend)} ${icon('Sun', 23)}</div>
      </div>
    </li>`
  })
  main.innerHTML = `<ol class="reflections">${notes.join('')}</ol>`
  ready.then(() => {
    for (const frame of main.querySelectorAll<HTMLElement>('.note-photo')) {
      const memory = visuals().find((item) => item.id === frame.dataset.photo)
      if (!memory) continue
      frame.innerHTML = picture(memory, true) + icon('Heart', 16)
      get('img', frame).onerror = () => {
        frame.hidden = true
      }
      frame.hidden = false
    }
  })
  for (const button of main.querySelectorAll<HTMLButtonElement>('.reflections button')) {
    const paper = get('#' + button.getAttribute('aria-controls'), main)
    button.onclick = () => {
      paper.hidden = !paper.hidden
      button.ariaExpanded = String(!paper.hidden)
      if (!paper.hidden)
        button.closest('li')?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
    }
  }
}
export function charms(openBook = false) {
  const symbols: Icon[] = ['Sun', 'Ticket', 'BookOpen', 'IceCreamCone', 'Star']
  const main = content()
  main.innerHTML = `<h3>Una pulsera de recuerdos</h3><div class="bracelet">${treasures.map(([name], i) => `<button class="round" data-key="${i}" aria-label="${name}" style="--drop:${[8, 35, 47, 35, 8][i]}px">${icon(symbols[i], 25)}</button>`).join('')}</div>
 <p class="dedication" aria-live="polite"></p>
 <h3>Biblioteca espacial</h3><div class="shelf">${library
   .map(
     ([title, text]) => `
   <details ${openBook ? 'open' : ''}>
    <summary>${icon('BookOpen', 24)}${esc(title)}</summary>
    <div class="spellbook">
      <div class="towers" aria-hidden="true"></div>
      <p>${esc(text)}</p>
      <button data-go="aurora/tepeyac">${icon('Ticket')}Nuestra primera salida al cine ${icon('ChevronRight', 17)}</button>
      <button data-go="infinito/regalos">${icon('Gift')}Los libros y tu pulsera ${icon('ChevronRight', 17)}</button>
      <button class="cinema-photo" hidden>${icon('Camera')}Tu conjunto de Harry Potter ${icon('ChevronRight', 17)}</button>
      <button class="spell-link" data-go="lumos">${icon('WandSparkles')} Lumos · Sigue las huellas</button>
    </div>
   </details>`,
   )
   .join('')}</div>`
  const book = get<HTMLDetailsElement>('.shelf details', main)
  const reveal = () => book.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
  book.ontoggle = () => {
    if (book.open) reveal()
  }
  ready.then(() => {
    const photo = visuals().find((m) => m.id === 'ea325ded05ceb858fb4f')
    if (!photo) return
    const link = get<HTMLButtonElement>('.cinema-photo', main)
    link.dataset.go = 'museum/' + photo.id
    link.hidden = false
  })
  const buttons = main.querySelectorAll<HTMLButtonElement>('[data-key]')
  for (const b of buttons)
    b.onclick = () => {
      for (const other of buttons) other.ariaPressed = String(other === b)
      get('.dedication').textContent = treasures[Number(b.dataset.key)][1]
    }
  buttons[0].click()
}
function countDaysSinceHello() {
  const counter = get('#hello-days')
  const calendar = new Intl.DateTimeFormat('es-MX', {
    timeZone: identity.zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
  const start = Date.parse(firstHello.iso)
  let timer: number
  function update() {
    const now = new Date()
    const date = Object.fromEntries(
      calendar.formatToParts(now).map(({ type, value }) => [type, Number(value)]),
    )
    // Comparamos fechas de calendario, sin depender del huso horario de quien visita la página.
    const today = Date.UTC(date.year, date.month - 1, date.day)
    const days = Math.max(0, (today - start) / 86_400_000)
    const label = days.toLocaleString('es-MX') + (days === 1 ? ' día' : ' días')
    if (counter.textContent !== label) counter.textContent = label
    window.clearTimeout(timer)
    timer = window.setTimeout(update, 60_000 - (now.getTime() % 60_000))
  }
  update()
  document.addEventListener('visibilitychange', update)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', update)
  }
}
function phraseCounts() {
  return stats.frases
    .map(({ texto, tovi, danna }) => {
      const row = (name: string, counts: typeof tovi) =>
        `<div><dt>${name}</dt><dd><strong>${counts.veces}</strong> veces <span>en ${counts.mensajes} mensajes</span></dd></div>`
      return `<article>
      <h4>“${esc(texto)}”</h4>
      <p><strong>${tovi.veces + danna.veces}</strong> veces en ${tovi.mensajes + danna.mensajes} mensajes</p>
      <dl>${row(identity.traveler, tovi)}${row(identity.friend, danna)}</dl>
    </article>`
    })
    .join('')
}
export function observatory() {
  const format = (n: number) => n.toLocaleString('es-MX')
  const main = content()
  const entries = Object.entries(stats.anuales)
  const numbers: [string, number][] = [
    ['Mensajes registrados', stats.total],
    ['Días con mensajes', stats.dias],
    ['Multimedia omitido', stats.omitidos],
    ['Con “te quiero”', stats.teQuiero],
    ['“Solecito” · palabra completa', stats.solecito],
    ['“Tovi” · palabra completa', stats.tovi],
  ]
  main.innerHTML = `<div class="first-hello">
  <p><strong id="hello-days" aria-live="polite"></strong> desde aquel <em>“${firstHello.quote}”</em></p>
  <button class="plain" data-go="genesis/hola"><time datetime="${firstHello.iso}">${firstHello.date}</time> ${icon('ArrowRight', 16)}</button>
 </div>
 <div class="observatory"><figure><canvas id="streak" width="880" height="480" role="img" aria-label="993 estrellas, una por cada día de la racha"></canvas>
 <figcaption>${stats.racha} días consecutivos desde el ${stats.inicio}</figcaption></figure>
 <div class="graph"><h3>Mensajes por año</h3>${entries.map(([year, n]) => `<button data-year="${year}" style="--pct:${(n / Math.max(...Object.values(stats.anuales))) * 100}%">${year}<span></span>${format(n)}</button>`).join('')}<p id="yearDetail" aria-live="polite"></p></div></div>
 <div class="numbers">${numbers.map(([label, n]) => `<p><b>${format(n)}</b>${label}</p>`).join('')}</div>
 <section class="phrases" aria-labelledby="phrases-title">
   <h3 id="phrases-title">En nuestras palabras</h3>
   <div class="phrase-pair">${phraseCounts()}</div>
 </section>
 <p class="caption">Estas cifras cuentan mensajes. El cariño y el compromiso de una amistad no se miden así.</p>`
  const canvas = get<HTMLCanvasElement>('#streak'),
    ctx = canvas.getContext('2d')
  if (ctx) {
    for (let i = 0; i < stats.racha; i++) {
      const a = i * 2.39996323,
        r = Math.sqrt((i + 0.5) / stats.racha)
      const x = 440 + Math.cos(a) * 405 * r,
        y = 240 + Math.sin(a) * 208 * r
      ctx.fillStyle = i % 3 ? '#ffe19d' : '#b0cdff'
      ctx.shadowColor = ctx.fillStyle
      ctx.shadowBlur = 7
      ctx.beginPath()
      ctx.arc(x, y, 1.1 + (i % 7) * 0.36, 0, Math.PI * 2)
      ctx.fill()
    }
    canvas.dataset.count = String(stats.racha)
  }
  const bars = main.querySelectorAll<HTMLButtonElement>('[data-year]')
  for (const b of bars)
    b.onclick = () => {
      const year = b.dataset.year!
      for (const other of bars) other.ariaPressed = String(other === b)
      get('#yearDetail').textContent =
        year === '2025'
          ? 'En 2025 hubo conversación los ' + stats.dias2025 + ' días del año.'
          : 'En ' + year + ' se registraron ' + format(entries.find(([y]) => y === year)![1]) + ' mensajes.'
      if (!reduced()) gsap.from(canvas, { scale: 0.94, opacity: 0.4, duration: 0.6 })
    }
  bars[2].click()
  return countDaysSinceHello()
}
