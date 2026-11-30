import { describe, expect, it } from 'vitest'
import { bundlesWith, suggestFor, suggestForCart, suggestedFormat, togetherFils } from './suggestions'
import { BUNDLES_ON_SALE } from './bundles'
import { PRODUCTS, PRODUCTS_BY_ID } from '../data/products'

describe('suggestFor', () => {
  it('leads with the layering partners, never the fragrance itself or what is excluded, three at most', () => {
    for (const product of PRODUCTS) {
      const picked = suggestFor(product)
      expect(picked.length).toBeLessThanOrEqual(3)
      expect(picked.map((p) => p.id)).not.toContain(product.id)
      expect(new Set(picked.map((p) => p.id)).size).toBe(picked.length)
      const partners = (product.layering ?? []).map((pairing) => pairing.productId).filter((id) => PRODUCTS_BY_ID[id])
      const leading = [...new Set(partners)].filter((id) => id !== product.id).slice(0, 3)
      expect(picked.slice(0, leading.length).map((p) => p.id)).toEqual(leading)
    }
    const first = suggestFor(PRODUCTS[0])[0]
    expect(suggestFor(PRODUCTS[0], { exclude: [first.id] }).map((p) => p.id)).not.toContain(first.id)
  })

  it('prices fragrances bought together at their suggested size', () => {
    const picked = PRODUCTS.slice(0, 3)
    expect(togetherFils(picked)).toBe(picked.reduce((sum, p) => sum + suggestedFormat(p).priceFils, 0))
  })
})

describe('gift sets', () => {
  it('finds the sets that hold a fragrance', () => {
    for (const bundle of BUNDLES_ON_SALE) {
      for (const item of bundle.items) expect(bundlesWith(item.product.id)).toContain(bundle)
    }
  })

  it('offers to finish a set the bag holds part of, and suggests nothing already in the bag', () => {
    const bundle = BUNDLES_ON_SALE.find((entry) => entry.savingFils > 0)
    const [first, ...rest] = bundle.items
    const lines = [{ productId: first.product.id, formatId: first.format.id, qty: 1 }]
    const { finish, products } = suggestForCart(lines)
    expect(finish.bundle.id).toBe(bundle.id)
    expect(finish.missing.map((item) => item.product.id)).toEqual(rest.map((item) => item.product.id))
    expect(products.map((p) => p.id)).not.toContain(first.product.id)
    for (const item of finish.missing) expect(products.map((p) => p.id)).not.toContain(item.product.id)
    expect(suggestForCart([])).toEqual({ finish: null, products: [] })
  })
})
