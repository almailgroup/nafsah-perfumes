import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url))

describe('the installable app', () => {
  const manifest = JSON.parse(readFileSync(root('public/manifest.webmanifest'), 'utf8'))

  it('names the app, opens it standalone at the shop root, and gives it its icons', () => {
    expect(manifest).toMatchObject({ name: 'Nafsah Perfumes', short_name: 'NAFSAH', display: 'standalone', scope: '/' })
    expect(manifest.start_url.startsWith('/')).toBe(true)
    const sizes = manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose}`)
    expect(sizes).toEqual(expect.arrayContaining(['192x192 any', '512x512 any', '512x512 maskable']))
    for (const icon of manifest.icons) expect(existsSync(root(`public${icon.src}`)), icon.src).toBe(true)
    for (const shortcut of manifest.shortcuts) expect(shortcut.url.startsWith('/')).toBe(true)
  })

  it('keeps an offline page, and a service worker that skips the admin and other sites', () => {
    expect(readFileSync(root('public/offline.html'), 'utf8')).toContain('noindex')
    const sw = readFileSync(root('src/pwa/sw.js'), 'utf8')
    expect(sw).toContain("'__BUILD_ID__'")
    expect(sw).toContain("startsWith('/admin')")
    expect(sw).toContain('url.origin !== self.location.origin')
    expect(sw).toContain("'/offline.html'")
  })
})
