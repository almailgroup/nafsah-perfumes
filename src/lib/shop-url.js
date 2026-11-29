/**
 * The /shop address contract (docs/redesign.md §1): the one place that reads
 * and writes the catalogue's state in a URL, so every way into the page —
 * the header, the homepage, the Scent Finder, the footer, a shared link —
 * builds the same address for the same view.
 *
 *   category perfume|all-over-spray|home-spray      → category ('all' when absent)
 *   collection deals|new|best|bundles              → collection ('all' when absent)
 *   family   comma list of FAMILIES ids            → families[]
 *   q        free text                             → query
 *   sort     featured|price-asc|price-desc|newest|rating → sort
 *   format   spray|oil|sample (the view)           → format ('all' when absent)
 *   heat     1 = heat resistance ≥ HEAT_MIN         → heat
 *   notes    comma list of NOTES ids               → notes[]
 *   conc     comma list of CONCENTRATIONS ids      → concentrations[]
 *   sillage  comma list of SILLAGE ids             → sillage[]
 *   gender   comma list of GENDERS ids             → genders[]
 *   min/max  whole KWD                             → min, max (numbers, or null)
 *   gift     1 = the gift landing                  → gift
 *
 * parseShop(search) reads an address; shopHref(filters) writes one. Both
 * pass through sanitizeShop, so unknown values are dropped, lists hold each
 * id once in taxonomy order, and defaults are left out of the address:
 * shopHref(parseShop(s)) is the canonical form of s, and
 * parseShop(shopHref(f)) gives back sanitizeShop(f). Parameters are always
 * written in the order of the table above.
 *
 * The field names match src/lib/catalogue.js (query, families, notes,
 * concentrations, sillage, genders, sort), so a ShopFilters object can be
 * handed to sanitizeFilters / filterProducts as it is; price is in whole
 * dinars here — priceRangeFils() turns it into the catalogue's fils range.
 */
import { NOTE_LIST } from '../data/notes'
import { CATEGORIES, CONCENTRATIONS, FAMILIES, GENDERS, SILLAGE } from '../data/taxonomy'
import { SHOP } from '../router/router-context'
import { toLatinDigits } from './format'

/** The views, i.e. FORMATS kinds, 'all' first. */
export const SHOP_VIEWS = Object.freeze(['all', 'spray', 'oil', 'sample'])

/** The category tabs: 'all' (Shop All), then each CATEGORIES id (All Perfumes, All Over Spray, Home Spray). */
export const SHOP_CATEGORIES = Object.freeze(['all', ...CATEGORIES.map((c) => c.id)])

/**
 * The collections the menu and the homepage link to: products on a deal,
 * the new arrivals, the best sellers, and the bundles (which /shop shows as
 * bundle cards rather than products). 'all' is no collection.
 */
export const SHOP_COLLECTIONS = Object.freeze(['all', 'deals', 'new', 'best', 'bundles'])

/** The sort orders the address accepts (lib/catalogue SORTS ids). */
export const SHOP_SORTS = Object.freeze(['featured', 'price-asc', 'price-desc', 'newest', 'rating'])

/** "For the heat": a heat resistance (HEAT_SCALE value) of this or more. */
export const HEAT_MIN = 4

/** The longest query the address keeps. */
export const QUERY_MAX = 120

// Whole dinars, as typed in an address. Four digits is well past any price.
const KWD_MAX = 9999

export const SHOP_DEFAULTS = Object.freeze({
  category: 'all',
  collection: 'all',
  families: Object.freeze([]),
  query: '',
  sort: 'featured',
  format: 'all',
  heat: false,
  notes: Object.freeze([]),
  concentrations: Object.freeze([]),
  sillage: Object.freeze([]),
  genders: Object.freeze([]),
  min: null,
  max: null,
  gift: false,
})

// Each list field: its parameter and its ids in canonical (display) order.
const LISTS = {
  families: { param: 'family', order: FAMILIES.map((x) => x.id) },
  notes: { param: 'notes', order: NOTE_LIST.map((x) => x.id) },
  concentrations: { param: 'conc', order: CONCENTRATIONS.map((x) => x.id) },
  sillage: { param: 'sillage', order: SILLAGE.map((x) => x.id) },
  genders: { param: 'gender', order: GENDERS.map((x) => x.id) },
}

const RANK = Object.fromEntries(
  Object.entries(LISTS).map(([field, { order }]) => [field, new Map(order.map((id, i) => [id, i]))]),
)

/** Known ids only, each once, in taxonomy order. */
function canonicalList(field, value) {
  const rank = RANK[field]
  const list = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : []
  const ids = new Set(list.map((id) => String(id ?? '').trim()).filter((id) => rank.has(id)))
  return [...ids].sort((a, b) => rank.get(a) - rank.get(b))
}

/** A whole number of dinars, or null. Accepts numbers and digit strings (Arabic-Indic too). */
function wholeKwd(value) {
  if (value === null || value === undefined || value === '') return null
  let number
  if (typeof value === 'number') number = value
  else if (typeof value === 'string' && /^\s*\d+\s*$/.test(toLatinDigits(value))) number = Number(toLatinDigits(value))
  else return null
  if (!Number.isInteger(number) || number < 0 || number > KWD_MAX) return null
  return number
}

const flag = (value) => value === true || value === 1 || value === '1'

/**
 * A ShopFilters object from anything — a partial patch, a stale link, a
 * form: unknown ids and values dropped, lists de-duplicated into taxonomy
 * order, the query trimmed and capped, min and max put in order. Missing
 * fields take SHOP_DEFAULTS.
 */
export function sanitizeShop(input = {}) {
  const source = input && typeof input === 'object' ? input : {}
  const filters = { ...SHOP_DEFAULTS }
  for (const field of Object.keys(LISTS)) filters[field] = canonicalList(field, source[field])
  if (typeof source.query === 'string') filters.query = source.query.trim().slice(0, QUERY_MAX).trim()
  if (SHOP_SORTS.includes(source.sort)) filters.sort = source.sort
  if (SHOP_VIEWS.includes(source.format)) filters.format = source.format
  if (SHOP_CATEGORIES.includes(source.category)) filters.category = source.category
  if (SHOP_COLLECTIONS.includes(source.collection)) filters.collection = source.collection
  filters.heat = flag(source.heat)
  filters.gift = flag(source.gift)
  let min = wholeKwd(source.min)
  let max = wholeKwd(source.max)
  if (min !== null && max !== null && min > max) [min, max] = [max, min]
  filters.min = min
  filters.max = max
  return filters
}

const asParams = (search) => {
  if (search instanceof URLSearchParams) return search
  const text = typeof search === 'string' ? search : ''
  const query = text.includes('?') ? text.slice(text.indexOf('?') + 1) : text
  return new URLSearchParams(query.split('#')[0])
}

/**
 * Read an address: '?family=amber&format=sample', 'family=amber', a full
 * '/shop?…' path or a URLSearchParams. A list may also come as repeated
 * parameters (family=amber&family=rose). Anything unknown is dropped.
 */
export function parseShop(search) {
  const params = asParams(search)
  const raw = {}
  for (const [field, { param }] of Object.entries(LISTS)) {
    raw[field] = params.getAll(param).flatMap((value) => value.split(','))
  }
  raw.category = params.get('category')
  raw.collection = params.get('collection')
  raw.query = params.get('q') ?? ''
  raw.sort = params.get('sort')
  raw.format = params.get('format')
  raw.heat = params.get('heat')
  raw.gift = params.get('gift')
  raw.min = params.get('min')
  raw.max = params.get('max')
  return sanitizeShop(raw)
}

// Form-encode one value; commas inside a list stay literal separators.
const encode = (value) => encodeURIComponent(value).replace(/%20/g, '+')

/**
 * The query string for filters, '?…' or '' when every field is at its
 * default — for router.replaceSearch(). Parameters in contract order.
 */
export function shopSearch(filters) {
  const f = sanitizeShop(filters)
  const parts = []
  const list = (field) => {
    if (f[field].length) parts.push(`${LISTS[field].param}=${f[field].map(encode).join(',')}`)
  }
  if (f.collection !== SHOP_DEFAULTS.collection) parts.push(`collection=${f.collection}`)
  if (f.category !== SHOP_DEFAULTS.category) parts.push(`category=${f.category}`)
  list('families')
  if (f.query) parts.push(`q=${encode(f.query)}`)
  if (f.sort !== SHOP_DEFAULTS.sort) parts.push(`sort=${f.sort}`)
  if (f.format !== SHOP_DEFAULTS.format) parts.push(`format=${f.format}`)
  if (f.heat) parts.push('heat=1')
  list('notes')
  list('concentrations')
  list('sillage')
  list('genders')
  if (f.min !== null) parts.push(`min=${f.min}`)
  if (f.max !== null) parts.push(`max=${f.max}`)
  if (f.gift) parts.push('gift=1')
  return parts.length ? `?${parts.join('&')}` : ''
}

/** The /shop address for filters: '/shop' or '/shop?…'. */
export const shopHref = (filters = {}) => `${SHOP}${shopSearch(filters)}`

/** Whether two filter objects name the same address. */
export const sameShop = (a, b) => shopSearch(a) === shopSearch(b)

/**
 * The price range in fils for the catalogue filters, inside the view's
 * bounds ([minFils, maxFils] — they follow the view, the samples' being far
 * below the bottles'): an open end takes its bound, and a min or max outside
 * the bounds is held to them.
 */
export function priceRangeFils(filters, bounds) {
  const f = sanitizeShop(filters)
  const [low, high] = bounds
  const clamp = (fils) => Math.min(high, Math.max(low, fils))
  const from = f.min === null ? low : clamp(f.min * 1000)
  const to = f.max === null ? high : clamp(f.max * 1000)
  return [Math.min(from, to), Math.max(from, to)]
}

/**
 * The inverse: filters with min/max set from a fils range chosen inside the
 * view's bounds. An end at its bound is left open (null), so the address
 * carries a price only when the shopper narrowed it; the low end rounds
 * down and the high end up, to whole dinars.
 */
export function withPriceRange(filters, [fromFils, toFils], bounds) {
  const [low, high] = bounds
  const min = fromFils <= low ? null : Math.floor(fromFils / 1000)
  const max = toFils >= high ? null : Math.ceil(toFils / 1000)
  return sanitizeShop({ ...filters, min, max })
}
