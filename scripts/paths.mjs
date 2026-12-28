import { resolve, join } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
export const local = resolve(process.env.UNIVERSO_LOCAL || '.local')
export const cache = join(local, 'media')
export const target = resolve('public/media')
export const json = async (path) => JSON.parse(await readFile(path, 'utf8'))
export const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n')
export const filesFor = (item) => [item.src, item.thumb].filter(Boolean)
export const category = { FOTOS: 'photo', VIDEOS: 'video', VOZ: 'voice', MUSICA: 'music', RECUERDOS: 'photo' }
export const images = /\.(jpg|jpeg|png|webp|avif|heif|heic|tiff?|gif)$/i
export const videos = /\.(mp4|m4v|mov|webm|mkv|avi)$/i
export const audio = /\.(mp3|aac|m4a|opus|ogg|flac|wav|webm)$/i
export const previewItems = (items) =>
  items.filter(
    (item) =>
      ['photo', 'video', 'music'].includes(item.type) ||
      (item.type === 'voice' && items.filter((m) => m.type === 'voice').length === 1),
  )
export const publicKeys = [
  'id',
  'src',
  'type',
  'thumb',
  'width',
  'height',
  'date',
  'chapter',
  'event',
  'description',
  'category',
  'album',
  'final',
  'order',
]
export const safeEntry = (item) =>
  Object.fromEntries(Object.entries(item).filter(([k]) => publicKeys.includes(k)))
