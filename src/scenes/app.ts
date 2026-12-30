import { gsap } from 'gsap'
import { chapters } from '../data/story'
import { btn, icon, esc, get, reduced, routes } from '../utils/ui'
import { content, dialog, ready, visuals, type Cleanup } from '../utils/runtime'
import { initMap } from './map'
import { chapter, collection, count, observatory, refuge, charms, forTovi, secret } from './personal'
import { emptyMuseum, gallery } from './memories'
import { introduction, finale, harmony } from './cinema'

const sky = initMap()
count()
let dispose: Cleanup
const stack: string[] = []
let sequence = 0
function reset() {
  sequence++
  dispose?.()
  dispose = undefined
  dialog.querySelectorAll('video').forEach((v) => v.pause())
  gsap.killTweensOf(dialog.querySelectorAll('*'))
}
function close() {
  reset()
  stack.length = 0
  dialog.close()
  dialog.replaceChildren()
  sky.restore()
}
function menu(map: boolean) {
  const names = Object.entries(routes)
  const routeList = names
    .map(
      ([id, [name, symbol, description]]) =>
        `<button data-go="${id}">${icon(symbol, 22)}<span>${name}<small>${description}</small></span>${icon('ChevronRight', 16)}</button>`,
    )
    .join('')
  content().innerHTML = `<div class="destinations">${chapters.map((c) => `<button style="--tint:${c.color}" data-go="${c.id}"><span>✦</span>${c.name}<small>${c.year}</small></button>`).join('')}</div>
  <div class="links ${map ? '' : 'compact'}">${routeList}</div>
  ${map ? `<button class="spell-link" data-go="lumos">${icon('WandSparkles')} Lumos · Sigue las huellas</button>` : ''}
  <button class="plain" data-go="intro">${icon('Play', 16)} Ver introducción</button>`
}
function go(route: string, back = false) {
  if (route === 'lumos') {
    close()
    sky.illuminate()
    get('#lumos').focus({ preventScroll: true })
    return
  }
  if (route === 'home') {
    close()
    return
  }
  if (route === 'back') {
    if (stack.length < 2) {
      close()
      return
    }
    stack.pop()
    go(stack.at(-1)!, true)
    return
  }
  const [id, arg = '', filter = ''] = route.split('/')
  const c = chapters.find((ch) => ch.id === id)
  const name =
    c?.name ||
    routes[id]?.[0] ||
    (
      { map: 'Mapa estelar', menu: 'Menú', intro: 'Nuestro universo', secret: 'Para mi Solecito' } as Record<
        string,
        string
      >
    )[id]
  if (!name) return
  reset()
  if (!back) stack.push(route)
  const arrive = !!c && !dialog.open
  if (!dialog.open) {
    sky.focus(id)
    dialog.showModal()
    sky.pause(true)
  }
  dialog.dataset.scene = id
  dialog.style.setProperty('--tint', c?.color || '#ffd88a')
  const tag = c
    ? 'Constelación · ' + c.year
    : id === 'map'
      ? 'Elige tu destino'
      : id === 'menu'
        ? 'Tovi & Solecito'
        : id === 'secret'
          ? 'Una estrella escondida'
          : routes[id]?.[2] || ''
  dialog.innerHTML = `<div class="panel"><div class="topbar">${stack.length > 1 ? btn('ArrowLeft', 'Atrás', 'data-go="back"') : '<span></span>'}
  ${id === 'intro' ? '' : btn('X', 'Cerrar y volver al universo', 'data-go="home"')}</div>
  <div class="heading"><div class="eyebrow">✦ ${esc(tag)}</div><h2 id="scene-title" tabindex="-1">${name}</h2></div>
  <div id="content"></div><div id="live" role="status"></div></div>`
  dialog.scrollTop = 0
  get('#scene-title').focus({ preventScroll: true })
  if (!reduced() && id !== 'intro')
    gsap.from('.panel', { y: 16, opacity: 0.1, duration: 0.44, delay: arrive ? 0.36 : 0, ease: 'power2.out' })
  const current = sequence
  function render(): Cleanup {
    if (c) return chapter(c, arg)
    switch (id) {
      case 'map':
      case 'menu':
        return menu(id === 'map')
      case 'museum':
        return visuals().length ? gallery(arg, filter) : emptyMuseum()
      case 'collection':
        return collection()
      case 'observatory':
        return observatory()
      case 'refuge':
        return refuge()
      case 'secret':
        return secret()
      case 'reflections':
        return forTovi()
      case 'treasures':
        return charms(arg === 'hechizos')
      case 'music':
        return harmony()
      case 'intro':
        return introduction(go)
      case 'letter':
        return finale(go)
    }
  }
  if (c || ['museum', 'letter', 'music'].includes(id)) {
    content().textContent = 'Abriendo…'
    ready.then(() => {
      if (current === sequence) dispose = render()
    })
  } else dispose = render()
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-go]')
  if (b?.closest('.spellbook') && stack.at(-1) === 'treasures') stack[stack.length - 1] = 'treasures/hechizos'
  if (b?.dataset.go) go(b.dataset.go)
})
function openDestination() {
  const targets: Record<string, string> = {
    '#mosaico': 'museum/mosaico',
    '#observatorio': 'observatory',
    '#para-tovi': 'reflections',
    '#tesoros': 'treasures',
    '#hechizos': 'treasures/hechizos',
    '#refugio': 'refuge',
  }
  const target = targets[location.hash]
  if (target) go(target)
}
window.addEventListener('hashchange', openDestination)
openDestination()
dialog.oncancel = (e) => {
  e.preventDefault()
  close()
}
dialog.onclick = (e) => {
  if (e.target === dialog) close()
}
dialog.addEventListener(
  'error',
  (e) => {
    const el = e.target
    if (el instanceof HTMLImageElement || el instanceof HTMLVideoElement) {
      const p = document.createElement('span')
      p.textContent = 'Este recuerdo no se pudo cargar.'
      p.className = 'fallback'
      el.replaceWith(p)
    }
  },
  true,
)
