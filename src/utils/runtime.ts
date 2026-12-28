import { mediaBase } from '../config/site'
import { get, read } from './ui'
import { chapters } from '../data/story'
export type Media = {
  id: string
  type: 'photo' | 'video' | 'voice' | 'music'
  src: string
  thumb: string
  chapter?: string
  event?: string
  description?: string
  date?: string
  category?: string
  album?: boolean
  final?: boolean
  order?: number
  private?: boolean
}
export const dialog = get<HTMLDialogElement>('#scene')
export const content = () => get('#content', dialog)
export const url = (m: Media, small = false) =>
  mediaBase + (m.private ? '_local/' : 'media/') + (small ? m.thumb : m.src)
export const media: Media[] = []
async function load(part: string): Promise<Media[]> {
  try {
    const response = await fetch(mediaBase + part + '/manifest.json')
    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}
export const ready = Promise.all([load('media'), import.meta.env.DEV ? load('_local') : []]).then(
  ([published, preview]) => {
    media.push(
      ...published,
      ...preview.filter((m) => !published.some((p) => p.id === m.id)).map((m) => ({ ...m, private: true })),
    )
    if (import.meta.env.DEV) {
      const drafts = read<Partial<Media>[]>('borrador', [])
      if (!Array.isArray(drafts) || !drafts.length) return
      for (const item of media) {
        const row = drafts.find((d) => d?.id === item.id)
        if (!row) continue
        const chapter = chapters.find((ch) => ch.id === row.chapter)
        item.chapter = chapter?.id
        item.event = chapter?.stars.find((s) => s.id === row.event)?.id
        for (const key of ['date', 'category', 'description'] as const) {
          if (typeof row[key] === 'string') item[key] = row[key].slice(0, 500)
        }
        item.album = row.album === true
        item.final = row.final === true
        if (Number.isFinite(row.order)) item.order = row.order
      }
      media.sort((a, b) => (a.order || 0) - (b.order || 0))
    }
  },
)
export const visuals = () => media.filter((m) => ['photo', 'video'].includes(m.type))
export type Go = (route: string) => void
export type Cleanup = void | (() => void)
export function touch(element: HTMLElement, move: (n: number) => void) {
  let x = 0,
    y = 0
  element.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches[0].clientX
      y = e.touches[0].clientY
    },
    { passive: true },
  )
  element.addEventListener(
    'touchend',
    (e) => {
      const { clientX, clientY } = e.changedTouches[0],
        dx = clientX - x
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(clientY - y) * 1.3) move(dx < 0 ? 1 : -1)
    },
    { passive: true },
  )
}
export function announce(text: string) {
  const live = get('#live', dialog)
  if (live) live.textContent = text
}
