/*
 * Bundles (src/data/bundles.js) joined to the catalogue on sale, and what a
 * bag saves through them.
 */
import { BUNDLES } from '../data/bundles'
import { PRODUCTS_BY_ID, formatOf } from '../data/products'

/**
 * A bundle with its items resolved to products and formats on sale, its
 * usual price (the items apart) and its saving; null when an item is not on
 * sale, so a bundle never offers what the shop cannot sell.
 */
export function resolveBundle(bundle) {
  const items = []
  for (const item of bundle.items) {
    const product = PRODUCTS_BY_ID[item.productId]
    const format = product ? formatOf(product, item.formatId) : null
    if (!format) return null
    items.push({ product, format })
  }
  const regularFils = items.reduce((sum, item) => sum + item.format.priceFils, 0)
  return { ...bundle, items, regularFils, savingFils: Math.max(0, regularFils - bundle.priceFils) }
}

/** The bundles the shop can sell now, each resolved. */
export const BUNDLES_ON_SALE = BUNDLES.map(resolveBundle).filter(Boolean)

const key = (productId, formatId) => `${productId}:${formatId}`

/**
 * What the bag saves through bundles: each bundle, in order, takes as many
 * complete sets as the lines still hold (a bottle counts towards one bundle
 * only). Lines: { productId, formatId, qty }.
 * → [{ bundle, sets, savingFils }] for bundles with at least one set.
 */
export function bundleSavings(lines, bundles = BUNDLES_ON_SALE) {
  const pool = new Map()
  for (const line of lines) pool.set(key(line.productId, line.formatId), (pool.get(key(line.productId, line.formatId)) ?? 0) + line.qty)
  const savings = []
  for (const bundle of bundles) {
    if (!bundle.savingFils) continue
    const keys = bundle.items.map((item) => key(item.product.id, item.format.id))
    const sets = Math.min(...keys.map((k) => pool.get(k) ?? 0))
    if (sets <= 0) continue
    for (const k of keys) pool.set(k, pool.get(k) - sets)
    savings.push({ bundle, sets, savingFils: sets * bundle.savingFils })
  }
  return savings
}
