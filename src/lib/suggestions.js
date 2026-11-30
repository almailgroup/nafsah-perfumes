/*
 * "Complete your order": what to suggest beside a fragrance or a bag. Pure,
 * so the product page, the bag and the tests read the same rules.
 *
 * For a fragrance, in order: the partners its layering guide names, then
 * others of its family in the same category, then the bestsellers, then the
 * rest of the shop; never the fragrance itself or what is already chosen.
 */
import { PRODUCTS, PRODUCTS_BY_ID, isSoldOut } from '../data/products'
import { BUNDLES_ON_SALE } from './bundles'

const categoryOf = (product) => product.category ?? 'perfume'

/** The size a suggestion adds: the fragrance's first on sale (the 50 ml spray) that is in stock. */
export const suggestedFormat = (product) => product.formats.find((entry) => !isSoldOut(entry)) ?? product.formats[0]

/** Whether a fragrance has a size in stock to suggest. */
const inStock = (product) => product.formats.some((entry) => !isSoldOut(entry))

/** Up to `max` fragrances to suggest beside `product`, skipping the ids in `exclude`. */
export function suggestFor(product, { exclude = [], max = 3 } = {}) {
  if (!product) return []
  const skip = new Set([product.id, ...exclude])
  const picked = []
  const offer = (candidate) => {
    if (!candidate || skip.has(candidate.id) || picked.length >= max || !inStock(candidate)) return
    skip.add(candidate.id)
    picked.push(candidate)
  }
  for (const pairing of product.layering ?? []) offer(PRODUCTS_BY_ID[pairing.productId])
  for (const candidate of PRODUCTS) {
    if (candidate.family === product.family && categoryOf(candidate) === categoryOf(product)) offer(candidate)
  }
  for (const candidate of PRODUCTS) if (candidate.bestseller) offer(candidate)
  for (const candidate of PRODUCTS) offer(candidate)
  return picked
}

/** The gift sets on sale that hold `productId`. */
export const bundlesWith = (productId) =>
  BUNDLES_ON_SALE.filter((bundle) => bundle.items.some((item) => item.product.id === productId))

/** The price of fragrances bought together: each at its suggested size. */
export const togetherFils = (products) => products.reduce((sum, product) => sum + suggestedFormat(product).priceFils, 0)

/**
 * For a bag (lines: { productId, formatId }):
 * - `finish`: the first gift set the bag already holds part of, with the
 *   items it still needs (adding them takes its saving), or null;
 * - `products`: up to `max` fragrances to suggest, taken in turn from the
 *   suggestions for each fragrance in the bag, none already in it.
 */
export function suggestForCart(lines, { max = 3 } = {}) {
  const inBag = new Set(lines.map((line) => line.productId))
  const held = new Set(lines.map((line) => `${line.productId}:${line.formatId}`))

  let finish = null
  for (const bundle of BUNDLES_ON_SALE) {
    if (!bundle.savingFils) continue
    const missing = bundle.items.filter((item) => !held.has(`${item.product.id}:${item.format.id}`))
    if (missing.length && missing.length < bundle.items.length) {
      finish = { bundle, missing }
      break
    }
  }

  const finishing = new Set(finish ? finish.missing.map((item) => item.product.id) : [])
  const lists = [...inBag]
    .map((id) => PRODUCTS_BY_ID[id])
    .filter(Boolean)
    .map((product) => suggestFor(product, { exclude: [...inBag, ...finishing], max }))
  const products = []
  const seen = new Set()
  for (let i = 0; products.length < max && lists.some((list) => i < list.length); i += 1) {
    for (const list of lists) {
      const candidate = list[i]
      if (candidate && !seen.has(candidate.id) && products.length < max) {
        seen.add(candidate.id)
        products.push(candidate)
      }
    }
  }
  return { finish, products }
}
