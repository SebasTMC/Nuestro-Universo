import { defineConfig } from 'astro/config'
import { readFile } from 'node:fs/promises'

import { base, site } from './deployment.mjs'
// Only the loopback development server exposes sanitized private previews.
const preview = {
  name: 'private-media',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      const prefix = [base.replace(/\/$/, '') + '/_local/', '/_local/'].find((p) =>
        url.pathname.startsWith(p),
      )
      if (!prefix) return next()
      const file = url.pathname.slice(prefix.length)
      if (
        !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
        !/^(?:manifest\.json|revision\.html|[a-f0-9]{20}(?:-sm\.webp|\.(?:webp|mp4|mp3)))$/.test(file)
      ) {
        res.writeHead(403).end()
        return
      }
      try {
        const data = await readFile(new URL('./.local/media/' + file, import.meta.url))
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
        res.setHeader('X-Frame-Options', 'DENY')
        if (file === 'revision.html') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(data)
          return
        }
        res.setHeader(
          'Content-Type',
          file.endsWith('json')
            ? 'application/json'
            : file.endsWith('mp4')
              ? 'video/mp4'
              : file.endsWith('mp3')
                ? 'audio/mpeg'
                : 'image/webp',
        )
        res.end(data)
      } catch {
        if (file === 'manifest.json') res.end('[]')
        else res.writeHead(404).end()
      }
    })
  },
}
export default defineConfig({
  output: 'static',
  site,
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js/ }] },
        },
      },
    },
    plugins: [preview],
    server: {
      fs: {
        deny: [
          '**/.env*',
          '**/.git/**',
          '**/.local/**',
          '**/*.{crt,pem,key}',
          '**/{FOTOS,VIDEOS,VOZ,MUSICA,RECUERDOS,originales}/**',
          '**/*.aac',
          '**/revision*.json',
          '**/*WhatsApp*',
        ],
      },
    },
  },
})
