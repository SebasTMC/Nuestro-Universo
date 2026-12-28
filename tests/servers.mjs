import { dev, preview } from 'astro'
await dev({
  server: { host: '127.0.0.1', port: 4392 },
  vite: { cacheDir: 'node_modules/.vite-tests' },
  logLevel: 'error',
})
await preview({ server: { host: '127.0.0.1', port: 4393 }, logLevel: 'error' })
