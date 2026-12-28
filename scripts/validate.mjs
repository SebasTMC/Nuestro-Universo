import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readdir, lstat, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { target, json, filesFor, publicKeys } from './paths.mjs'
import { chapters, allStars } from '../src/data/story.ts'
import { letter, intro } from '../src/config/cinema.ts'
export function checkList(items) {
  assert(Array.isArray(items))
  assert.equal(new Set(items.map((i) => i.id)).size, items.length, 'ID repetido')
  assert(items.filter((i) => i.type === 'voice').length <= 1, 'Selecciona una sola voz')
  for (const item of items) {
    const ext = { photo: 'webp', video: 'mp4', music: 'mp3', voice: 'mp3' }[item.type]
    assert(Object.keys(item).every((k) => publicKeys.includes(k)) && /^[0-9a-f]{20}$/.test(item.id) && ext)
    assert.equal(item.src, item.id + '.' + ext)
    assert.equal(item.thumb, ext === 'mp3' ? undefined : item.id + '-sm.webp')
    for (const key of ['date', 'category', 'description', 'chapter', 'event']) {
      if (item[key] != null) assert(typeof item[key] === 'string' && item[key].length <= 500)
    }
    if (item.chapter || item.event) {
      const chapter = chapters.find((c) => c.id === item.chapter)
      assert(
        chapter && (!item.event || chapter.stars.some((s) => s.id === item.event)),
        'Revisa la asignación de ' + item.id,
      )
    }
    if (item.final || item.album) assert(item.type === 'photo')
    if (item.order != null) assert(Number.isFinite(item.order))
  }
}
export async function verify(dir = target) {
  const list = await json(join(dir, 'manifest.json'))
  checkList(list)
  const files = ['manifest.json', ...list.flatMap(filesFor)]
  assert.deepEqual((await readdir(dir)).sort(), files.sort(), 'Archivos sin registrar en media')
  for (const name of files) {
    const file = join(dir, name)
    assert((await lstat(file)).isFile())
    if (name.endsWith('.webp')) {
      const m = await sharp(await readFile(file)).metadata()
      assert(m.format === 'webp' && !m.exif && !m.xmp && !m.iptc && m.width <= 1920 && m.height <= 1920)
    }
  }
}
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await verify()
  assert.equal(new Set(allStars.map((s) => s.id)).size, allStars.length)
  for (const lines of [letter, intro])
    assert(lines.every((l, i) => (i === 0 ? l.at === 0 : l.at > lines[i - 1].at)))
  const stats = await json('src/data/stats.json')
  assert.equal(
    Object.values(stats.anuales).reduce((n, v) => n + v, 0),
    stats.total,
  )
  assert.equal(stats.racha, 993)
  console.log('Manifiesto, estadísticas y escenas verificados.')
}
