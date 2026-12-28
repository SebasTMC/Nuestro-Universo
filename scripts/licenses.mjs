import { readFile, writeFile } from 'node:fs/promises'
const dependencies = [
  '@fontsource-variable/manrope',
  '@fontsource/cormorant-garamond',
  '@fontsource/caveat',
  'lucide',
  'three',
]
const texts = await Promise.all(
  dependencies.map(
    async (name) => name + '\n\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8')),
  ),
)
texts.push(
  'GSAP\nCopyright (c) 2008-2026, GreenSock. All rights reserved.\nhttps://gsap.com/standard-license',
)
await writeFile('public/licencias.txt', texts.join('\n\n-------------------------\n\n'))
