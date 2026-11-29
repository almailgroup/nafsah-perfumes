/**
 * Catalogue search, filtering and sorting. Pure: every function takes the
 * products (and, for the rating sort, the review aggregates) it works on, so
 * the grid, the facet counts, the Scent Finder and the tests all share one
 * set of rules.
 *
 * Filters = {
 *   query,            // free text, EN or AR; every word must be found
 *   families[],       // FAMILIES ids — a fragrance's primary family (either-or)
 *   notes[],          // NOTES ids — a fragrance must carry ALL of them
 *   concentrations[], // CONCENTRATIONS ids — a format of the view in one of them (oils are attar)
 *   sillage[],        // SILLAGE ids
 *   genders[],        // GENDERS ids
 *   priceRange,       // [minFils, maxFils] — a format of the view inside it
 *   sort,             // SORTS id
 *   format,           // the view (VIEWS): 'all' bottles and oils, never the sample (the
 *                     //   default), or one FORMATS kind — 'spray', 'oil' or 'sample'
 *   heat,             // true: heat resistance of HEAT_MIN or more ("For the heat")
 *   gift,             // true: the gift landing — finds nothing different, the cards add as gifts
 * }
 *
 * Concentration and price are met by the same format of the view: an
 * extrait whose only bottle under 35 KWD is its quarter-tola attar is not an
 * extrait under 35. The view decides which formats count: in the sample view
 * the price range is the samples' (PRICE_BOUNDS_BY_FORMAT.sample) and a card
 * is priced as its 2 ml vial.
 *
 * The same fields as the /shop address (src/lib/shop-url ShopFilters), save
 * the price, which is fils here and whole dinars there: fromShop() and
 * toShop() turn one into the other.
 */
import { NOTE_LIST, NOTES } from '../data/notes'
import {
  allNotes,
  bottleFormats,
  concentrationFor,
  PRICE_BOUNDS_BY_FORMAT,
} from '../data/products'
import {
  CONCENTRATION_BY_ID,
  FAMILY_BY_ID,
  FORMAT_BY_ID,
  GENDER_BY_ID,
  SILLAGE_BY_ID,
  productCategory,
} from '../data/taxonomy'
import { toLatinDigits } from './format'
import { HEAT_MIN, SHOP_CATEGORIES, SHOP_COLLECTIONS, SHOP_VIEWS, priceRangeFils, sanitizeShop, withPriceRange } from './shop-url'

/* ---------------------------------------------------------------------------
 * Text
 * ------------------------------------------------------------------------- */

// Combining marks left by NFKD: Latin accents, Arabic short vowels, shadda,
// sukun, the hamza and madda carriers, superscript alef and Quranic marks.
const MARKS = /[̀-ًͯ-ٰٟۖ-ۭ]/g
const TATWEEL = /ـ/g
const APOSTROPHES = /['’‘`´ʼ]/g
const SEPARATORS = /[^\p{L}\p{N}]+/gu

/**
 * Text folded so a shopper need not type it exactly: lower case, no Latin
 * accents ("cèdre fumé" → "cedre fume"), Arabic without tashkeel or tatweel,
 * with أ إ آ ٱ read as ا, ة as ه, ى as ي, ؤ as و and ئ as ي, Arabic-Indic
 * digits as Latin, and punctuation as a single space.
 */
export function normalizeText(text) {
  return toLatinDigits(String(text ?? ''))
    .toLowerCase()
    .normalize('NFKD') // splits é → e + ́ and أ → ا + ٔ, so dropping marks unifies both
    .replace(MARKS, '')
    .replace(TATWEEL, '')
    .replace(/ٱ/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىی]/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(APOSTROPHES, '')
    .replace(SEPARATORS, ' ')
    .trim()
}

const ARABIC = /[؀-ۿ]/

// The article and the clitics that glue onto an Arabic word: "العود" and
// "ومسك" should be found by "عود" and "مسك". Each needs a stem of 3+ letters
// left, so "ورد" (rose) is never cut down to "رد".
const PREFIXES = [
  ['وال', 3],
  ['بال', 3],
  ['فال', 3],
  ['كال', 3],
  ['ال', 2],
  ['لل', 2],
  ['و', 1],
]

/**
 * The ways a single folded word can be met: itself, and its Arabic stem.
 * Spread over a text's words (flatMap) before matching, so "الياسمين" is also
 * met as "ياسمين".
 */
export function wordForms(word) {
  const forms = [word]
  if (!ARABIC.test(word)) return forms
  for (const [prefix, length] of PREFIXES) {
    if (word.startsWith(prefix) && word.length - length >= 3) forms.push(word.slice(length))
  }
  return forms
}

/**
 * The forms a query word is looked up by: "والورد" and "وعود" as "ورد" and
 * "عود". A stem of one letter, or the article on fewer than three ("والع" →
 * "الع"), is dropped so a half-typed word does not match half the catalogue.
 */
const queryForms = (token) =>
  wordForms(token).filter(
    (form) => form === token || (form.length >= 2 && !(form.startsWith('ال') && form.length < 5)),
  )

/**
 * Whether some form of the query word (from tokenize) begins one of `words`
 * (already spread through wordForms): the search's own rule for one word.
 */
export const tokenFound = (token, words) =>
  queryForms(token).some((form) => words.some((word) => word.startsWith(form)))

// "oud and rose", "عود و ورد": the joining word is not something to find,
// unless it is all the shopper has typed so far.
const CONNECTORS = new Set(['and', '&', 'و'])
const withoutConnectors = (tokens) => {
  const words = tokens.filter((token) => !CONNECTORS.has(token))
  return words.length ? words : tokens
}

/** Folded query words. An Arabic word loses its article, so "العود" looks for "عود". */
export function tokenize(query) {
  const text = normalizeText(query)
  if (!text) return []
  return text.split(' ').map((word) => {
    if (!ARABIC.test(word)) return word
    for (const prefix of ['ال', 'لل']) {
      if (word.startsWith(prefix) && word.length - 2 >= 3) return word.slice(2)
    }
    return word
  })
}

const both = (value) => (value ? [value.en, value.ar] : [])

/**
 * Every folded word a fragrance can be found by, in both languages: its name
 * and tagline, its family, the concentration of every format it comes in (a
 * spray that also offers a quarter-tola oil is findable as an attar), those
 * formats, its gender and projection, and every note with its aliases.
 */
const INDEX = new WeakMap()

export function searchIndex(product) {
  if (INDEX.has(product)) return INDEX.get(product)
  const family = FAMILY_BY_ID[product.family]
  const concentrations = new Set(product.formats.map((entry) => concentrationFor(product, entry.id)))
  const text = [
    ...both(product.name),
    ...both(product.tagline),
    ...both(family),
    ...both(family?.short),
    ...[...concentrations].flatMap((id) => {
      const concentration = CONCENTRATION_BY_ID[id]
      return [...both(concentration), ...both(concentration?.short), concentration?.abbr]
    }),
    ...product.formats.flatMap((entry) => both(FORMAT_BY_ID[entry.id])),
    ...both(GENDER_BY_ID[product.gender]),
    ...both(SILLAGE_BY_ID[product.projectionSillage]),
    ...allNotes(product).flatMap((note) => [...both(note), ...(note.aliases ?? [])]),
  ].join(' ')
  const words = [...new Set(normalizeText(text).split(' ').filter(Boolean).flatMap(wordForms))]
  INDEX.set(product, words)
  return words
}

/**
 * Every word of the query must begin some word of the fragrance, in either
 * language. Matching word starts rather than any substring keeps "rose" from
 * finding tuberose while "cam" still finds Cambodi as you type. An Arabic
 * word may carry و ب ف ك and the article ("والورد" finds "ورد"), and "and"
 * or "و" between words asks for nothing of its own.
 */
export function matchesQuery(product, query) {
  const tokens = withoutConnectors(tokenize(query))
  if (tokens.length === 0) return true
  const words = searchIndex(product)
  return tokens.every((token) => tokenFound(token, words))
}

/* ---------------------------------------------------------------------------
 * Notes
 * ------------------------------------------------------------------------- */

/**
 * A generic note also finds its named varieties: a shopper who asks for
 * vanilla wants the Madagascan one too. A named variety stays exact — Mysore
 * Sandalwood does not find plain sandalwood.
 */
export const NOTE_VARIETIES = {
  amber: ['amber-resin'],
  bergamot: ['calabrian-bergamot'],
  cedar: ['atlas-cedar'],
  iris: ['iris-pallida', 'orris-root'],
  jasmine: ['jasmine-sambac'],
  mandarin: ['green-mandarin'],
  musk: ['white-musk'],
  sandalwood: ['mysore-sandalwood'],
  vanilla: ['madagascan-vanilla'],
  vetiver: ['haitian-vetiver'],
}

/** The note ids that satisfy a request for `noteId`. */
export const noteMatches = (noteId) => [noteId, ...(NOTE_VARIETIES[noteId] ?? [])]

const noteIdsOf = new WeakMap()
const productNoteIds = (product) => {
  if (!noteIdsOf.has(product)) noteIdsOf.set(product, new Set(allNotes(product).map((note) => note.id)))
  return noteIdsOf.get(product)
}

/** Whether a fragrance carries the note (or one of its varieties). */
export const hasNote = (product, noteId) => {
  const ids = productNoteIds(product)
  return noteMatches(noteId).some((id) => ids.has(id))
}

/**
 * Notes for the notes picker, best match first: a name in the active language
 * that starts with the query, then one with a word that does, then a match on
 * the other language or an alias ("cambodian oud", "جاوي"). Given `counts`
 * (facetCounts for notes), a note that would still find something goes ahead
 * of an equally good match that would find nothing. Empty query, none.
 */
export function noteSuggestions(query, lang = 'en', limit = 8, { exclude = [], counts = null } = {}) {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []
  const whole = tokens.join(' ')
  const other = lang === 'ar' ? 'en' : 'ar'
  const skip = new Set(exclude)

  const wordsMatch = (name) => {
    const words = normalizeText(name).split(' ').flatMap(wordForms)
    return tokens.every((token) => tokenFound(token, words))
  }

  const ranked = []
  for (const note of NOTE_LIST) {
    if (skip.has(note.id)) continue
    const own = note[lang] ?? note.en
    let rank = -1
    if (normalizeText(own).startsWith(whole)) rank = 0
    else if (wordsMatch(own)) rank = 1
    else if ([note[other], ...(note.aliases ?? [])].some((name) => name && wordsMatch(name))) rank = 2
    if (rank >= 0) ranked.push({ note, rank, own })
  }
  const empty = ({ note }) => (counts && !counts[note.id] ? 1 : 0)
  return ranked
    .sort((a, b) => a.rank - b.rank || empty(a) - empty(b) || a.own.localeCompare(b.own, lang))
    .slice(0, limit)
    .map(({ note }) => note)
}

/* ---------------------------------------------------------------------------
 * Views
 * ------------------------------------------------------------------------- */

/**
 * The views of /shop (shop-url SHOP_VIEWS): 'all' — every bottle and oil,
 * never the sample — then one FORMATS kind each: the sprays, the oils, the
 * 2 ml samples.
 */
export const VIEWS = SHOP_VIEWS

const VIEW_IDS = new Set(VIEWS)

const viewOf = (value) => (VIEW_IDS.has(value) ? value : 'all')

/**
 * The formats of a fragrance a view sells, in the fragrance's own order:
 * 'all' its bottles and oils (never the sample), else the formats of that
 * kind. Empty when the fragrance has none (an attar has no spray).
 */
export const viewFormats = (product, view = 'all') => {
  const kind = viewOf(view)
  if (kind === 'all') return bottleFormats(product)
  return product.formats.filter((entry) => FORMAT_BY_ID[entry.id]?.kind === kind)
}

/** A view's price slider domain, [minFils, maxFils]: whole dinars around its formats. */
export const priceBounds = (view = 'all') => {
  const bounds = PRICE_BOUNDS_BY_FORMAT[viewOf(view)]
  return [bounds.minFils, bounds.maxFils]
}

/**
 * Whether a product belongs to a collection: 'deals' a size on a deal, 'new'
 * the new arrivals, 'best' the best sellers. 'all' and 'bundles' (which /shop
 * shows as bundle cards) hold every product.
 */
export const inCollection = (product, collection = 'all') => {
  if (collection === 'deals') return product.formats.some((entry) => entry.compareAtFils)
  if (collection === 'new') return Boolean(product.isNew)
  if (collection === 'best') return Boolean(product.bestseller)
  return true
}

/** "For the heat": a heat resistance (HEAT_SCALE value) of HEAT_MIN or more. */
export const forTheHeat = (product) => Number(product?.heatResistance) >= HEAT_MIN

/**
 * The concentrations some fragrance offers in a view: in the oils only
 * attar, in the sprays every concentration but attar, in 'all' and the
 * samples (a vial is its fragrance's own concentration) all four.
 */
export function viewConcentrations(products, view = 'all') {
  const ids = new Set()
  for (const product of products) {
    for (const entry of viewFormats(product, view)) ids.add(concentrationFor(product, entry.id))
  }
  return ids
}

/** Re-exported so the catalogue and the address share one threshold. */
export { HEAT_MIN }

/* ---------------------------------------------------------------------------
 * Filters
 * ------------------------------------------------------------------------- */

/** The multi-select facets, in the order the filter bar shows them. */
export const FACETS = ['families', 'notes', 'concentrations', 'sillage', 'genders']

const FACET_IDS = {
  families: FAMILY_BY_ID,
  notes: NOTES,
  concentrations: CONCENTRATION_BY_ID,
  sillage: SILLAGE_BY_ID,
  genders: GENDER_BY_ID,
}

/** The price slider's domain in the 'all' view, in fils: whole dinars around every bottle and oil. */
export const FULL_RANGE = Object.freeze(priceBounds('all'))

export const DEFAULT_FILTERS = Object.freeze({
  category: 'all',
  collection: 'all',
  query: '',
  families: [],
  notes: [],
  concentrations: [],
  sillage: [],
  genders: [],
  priceRange: FULL_RANGE,
  sort: 'featured',
  format: 'all',
  heat: false,
  gift: false,
})

/** Sort orders. `rating` is offered only once a fragrance has a review. */
export const SORTS = [
  { id: 'featured', labelKey: 'sortFeatured' },
  { id: 'price-asc', labelKey: 'sortPriceAsc' },
  { id: 'price-desc', labelKey: 'sortPriceDesc' },
  { id: 'newest', labelKey: 'sortNewest' },
  { id: 'rating', labelKey: 'sortRating' },
]

const SORT_IDS = new Set(SORTS.map((sort) => sort.id))

const hasReviews = (aggregates) =>
  Object.values(aggregates ?? {}).some((summary) => summary?.count > 0)

/** The sorts worth offering: no "Top rated" while nothing has been rated. */
export const availableSorts = (aggregates) =>
  hasReviews(aggregates) ? SORTS : SORTS.filter((sort) => sort.id !== 'rating')

const own = (table, id) => typeof id === 'string' && Object.hasOwn(table, id)

// null and '' are not zero.
const toFils = (value) =>
  typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN

/**
 * A price range held to a view's bounds and put in order. A missing end is
 * open; a range wholly outside the bounds — left over from another view, the
 * bottles' range in the sample view — is read as the whole view rather than
 * pinned to one end of it.
 */
function clampRange(range, [floor, ceiling]) {
  let low = toFils(range[0])
  let high = toFils(range[1])
  low = Number.isFinite(low) ? Math.round(low) : floor
  high = Number.isFinite(high) ? Math.round(high) : ceiling
  if (low > high) [low, high] = [high, low]
  if (high < floor || low > ceiling) return [floor, ceiling]
  return [Math.max(floor, low), Math.min(ceiling, high)]
}

/**
 * Filters from anything — a partial patch, the Scent Finder, a stale link —
 * made safe: unknown ids dropped, each id once, the view known (else 'all'),
 * the price range clamped to the view's slider and put in order, an unknown
 * sort read as featured, the flags true only when true. Missing fields take
 * their defaults.
 */
export function sanitizeFilters(input = {}) {
  const source = input && typeof input === 'object' ? input : {}
  const filters = { ...DEFAULT_FILTERS }
  if (typeof source.query === 'string') filters.query = source.query
  for (const facet of FACETS) {
    const list = Array.isArray(source[facet]) ? source[facet] : []
    filters[facet] = [...new Set(list.filter((id) => own(FACET_IDS[facet], id)))]
  }
  filters.format = viewOf(source.format)
  filters.category = SHOP_CATEGORIES.includes(source.category) ? source.category : 'all'
  filters.collection = SHOP_COLLECTIONS.includes(source.collection) ? source.collection : 'all'
  const bounds = priceBounds(filters.format)
  filters.priceRange =
    Array.isArray(source.priceRange) && source.priceRange.length === 2
      ? clampRange(source.priceRange, bounds)
      : bounds
  if (SORT_IDS.has(source.sort)) filters.sort = source.sort
  filters.heat = source.heat === true
  filters.gift = source.gift === true
  return filters
}

/** Whether a range covers the whole of a view's slider (no range at all does). */
export const isFullRange = (range, view = 'all') => {
  if (!range) return true
  const [floor, ceiling] = priceBounds(view)
  return range[0] <= floor && range[1] >= ceiling
}

/**
 * How many filters narrow the catalogue — each id, the query and the price
 * count once. The view and "For the heat" are not counted: they are chosen
 * beside the grid, not in the filters. `exclude` leaves facets out, e.g.
 * ['families'] for /shop, whose families are tabs rather than filters.
 */
export function activeFilterCount(filters, { exclude = [] } = {}) {
  let count = filters.query?.trim() ? 1 : 0
  for (const facet of FACETS) if (!exclude.includes(facet)) count += filters[facet]?.length ?? 0
  if (!isFullRange(filters.priceRange, filters.format)) count += 1
  return count
}

/**
 * The formats of the view (bottles and oils, never the sample, in 'all')
 * that meet the price range and the concentration filter together — one
 * format must satisfy both. With `except: 'concentrations'`, the price
 * alone. In the fragrance's own format order.
 */
export const matchingFormats = (product, filters = {}, { except = null } = {}) => {
  const view = viewOf(filters.format)
  const range = filters.priceRange
  const full = isFullRange(range, view)
  const ids = except === 'concentrations' ? [] : filters.concentrations ?? []
  return viewFormats(product, view).filter(
    (entry) =>
      (full || (entry.priceFils >= range[0] && entry.priceFils <= range[1])) &&
      (!ids.length || ids.includes(concentrationFor(product, entry.id))),
  )
}

/**
 * What a card offers under the filters: `format`, the format its quick-add
 * adds — the first of the view's formats inside the price and concentration
 * filters (the full bottle, with none on; a tola for an attar; the 2 ml vial
 * in the sample view); `priceFils`, the price it leads with — the cheapest
 * of those; and `from`, whether more than one is in play, so the price
 * reads "from". A fragrance the filters leave nothing of (it would not be in
 * the results) falls back to the view's formats, then its bottles.
 */
export function cardOffer(product, filters = {}) {
  const matching = matchingFormats(product, filters)
  const view = matching.length ? matching : viewFormats(product, filters.format)
  const bottles = view.length ? view : bottleFormats(product)
  const priced = bottles.length ? bottles : product.formats
  const cheapest = priced.reduce((low, entry) => (entry.priceFils < low.priceFils ? entry : low))
  return {
    format: priced[0],
    priceFils: cheapest.priceFils,
    // The usual price when the cheapest is on a deal (src/data/deals.js).
    compareAtFils: cheapest.compareAtFils ?? null,
    from: priced.length > 1,
  }
}

/**
 * The price a fragrance's card leads with: the cheapest format of the view
 * that meets the price and concentration filters, else the view's cheapest
 * (with no filters, its plain "from" price — the cheapest bottle or oil).
 */
export const displayPriceFils = (product, filters = {}) => cardOffer(product, filters).priceFils

// Concentration is not here: it is met format by format, with the price.
const PREDICATES = {
  families: (product, ids) => ids.includes(product.family),
  notes: (product, ids) => ids.every((id) => hasNote(product, id)),
  sillage: (product, ids) => ids.includes(product.projectionSillage),
  genders: (product, ids) => ids.includes(product.gender),
}

/**
 * Whether a fragrance passes every filter, leaving out the facet named in
 * `except`: the facets, "For the heat", a format of the view inside the
 * price and concentration filters, and the query.
 */
export function matchesFilters(product, filters, { except = null } = {}) {
  if (except !== 'category' && filters.category && filters.category !== 'all' && productCategory(product) !== filters.category) return false
  if (filters.collection && !inCollection(product, filters.collection)) return false
  for (const facet of FACETS) {
    if (facet === except || facet === 'concentrations') continue
    const ids = filters[facet]
    if (ids?.length && !PREDICATES[facet](product, ids)) return false
  }
  if (filters.heat && !forTheHeat(product)) return false
  if (!matchingFormats(product, filters, { except }).length) return false
  return matchesQuery(product, filters.query)
}

const flag = (value) => Number(Boolean(value))

const SORTERS = {
  featured: (a, b) => flag(b.bestseller) - flag(a.bestseller) || flag(b.isNew) - flag(a.isNew),
  newest: (a, b) => b.year - a.year,
}

const PRICE_DIRECTION = { 'price-asc': 1, 'price-desc': -1 }

/**
 * The fragrances in order. Array#sort is stable, so ties keep catalogue
 * order. By price: the price each card shows under `filters` (displayPriceFils
 * — the cheapest format of the view inside the price and concentration
 * filters; the sample in the sample view), so the grid reads in order. By
 * rating: highest average first, then most reviews; fragrances nobody has
 * reviewed yet follow, in featured order.
 */
export function sortProducts(products, sort = 'featured', { aggregates = {}, filters = null } = {}) {
  const list = [...products]
  if (Object.hasOwn(PRICE_DIRECTION, sort)) {
    const direction = PRICE_DIRECTION[sort]
    const price = new Map(list.map((product) => [product, displayPriceFils(product, filters ?? {})]))
    return list.sort((a, b) => direction * (price.get(a) - price.get(b)))
  }
  if (sort === 'rating' && hasReviews(aggregates)) {
    const score = (product) => aggregates?.[product.id]
    return list.sort((a, b) => {
      const x = score(a)
      const y = score(b)
      if (x?.count && y?.count) return y.overall - x.overall || y.count - x.count
      if (x?.count || y?.count) return y?.count ? 1 : -1
      return SORTERS.featured(a, b)
    })
  }
  return list.sort(SORTERS[sort] ?? SORTERS.featured)
}

/** The fragrances that pass every filter, in the chosen order. */
export function filterProducts(products, filters, { aggregates = {} } = {}) {
  const clean = sanitizeFilters(filters)
  const matched = products.filter((product) => matchesFilters(product, clean))
  return sortProducts(matched, clean.sort, { aggregates, filters: clean })
}

/**
 * Counts for one facet's options, with every other filter applied — what the
 * shopper would see on choosing it. Families, concentrations, projection and
 * gender are either-or within the facet, so its own selection is left out.
 * Notes must all be present, so a note's count is the current results that
 * also carry it. A concentration counts a fragrance only when a format of
 * the view in that concentration is inside the price range. Every option of
 * the facet is listed, zeros included.
 */
export function facetCounts(products, filters, facet) {
  const clean = sanitizeFilters(filters)
  const counts = Object.fromEntries(Object.keys(FACET_IDS[facet] ?? {}).map((id) => [id, 0]))

  if (facet === 'notes') {
    for (const product of products) {
      if (!matchesFilters(product, clean)) continue
      const ids = productNoteIds(product)
      for (const id of Object.keys(counts)) {
        if (noteMatches(id).some((note) => ids.has(note))) counts[id] += 1
      }
    }
    return counts
  }

  const has =
    facet === 'concentrations'
      ? (product, id) => matchingFormats(product, { ...clean, concentrations: [id] }).length > 0
      : PREDICATES[facet] && ((product, id) => PREDICATES[facet](product, [id]))
  if (!has) return counts
  for (const product of products) {
    if (!matchesFilters(product, clean, { except: facet })) continue
    for (const id of Object.keys(counts)) {
      if (has(product, id)) counts[id] += 1
    }
  }
  return counts
}

/* ---------------------------------------------------------------------------
 * Changing the view
 * ------------------------------------------------------------------------- */

/**
 * The filters on switching to another view, as the view switch applies
 * them: the price range opens to the new view's bounds (the samples' are
 * not the bottles'), and a concentration no fragrance offers in that view is
 * let go (attar among the sprays, an extrait among the oils), so a switch
 * never strands the shopper on an empty grid for a reason they cannot see.
 * Everything else stays. The same view: the filters unchanged.
 */
export function switchView(products, filters, view) {
  const clean = sanitizeFilters(filters)
  const next = viewOf(view)
  if (next === clean.format) return clean
  const offered = viewConcentrations(products, next)
  return sanitizeFilters({
    ...clean,
    format: next,
    priceRange: priceBounds(next),
    concentrations: clean.concentrations.filter((id) => offered.has(id)),
  })
}

/**
 * How many fragrances each view would show, as switchView would leave the
 * filters — what the shopper sees on choosing it: { all, spray, oil, sample }.
 */
export function viewCounts(products, filters) {
  const clean = sanitizeFilters(filters)
  return Object.fromEntries(
    VIEWS.map((view) => {
      const next = switchView(products, clean, view)
      return [view, products.reduce((n, product) => n + Number(matchesFilters(product, next)), 0)]
    }),
  )
}

/**
 * How many products each category tab would show with every other filter as
 * it is — { all, 'all-over-spray', 'home-spray' } — and how many each holds
 * at all (`stock`), so an empty category can say it is coming rather than
 * that nothing matched.
 */
export function categoryCounts(products, filters) {
  const clean = sanitizeFilters(filters)
  const shown = {}
  const stock = {}
  for (const id of SHOP_CATEGORIES) {
    const next = { ...clean, category: id }
    shown[id] = products.reduce((n, product) => n + Number(matchesFilters(product, next)), 0)
    stock[id] = id === 'all' ? products.length : products.filter((product) => productCategory(product) === id).length
  }
  return { shown, stock }
}

/** How many fragrances "For the heat" would show with every other filter as it is. */
export const heatCount = (products, filters) => {
  const clean = { ...sanitizeFilters(filters), heat: true }
  return products.reduce((n, product) => n + Number(matchesFilters(product, clean)), 0)
}

/* ---------------------------------------------------------------------------
 * The /shop address
 * ------------------------------------------------------------------------- */

/**
 * Catalogue filters from a ShopFilters object (src/lib/shop-url — what
 * parseShop reads off an address): its min and max, whole dinars, become a
 * fils range inside the view's bounds; every other field is the same.
 */
export function fromShop(shop) {
  const clean = sanitizeShop(shop)
  return sanitizeFilters({ ...clean, priceRange: priceRangeFils(clean, priceBounds(clean.format)) })
}

/**
 * The ShopFilters object for catalogue filters — what shopSearch and
 * shopHref write: the price range as whole dinars, each end left open when
 * it sits at the view's bound. fromShop(toShop(f)) gives back f (with the
 * query trimmed); toShop(fromShop(s)) gives back sanitizeShop(s).
 */
export function toShop(filters) {
  const clean = sanitizeFilters(filters)
  const { priceRange, ...rest } = clean
  return withPriceRange(rest, priceRange, priceBounds(clean.format))
}
