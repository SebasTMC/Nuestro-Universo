import { gsap } from 'gsap'
import { intro, introSeconds, letter } from '../config/cinema'
import { art, identity } from '../config/site'
import { content, media, url, dialog, announce, type Go } from '../utils/runtime'
import { icon, btn, get, esc, reduced } from '../utils/ui'
import { picture } from './memories'

const music = new Audio()
music.preload = 'none'
let volume = 0.55,
  track = 0,
  ducked = false
function adjust(value: boolean) {
  ducked = value
  gsap.to(music, { volume: volume * (value ? 0.16 : 1), duration: 1.4, overwrite: true })
}
export function harmony() {
  const tracks = media.filter((m) => m.type === 'music')
  const main = content()
  main.innerHTML = `<div class="planet" aria-hidden="true"><span></span></div><h3>Hagamos un trato</h3>
  <p>Amanda Miguel y Diego Verdaguer</p><p class="caption">Una canción muy especial para nosotros.</p>
  <div id="player"></div>
  <p class="dedication">También guardo aquí nuestros recuerdos de conciertos.</p>
  <div class="bar center">${['Kevin Kaarl', 'Imagine Dragons', 'José José'].map((a) => `<button class="pill" data-go="infinito/conciertos">${icon('Music2', 16)} ${a}</button>`).join('')}</div>`
  if (!tracks.length) {
    get('#player').innerHTML = '<p>Hoy este planeta se recorre en silencio.</p>'
    return
  }
  get('#player').innerHTML =
    `<div class="bar center"><select aria-label="Pista">${tracks.map((m, i) => `<option value="${i}" ${i === track ? 'selected' : ''}>${esc(m.description || 'Pista ' + (i + 1))}</option>`).join('')}</select>
  ${btn('Play', 'Reproducir', 'id="play"')}${btn('Volume2', 'Silenciar', 'id="mute"')}
  <input type="range" min="0" max="1" step="0.01" aria-label="Volumen" value="${volume}"></div>`
  const play = get('#play'),
    mute = get('#mute')
  const update = () => {
    play.innerHTML = icon(music.paused ? 'Play' : 'Pause')
    play.title = play.ariaLabel = music.paused ? 'Reproducir' : 'Pausar'
    mute.innerHTML = icon(music.muted ? 'VolumeX' : 'Volume2')
    mute.title = mute.ariaLabel = music.muted ? 'Activar sonido' : 'Silenciar'
  }
  music.onplay = music.onpause = music.onended = update
  const select = get<HTMLSelectElement>('select', main)
  select.onchange = () => {
    music.pause()
    track = Number(select.value)
    music.src = url(tracks[track])
    update()
  }
  play.onclick = async () => {
    if (!music.paused) {
      music.pause()
      return
    }
    if (!music.getAttribute('src')) music.src = url(tracks[track])
    gsap.killTweensOf(music)
    music.volume = volume
    try {
      await music.play()
    } catch {
      announce('No se pudo reproducir esta pista. Puedes continuar en silencio.')
    }
  }
  mute.onclick = () => {
    music.muted = !music.muted
    update()
  }
  const slider = get<HTMLInputElement>('input', main)
  slider.oninput = () => {
    gsap.killTweensOf(music)
    volume = Number(slider.value)
    music.volume = volume
  }
  update()
  return () => {
    music.onplay = music.onpause = music.onended = null
  }
}
export function introduction(go: Go) {
  const main = content()
  main.innerHTML = `<div id="movie">
  <div class="reveal"></div><div class="unfold" aria-hidden="true"></div>
  <div class="circuit"><span class="spark first">✦</span><span class="spark second">✦</span>
    <svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M0 50H90L126 86H194L260 20H352L382 50H500" stroke="#ffd88a" stroke-width="2" fill="none" stroke-dasharray="1" stroke-dashoffset="1"/>
    </svg><div class="birth"></div>
  </div>
  <div id="narrative" aria-live="polite"><span class="eyebrow"></span><p></p></div>
  <div class="screenControls"><input type="range" min="0" max="${introSeconds}" step="0.1" value="0" aria-label="Posición de la introducción">
   <div class="bar">${btn('Pause', 'Pausar', 'id="pause"')}${btn('RotateCcw', 'Repetir', 'id="repeat"')}<small id="clock"></small>
   <button class="plain" id="skip">Omitir ${icon('ArrowRight')}</button></div></div></div>`
  const unfold = get('.unfold')
  for (const constellation of document.querySelectorAll<HTMLElement>('.constellation')) {
    const shape = document.createElement('div')
    shape.className = constellation.className
    shape.style.cssText = constellation.style.cssText
    shape.append(get('svg', constellation).cloneNode(true))
    unfold.append(shape)
  }
  const seek = get<HTMLInputElement>('input', main)
  const toggle = get('#pause')
  let index = -1
  const tl = gsap.timeline({ paused: true, onComplete: () => go('home') })
  const timer = { value: 0 }
  tl.to(timer, { value: introSeconds, duration: introSeconds, ease: 'none' }, 0)
    .from('.spark', { opacity: 0, duration: 3, stagger: 1.5 }, 0)
    .to('.circuit path', { strokeDashoffset: 0, duration: 17, ease: 'power1.inOut' }, 8)
    .to('.circuit path', { opacity: 0.08, duration: 9 }, 55)
    .to('.second', { opacity: 0, duration: 3 }, 72)
    .fromTo('.birth', { opacity: 0, scale: reduced() ? 1 : 0.03 }, { opacity: 1, scale: 1, duration: 10 }, 71)
    .to('.reveal', { opacity: 0.2, duration: 14 }, 26)
    .to('.reveal', { opacity: 0.82, duration: 14 }, 82)
    .to('.unfold', { opacity: 1, scale: 1, duration: 10 }, 88)
    .to('#movie', { opacity: 0, duration: 1.2 }, introSeconds - 1.2)
  if (!reduced())
    tl.fromTo('.unfold', { scale: 1.5 }, { scale: 1, duration: 12 }, 88)
      .fromTo('.circuit', { scale: 0.7 }, { scale: 1.08, duration: 58 }, 0)
      .to('.circuit', { scale: 0.74, duration: 13 }, 87)
  function sync() {
    const now = tl.time()
    if (!main.isConnected) return
    seek.value = String(now)
    get('#clock').textContent =
      Math.floor(now / 60) +
      ':' +
      String(Math.floor(now) % 60).padStart(2, '0') +
      ' / ' +
      Math.floor(introSeconds / 60) +
      ':' +
      String(introSeconds % 60).padStart(2, '0')
    const n = intro.filter((line) => line.at <= now).length - 1
    if (n === index) return
    index = n
    get('#narrative .eyebrow').textContent = intro[index].title
    get('#narrative p').textContent = intro[index].text
    if (!reduced())
      gsap.fromTo('#narrative', { opacity: 0.1, y: 10 }, { opacity: 1, y: 0, duration: 1.4, overwrite: true })
  }
  function update() {
    toggle.innerHTML = icon(tl.paused() ? 'Play' : 'Pause')
    toggle.title = toggle.ariaLabel = tl.paused() ? 'Reanudar' : 'Pausar'
  }
  toggle.onclick = () => {
    tl.paused(!tl.paused())
    update()
  }
  get('#repeat').onclick = () => {
    tl.restart()
    update()
  }
  get('#skip').onclick = () => go('home')
  seek.oninput = () => {
    tl.time(Number(seek.value))
    sync()
  }
  tl.eventCallback('onUpdate', sync)
  sync()
  tl.play()
  return () => {
    tl.kill()
  }
}
export function finale(go: Go) {
  adjust(true)
  const photos = media.filter((m) => m.type === 'photo' && m.final)
  const voice = media.find((m) => m.type === 'voice')
  const main = content()
  const line = ({ text, signature }: (typeof letter)[number]) =>
    esc(text) + (signature ? `<span class="farewell-signature">${esc(signature)}</span>` : '')
  const transcript = letter
    .map((entry) => (entry.signature ? `<blockquote>${line(entry)}</blockquote>` : `<p>${line(entry)}</p>`))
    .join('')
  const date = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: identity.zone,
  }).format(new Date(identity.moment))
  main.innerHTML = `<div class="finale"><section id="letterView">
  <div class="letterScene"></div>
  <p class="caption">${date} · Ciudad de México</p>
  <blockquote id="line" aria-live="polite"></blockquote>
  <div class="bar center">${btn('ChevronLeft', 'Frase anterior', 'id="prev"')}<span id="position"></span>${btn('ChevronRight', 'Frase siguiente', 'id="next"')}</div>
  </section>
  <div class="bar center finalButtons">
   ${voice ? '<button id="voice" class="primary">' + icon('Headphones') + ' Escuchar a Tovi</button>' : ''}
   <button id="sequence" class="pill">${icon('Play', 16)} Ver secuencia</button>
   <button class="pill" id="transcript">${icon('BookOpen')} Leer carta completa</button>
  </div>
  <article id="full" hidden>${transcript}</article>
  <div id="sunrise" hidden aria-hidden="true">✦<span>✧</span>✦<span>✧</span>✦</div>
  <button id="future" class="plain" data-go="horizonte">Descubrir Horizonte ${icon('ArrowRight')}</button></div>`
  let i = -1,
    timer = 0,
    playing = false
  const film = get('#sequence')
  function pause() {
    window.clearTimeout(timer)
    playing = false
    film.innerHTML = icon('Play', 16) + ' Ver secuencia'
  }
  function advance() {
    if (!playing) return
    const seconds = i === letter.length - 1 ? 13 : letter[i + 1].at - letter[i].at
    timer = window.setTimeout(() => {
      if (i === letter.length - 1) {
        pause()
        go('horizonte')
        return
      }
      set(i + 1)
      advance()
    }, seconds * 1000)
  }
  film.onclick = () => {
    if (playing) {
      pause()
      return
    }
    sound?.pause()
    if (i === letter.length - 1) set(0)
    playing = true
    film.innerHTML = icon('Pause', 16) + ' Pausar secuencia'
    advance()
  }
  const sound = voice ? new Audio() : undefined
  const scene = get('.letterScene')
  function set(k: number) {
    if (k === i || k < 0) return
    i = k
    const end = i === letter.length - 1
    get('#sunrise').hidden = !end
    get('#future').className = end ? 'primary' : 'plain'
    if (end && !reduced()) gsap.from('#sunrise', { opacity: 0, scale: 0.6, duration: 1.5 })
    const frame = photos[Math.floor((i * photos.length) / letter.length)]
    scene.innerHTML = frame
      ? picture(frame)
      : `<img src="${art(i < 3 ? 'tovi' : i < 7 ? 'cielo' : 'sol')}" alt="">`
    get('#line').innerHTML = line(letter[i])
    get('#position').textContent = i + 1 + ' / ' + letter.length
    get<HTMLButtonElement>('#prev').disabled = i === 0
    get('#next').ariaLabel = i === letter.length - 1 ? 'Ir a Horizonte' : 'Frase siguiente'
    if (!reduced()) {
      gsap.from('#line', { opacity: 0, y: 7, duration: 0.5 })
      gsap.fromTo('.letterScene img', { scale: 1.01 }, { scale: 1.09, duration: 12, ease: 'none' })
    }
  }
  const change = (k: number) => {
    pause()
    if (k >= letter.length) {
      go('horizonte')
      return
    }
    set(k)
    if (sound?.src && isFinite(sound.duration)) sound.currentTime = Math.min(letter[k].at, sound.duration)
  }
  get('#prev').onclick = () => change(i - 1)
  get('#next').onclick = () => change(i + 1)
  get('#transcript').onclick = () => {
    pause()
    const full = get('#full')
    full.hidden = !full.hidden
    get('#letterView').hidden = !full.hidden
    film.hidden = !full.hidden
    get('#transcript').textContent = full.hidden ? 'Leer carta completa' : 'Volver a las escenas'
    dialog.scrollTop = 0
  }
  if (voice && sound) {
    const button = get('#voice')
    sound.preload = 'none'
    sound.src = url(voice)
    button.onclick = () => {
      pause()
      if (!sound.paused) sound.pause()
      else
        sound.play().catch(() => announce('La grabación no está disponible. Puedes leer la carta completa.'))
    }
    sound.onplay = () => (button.textContent = 'Pausar voz')
    sound.onpause = () => (button.textContent = 'Escuchar a Tovi')
    sound.ontimeupdate = () => set(letter.filter((l) => l.at <= sound.currentTime).length - 1)
    sound.onended = () => {
      set(letter.length - 1)
      get('#future').focus()
    }
  }
  set(0)
  return () => {
    pause()
    if (sound) {
      sound.pause()
      sound.removeAttribute('src')
      sound.load()
    }
    if (ducked) adjust(false)
  }
}
