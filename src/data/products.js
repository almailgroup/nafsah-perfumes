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
import { byId, FAMILIES, FORMAT_BY_ID, FORMATS } from './taxonomy'

/** Note objects from their ids. */
import { DEALS } from './deals'
import { SELLING_FORMATS } from './launch'

const notes = (...ids) => ids.map((id) => NOTES[id]).filter(Boolean)

/** One entry of the size toggle, at the format's standard volume. */
const format = (id, priceFils) => ({ id, ml: FORMAT_BY_ID[id]?.ml, priceFils })

/** Whole dinars with fils (75.5) to integer fils (75500), as the shop counts money. */
const toFils = (kwd) => Math.round(Number(kwd) * 1000)

const FORMAT_ORDER = Object.fromEntries(FORMATS.map((entry, index) => [entry.id, index]))

// What a product added in the admin takes until its details are filled in.
const DEFAULT_PALETTE = { from: '#7a7a7a', via: '#a6a6a6', to: '#d6d6d6', glass: '#4d4d4d' }
const LATEST_YEAR = new Date().getFullYear()

// The admin keeps each text as two plain fields, `<key>_en` and `<key>_ar`.
const bilingual = (source, key) => (source?.[`${key}_en`] ? { en: source[`${key}_en`], ar: source[`${key}_ar`] ?? '' } : null)
const textFields = (key) => [`${key}_en`, `${key}_ar`]

/**
 * A product as the admin saves it (src/content/products/<id>.json: the
 * essentials at the top, `details` and `advanced` beneath) in the shape the
 * shop reads. The id is the file name. Notes resolve to note objects, sizes to
 * formats priced in fils and in display order, the family mix to an object;
 * anything left blank takes a quiet default, so a product added with only a
 * name, a description line and a 50 ml price is already sellable.
 */
const RATING = (value) => {
  const n = Math.round(Number(value))
  return n >= 1 && n <= 5 ? n : null
}

/**
 * The reviews the house adds to a product in the admin (Products → Reviews):
 * real customers' words, shown to every visitor. The overall stars are
 * required; longevity, projection and compliments only where given.
 */
function houseReviews(productId, list = []) {
  return (Array.isArray(list) ? list : [])
    .filter((review) => review && RATING(review.rating) && String(review.text ?? '').trim() && String(review.name ?? '').trim())
    .map((review, index) => ({
      id: `${productId}-${index}`,
      productId,
      name: String(review.name).trim(),
      area: String(review.area ?? '').trim(),
      ratings: {
        overall: RATING(review.rating),
        longevityHeat: RATING(review.longevity),
        sillage: RATING(review.projection),
        compliment: RATING(review.compliments),
      },
      body: String(review.text).trim(),
      lang: review.lang === 'ar' ? 'ar' : 'en',
      createdAt: review.date ? new Date(`${String(review.date).slice(0, 10)}T12:00:00+03:00`).toISOString() : new Date(0).toISOString(),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Whether a size is marked sold out in the admin. */
export const isSoldOut = (format) => format?.soldOut === true

function fromContent(id, entry) {
  const { position, sizes = [], images = [], details = {}, advanced = {}, reviews: _reviews, ...fields } = entry
  const rest = Object.fromEntries(
    Object.entries(fields).filter(([key]) => ![...textFields('name'), ...textFields('tagline')].includes(key)),
  )
  rest.name = bilingual(entry, 'name')
  rest.tagline = bilingual(entry, 'tagline')
  const familyProfile = (advanced.familyProfile ?? []).filter((share) => share?.family && Number(share.share) > 0)
  return {
    id,
    ...rest,
    category: rest.category || 'perfume',
    bestseller: rest.bestseller === true,
    isNew: rest.isNew === true,
    description: bilingual(details, 'description') ?? rest.tagline,
    familyProfile: familyProfile.length
      ? Object.fromEntries(familyProfile.map((share) => [share.family, Number(share.share)]))
      : { [rest.family]: 100 },
    topNotes: notes(...(details.topNotes ?? [])),
    heartNotes: notes(...(details.heartNotes ?? [])),
    baseNotes: notes(...(details.baseNotes ?? [])),
    longevity: Number(details.longevity) || 8,
    projectionSillage: details.projectionSillage || 'moderate',
    heatResistance: Number(details.heatResistance) || 3,
    seasons: details.seasons ?? [],
    occasions: details.occasions ?? [],
    layering: (advanced.layering ?? []).map((pairing) => ({
      kind: pairing.kind,
      ...(pairing.productId ? { productId: pairing.productId } : {}),
      ...(bilingual(pairing, 'name') ? { name: bilingual(pairing, 'name') } : {}),
      how: bilingual(pairing, 'how'),
    })),
    formats: sizes
      .filter((size) => size?.size && Number(size.price) > 0)
      .sort((a, b) => (FORMAT_ORDER[a.size] ?? 99) - (FORMAT_ORDER[b.size] ?? 99))
      .map((size) => ({ ...format(size.size, toFils(size.price)), ...(size.soldOut === true ? { soldOut: true } : {}) })),
    reviews: houseReviews(id, entry.reviews),
    palette: { ...DEFAULT_PALETTE, ...(advanced.palette ?? {}) },
    year: Number(advanced.year) || LATEST_YEAR,
    ...(images.length ? { images: images.map((image) => (typeof image === 'string' ? image : image?.src)).filter(Boolean) } : {}),
    position: Number(position) || 999,
  }
}

// One file per product, as the admin saves them; the file name is the id.
const FILES = import.meta.glob('../content/products/*.json', { eager: true, import: 'default' })

/**
 * Every fragrance the house makes, with every size it comes in, as managed
 * in the admin (nafsah.com/admin → Products), in the order of their
 * position number (then name). The shop reads PRODUCTS below: the same list
 * cut to the sizes on sale (Shop settings) and with any deal applied (Deals).
 */
export const ALL_PRODUCTS = Object.entries(FILES)
  .map(([path, entry]) => fromContent(path.split('/').pop().replace(/\.json$/, ''), entry))
  .sort((a, b) => a.position - b.position || a.name.en.localeCompare(b.name.en))
  .map(({ position: _position, ...product }) => product)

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
