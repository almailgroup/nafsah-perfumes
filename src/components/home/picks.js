import { ALL_PRODUCTS, PRODUCTS, PRODUCTS_BY_ID, formatOf } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'

/*
 * Every fragrance the homepage shows, in one place (docs/redesign.md §3).
 * The homepage is an edit, not a catalogue: each fragrance appears on it at
 * most once, and picks.test.js checks that every pick exists, carries what
 * its section says about it (an oil for the oil step, a bukhoor pairing in
 * its own layering notes for the bukhoor step) and never repeats.
 *
 * Plain data and lookups, no React.
 */

export const HOME_PICKS = Object.freeze({
  // §3.1 The niche: the house signature, No. 04 (HeroNiche's HERO_PRODUCT_ID).
  hero: 'ambre-royale',
  // §3.5 The edit: one feature plate and four cards.
  edit: Object.freeze({
    feature: 'oud-noir',
    grid: Object.freeze(['rose-imperiale', 'nuit-de-jasmin', 'qahwa', 'citron-de-mer']),
  }),
  // §3.6 The ritual, in the Gulf order. Each step names the fragrance it is
  // paired with and the format its link opens on.
  ritual: Object.freeze([
    // Its own layering notes begin with frankincense smoke.
    Object.freeze({ key: 'layeringBukhoor', kind: 'bukhoor', productId: 'cedre-fume', formatId: 'full' }),
    Object.freeze({ key: 'layeringOil', kind: 'attar', productId: 'ward-taifi', formatId: 'tola' }),
    Object.freeze({ key: 'layeringSpray', kind: 'spray', productId: 'musc-blanc', formatId: 'full' }),
  ]),
})

/**
 * The band's closing line: one of the house's own layering notes, quoted from
 * the product data — Musc Blanc over Dehn Al Oud, "the way the Gulf has always
 * worn them".
 */
export const RITUAL_QUOTE = Object.freeze({ productId: 'musc-blanc', partnerId: 'dehn-al-oud' })

/** The feature plate's fragrance and the four cards beside it. */
export const editFeature = () => PRODUCTS_BY_ID[HOME_PICKS.edit.feature]
export const editGrid = () => HOME_PICKS.edit.grid.map((id) => PRODUCTS_BY_ID[id])

/** The three ritual steps with their product and the format shown. */
export const ritualSteps = () =>
  HOME_PICKS.ritual.map((step) => {
    // A fragrance not on sale (an oil while only 50 ml sells) still lends the
    // step its vial, but offers no link or price; a size not on sale gives
    // way to the first one that is.
    const onSale = PRODUCTS_BY_ID[step.productId]
    const product = onSale ?? ALL_PRODUCTS.find((entry) => entry.id === step.productId)
    const format = onSale ? (formatOf(onSale, step.formatId) ?? onSale.formats[0]) : formatOf(product, step.formatId)
    return { ...step, product, format, formatId: format?.id ?? step.formatId, onSale: Boolean(onSale) }
  })

/** { product, entry } — the quoted layering note, or null if the data no longer carries it. */
export function ritualQuote() {
  const product = PRODUCTS_BY_ID[RITUAL_QUOTE.productId]
  const entry = product?.layering.find((item) => item.productId === RITUAL_QUOTE.partnerId)
  return product && entry ? { product, entry } : null
}

/** Every fragrance on the homepage, in page order. */
export const homeFragranceIds = () => [
  HOME_PICKS.hero,
  HOME_PICKS.edit.feature,
  ...HOME_PICKS.edit.grid,
  ...HOME_PICKS.ritual.map((step) => step.productId),
]

/** The cheapest sample vial in the catalogue, in fils: "Sample vials from KWD 3.500". */
export const SAMPLE_FROM_FILS = Math.min(
  ...PRODUCTS.flatMap((product) =>
    product.formats.filter((entry) => FORMAT_BY_ID[entry.id]?.kind === 'sample').map((entry) => entry.priceFils),
  ),
)
