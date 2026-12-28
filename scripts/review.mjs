import { join } from 'node:path'
import { writeFile, readFile } from 'node:fs/promises'
import { local, cache, json, target, safeEntry } from './paths.mjs'
import { chapters } from '../src/data/story.ts'
const { items } = await json(join(local, 'report.json'))
const approved = await json(join(target, 'manifest.json'))
const template = await readFile(new URL('review.html', import.meta.url), 'utf8')
const payload = JSON.stringify({ items, approved, chapters }).replaceAll('<', '\\u003c')
const file = join(local, 'revision.html')
await writeFile(
  file,
  template.replace('/*DATA*/', () => payload),
)
console.log('Revisión privada en ' + file)
// The dev-only editor uses sanitized identifiers, never local paths or original file names.
const browserData = JSON.stringify({
  items: items.map(safeEntry),
  approved,
  chapters,
  draft: true,
}).replaceAll('<', '\\u003c')
await writeFile(
  join(cache, 'revision.html'),
  template.replace('/*DATA*/', () => browserData),
)
