import { describe, expect, it, vi } from 'vitest'

// The setup file sells every size with no deals; here the real launch
// configuration, deals and bundles are loaded instead.
async function launchCatalogue() {
  vi.resetModules()
  vi.doUnmock('./launch')
  vi.doUnmock('./deals')
  const products = await import('./products')
  const bundles = await import('../lib/bundles')
  const cart = await import('../context/cart-context')
  return { ...products, ...bundles, ...cart }
}

describe('the launch catalogue', () => {
  it('sells the 50 ml spray and no other size', async () => {
    const { PRODUCTS, ALL_PRODUCTS, KINDS_ON_SALE } = await launchCatalogue()
    expect(PRODUCTS.length).toBeGreaterThan(0)
    for (const product of PRODUCTS) expect(product.formats.map((entry) => entry.id)).toEqual(['spray50'])
    expect([...KINDS_ON_SALE]).toEqual(['spray'])
    // Every size stays in the data, ready to be put on sale.
    expect(ALL_PRODUCTS.some((product) => product.formats.some((entry) => entry.id === 'full'))).toBe(true)
  })

  it('holds back a fragrance with no 50 ml, without deleting it', async () => {
    const { PRODUCTS_BY_ID, ALL_PRODUCTS } = await launchCatalogue()
    expect(PRODUCTS_BY_ID['ward-taifi']).toBeUndefined()
    expect(ALL_PRODUCTS.find((product) => product.id === 'ward-taifi')).toBeDefined()
  })

  it('applies each deal as the price, keeping the usual one to strike through', async () => {
    const { DEAL_PRODUCTS, ALL_PRODUCTS } = await launchCatalogue()
    expect(DEAL_PRODUCTS.length).toBeGreaterThan(0)
    for (const product of DEAL_PRODUCTS) {
      const [entry] = product.formats
      const usual = ALL_PRODUCTS.find((p) => p.id === product.id).formats.find((f) => f.id === entry.id)
      expect(entry.compareAtFils).toBe(usual.priceFils)
      expect(entry.priceFils).toBeLessThan(usual.priceFils)
    }
  })

  it('takes each complete bundle off the bag, once per set', async () => {
    const { BUNDLES_ON_SALE, detailLines, cartTotals } = await launchCatalogue()
    const bundle = BUNDLES_ON_SALE[0]
    expect(bundle.savingFils).toBeGreaterThan(0)
    const lines = bundle.items.map((item) => ({ productId: item.product.id, formatId: item.format.id, qty: 2 }))
    const totals = cartTotals(detailLines(lines))
    expect(totals.bundleDiscountFils).toBe(2 * bundle.savingFils)
    expect(totals.subtotalFils - totals.bundleDiscountFils).toBe(2 * bundle.priceFils)
    // One item alone saves nothing.
    expect(cartTotals(detailLines(lines.slice(0, 1))).bundleDiscountFils).toBe(0)
  })
})
