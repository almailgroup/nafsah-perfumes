/**
 * What the header counts and suggests, worked out once from the catalogue
 * (docs/redesign.md §2). Pure: no React, so the panel, the menu, the search
 * sheet and the tests read the same figures.
 *
 * Every count is the one /shop will show for the same address, because it
 * comes from the same rules (src/lib/catalogue facetCounts and filterProducts
 * on the default filters): "Amber 1" in the panel is never "Amber 2" on the
 * page it links to.
 */
import { NOTES } from '../../data/notes'
import { PRODUCTS } from '../../data/products'
import { CONCENTRATION_BY_ID, FAMILIES } from '../../data/taxonomy'
import {
  DEFAULT_FILTERS,
  NOTE_VARIETIES,
  facetCounts,
  filterProducts,
  normalizeText,
  tokenFound,
  tokenize,
  wordForms,
} from '../../lib/catalogue'
import { formatNumber } from '../../lib/format'

/**
 * The header's ways into /shop, as ShopFilters patches for shopHref: the
 * whole catalogue, the newest first, the oils view, the sample view and the
 * gift landing (docs/redesign.md §1).
 */
export const SHOP_LINKS = Object.freeze({
  all: Object.freeze({}),
  new: Object.freeze({ sort: 'newest' }),
  oils: Object.freeze({ format: 'oil' }),
  samples: Object.freeze({ format: 'sample' }),
  gifting: Object.freeze({ gift: true }),
})

/** Every fragrance in the catalogue. */
export const TOTAL = PRODUCTS.length

/** Fragrances per family, every family listed (zeros included), in FAMILIES order. */
export const FAMILY_COUNTS = Object.freeze(facetCounts(PRODUCTS, DEFAULT_FILTERS, 'families'))

/** The families that have something in them, in display order: what the header offers. */
export const STOCKED_FAMILIES = Object.freeze(FAMILIES.filter((family) => FAMILY_COUNTS[family.id] > 0))

// A named variety ("Madagascan Vanilla") is already counted by its generic
// note ("Vanilla"), so suggesting both would offer the same shelf twice.
const VARIETIES = new Set(Object.values(NOTE_VARIETIES).flat())

/**
 * The notes the search sheet suggests before anything is typed: the
 * materials the most fragrances carry (a generic note counts its varieties,
 * as the Notes filter does), most first, ties in the note list's order, and
 * never one that only a single fragrance carries. Note objects from
 * src/data/notes.js, so each reads in both languages.
 */
export function topNotes(limit = 8, { min = 2 } = {}) {
  const counts = facetCounts(PRODUCTS, DEFAULT_FILTERS, 'notes')
  const order = Object.keys(NOTES)
  return Object.entries(counts)
    .filter(([id, count]) => count >= min && !VARIETIES.has(id))
    .sort(([a, x], [b, y]) => y - x || order.indexOf(a) - order.indexOf(b))
    .slice(0, limit)
    .map(([id]) => NOTES[id])
}

export const NOTE_CHIPS = Object.freeze(topNotes())

/**
 * A concentration's perfume-oil share as the house prints it, in the active
 * script: "20–30%" / "٢٠–٣٠٪", and "100%" for an attar. The same figures
 * src/data/help.js quotes in the house story.
 */
export function oilShare(concentrationId, lang = 'en') {
  const range = CONCENTRATION_BY_ID[concentrationId]?.oilRange
  if (!range) return ''
  const [min, max] = range
  const top = formatNumber(max / 100, lang, { style: 'percent' })
  return min === max ? top : `${formatNumber(min, lang)}–${top}`
}

// A fragrance whose own name answers the query goes ahead of one that is
// found through a note or its family: "rose" lists Rose Impériale first, and
// "ياسمين" ليلة الياسمين. Its name is read by the search's own rules — every
// word also without its Arabic article, every query word also without its
// clitics — so a name the search finds is never ranked as a stranger.
const nameWords = (product) =>
  normalizeText(`${product.name.en} ${product.name.ar}`).split(' ').filter(Boolean).flatMap(wordForms)

function namedBy(product, tokens) {
  const words = nameWords(product)
  return tokens.length > 0 && tokens.every((token) => tokenFound(token, words))
}

/** The most results the search sheet lists before "Show every result". */
export const SEARCH_LIMIT = 6

/**
 * Live results for the header search: `{ results, total }`, where `total`
 * is every fragrance the query finds — exactly what /shop?q= will list — and
 * `results` the first `limit` of them, those named by the query first, then
 * the shop's featured order. An empty query finds nothing here (the sheet
 * shows its suggestions instead).
 */
export function searchCatalogue(query, limit = SEARCH_LIMIT) {
  const text = String(query ?? '').trim()
  if (!tokenize(text).length) return { results: [], total: 0 }
  const found = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, query: text })
  const tokens = tokenize(text)
  const ranked = [...found].sort((a, b) => Number(namedBy(b, tokens)) - Number(namedBy(a, tokens)))
  return { results: ranked.slice(0, limit), total: found.length }
}
