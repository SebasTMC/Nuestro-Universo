import { join } from 'node:path'
import { copyFile, rename, mkdtemp } from 'node:fs/promises'
import { local, cache, target, json, save, filesFor, safeEntry } from './paths.mjs'
import { checkList, verify } from './validate.mjs'
const file = process.argv[2]
if (!file) throw Error('Indica la ruta de la selección exportada desde revision.html')
const { items } = await json(join(local, 'report.json'))
const selection = await json(file)
if (!Array.isArray(selection) || !selection.length)
  throw Error('Selección vacía. Se mantiene la versión anterior.')
const approved = selection
  .map((row) => {
    const found = items.find((i) => i.id === row.id)
    if (!found || row.approved !== true) throw Error('Falta autorización o archivo. Revisa ' + row.id)
    return safeEntry({ ...row, ...found, description: row.description || found.description })
  })
  .sort((a, b) => (a.order || 0) - (b.order || 0) || a.id.localeCompare(b.id, 'en'))
checkList(approved)
const stage = await mkdtemp(join(local, 'approved-'))
for (const name of approved.flatMap(filesFor)) await copyFile(join(cache, name), join(stage, name))
await save(join(stage, 'manifest.json'), approved)
await verify(stage)
const backup = join(local, 'backup-' + Date.now())
await rename(target, backup)
try {
  await rename(stage, target)
} catch (error) {
  await rename(backup, target)
  throw error
}
console.log('Selección actualizada. Copias aprobadas:', approved.length)
await import('./review.mjs')
