import test from 'node:test'
import assert from 'node:assert/strict'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdir, writeFile, readFile, copyFile, mkdtemp, readdir, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import ffprobe from '@ffprobe-installer/ffprobe'
import { json } from '../scripts/paths.mjs'
import { checkList, verify } from '../scripts/validate.mjs'

test('Carpetas vacías, errores, GPS, orientación, duplicados, aprobación y medios sintéticos', async () => {
  const work = await mkdtemp(join(tmpdir(), 'solecito-'))
  const src = join(work, 'entradas'),
    local = join(work, '.local'),
    cache = join(local, 'media'),
    target = join(work, 'public/media')
  await mkdir(join(src, 'FOTOS', 'sub'), { recursive: true })
  await mkdir(target, { recursive: true })
  await writeFile(join(target, 'manifest.json'), '[]')
  const run = (script, ...args) =>
    execFileSync(process.execPath, [resolve('scripts/' + script + '.mjs'), ...args], {
      cwd: work,
      env: { ...process.env, UNIVERSO_LOCAL: local },
      windowsHide: true,
    })
  run('import', src)
  const manifest = join(cache, 'manifest.json')
  assert.deepEqual(await json(manifest), [])
  const photo = join(src, 'FOTOS', 'prueba con acento á.jpg')
  await sharp({ create: { width: 180, height: 120, channels: 3, background: '#327692' } })
    .withMetadata({ orientation: 6 })
    .withExifMerge({ IFD0: { Artist: 'PRIVATE' } })
    .jpeg()
    .toFile(photo)
  const original = await readFile(photo)
  await copyFile(photo, join(src, 'FOTOS', 'sub', 'same.jpg'))
  await writeFile(join(src, 'FOTOS', 'bad.jpg'), 'no image')
  await writeFile(join(src, 'FOTOS', 'chat.txt'), 'no publicar')
  for (const name of ['VIDEOS', 'VOZ', 'MUSICA']) await mkdir(join(src, name))
  const generate = (...args) =>
    execFileSync(ffmpeg.path, ['-v', 'error', '-nostdin', '-f', 'lavfi', '-i', ...args], {
      windowsHide: true,
    })
  generate(
    'color=c=blue:s=320x240:d=1',
    '-metadata',
    'title=PRIVATE',
    '-metadata',
    'location=+22.000-105.000/',
    join(src, 'VIDEOS', 'test.mp4'),
  )
  generate('anullsrc=r=44100:cl=mono', '-t', '1', '-metadata', 'title=PRIVATE', join(src, 'VOZ', 'test.wav'))
  generate('anullsrc=r=22050:cl=mono', '-t', '4', '-c:a', 'aac', join(src, 'test.aac'))
  run('import', src)
  const { errors, items, duplicates, incompatible, ignored } = await json(join(local, 'report.json'))
  assert.equal(errors.length, 1, JSON.stringify(errors))
  assert.equal(duplicates.length, 1)
  assert.equal(ignored.length, 1)
  assert.equal(incompatible.length, 1)
  assert.equal(items.length, 4)
  assert.deepEqual(original, await readFile(photo))
  const optimized = items.find((i) => i.type === 'photo')
  const info = await sharp(join(cache, optimized.src)).metadata()
  assert(!info.exif && !info.xmp && info.width === 120 && info.height === 180)
  assert.deepEqual((await json(manifest)).map((v) => v.type).sort(), ['music', 'photo', 'video', 'voice'])
  assert.equal((await json(join(target, 'manifest.json'))).length, 0)
  const before = await readFile(manifest)
  run('import', src)
  assert.deepEqual(before, await readFile(manifest))
  const review = join(local, 'revision.json')
  await writeFile(
    review,
    JSON.stringify(
      items.map(({ id, type }) => ({
        id,
        approved: true,
        ...(type === 'photo' ? { chapter: 'infinito', event: 'graduacion', album: true, final: true } : {}),
      })),
    ),
  )
  run('approve', review)
  await verify(target)
  assert.deepEqual((await readdir(target)).length, 7)
  assert(!(await readFile(join(target, 'manifest.json'), 'utf8')).includes('test.wav'))
  for (const m of items.filter((i) => i.type !== 'photo')) {
    const probe = execFileSync(
      ffprobe.path,
      ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', join(target, m.src)],
      { encoding: 'utf8', windowsHide: true },
    )
    const result = JSON.parse(probe)
    assert.doesNotMatch(
      JSON.stringify([result.format.tags, ...result.streams.map((s) => s.tags)]),
      /PRIVATE|location/i,
    )
  }
  // Only synthetic media enters the isolated browser fixtures.
  const dir = resolve('.local/test-fixtures')
  await mkdir(dir, { recursive: true })
  for (const name of await readdir(target)) await copyFile(join(target, name), join(dir, name))
})
test('Se rechazan rutas privadas y asociaciones contradictorias', () => {
  assert.throws(() => checkList([{ id: 'abc', src: '../foto.jpg', type: 'photo' }]))
  const id = '12345678901234567890'
  assert.throws(() =>
    checkList([
      {
        id,
        type: 'photo',
        src: id + '.webp',
        thumb: id + '-sm.webp',
        chapter: 'genesis',
        event: 'graduacion',
      },
    ]),
  )
})
test('Las copias privadas actuales no llevan EXIF, IPTC ni XMP', async (t) => {
  if (!(await stat('.local/media/manifest.json').catch(() => false))) {
    t.skip()
    return
  }
  for (const m of await json('.local/media/manifest.json'))
    for (const path of [m.src, m.thumb].filter((f) => f?.endsWith('.webp'))) {
      const data = await sharp('.local/media/' + path).metadata()
      assert(!data.exif && !data.xmp && !data.iptc)
    }
})
