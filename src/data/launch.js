import SETTINGS from '../content/settings.json'

/**
 * What the shop sells right now, as set in the admin (nafsah.com/admin →
 * Shop settings → Sizes on sale, saved to src/content/settings.json).
 *
 * Every product keeps all the sizes the house makes (src/data/products.js,
 * ALL_PRODUCTS); this list decides which of them are on sale. For the launch
 * that is the 50 ml spray alone, so the cards, the product page, the bag,
 * the filters and the menus show 50 ml and nothing else, and a product with
 * no size on sale (the two perfume oils, sold by the tola) is held back
 * until it has one.
 *
 * To sell another size, tick it in Shop settings — 'full' (100 ml), 'tola'
 * and 'quarter-tola' for the oils, 'sample' for the 2 ml vial — and give each
 * product its price for that size. An empty list sells every size the data
 * holds.
 */
export const SELLING_FORMATS = SETTINGS.sizesOnSale?.length ? SETTINGS.sizesOnSale : null
