// Shared by Astro, local preview and the browser tests.
export const site = process.env.SITE_URL || 'https://sebastmc.github.io'
const path = (process.env.BASE_PATH || '/Nuestro-Universo/').replace(/^\/+|\/+$/g, '')
export const base = path ? '/' + path + '/' : '/'
