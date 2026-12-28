import { preview } from 'astro'
import { firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
const host = '127.0.0.1'
import { base } from '../deployment.mjs'
const server = await preview({ server: { host, port: 4394 }, logLevel: 'error' })
try {
  for (const engine of [firefox, webkit]) {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        reducedMotion: 'reduce',
      })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(11000)
      await page.goto('http://' + host + ':4394' + base)
      await page.locator('.c1').click()
      await page.locator('[data-star=solecito]').click()
      assert.match(await page.locator('.memory').innerText(), /23.*2024/s)
      await page.locator('[data-go=home]').click()
      await page.locator('.sun').click()
      await page.locator('#transcript').click()
      assert.match(await page.locator('#full').innerText(), /Feliz año nuevo, Dannita/)
      await page.locator('#future').click()
      await page.locator('#wish').fill('Un viaje')
      await page.locator('#wishes .primary').click()
      assert.equal(await page.locator('#saved p').textContent(), 'Un viaje')
      assert.deepEqual(errors, [])
      console.log(engine.name(), browser.version(), 'OK')
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.stop()
}
