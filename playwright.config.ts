import { defineConfig } from '@playwright/test'
import { base as path } from './deployment.mjs'
const url = 'http://127.0.0.1:4392' + path
const preview = 'http://127.0.0.1:4393' + path
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 35000,
  workers: 2,
  retries: 0,
  use: {
    baseURL: url,
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: { command: 'node tests/servers.mjs', url: preview, timeout: 90000 },
})
