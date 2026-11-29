/**
 * Catalogue data for the Nafsah house.
 *
 * Every fragrance carries a `palette` used by <BottleVisual /> to render its
 * image placeholder, so the grid stays visually rich without binary assets.
 * Prices are integer fils (1 KWD = 1000 fils) on each entry of `formats`.
 * Ids are enumerated in ./taxonomy and notes come from ./notes; the shape is
 * checked by ./schema in the tests.
 *
 * Longevity, sillage and heat resistance are the house's own guidance, not
 * customer ratings. Ratings come only from real reviews.
 */

import { NOTES } from './notes'
import { byId, FAMILIES, FORMAT_BY_ID } from './taxonomy'

/** Note objects from their ids. */
import CONTENT from '../content/products.json'
import { DEALS } from './deals'
import { SELLING_FORMATS } from './launch'

const notes = (...ids) => ids.map((id) => NOTES[id]).filter(Boolean)

/** One entry of the size toggle, at the format's standard volume. */
const format = (id, priceFils) => ({ id, ml: FORMAT_BY_ID[id]?.ml, priceFils })

/** Whole dinars with fils (75.5) to integer fils (75500), as the shop counts money. */
const toFils = (kwd) => Math.round(Number(kwd) * 1000)

/**
 * A product as the admin edits it (src/content/products.json) in the shape
 * the shop reads: notes resolved to note objects, sizes to formats priced in
 * fils, the family profile as an object, empty optional fields dropped.
 */
function fromContent(entry) {
  const { sizes = [], topNotes = [], heartNotes = [], baseNotes = [], familyProfile = [], images = [], layering = [], ...rest } = entry
  return {
    ...rest,
    familyProfile: Object.fromEntries(familyProfile.map((share) => [share.family, Number(share.share)])),
    topNotes: notes(...topNotes),
    heartNotes: notes(...heartNotes),
    baseNotes: notes(...baseNotes),
    layering: layering.map(({ productId, name, ...pairing }) => ({
      ...pairing,
      ...(productId ? { productId } : {}),
      ...(name?.en ? { name } : {}),
    })),
    formats: sizes.map((size) => format(size.size, toFils(size.price))),
    ...(images.length ? { images: images.map((image) => (typeof image === 'string' ? image : image?.src)).filter(Boolean) } : {}),
  }
}

/**
 * Every fragrance the house makes, with every size it comes in, as managed
 * in the admin (nafsah.com/admin → Products, saved to
 * src/content/products.json). The shop reads PRODUCTS below: the same list
 * cut to the sizes on sale (Shop settings) and with any deal applied (Deals).
 */
export const ALL_PRODUCTS = CONTENT.products.map(fromContent)

/** Fast lookup used by the cart to re-hydrate line items. */
const selling = (entry) => !SELLING_FORMATS || SELLING_FORMATS.includes(entry.id)

// A deal replaces the price and keeps the usual one as compareAtFils.
const withDeal = (product) => (entry) => {
  const deal = DEALS.find((d) => d.productId === product.id && d.formatId === entry.id)
  return deal && deal.priceFils < entry.priceFils
    ? { ...entry, priceFils: deal.priceFils, compareAtFils: entry.priceFils }
    : entry
}

/**
 * The catalogue the shop sells: each fragrance with only its sizes on sale,
 * deals applied, and none that has no size on sale (it stays in
 * ALL_PRODUCTS for when one is added).
 */
export const PRODUCTS = ALL_PRODUCTS.map((product) => ({
  ...product,
  formats: product.formats.filter(selling).map(withDeal(product)),
})).filter((product) => product.formats.length > 0)

/** The families with at least one fragrance on sale, in FAMILIES order. */
export const FAMILIES_ON_SALE = FAMILIES.filter((family) => PRODUCTS.some((product) => product.family === family.id))

/** Whether a product carries a deal on any size on sale. */
export const hasDeal = (product) => product.formats.some((entry) => entry.compareAtFils)

/** The products on a deal, in catalogue order. */
export const DEAL_PRODUCTS = PRODUCTS.filter(hasDeal)

export const PRODUCTS_BY_ID = byId(PRODUCTS)

/**
 * Catalogue numbers are positional and stable: the house numbers its
 * fragrances in the order they joined the collection, and the number is
 * printed on every label. New fragrances are appended, never inserted.
 */
export const CATALOGUE_NUMBERS = Object.fromEntries(
  PRODUCTS.map((product, index) => [product.id, String(index + 1).padStart(2, '0')]),
)

/** The bottles and oils of a fragrance — every format except the sample vial. */
export const bottleFormats = (product) =>
  product.formats.filter((entry) => FORMAT_BY_ID[entry.id]?.kind !== 'sample')

/** The "from" price: the cheapest bottle or oil, never the sample. */
export const fromPriceFils = (product) =>
  Math.min(...bottleFormats(product).map((entry) => entry.priceFils))

/** One format of a fragrance, or null when it is not offered. */
export const formatOf = (product, formatId) =>
  product?.formats.find((entry) => entry.id === formatId) ?? null

/** Oils are always attar; every other format is the fragrance's own concentration. */
export const concentrationFor = (product, formatId) =>
  FORMAT_BY_ID[formatId]?.kind === 'oil' ? 'attar' : product.concentration

/** Top, heart and base notes in pyramid order. */
export const allNotes = (product) => [
  ...product.topNotes,
  ...product.heartNotes,
  ...product.baseNotes,
]

/**
 * Price filter bounds across every bottle and oil (samples excluded), in fils,
 * rounded out to whole dinars so a one-dinar slider step lands on both ends.
 */
const BOTTLE_PRICES = PRODUCTS.flatMap((product) =>
  bottleFormats(product).map((entry) => entry.priceFils),
)

/** { minFils, maxFils } round a list of prices, out to whole dinars. */
const boundsOf = (prices, fallback = null) =>
  prices.length
    ? {
        minFils: Math.floor(Math.min(...prices) / 1000) * 1000,
        maxFils: Math.ceil(Math.max(...prices) / 1000) * 1000,
      }
    : fallback

export const PRICE_BOUNDS = boundsOf(BOTTLE_PRICES)

/**
 * The same bounds for each view of /shop (docs/redesign.md §5): `all` is
 * every bottle and oil (PRICE_BOUNDS itself), and `spray`, `oil` and
 * `sample` the formats of that FORMATS kind alone — the price range follows
 * the view, and the samples' bounds sit far below the bottles'.
 */
const pricesOfKind = (kind) =>
  PRODUCTS.flatMap((product) =>
    product.formats.filter((entry) => FORMAT_BY_ID[entry.id]?.kind === kind).map((entry) => entry.priceFils),
  )

export const PRICE_BOUNDS_BY_FORMAT = Object.freeze({
  all: PRICE_BOUNDS,
  // A kind with nothing on sale keeps the whole range, so its slider still works.
  spray: Object.freeze(boundsOf(pricesOfKind('spray'), PRICE_BOUNDS)),
  oil: Object.freeze(boundsOf(pricesOfKind('oil'), PRICE_BOUNDS)),
  sample: Object.freeze(boundsOf(pricesOfKind('sample'), PRICE_BOUNDS)),
})

/** Which FORMATS kinds ('spray', 'oil', 'sample') have something on sale. */
export const KINDS_ON_SALE = new Set(
  PRODUCTS.flatMap((product) => product.formats.map((entry) => FORMAT_BY_ID[entry.id]?.kind)).filter(Boolean),
)

/** Whether any product on sale comes in a FORMATS kind. */
export const kindOnSale = (kind) => KINDS_ON_SALE.has(kind)
