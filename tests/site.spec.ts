import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFile } from 'node:fs/promises'
import { site, base } from '../deployment.mjs'
import { hiddenLetter, reflections, refugio } from '../src/data/story'
import type { Media } from '../src/utils/runtime'

const open = async (p: Page, id: string) => {
  await p.locator('header .menu').click()
  await p.locator('#scene [data-go="' + id + '"]').click()
}
const close = async (p: Page) => {
  await p.keyboard.press('Escape')
  await expect(p.locator('dialog')).not.toBeVisible()
}
async function fixtures(p: Page) {
  const dir = resolve('.local/test-fixtures')
  await p.route('**/media/*', (r) =>
    r.fulfill({ path: join(dir, new URL(r.request().url()).pathname.split('/').pop()!) }),
  )
  await p.route('**/_local/*', (r) => r.fulfill({ json: [] }))
}
async function axe(p: Page) {
  const violations = (
    await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  ).violations
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
test('publicación estática con base, sin recursos privados y sin WebGL en modo reducido', async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [],
    errors: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const prod = baseURL!.replace('4392', '4393')
  await page.goto(prod, { waitUntil: 'networkidle' })
  await expect(page.locator('h1')).toContainText('Solecito')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new URL(base, site).href)
  await expect(page.locator('#mode')).toHaveText('2D')
  expect(
    requests.some((r) => r.includes('three-core.') || r.includes('renderer.') || r.includes('_local')),
  ).toBe(false)
  expect(requests.every((r) => r.startsWith(prod))).toBe(true)
  expect(errors).toEqual([])
  await axe(page)
  await page.locator('nav [data-go=letter]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#transcript')).toBeVisible()
  await page.locator('#transcript').click()
  await expect(page.locator('#full')).toContainText('Con todo mi cariño, tu Tovi.')
  await page.locator('#future').click()
  await expect(page.locator('#wishes')).toBeVisible()
  await axe(page)
  await close(page)
  const files = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((e) => (e as PerformanceResourceTiming).decodedBodySize),
  )
  console.log(
    'Carga de recursos 2D',
    files.reduce((a, b) => a + b, 0),
    'bytes',
  )
  expect(files.reduce((a, b) => a + b, 0)).toBeLessThan(1600000)
})
test('WebGL, cámara, cambio de calidad y pérdida de contexto', async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const failures: string[] = []
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') failures.push(msg.text())
  })
  await page.goto(baseURL!.replace('4392', '4393'))
  await expect(page.locator('#mode')).toHaveText('3D', { timeout: 10000 })
  await page.locator('#plus').click()
  await expect(page.locator('#space')).not.toHaveCSS('transform', 'none')
  await page.locator('#center').click()
  await page.locator('#mode').click()
  await expect(page.locator('#particles canvas')).toHaveCount(0)
  await page.locator('#mode').click()
  await expect(page.locator('#particles canvas')).toHaveCount(1)
  await page.locator('#particles canvas').dispatchEvent('webglcontextlost')
  await expect(page.locator('#mode')).toHaveText('2D')
  expect(failures).toEqual([])
})
test('sin WebGL, introducción, fechas, capítulos, colección y reinicio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const old = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string) {
        return type === 'webgl2' ? null : old.call(this, type)
      },
    })
  })
  await page.goto('./')
  await expect(page.locator('#mode')).toHaveText('2D')
  await page.locator('.actions [data-go=intro]').click()
  await page.locator('#pause').click()
  await expect(page.locator('#pause')).toHaveAttribute('aria-label', 'Reanudar')
  await page.locator('#movie input').fill('66')
  await expect(page.locator('#narrative')).toContainText('Holisssssssss')
  await page.locator('#repeat').click()
  await expect(page.locator('#narrative')).toContainText('2023')
  await page.locator('#skip').click()
  for (const [id, star, text] of [
    ['genesis', 'hola', '18 de diciembre de 2023'],
    ['aurora', 'tovi', '13 de junio de 2024'],
    ['infinito', 'graduacion', 'Eso Tovii'],
    ['evolucion', 'helado', 'ocho meses'],
  ]) {
    await page.locator('.constellation[data-go=' + id + ']').click()
    await page.locator('[data-star=' + star + ']').click()
    await expect(page.locator('.memory')).toContainText(text)
    await close(page)
  }
  await page.reload()
  await expect(page.locator('#count')).toHaveText('7')
  await page.locator('footer .collection').click()
  await page.locator('#reset').click()
  await page.locator('#clear').click()
  await expect(page.locator('#count')).toHaveText('0')
})
test('móvil, deseos locales con edición, descarga y borrado', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  await page.locator('.actions [data-go=map]').click()
  await page.locator('#scene [data-go=horizonte]').click()
  await page.locator('#wish').fill('Un viaje <b>sin etiquetas</b>')
  await page.locator('#wishes form button.primary').click()
  await page.reload()
  await open(page, 'horizonte')
  await expect(page.locator('#saved p')).toHaveText('Un viaje <b>sin etiquetas</b>')
  await page.locator('[data-edit]').click()
  await page.locator('#wish').fill('Un helado')
  await page.locator('#wishes form button.primary').click()
  const pending = page.waitForEvent('download')
  await page.locator('#export').click()
  expect(JSON.parse(await readFile(await (await pending).path(), 'utf8'))).toEqual(['Un helado'])
  await page.locator('[data-remove]').click()
  await expect(page.locator('#saved p')).toHaveCount(0)
  expect(await page.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth)).toBeTruthy()
})
test('el mapa de portada ofrece los cinco años y todos los destinos en móvil y escritorio', async ({
  page,
}) => {
  await page.goto('./')
  await page.locator('.actions [data-go=map]').click()
  const destinations = await page
    .locator('#scene .links button')
    .evaluateAll((buttons) => buttons.map((b) => b.getAttribute('data-go')))
  expect(destinations).not.toContain('album')
  await expect(page.locator('[data-go=album]')).toHaveCount(0)
  await close(page)
  for (const [width, height] of [
    [320, 660],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#atlas .constellation small')).toHaveText([
      '2023',
      '2024',
      '2025',
      '2026',
      '2027',
    ])
    for (const id of destinations) await expect(page.locator(`.sky-links [data-go="${id}"]`)).toBeVisible()
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    await page.locator('#atlas [data-go=horizonte]').click()
    await expect(page.locator('#wish')).toBeVisible()
    await close(page)
  }
})

test('Lumos revela una carta fuera de la colección y Nox vuelve a ocultarla', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 })
  await page.goto('./')
  const wand = page.locator('#lumos')
  const star = page.locator('#secret-star')
  await expect(star).toBeHidden()
  await wand.press('Enter')
  await expect(wand).toHaveText('Nox')
  await expect(page.locator('#trail .step').last()).toHaveCSS('opacity', '1')
  await page.keyboard.press('Tab')
  await expect(star).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.secret-letter p')).toHaveText(hiddenLetter.text)
  await expect(page.locator('.secret-letter em')).toContainText(hiddenLetter.closing)
  await axe(page)
  await close(page)
  await expect(page.locator('#count')).toHaveText('0')
  await wand.click()
  await expect(star).toBeHidden()
  await expect(wand).toHaveText('Lumos')
  await page.locator('.actions [data-go=map]').click()
  await page.locator('[data-go=lumos]').click()
  await star.click()
  await page.locator('[data-go="genesis/guias"]').click()
  await expect(page.locator('.memory h3')).toContainText('guías de circuitos')
  await page.locator('[data-go=back]').click()
  await expect(page.locator('.secret-letter')).toBeVisible()
})
test('Los siete sobres de Refugio conservan sus cartas y firmas', async ({ page }) => {
  await page.goto('./#refugio')
  await expect(page.locator('.envelope .wax')).toHaveCount(refugio.length)
  for (const [i, [title, text]] of refugio.entries()) {
    const note = page.locator('.letters details').nth(i)
    await note.getByText(title).click()
    await expect(note.locator('p')).toHaveText(text)
    await expect(note.locator('em')).toHaveText('Con cariño, Tovi')
  }
  await axe(page)
})
test('Entre hechizos conecta el cine, los libros, la foto y el camino de luz', async ({ page }) => {
  await page.goto('./#tesoros')
  await page.locator('.shelf summary').click()
  const book = page.locator('.spellbook')
  await expect(book).toBeVisible()
  await axe(page)
  for (const [destination, title] of [
    ['aurora/tepeyac', 'Nuestra primera salida'],
    ['infinito/regalos', 'Historias para llevar'],
  ]) {
    await book.locator(`[data-go="${destination}"]`).click()
    await expect(page.locator('.memory h3')).toHaveText(title)
    await page.locator('[data-go=back]').click()
    await expect(book).toBeVisible()
  }
  await book.locator('.cinema-photo').click()
  await expect(page.locator('.caption')).toContainText('Avatar con el conjunto de Harry Potter')
  await page.locator('[data-go=back]').click()
  await book.locator('.spell-link').click()
  await expect(page.locator('#secret-star')).toBeVisible()
})
test('el contador avanza a medianoche en México y enlaza con el primer hola', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T05:59:00Z') })
  await page.clock.pauseAt(new Date('2026-12-29T05:59:59Z'))
  await page.goto('./')
  await page.locator('.sky-links [data-go=observatory]').click()
  await expect(page.locator('#hello-days')).toHaveText('1,106 días')
  await expect(page.locator('.first-hello')).toContainText('Holisssssssss')
  await page.clock.fastForward(1000)
  await expect(page.locator('#hello-days')).toHaveText('1,107 días')
  await expect(page.locator('#content')).not.toContainText(/Datos agregados|Corte al/)
  await expect(page.locator('#content')).toContainText('El cariño y el compromiso')
  await expect(page.locator('.numbers p')).toHaveText([
    '166,850Mensajes registrados',
    '1,008Días con mensajes',
    '27,005Multimedia omitido',
    '1,506Con “te quiero”',
    '278“Solecito” · palabra completa',
    '885“Tovi” · palabra completa',
  ])
  await page.locator('.first-hello button').click()
  await expect(page.locator('.memory')).toContainText('18 de diciembre de 2023')
  await expect(page.locator('.memory')).toContainText('Holisssssssss')
  await page.locator('[data-go=back]').click()
  await expect(page.locator('#hello-days')).toHaveText('1,107 días')
})

test('observatorio, cápsulas, pulsera y libros', async ({ page }) => {
  await page.goto('./')
  await open(page, 'observatory')
  await expect(page.locator('canvas#streak')).toHaveAttribute('data-count', '993')
  const phrases = page.locator('.phrase-pair article')
  await expect(phrases.locator('h4')).toHaveText(['“te amo”', '“te amito”'])
  await expect(phrases.locator('p')).toHaveText(['503 veces en 490 mensajes', '123 veces en 123 mensajes'])
  await expect(phrases.locator('dt')).toHaveText(['Tovi', 'Danna', 'Tovi', 'Danna'])
  await expect(phrases.locator('dd')).toHaveText([
    '461 veces en 448 mensajes',
    '42 veces en 42 mensajes',
    '40 veces en 40 mensajes',
    '83 veces en 83 mensajes',
  ])
  await page.locator('[data-year="2024"]').click()
  await expect(page.locator('#yearDetail')).toContainText('50,773')
  await axe(page)
  await close(page)
  await open(page, 'refuge')
  await expect(page.locator('.letters details')).toHaveCount(7)
  await page.locator('summary').nth(2).click()
  await expect(page.locator('details[open]')).toContainText('abachito')
  await close(page)
  await open(page, 'treasures')
  await expect(page.locator('.bracelet button')).toHaveCount(5)
  await page.locator('[data-key="3"]').click()
  await expect(page.locator('.dedication')).toContainText('diciembre')
  await expect(page.locator('.shelf summary')).toHaveText(['Entre hechizos'])
  await page.locator('.shelf summary').click()
  await expect(page.locator('details[open] p')).toBeVisible()
})
test('De Danna para Tovi permite leer las tres cartas desde la portada', async ({ page }) => {
  await page.goto('./')
  await page.locator('.sky-links [data-go=reflections]').click()
  await expect(page.locator('#scene-title')).toHaveText('De Danna para Tovi')
  await expect(page.locator('.reflections li')).toHaveCount(3)
  await expect(page.locator('.note-number')).toHaveText(['01', '02', '03'])
  await expect(page.locator('.reflections h3')).toContainText([
    'mi mejor amigo',
    'revivir',
    '¿por qué me amas?',
  ])
  const questions = page.locator('.reflections button')
  const letters = page.locator('.note-paper')
  await expect(letters.first()).toBeVisible()
  await expect(letters.nth(1)).toBeHidden()
  await expect(letters.last()).toBeHidden()
  await questions.first().press('Enter')
  await expect(questions.first()).toHaveAttribute('aria-expanded', 'false')
  await expect(letters.first()).toBeHidden()
  for (const [i, note] of reflections.entries()) {
    await questions.nth(i).click()
    await expect(questions.nth(i)).toHaveAttribute('aria-expanded', 'true')
    await expect(letters.nth(i)).toBeVisible()
    await expect(letters.nth(i).locator('p')).toHaveText(note.answer.split('\n\n'))
  }
  await expect(page.locator('.note-signature')).toHaveText(['Danna', 'Danna', 'Danna'])
  await axe(page)
  await close(page)
})
test('El enlace directo a las cartas funciona en móvil aunque falten las fotos', async ({ page }) => {
  await page.route('**/*/manifest.json', (r) => r.fulfill({ json: [] }))
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('./#para-tovi')
  const letters = page.locator('.note-paper')
  await expect(letters.first()).toBeVisible()
  await page.locator('.reflections button').nth(1).press('Space')
  await expect(letters.nth(1)).toBeVisible()
  await expect(letters.nth(1).locator('p')).toHaveText(reflections[1].answer.split('\n\n'))
  await expect(letters.nth(1).locator('img')).toHaveCount(0)
})
test('sin medios, Recuerdos ofrece volver al mapa estelar', async ({ page }) => {
  await page.route('**/*/manifest.json', (r) => r.fulfill({ json: [] }))
  await page.goto('./')
  await open(page, 'museum')
  await page.locator('#content [data-go=map]').click()
  await expect(page.locator('#scene-title')).toHaveText('Mapa estelar')
  await close(page)
  await open(page, 'music')
  await expect(page.locator('#player')).toContainText('silencio')
  await close(page)
  await open(page, 'letter')
  await expect(page.locator('#voice')).toHaveCount(0)
  await expect(page.locator('#line')).toContainText('Dannita')
})
test('Recuerdos muestra cada foto con su pie, en orden y sin fechas de relleno', async ({
  page,
  baseURL,
}) => {
  const prod = baseURL!.replace('4392', '4393')
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  await page.goto(prod)
  await page.getByRole('navigation', { name: 'Principal' }).getByText('Recuerdos').click()
  await expect(page.locator('#scene-title')).toHaveText('Recuerdos')
  await expect(page.locator('.heading .eyebrow')).toContainText('Museo de recuerdos')
  const published: Media[] = JSON.parse(await readFile('public/media/manifest.json', 'utf8'))
  const frames = published.filter((m) => m.type === 'photo' || m.type === 'video')
  const photos = frames.filter((m) => m.type === 'photo')
  expect(photos.length).toBeGreaterThan(0)
  await expect(page.locator('[data-go=album]')).toHaveCount(0)
  for (const item of frames) {
    if (item.type === 'photo') {
      await expect(page.locator('.front img')).toHaveAttribute('src', base + 'media/' + item.src)
      await page.locator('.front img').evaluate((img: HTMLImageElement) => img.decode())
      if (item.description) {
        await expect(page.locator('.front img')).toHaveAttribute('alt', item.description)
        await expect(page.locator('#exhibit .caption')).toContainText(item.description)
      }
      await expect(page.locator('#exhibit .caption')).not.toContainText(/Sin fecha|·\s*$/)
    }
    await page.locator('#next').click()
  }
  await page.locator('#grid').click()
  await expect(page.locator('.collage img')).toHaveCount(frames.length)
  await page.locator('.collage img').evaluateAll((images) =>
    Promise.all(
      images.map((el) => {
        const img = el as HTMLImageElement
        img.loading = 'eager'
        return img.decode()
      }),
    ),
  )
  await expect(page.locator('.photo-number')).toHaveText(frames.map((_, i) => String(i + 1)))
  await page.locator('.collage button').last().click()
  await expect(page.locator('#exhibit .bar')).toContainText(`Recuerdo ${frames.length} / ${frames.length}`)
  expect(urls.some((url) => url.includes('/_local/'))).toBe(false)
})

test('el enlace al mosaico abre las fotos numeradas en móvil', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 660 })
  await page.goto(baseURL!.replace('4392', '4393') + '#mosaico')
  await expect(page.locator('.photo-number').first()).toHaveText('1')
  await page.locator('.collage button').first().click()
  await expect(page.locator('#exhibit .bar')).toContainText('Recuerdo 1 /')
  await expect(page.locator('.caption')).not.toContainText(/Sin fecha|·\s*$/)
  expect(await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(1)
})

test('Infinito conserva el regalo físico y enlaza con Recuerdos', async ({ page }) => {
  await page.goto('./')
  await page.locator('#atlas [data-go=infinito]').click()
  await page.locator('[data-star=album]').click()
  await expect(page.locator('.memory')).toContainText('Te regalé un álbum')
  await page.locator('.memory [data-go=museum]').click()
  await expect(page.locator('#scene-title')).toHaveText('Recuerdos')
})

test('medios privados disponibles en desarrollo sin asociar fechas', async ({ page, request, baseURL }) => {
  const list = await (await request.get(baseURL + '_local/manifest.json')).json()
  test.skip(!list.filter((m: { type: string }) => m.type === 'photo').length)
  await page.goto('./')
  await open(page, 'museum')
  await expect(page.locator('.front img')).toHaveJSProperty('complete', true)
  await expect
    .poll(() => page.locator('.front img').evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0)
  await page.locator('.front').click()
  await expect(page.locator('.zoom')).toBeVisible()
  await page.locator('#slide').click()
  await expect(page.locator('#slide')).toContainText('Pausar')
  await page.locator('#grid').click()
  const published: Media[] = JSON.parse(await readFile('public/media/manifest.json', 'utf8'))
  const frames = [...published, ...list].filter((m) => m.type === 'photo' || m.type === 'video')
  await expect(page.locator('.collage button')).toHaveCount(new Set(frames.map((m) => m.id)).size)
})
test('archivos sintéticos, graduación, video, voz y volumen', async ({ page }) => {
  await fixtures(page)
  await page.goto('./')
  await page.locator('.c2').click()
  await page.locator('.eventphotos button').click()
  await expect(page.locator('.front img')).toBeVisible()
  await page.locator('#year').selectOption('infinito')
  await expect(page.locator('.caption')).toContainText('21 de julio')
  await page.locator('#year').selectOption('')
  await page.locator('#next').click()
  await expect(page.locator('video')).toBeVisible()
  await page.locator('video').evaluate((v: HTMLVideoElement) => v.play())
  await expect(page.locator('#exhibit .caption')).not.toContainText(/Sin fecha|·\s*$/)
  await close(page)
  await open(page, 'music')
  await page.locator('#play').click()
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Pausar')
  await page.locator('#mute').click()
  await expect(page.locator('#mute')).toHaveAttribute('aria-label', 'Activar sonido')
  await page.locator('#player input').fill('0.32')
  await page.locator('#play').click()
  await close(page)
  await open(page, 'letter')
  await page.locator('#voice').click()
  await expect(page.locator('#voice')).toHaveText('Pausar voz')
  await expect(page.locator('#line .farewell-signature')).toHaveText('— Tu Tovi ☀️')
})

test('gesto horizontal en museo, retorno al año y manejo de imagen rota', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await fixtures(page)
  await page.route('**/media/*-sm.webp', (r) => r.abort())
  await page.goto('./')
  await open(page, 'museum')
  await expect(page.locator('.fallback').first()).toBeVisible()
  const gallery = page.locator('#exhibit')
  await gallery.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 280, clientY: 330 }] })
  await gallery.dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: 45, clientY: 350 }] })
  await expect(gallery.locator('video')).toBeVisible()
  await gallery.dispatchEvent('touchstart', { touches: [{ identifier: 2, clientX: 60, clientY: 330 }] })
  await gallery.dispatchEvent('touchend', { changedTouches: [{ identifier: 2, clientX: 310, clientY: 360 }] })
  await page.getByRole('button', { name: 'Volver a Infinito' }).click()
  await expect(page.locator('.memory')).toContainText('Eso Tovii')
})
test('revisión privada de fotos sin publicar ni incorporar nombres originales', async ({ page }) => {
  const report = await readFile('.local/report.json', 'utf8').catch(() => null)
  test.skip(!report || !JSON.parse(report).items.length)
  await page.goto(pathToFileURL(resolve('.local/revision.html')).href)
  const card = page
    .locator('article')
    .filter({ has: page.locator('img') })
    .first()
  test.skip(!(await card.count()))
  await card.getByLabel('Autorizo publicar esta copia').check()
  await card.getByLabel('Recuerdo', { exact: true }).selectOption('graduacion')
  await expect(card.getByLabel('Constelación')).toHaveValue('infinito')
  const download = page.waitForEvent('download')
  await page.locator('footer button').click()
  const data = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(data[0].name).toBeUndefined()
  expect(data.some((row: { event: string }) => row.event === 'graduacion')).toBeTruthy()
})
test('carta leída a ritmo propio, pausa y transición final a Horizonte', async ({ page }) => {
  await page.goto('./')
  await page.locator('.sun').click()
  await page.locator('#sequence').click()
  await expect(page.locator('#sequence')).toContainText('Pausar secuencia')
  await page.locator('#sequence').click()
  for (let i = 0; i < 10; i++) await page.locator('#next').click()
  await expect(page.locator('#line')).toHaveText('Con todo mi cariño, tu Tovi.')
  await page.locator('#next').click()
  const ending =
    'Si algún día se te olvida lo mucho que significas para mí, vuelve aquí. Hice todo un universo para recordártelo.'
  await expect(page.locator('#line')).toContainText(ending)
  await expect(page.locator('#line .farewell-signature')).toHaveText('— Tu Tovi ☀️')
  await page.locator('#transcript').click()
  await expect(page.locator('#full blockquote')).toContainText(ending)
  await expect(page.locator('#full .farewell-signature')).toHaveText('— Tu Tovi ☀️')
  await page.locator('#transcript').click()
  await expect(page.locator('#sunrise')).toBeVisible()
  await page.locator('#next').click()
  await expect(page.locator('#scene-title')).toHaveText('Horizonte')
})
test('navegación compacta y cápsulas sin desbordamiento a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 })
  await page.goto('./')
  for (const id of [
    'genesis',
    'aurora',
    'infinito',
    'evolucion',
    'museum',
    'observatory',
    'refuge',
    'reflections',
    'horizonte',
    'treasures',
    'music',
    'collection',
    'letter',
  ]) {
    await open(page, id)
    await expect(page.locator('#content')).not.toHaveText('Abriendo…')
    expect(
      await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
      id,
    ).toBeLessThanOrEqual(1)
    await close(page)
  }
})

test('edición en el navegador sin autorizar la publicación ni alterar el manifiesto', async ({
  page,
  request,
  baseURL,
}) => {
  const items = await (await request.get(baseURL + '_local/manifest.json')).json()
  test.skip(!items.some((i: { type: string }) => i.type === 'photo'))
  const original = await readFile('public/media/manifest.json', 'utf8')
  await page.goto('./_local/revision.html')
  await expect(page.getByLabel('Autorizo publicar esta copia')).toHaveCount(0)
  const photo = page
    .locator('article')
    .filter({ has: page.locator('img') })
    .first()
  const resource = (await photo.locator('img').getAttribute('src'))!.slice(2)
  const published = JSON.parse(original).some((item: { src: string }) => item.src === resource)
  await photo.getByLabel('Recuerdo', { exact: true }).selectOption('graduacion')
  await photo.getByLabel('Carta final').check()
  await expect(photo.getByLabel('Página del álbum')).toHaveCount(0)
  await page.getByRole('button', { name: 'Guardar borrador y ver el universo' }).click()
  await page.waitForURL(baseURL!)
  await page.locator('.c2').click()
  await expect(page.locator('.eventphotos button')).toHaveCount(1)
  await close(page)
  await open(page, 'letter')
  await expect(page.locator('.letterScene img')).toHaveAttribute(
    'src',
    base + (published ? 'media/' : '_local/') + resource,
  )
  expect(await readFile('public/media/manifest.json', 'utf8')).toBe(original)
})

test('audio privado por acción explícita y atenuación al abrir la carta', async ({
  page,
  request,
  baseURL,
}) => {
  const items = await (await request.get(baseURL + '_local/manifest.json')).json()
  const track = items.find((i: { type: string }) => i.type === 'music')
  test.skip(!track)
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.addInitScript(() => {
    const AudioClass = window.Audio
    window.Audio = class extends AudioClass {
      constructor(url?: string) {
        super(url)
        this.muted = true
        Object.assign(window, { playerUnderTest: this })
      }
    }
  })
  await page.goto('./')
  await open(page, 'music')
  await expect(page.locator('#play')).toBeVisible()
  expect(requests.some((r) => r.endsWith('.mp3'))).toBe(false)
  await page.locator('#play').click()
  const sample = () =>
    page.evaluate(() => {
      const audio = (window as typeof window & { playerUnderTest: HTMLAudioElement }).playerUnderTest
      return { time: audio.currentTime, volume: audio.volume }
    })
  await expect.poll(async () => (await sample()).time).toBeGreaterThan(0.1)
  expect(requests.some((r) => r.includes('/_local/') && r.endsWith('.mp3'))).toBeTruthy()
  await close(page)
  await page.locator('.sun').click()
  await expect.poll(async () => (await sample()).volume).toBeLessThan(0.1)
  await close(page)
  await expect.poll(async () => (await sample()).volume).toBeGreaterThan(0.5)
})

test('el servidor de desarrollo resguarda originales e informes', async ({ request, baseURL }) => {
  const raw = await readFile('.local/report.json', 'utf8').catch(() => null)
  test.skip(!raw)
  const source = JSON.parse(raw!).items as { type: string; name: string }[]
  const first = source.find((m) => m.type === 'photo')
  const music = source.find((m) => m.type === 'music')
  for (const entry of [
    first?.name,
    music?.name,
    '.local/report.json',
    '.local/huellas-originales.json',
  ].filter(Boolean)) {
    const path = entry!.split(/[\\/]/).map(encodeURIComponent).join('/')
    const res = await request.get(baseURL + path)
    expect([403, 404].includes(res.status()), 'El original debe quedar fuera del servidor').toBeTruthy()
  }
})
