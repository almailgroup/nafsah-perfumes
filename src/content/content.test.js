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
      expect(bundle.name.en && bundle.name.ar, bundle.id).toBeTruthy()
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
    const files = Object.fromEntries(config.collections[0].files.map((file) => [file.name, file]))
    const products = (await import('./products.json')).default.products
    const productFields = new Set(files.products.fields[0].fields.map((field) => field.name))
    for (const product of products) {
      for (const key of Object.keys(product)) expect(productFields.has(key), `products: ${key}`).toBe(true)
    }
    const bundleFields = new Set(files.bundles.fields[0].fields.map((field) => field.name))
    for (const bundle of (await import('./bundles.json')).default.bundles) {
      for (const key of Object.keys(bundle)) expect(bundleFields.has(key), `bundles: ${key}`).toBe(true)
    }
    expect(config.backend).toMatchObject({ name: 'github', repo: 'almailgroup/nafsah-perfumes', branch: 'main' })
  })
})
