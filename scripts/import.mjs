import { mkdir, readdir, writeFile, readFile, stat } from 'node:fs/promises'
import { resolve, join, relative, basename } from 'node:path'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import ffprobe from '@ffprobe-installer/ffprobe'
import {
  local,
  cache,
  category,
  images,
  audio,
  videos,
  previewItems,
  save,
  safeEntry,
  target,
  json,
} from './paths.mjs'
const run = promisify(execFile)
const root = resolve(process.argv[2] || process.env.UNIVERSO_SOURCE || '.')
const photosOnly = basename(root).toUpperCase() === 'FOTOS'
if (root === local || root.startsWith(local + '\\') || root.startsWith(local + '/'))
  throw Error('Separa los originales del caché.')
await mkdir(cache, { recursive: true })
const report = { missing: [], ignored: [], incompatible: [], duplicates: [], errors: [], items: [] }
const seen = new Map()
const added = new Map()
const digest = (d) => createHash('sha256').update(d).digest('hex').slice(0, 20)
async function fileHash(file) {
  const hash = createHash('sha256')
  for await (const data of createReadStream(file)) hash.update(data)
  return hash.digest('hex').slice(0, 20)
}
async function* walk(path) {
  const entries = await readdir(path, { withFileTypes: true })
  for (const item of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const file = join(path, item.name)
    if (item.isDirectory()) yield* walk(file)
    else if (item.isFile()) yield file
  }
}
async function av(file, entry) {
  const video = entry.type === 'video'
  const { stdout } = await run(ffprobe.path, ['-v', 'error', '-show_streams', '-of', 'json', file], {
    windowsHide: true,
  })
  const streams = JSON.parse(stdout).streams
  if (!streams.some((s) => s.codec_type === (video ? 'video' : 'audio'))) throw Error('Sin pista compatible')
  const destination = join(cache, entry.src)
  const flags = [
    '-hide_banner',
    '-loglevel',
    'error',
    '-nostdin',
    '-xerror',
    '-y',
    '-i',
    file,
    '-map_metadata',
    '-1',
    '-map_metadata:s',
    '-1',
    '-map_chapters',
    '-1',
    '-sn',
    '-dn',
  ]
  await run(
    ffmpeg.path,
    [
      ...flags,
      ...(video
        ? [
            '-map',
            '0:v:0',
            '-map',
            '0:a:0?',
            '-vf',
            "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1",
            '-c:v',
            'libx264',
            '-crf',
            '23',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-movflags',
            '+faststart',
          ]
        : ['-map', '0:a:0', '-vn', '-c:a', 'libmp3lame', '-id3v2_version', '0']),
      '-b:a',
      '160k',
      destination,
    ],
    { windowsHide: true },
  )
  if ((await stat(destination)).size > 95 * 1024 * 1024) throw Error('Más de 95 MiB después de optimizar')
  if (video) {
    const { stdout: frame } = await run(
      ffmpeg.path,
      ['-v', 'error', '-i', destination, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1'],
      { encoding: 'buffer', maxBuffer: 16e6, windowsHide: true },
    )
    const { width, height } = await sharp(frame).metadata()
    Object.assign(entry, { width, height, thumb: entry.id + '-sm.webp' })
    await sharp(frame)
      .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
      .webp()
      .toFile(join(cache, entry.thumb))
  }
}
async function writeChanged(path, buffer) {
  const previous = await readFile(path).catch(() => null)
  if (!previous?.equals(buffer)) await writeFile(path, buffer)
}
async function processFile(file, folder) {
  const name = relative(root, file)
  let type = category[folder]
  if (folder === 'RECUERDOS' && videos.test(file)) type = 'video'
  if (!(type === 'photo' ? images : type === 'video' ? videos : audio).test(file)) {
    report.ignored.push(name)
    return
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(basename(file))) report.incompatible.push(name)
  const data =
    type === 'photo'
      ? await sharp(file, { failOn: 'warning' })
          .rotate()
          .resize({ width: 1920, height: 1920, withoutEnlargement: true, fit: 'inside' })
          .webp({ quality: 86 })
          .toBuffer({ resolveWithObject: true })
      : null
  const id = data ? digest(data.data) : await fileHash(file)
  if (data) {
    const { birthtimeMs, mtimeMs } = await stat(file)
    added.set(id, Math.min(added.get(id) ?? Infinity, birthtimeMs || mtimeMs))
  }
  if (seen.has(id)) {
    report.duplicates.push([name, seen.get(id)])
    return
  }
  const entry = { id, type, src: id + (data ? '.webp' : type === 'video' ? '.mp4' : '.mp3'), name }
  if (type === 'music' && /hagamos[ _-]+un[ _-]+trato/i.test(basename(file))) {
    entry.description = 'Hagamos un trato'
  }
  if (data) {
    const meta = await sharp(file).metadata()
    Object.assign(entry, {
      width: data.info.width,
      height: data.info.height,
      thumb: id + '-sm.webp',
      original: [meta.width, meta.height],
      orientation: meta.orientation || 1,
    })
    await writeChanged(join(cache, entry.src), data.data)
    await writeChanged(
      join(cache, entry.thumb),
      await sharp(data.data)
        .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 79 })
        .toBuffer(),
    )
  } else await av(file, entry)
  seen.set(id, name)
  report.items.push(entry)
}
async function inspect(file, folder) {
  try {
    await processFile(file, folder)
  } catch (e) {
    report.errors.push({ name: relative(root, file), reason: e.message.slice(0, 200) })
  }
}
for (const folder of photosOnly ? ['FOTOS'] : Object.keys(category)) {
  const path = photosOnly ? root : join(root, folder)
  if (!(await stat(path).catch(() => null))?.isDirectory()) {
    report.missing.push(folder)
    continue
  }
  for await (const file of walk(path)) await inspect(file, folder)
}
// The supplied track lives beside FOTOS. Do not crawl source, dependencies or build output.
const names = (photosOnly ? [] : await readdir(root, { withFileTypes: true }).catch(() => []))
  .filter((entry) => entry.isFile() && audio.test(entry.name))
  .map((entry) => entry.name)
  .sort()
for (const name of names) await inspect(join(root, name), 'MUSICA')
// Keep the published sequence. Creation times only order new photos and stay on this machine.
const published = await json(join(target, 'manifest.json'))
const positions = new Map(published.map(({ id }, i) => [id, i]))
report.items.sort(
  (a, b) =>
    (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity) ||
    (added.get(a.id) ?? Infinity) - (added.get(b.id) ?? Infinity) ||
    a.id.localeCompare(b.id, 'en'),
)
await save(join(local, 'report.json'), report)
await save(join(cache, 'manifest.json'), previewItems(report.items).map(safeEntry))
console.log(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.length])))
await import('./review.mjs')
