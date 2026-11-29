import CONTENT from '../content/bundles.json'

/**
 * Bundles: fragrances sold together for less than apart. Adding a bundle puts
 * each of its items in the bag; the bag then takes the bundle saving off for
 * every complete set it holds (src/context/cart-context.js, cartTotals).
 * Managed in the admin (nafsah.com/admin → Bundles, saved to
 * src/content/bundles.json, prices in KWD).
 *
 * → [{ id, name, blurb, items: [{ productId, formatId }], priceFils }]
 */
export const BUNDLES = CONTENT.bundles.map((bundle) => ({
  id: bundle.id,
  name: { en: bundle.name_en, ar: bundle.name_ar },
  blurb: { en: bundle.blurb_en, ar: bundle.blurb_ar },
  items: bundle.items.map((item) => ({ productId: item.product, formatId: item.size })),
  priceFils: Math.round(Number(bundle.price) * 1000),
}))
