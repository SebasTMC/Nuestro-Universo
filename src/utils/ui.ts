import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePause,
  Compass,
  Download,
  Earth,
  Film,
  Focus,
  Fullscreen,
  Gift,
  Heart,
  Headphones,
  IceCreamCone,
  Images,
  LibraryBig,
  Mail,
  Menu,
  Minus,
  Mouse,
  Music2,
  Orbit,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Satellite,
  Sparkles,
  Star,
  Sun,
  Telescope,
  Ticket,
  Trash2,
  Volume2,
  VolumeX,
  WandSparkles,
  X,
  ZoomIn,
  type IconNode,
} from 'lucide'
const icons = {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePause,
  Compass,
  Download,
  Earth,
  Film,
  Focus,
  Fullscreen,
  Gift,
  Heart,
  Headphones,
  IceCreamCone,
  Images,
  LibraryBig,
  Mail,
  Menu,
  Minus,
  Mouse,
  Music2,
  Orbit,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Satellite,
  Sparkles,
  Star,
  Sun,
  Telescope,
  Ticket,
  Trash2,
  Volume2,
  VolumeX,
  WandSparkles,
  X,
  ZoomIn,
}
export type Icon = keyof typeof icons
export function icon(key: Icon, size = 19) {
  const nodes: IconNode = icons[key]
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${nodes
    .map(
      ([tag, attrs]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attrs)
          .map(([k, val]) => k + '="' + val + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`
}
export const esc = (s: unknown) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export function get<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T {
  return root.querySelector(selector)!
}
export const btn = (key: Icon, title: string, attrs = '') =>
  `<button type="button" class="round" title="${title}" aria-label="${title}" ${attrs}>${icon(key)}</button>`
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem('universo.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('universo.' + key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const routes: Record<string, [string, Icon, string]> = {
  museum: ['Recuerdos', 'Images', 'Museo de recuerdos'],
  music: ['Armonía', 'Music2', 'El planeta musical'],
  treasures: ['Pequeños tesoros', 'Gift', 'Pulsera y biblioteca'],
  observatory: ['Observatorio de Tovi', 'Telescope', 'Nuestro cielo en cifras'],
  refuge: ['Refugio', 'Heart', 'Cartas para Solecito'],
  reflections: ['De Danna para Tovi', 'Sparkles', 'Tres reflexiones'],
  collection: ['Colección del viajero', 'Star', 'Estrellas descubiertas'],
  letter: ['Carta final', 'Mail', 'De Tovi para Dannita'],
}
