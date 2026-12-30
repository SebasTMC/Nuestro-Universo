import { gsap } from 'gsap'
import { get, read, reduced, save } from '../utils/ui'
import type { renderSpace } from './renderer'
export function initMap() {
  const space = get('#space'),
    atlas = get('#atlas'),
    toggle = get('#mode')
  const host = document.createElement('div')
  host.id = 'particles'
  host.ariaHidden = 'true'
  space.append(host)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let gl: ReturnType<typeof renderSpace> | undefined,
    epoch = 0,
    paused = false
  let wanted = read<string>('mode', 'auto') !== '2D' && !motion.matches
  function label(on: boolean) {
    document.body.dataset.mode = on ? '3D' : '2D'
    toggle.textContent = on ? '3D' : '2D'
    toggle.title = on ? 'Cambiar al modo 2D' : 'Activar 3D'
    toggle.ariaLabel = toggle.textContent + '. ' + toggle.title
  }
  async function setMode(on: boolean) {
    const ticket = ++epoch
    gl?.destroy()
    gl = undefined
    label(false)
    if (!on) return
    const fallback = () => {
      if (ticket !== epoch) return
      gl?.destroy()
      gl = undefined
      host.replaceChildren()
      label(false)
      const notice = get('#notice')
      notice.textContent = 'WebGL no está disponible. Puedes explorar todo en 2D.'
      setTimeout(() => (notice.textContent = ''), 4200)
    }
    try {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('webgl2', { alpha: true, powerPreference: 'low-power' })
      if (!context) {
        fallback()
        return
      }
      const { renderSpace } = await import('./renderer')
      if (ticket !== epoch) return
      gl = renderSpace(host, canvas, context, fallback)
      gl.pause(paused)
      label(true)
    } catch {
      fallback()
    }
  }
  toggle.onclick = () => {
    wanted = !gl
    save('mode', wanted ? '3D' : '2D')
    setMode(wanted)
  }
  motion.onchange = () => setMode(!motion.matches && read<string>('mode', 'auto') !== '2D')
  setMode(wanted)
  const pause = (p: boolean) => {
    paused = p
    gl?.pause(p)
    document.body.classList.toggle('paused', p)
  }
  let x = 0,
    y = 0,
    scale = 1
  const draw = (duration = 0.45) => {
    const bound = atlas.offsetWidth * (0.23 + Math.max(0, scale - 1) / 2)
    x = gsap.utils.clamp(-bound, bound, x)
    y = gsap.utils.clamp(-bound, bound, y)
    gsap.to(space, { x, y, scale, duration: reduced() ? 0 : duration, overwrite: true, ease: 'power2.out' })
  }
  const zoom = (d: number) => {
    scale = gsap.utils.clamp(0.8, 2.2, scale + d)
    draw()
  }
  const center = () => {
    x = 0
    y = 0
    scale = 1
    draw()
  }
  get('#plus').onclick = () => zoom(0.2)
  get('#minus').onclick = () => zoom(-0.2)
  get('#center').onclick = center
  const wand = get<HTMLButtonElement>('#lumos')
  const star = get<HTMLButtonElement>('#secret-star')
  function illuminate(on = true) {
    if (on) center()
    space.classList.toggle('lit', on)
    star.hidden = !on
    wand.ariaPressed = String(on)
    wand.title = on ? 'Nox · Apagar el hechizo' : 'Lumos · Iluminar el mapa'
    get('span', wand).textContent = on ? 'Nox' : 'Lumos'
    if (on) atlas.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
  }
  wand.onclick = () => illuminate(star.hidden)
  let drag: { x: number; y: number; ox: number; oy: number } | undefined
  let moved = false
  atlas.onpointerdown = (e) => {
    if (e.button !== 0) return
    moved = false
    drag = { x: e.clientX, y: e.clientY, ox: x, oy: y }
  }
  atlas.onpointermove = (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!moved && Math.hypot(dx, dy) < 7) return
    atlas.setPointerCapture(e.pointerId)
    moved = true
    x = drag.ox + dx
    y = drag.oy + dy
    draw(0.13)
  }
  atlas.onlostpointercapture =
    atlas.onpointercancel =
    atlas.onpointerup =
      () => {
        drag = undefined
      }
  window.addEventListener('pointerup', () => {
    drag = undefined
  })
  atlas.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.stopPropagation()
        moved = false
      }
    },
    true,
  )
  window.addEventListener('keydown', (e) => {
    if (paused) return
    if (e.key === 'Home') center()
    if (e.key === '+') zoom(0.2)
    if (e.key === '-') zoom(-0.2)
    if (e.key.startsWith('Arrow') && atlas.contains(document.activeElement)) {
      e.preventDefault()
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
      const k = keys.indexOf(e.key)
      x += [35, -35, 0, 0][k]
      y += [0, 0, 35, -35][k]
      draw()
    }
  })
  const focus = (id: string) => {
    const point = get('[data-go="' + id + '"]', space)
    if (!point || reduced()) return
    gsap.fromTo(
      atlas,
      { scale: 1 },
      {
        transformOrigin: point.offsetLeft + 'px ' + point.offsetTop + 'px',
        scale: 1.6,
        duration: 0.85,
        ease: 'power3.inOut',
        overwrite: true,
      },
    )
  }
  const restore = () => {
    gsap.to(atlas, {
      scale: 1,
      duration: reduced() ? 0 : 0.85,
      overwrite: true,
      ease: 'power3.out',
      clearProps: 'transform,transformOrigin',
    })
    pause(false)
  }
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) gl?.destroy()
  })
  return { pause, focus, restore, center, illuminate }
}
