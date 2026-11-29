import { describe, expect, it, vi } from 'vitest'

// What the admin saves must always build a working shop: these checks run
// in CI before every deploy, so a mistake leaves the live site as it was.
describe('the admin content', () => {
  it('names only real fragrances and sizes in deals and bundles, with prices', async () => {
    vi.resetModules()
    vi.doUnmock('../data/launch')
    vi.doUnmock('../data/deals')
    const { ALL_PRODUCTS } = await import('../data/products')
    const deals = (await import('./deals.json')).default.deals
    const bundles = (await import('./bundles.json')).default.bundles
    const sold = (product, size) => ALL_PRODUCTS.find((p) => p.id === product)?.formats.some((f) => f.id === size)
    for (const deal of deals) {
      expect(sold(deal.product, deal.size), `deal on ${deal.product} ${deal.size}`).toBe(true)
      expect(Number(deal.price)).toBeGreaterThan(0)
    }
    for (const bundle of bundles) {
      expect(bundle.items.length, bundle.id).toBeGreaterThanOrEqual(2)
      for (const item of bundle.items) expect(sold(item.product, item.size), `${bundle.id}: ${item.product}`).toBe(true)
      expect(Number(bundle.price)).toBeGreaterThan(0)
      expect(bundle.name_en && bundle.name_ar, bundle.id).toBeTruthy()
    }
  })

  it('keeps the shop settings in range', async () => {
    const settings = (await import('./settings.json')).default
    const { FORMAT_BY_ID } = await import('../data/taxonomy')
    for (const size of settings.sizesOnSale) expect(FORMAT_BY_ID[size], size).toBeDefined()
    const d = settings.delivery
    expect(d.sameDayCutoffHour).toBeGreaterThanOrEqual(0)
    expect(d.sameDayCutoffHour).toBeLessThanOrEqual(23)
    for (const key of ['freeDeliveryFrom', 'deliveryFee', 'remoteSurcharge', 'remoteExtraDays', 'returnWindowDays']) {
      expect(Number(d[key]), key).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('the admin forms', () => {
  it('cover every field the content files hold, so a save never drops one', async () => {
    const { readFileSync } = await import('node:fs')
    const text = readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8')
    const config = JSON.parse(text.slice(text.indexOf('{')))
    const collection = Object.fromEntries(config.collections.map((c) => [c.name, c]))
    const names = (fields) => new Set(fields.map((field) => field.name))

    // Products: one file each; the essentials at the top, `details` and `advanced` folded in.
    const top = names(collection.products.fields)
    const nested = Object.fromEntries(collection.products.fields.filter((f) => f.fields).map((f) => [f.name, names(f.fields)]))
    const files = import.meta.glob('./products/*.json', { eager: true, import: 'default' })
    expect(Object.keys(files).length).toBeGreaterThan(0)
    for (const [path, product] of Object.entries(files)) {
      for (const [key, value] of Object.entries(product)) {
        expect(top.has(key), `${path}: ${key}`).toBe(true)
        if (nested[key] && value && typeof value === 'object' && !Array.isArray(value)) {
          for (const inner of Object.keys(value)) expect(nested[key].has(inner), `${path}: ${key}.${inner}`).toBe(true)
        }
      }
    }

    const shopFiles = Object.fromEntries(collection.shop.files.map((file) => [file.name, file]))
    const bundleFields = names(shopFiles.bundles.fields[0].fields)
    for (const bundle of (await import('./bundles.json')).default.bundles) {
      for (const key of Object.keys(bundle)) expect(bundleFields.has(key), `bundles: ${key}`).toBe(true)
    }
    expect(config.backend).toMatchObject({ name: 'github', repo: 'almailgroup/nafsah-perfumes', branch: 'main' })
    expect(collection.products.folder).toBe('src/content/products')
  })
})
