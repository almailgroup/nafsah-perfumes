import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FILTERS,
  FACETS,
  FULL_RANGE,
  HEAT_MIN,
  SORTS,
  VIEWS,
  activeFilterCount,
  availableSorts,
  cardOffer,
  displayPriceFils,
  facetCounts,
  filterProducts,
  forTheHeat,
  fromShop,
  hasNote,
  heatCount,
  isFullRange,
  matchesFilters,
  matchesQuery,
  matchingFormats,
  noteSuggestions,
  normalizeText,
  priceBounds,
  sanitizeFilters,
  searchIndex,
  sortProducts,
  switchView,
  toShop,
  tokenize,
  viewConcentrations,
  viewCounts,
  viewFormats,
} from './catalogue'
import { NOTES } from '../data/notes'
import {
  PRICE_BOUNDS,
  PRICE_BOUNDS_BY_FORMAT,
  PRODUCTS as ON_SALE,
  PRODUCTS_BY_ID,
  bottleFormats,
  concentrationFor,
  fromPriceFils,
} from '../data/products'
import { CONCENTRATIONS, FAMILIES, FORMAT_BY_ID, GENDERS, SILLAGE } from '../data/taxonomy'
import { SHOP_DEFAULTS, SHOP_VIEWS, parseShop, sanitizeShop, shopSearch } from './shop-url'

// These suites pin the fifteen perfumes; the body and home sprays are their
// own categories, held to the same rules in src/data/catalogue.test.js.
const PRODUCTS = ON_SALE.filter((product) => (product.category ?? 'perfume') === 'perfume')
const ids = (list) => list.map((product) => product.id)
const search = (query) => ids(filterProducts(PRODUCTS, { query }))
const withNotes = (...notes) => ids(filterProducts(PRODUCTS, { notes }))
const carries = (product, noteId) =>
  [...product.topNotes, ...product.heartNotes, ...product.baseNotes].some((note) => note.id === noteId)

describe('normalizeText', () => {
  it('folds case and Latin accents', () => {
    expect(normalizeText('Cèdre Fumé')).toBe('cedre fume')
    expect(normalizeText('Rose IMPÉRIALE')).toBe('rose imperiale')
  })

  it('strips Arabic tashkeel and tatweel', () => {
    expect(normalizeText('عُودٌ مُعَتَّقٌ')).toBe('عود معتق')
    expect(normalizeText('عـــود')).toBe('عود')
  })

  it('unifies alef, taa marbuta, alef maqsura and the hamza seats', () => {
    expect(normalizeText('أإآٱ')).toBe('اااا')
    expect(normalizeText('قهوة')).toBe('قهوه')
    expect(normalizeText('موسى')).toBe('موسي')
    expect(normalizeText('لؤلؤ')).toBe('لولو')
    expect(normalizeText('طائفي')).toBe(normalizeText('طايفي'))
  })

  it('reads Arabic-Indic digits as Latin and punctuation as space', () => {
    expect(normalizeText('غورماند ٢.٠')).toBe('غورماند 2 0')
    expect(normalizeText("Ta'if — Rose, & Oud")).toBe('taif rose oud')
    expect(normalizeText(null)).toBe('')
  })
})

describe('tokenize', () => {
  it('splits a query into folded words and drops the Arabic article', () => {
    expect(tokenize('  Oud   ROSE ')).toEqual(['oud', 'rose'])
    expect(tokenize('العود الأسود')).toEqual(['عود', 'اسود'])
    expect(tokenize('')).toEqual([])
  })
})

describe('search', () => {
  it('indexes both languages', () => {
    const words = searchIndex(PRODUCTS_BY_ID['oud-noir'])
    expect(words).toContain('oud')
    expect(words).toContain('عود')
    expect(words).toContain('كمبودي')
  })

  it("finds Arabic queries: 'عود', 'ورد طايفي', 'زعفران'", () => {
    const oud = search('عود')
    expect(oud).toEqual(expect.arrayContaining(['oud-noir', 'qahwa', 'dehn-al-oud']))
    for (const id of oud) expect(searchIndex(PRODUCTS_BY_ID[id]).some((w) => w.startsWith('عود'))).toBe(true)

    // ئ typed as ي, the way most keyboards and shoppers write it.
    expect(search('ورد طايفي')).toEqual(['ward-taifi'])
    expect(search('ورد طائفي')).toEqual(['ward-taifi'])

    const saffron = search('زعفران')
    expect(saffron).toEqual(expect.arrayContaining(['safran-imperial', 'ambre-royale', 'qahwa']))
    expect(saffron).toEqual(withNotes('saffron').filter((id) => saffron.includes(id)))
  })

  it('reads the article as optional: "العود" finds the same oud as "عود"', () => {
    expect(search('العود')).toEqual(search('عود'))
  })

  it("is accent-insensitive: 'cedre fume' finds Cèdre Fumé", () => {
    expect(search('cedre fume')).toEqual(['cedre-fume'])
    expect(search('rose imperiale')).toContain('rose-imperiale')
    expect(search('safran imperial')).toContain('safran-imperial')
  })

  it('matches every word anywhere, not as a phrase', () => {
    expect(search('rose oud')).toEqual(search('oud rose'))
    expect(search('oud rose')).toContain('oud-noir')
  })

  it('matches word starts, so "rose" does not find tuberose', () => {
    // A fragrance whose only "rose" is inside tuberose.
    const product = {
      ...PRODUCTS_BY_ID['nuit-de-jasmin'],
      name: { en: 'Test', ar: 'تجربة' },
      tagline: { en: 'Night flowers', ar: 'زهور الليل' },
      family: 'amber',
      topNotes: [NOTES.tuberose],
      heartNotes: [NOTES.jasmine],
      baseNotes: [NOTES.musk],
    }
    expect(carries(product, 'tuberose')).toBe(true)
    expect(matchesQuery(product, 'rose')).toBe(false)
    expect(matchesQuery(product, 'tuber')).toBe(true)
  })

  it('finds notes by alias and as you type', () => {
    expect(search('cambodian oud')).toEqual(withNotes('cambodi-oud'))
    expect(search('cam')).toEqual(expect.arrayContaining(['oud-noir', 'qahwa', 'dehn-al-oud']))
    expect(search('gahwa')).toEqual(['qahwa'])
  })

  it('finds a spray that also comes as oil by its attar', () => {
    const attar = search('attar')
    expect(attar).toEqual(expect.arrayContaining(['dehn-al-oud', 'ward-taifi', 'oud-noir']))
    expect(attar).not.toContain('rose-imperiale')
  })

  it('reads و ب ف ك and the article glued to a word: "والورد", "وعود", "بالورد"', () => {
    expect(search('عود والورد')).toEqual(search('عود ورد'))
    expect(search('عود والورد').length).toBeGreaterThan(0)
    expect(search('وعود')).toEqual(search('عود'))
    expect(search('زعفران وعود')).toEqual(search('زعفران عود'))
    expect(search('بالورد')).toEqual(search('ورد'))
    expect(search('ورد ومسك')).toEqual(search('ورد مسك'))
  })

  it('asks nothing of a joining "and" or "و", unless it is all that is typed', () => {
    expect(search('oud and rose')).toEqual(search('oud rose'))
    expect(search('عود و ورد')).toEqual(search('عود ورد'))
    // A lone "و" is the start of a word being typed, not a connector.
    const typed = search('و')
    expect(typed.length).toBeGreaterThan(0)
    expect(typed.sort()).toEqual(ids(PRODUCTS.filter((p) => searchIndex(p).some((w) => w.startsWith('و')))).sort())
  })

  it('does not cut a half-typed word down to the article: "والع" stays narrow', () => {
    expect(search('والع').length).toBeLessThan(10)
  })

  it('returns everything for an empty query and nothing for nonsense', () => {
    expect(search('   ')).toHaveLength(PRODUCTS.length)
    expect(search('zzqx')).toEqual([])
  })
})

describe('notes filter', () => {
  it.each(['taif-rose', 'cambodi-oud', 'vanilla', 'saffron'])('finds every fragrance with %s', (noteId) => {
    const found = withNotes(noteId)
    expect(found.length).toBeGreaterThan(0)
    for (const product of PRODUCTS) expect(found.includes(product.id)).toBe(hasNote(product, noteId))
  })

  it('pins the spec examples to the catalogue', () => {
    expect(withNotes('taif-rose')).toEqual(['ward-taifi'])
    expect(withNotes('cambodi-oud').sort()).toEqual(['dehn-al-oud', 'oud-noir', 'qahwa'])
    expect(withNotes('saffron').sort()).toEqual(['ambre-royale', 'qahwa', 'safran-imperial'])
  })

  it('reads a generic note as including its named varieties, never the reverse', () => {
    // Vanilla: Musc Blanc carries plain vanilla, Ambre Royale and Qahwa the Madagascan.
    expect(withNotes('vanilla').sort()).toEqual(['ambre-royale', 'musc-blanc', 'qahwa'])
    expect(withNotes('madagascan-vanilla')).not.toContain('musc-blanc')
  })

  it('requires ALL chosen notes', () => {
    expect(withNotes('saffron', 'cambodi-oud')).toEqual(['qahwa'])
    expect(withNotes('taif-rose', 'saffron')).toEqual([])
  })
})

describe('facet filters', () => {
  it('filters by primary family, either-or within the facet', () => {
    const found = filterProducts(PRODUCTS, { families: ['rose', 'gourmand'] })
    expect(found.length).toBeGreaterThan(0)
    for (const product of found) expect(['rose', 'gourmand']).toContain(product.family)
    expect(found).toHaveLength(PRODUCTS.filter((p) => ['rose', 'gourmand'].includes(p.family)).length)
  })

  it('matches a concentration on any format, so a quarter-tola oil makes a spray an attar', () => {
    const attar = ids(filterProducts(PRODUCTS, { concentrations: ['attar'] }))
    expect([...attar].sort()).toEqual(
      ids(PRODUCTS.filter((p) => p.formats.some((f) => concentrationFor(p, f.id) === 'attar'))).sort(),
    )
    expect(attar).toContain('oud-noir') // extrait spray with a quarter-tola oil
    expect(attar).toContain('dehn-al-oud')
    expect(ids(filterProducts(PRODUCTS, { concentrations: ['edt'] })).sort()).toEqual(['bergamote-dor', 'fleur-de-neroli'])
  })

  it('filters by projection and gender', () => {
    for (const product of filterProducts(PRODUCTS, { sillage: ['beast'] })) expect(product.projectionSillage).toBe('beast')
    for (const product of filterProducts(PRODUCTS, { genders: ['men'] })) expect(product.gender).toBe('men')
  })

  it('keeps a fragrance when any bottle or oil is in the price range, never on the sample', () => {
    const range = [24000, 30000]
    const found = filterProducts(PRODUCTS, { priceRange: range })
    expect(ids(found).sort()).toEqual(['oud-noir', 'ward-taifi'])
    for (const product of found) {
      expect(bottleFormats(product).some((f) => f.priceFils >= range[0] && f.priceFils <= range[1])).toBe(true)
    }
    // Every sample costs under 7 KWD; no fragrance qualifies on its sample alone.
    expect(PRODUCTS.filter((p) => matchesFilters(p, { priceRange: [3000, 7000] }))).toEqual([])
  })

  it('meets concentration and price with the same bottle', () => {
    // Oud Noir, Ambre Royale and Safran Imperial are extraits, but their only
    // bottles under 35 KWD are quarter-tola attars.
    expect(filterProducts(PRODUCTS, { concentrations: ['extrait'], priceRange: [24000, 35000] })).toEqual([])
    // Oud Noir's attar is 29 KWD; its 75 KWD bottle is an extrait spray.
    expect(ids(filterProducts(PRODUCTS, { concentrations: ['attar'], priceRange: [70000, 80000] }))).not.toContain('oud-noir')
    expect(facetCounts(PRODUCTS, { priceRange: [24000, 35000] }, 'concentrations').extrait).toBe(0)
  })

  it('finds exactly the fragrances with one bottle in both filters, for every concentration and range', () => {
    const prices = [...new Set(PRODUCTS.flatMap((p) => bottleFormats(p).map((f) => f.priceFils)))].sort((a, b) => a - b)
    const ranges = prices.flatMap((low, i) => prices.slice(i).map((high) => [low, high]))
    const meets = (product, id, [low, high]) =>
      bottleFormats(product).some(
        (f) => f.priceFils >= low && f.priceFils <= high && concentrationFor(product, f.id) === id,
      )
    for (const { id } of CONCENTRATIONS) {
      for (const range of ranges) {
        const found = filterProducts(PRODUCTS, { concentrations: [id], priceRange: range })
        for (const product of found) expect(meets(product, id, range)).toBe(true)
        expect(ids(found).sort()).toEqual(ids(PRODUCTS.filter((p) => meets(p, id, range))).sort())
        expect(facetCounts(PRODUCTS, { priceRange: range }, 'concentrations')[id]).toBe(found.length)
        for (const product of found) {
          expect(matchingFormats(product, { concentrations: [id], priceRange: range }).length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('combines facets with AND', () => {
    const found = filterProducts(PRODUCTS, { families: ['french-arabic'], genders: ['men'], query: 'cedre' })
    expect(ids(found)).toEqual(['cedre-fume'])
  })
})

describe('facetCounts', () => {
  it('counts each option with every other facet applied', () => {
    const filters = { families: ['rose'], genders: ['women'] }
    const counts = facetCounts(PRODUCTS, filters, 'families')
    expect(Object.keys(counts)).toEqual(FAMILIES.map((f) => f.id))
    for (const family of FAMILIES) {
      const expected = PRODUCTS.filter((p) => p.family === family.id && p.gender === 'women').length
      expect(counts[family.id]).toBe(expected)
    }
  })

  it('lists every option of each facet, zeros included', () => {
    expect(Object.keys(facetCounts(PRODUCTS, {}, 'concentrations'))).toEqual(CONCENTRATIONS.map((c) => c.id))
    expect(Object.keys(facetCounts(PRODUCTS, {}, 'sillage'))).toEqual(SILLAGE.map((s) => s.id))
    expect(Object.keys(facetCounts(PRODUCTS, {}, 'genders'))).toEqual(GENDERS.map((g) => g.id))
    expect(facetCounts(PRODUCTS, { query: 'zzqx' }, 'genders')).toEqual({ unisex: 0, men: 0, women: 0 })
  })

  it('counts notes inside the current results, since notes must all match', () => {
    const counts = facetCounts(PRODUCTS, { notes: ['saffron'] }, 'notes')
    expect(Object.keys(counts)).toHaveLength(Object.keys(NOTES).length)
    expect(counts.saffron).toBe(withNotes('saffron').length)
    expect(counts['cambodi-oud']).toBe(withNotes('saffron', 'cambodi-oud').length)
    expect(counts['taif-rose']).toBe(0)
  })

  it('agrees with filterProducts for every facet value', () => {
    for (const facet of FACETS.filter((f) => f !== 'notes')) {
      const counts = facetCounts(PRODUCTS, { query: 'oud' }, facet)
      for (const [id, count] of Object.entries(counts)) {
        expect(filterProducts(PRODUCTS, { query: 'oud', [facet]: [id] })).toHaveLength(count)
      }
    }
  })
})

describe('sorting', () => {
  it('offers rating only once something has been reviewed', () => {
    expect(availableSorts({}).map((s) => s.id)).not.toContain('rating')
    expect(availableSorts({ 'oud-noir': { count: 0, overall: null } }).map((s) => s.id)).not.toContain('rating')
    expect(availableSorts({ 'oud-noir': { count: 1, overall: 4 } })).toEqual(SORTS)
  })

  it('sorts by the cheapest bottle or oil, never the sample', () => {
    const asc = sortProducts(PRODUCTS, 'price-asc')
    const prices = asc.map(fromPriceFils)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    expect(asc[0].id).toBe('ward-taifi')
    expect(sortProducts(PRODUCTS, 'price-desc').map(fromPriceFils)).toEqual([...prices].reverse())
  })

  it('sorts by the price each card shows under the filters', () => {
    const filters = { priceRange: [100000, 135000] }
    const asc = filterProducts(PRODUCTS, { ...filters, sort: 'price-asc' })
    expect(asc.map((p) => displayPriceFils(p, filters))).toEqual([105000, 108000, 119000, 120000, 125000, 129000, 135000])
    expect(ids(filterProducts(PRODUCTS, { ...filters, sort: 'price-desc' }))).toEqual(ids(asc).reverse())
    // Attar only: a spray's quarter-tola oil is the price it shows.
    const attar = { concentrations: ['attar'] }
    const oils = filterProducts(PRODUCTS, { ...attar, sort: 'price-asc' }).map((p) => displayPriceFils(p, attar))
    expect(oils).toEqual([...oils].sort((a, b) => a - b))
    expect(displayPriceFils(PRODUCTS_BY_ID['oud-noir'], attar)).toBe(29000)
  })

  it('sorts newest by year and featured by bestseller then new, keeping catalogue order on ties', () => {
    const years = sortProducts(PRODUCTS, 'newest').map((p) => p.year)
    expect(years).toEqual([...years].sort((a, b) => b - a))
    const featured = sortProducts(PRODUCTS, 'featured')
    const bestsellers = PRODUCTS.filter((p) => p.bestseller)
    expect(ids(featured.slice(0, bestsellers.length))).toEqual(ids(bestsellers))
  })

  it('sorts by real ratings, unreviewed fragrances last', () => {
    const aggregates = {
      'musc-blanc': { count: 2, overall: 4.5 },
      'qahwa': { count: 5, overall: 4.5 },
      'citron-de-mer': { count: 1, overall: 4.9 },
    }
    const sorted = ids(sortProducts(PRODUCTS, 'rating', { aggregates }))
    expect(sorted.slice(0, 3)).toEqual(['citron-de-mer', 'qahwa', 'musc-blanc'])
    expect(sorted.slice(3)).toEqual(ids(sortProducts(PRODUCTS, 'featured')).filter((id) => !(id in aggregates)))
    // No reviews at all: the rating sort falls back to featured.
    expect(ids(sortProducts(PRODUCTS, 'rating'))).toEqual(ids(sortProducts(PRODUCTS, 'featured')))
  })

  it('applies the sort inside filterProducts', () => {
    expect(ids(filterProducts(PRODUCTS, { sort: 'price-asc' }))).toEqual(ids(sortProducts(PRODUCTS, 'price-asc')))
  })
})

describe('sanitizeFilters', () => {
  it('fills defaults and keeps known ids only, each once', () => {
    expect(sanitizeFilters()).toEqual(DEFAULT_FILTERS)
    const clean = sanitizeFilters({
      families: ['rose', 'woody', 'rose', 'constructor'],
      notes: ['saffron', 'unicorn'],
      sort: 'cheapest',
      extra: 1,
    })
    expect(clean.families).toEqual(['rose'])
    expect(clean.notes).toEqual(['saffron'])
    expect(clean.sort).toBe('featured')
    expect(clean).not.toHaveProperty('extra')
  })

  it('clamps and orders the price range', () => {
    expect(FULL_RANGE).toEqual([PRICE_BOUNDS.minFils, PRICE_BOUNDS.maxFils])
    expect(sanitizeFilters({ priceRange: [90000, 40000] }).priceRange).toEqual([40000, 90000])
    expect(sanitizeFilters({ priceRange: [0, 1e9] }).priceRange).toEqual([...FULL_RANGE])
    expect(sanitizeFilters({ priceRange: ['x', null] }).priceRange).toEqual([...FULL_RANGE])
  })

  it('counts active filters', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0)
    expect(activeFilterCount(sanitizeFilters({ query: ' oud ', families: ['rose', 'amber'], priceRange: [30000, 90000] }))).toBe(4)
  })
})

describe('noteSuggestions', () => {
  it('suggests in the active language, best match first', () => {
    expect(noteSuggestions('van', 'en').map((n) => n.id)).toEqual(['vanilla', 'vanilla-orchid', 'madagascan-vanilla'])
    expect(noteSuggestions('زعف', 'ar').map((n) => n.id)).toEqual(['saffron'])
    expect(noteSuggestions('العود', 'ar').map((n) => n.id).sort()).toEqual(['cambodi-oud', 'hindi-oud'])
  })

  it('finds by alias or the other language', () => {
    expect(noteSuggestions('cambodian', 'en').map((n) => n.id)).toEqual(['cambodi-oud'])
    expect(noteSuggestions('saffron', 'ar').map((n) => n.id)).toEqual(['saffron'])
    expect(noteSuggestions('ورد طايفي', 'ar').map((n) => n.id)).toEqual(['taif-rose'])
  })

  it('respects the limit and exclusions, and stays quiet for an empty query', () => {
    expect(noteSuggestions('a', 'en', 3)).toHaveLength(3)
    expect(noteSuggestions('saffron', 'en', 8, { exclude: ['saffron'] })).toEqual([])
    expect(noteSuggestions('  ', 'en')).toEqual([])
  })
})

/* ---------------------------------------------------------------------------
 * The /shop views (docs/redesign.md §5)
 * ------------------------------------------------------------------------- */

const P = PRODUCTS_BY_ID
const kindOf = (entry) => FORMAT_BY_ID[entry.id].kind
// The bounds are the whole shop's, sprays for the body and home included.
const pricesOfKind = (kind) =>
  ON_SALE.flatMap((product) => product.formats.filter((entry) => kindOf(entry) === kind).map((entry) => entry.priceFils))
// Which fragrances a view shows, in catalogue order (the featured sort puts flags first).
const shown = (filters) => {
  const found = new Set(ids(filterProducts(PRODUCTS, filters)))
  return ids(PRODUCTS).filter((id) => found.has(id))
}
const OILS = ['oud-noir', 'ambre-royale', 'safran-imperial', 'dehn-al-oud', 'ward-taifi']
const ATTARS = ['dehn-al-oud', 'ward-taifi']

describe('PRICE_BOUNDS_BY_FORMAT', () => {
  it("keeps 'all' as the bottles-and-oils bounds the price filter always had", () => {
    expect(PRICE_BOUNDS_BY_FORMAT.all).toBe(PRICE_BOUNDS)
    expect(Object.keys(PRICE_BOUNDS_BY_FORMAT)).toEqual([...SHOP_VIEWS])
  })

  it('rounds each kind out to whole dinars around its own prices', () => {
    for (const kind of ['spray', 'oil', 'sample']) {
      const { minFils, maxFils } = PRICE_BOUNDS_BY_FORMAT[kind]
      const prices = pricesOfKind(kind)
      expect(minFils % 1000).toBe(0)
      expect(maxFils % 1000).toBe(0)
      expect(minFils).toBeLessThanOrEqual(Math.min(...prices))
      expect(Math.min(...prices) - minFils).toBeLessThan(1000)
      expect(maxFils).toBeGreaterThanOrEqual(Math.max(...prices))
      expect(maxFils - Math.max(...prices)).toBeLessThan(1000)
    }
  })

  it("pins the catalogue: the samples' range sits far below the bottles'", () => {
    expect(PRICE_BOUNDS_BY_FORMAT.sample).toEqual({ minFils: 3000, maxFils: 7000 })
    // The 12 KWD home sprays open the sprays' range.
    expect(PRICE_BOUNDS_BY_FORMAT.spray).toEqual({ minFils: 12000, maxFils: 135000 })
    expect(PRICE_BOUNDS_BY_FORMAT.oil).toEqual({ minFils: 24000, maxFils: 120000 })
    expect(priceBounds('sample')).toEqual([3000, 7000])
    expect(priceBounds('nonsense')).toEqual([...FULL_RANGE])
  })
})

describe('views', () => {
  it('names the formats each view sells, in the fragrance order', () => {
    expect(VIEWS).toEqual(['all', 'spray', 'oil', 'sample'])
    const ids = (list) => list.map((entry) => entry.id)
    expect(ids(viewFormats(P['oud-noir']))).toEqual(['full', 'spray50', 'quarter-tola'])
    expect(ids(viewFormats(P['oud-noir'], 'spray'))).toEqual(['full', 'spray50'])
    expect(ids(viewFormats(P['oud-noir'], 'oil'))).toEqual(['quarter-tola'])
    expect(ids(viewFormats(P['oud-noir'], 'sample'))).toEqual(['sample'])
    expect(viewFormats(P['dehn-al-oud'], 'spray')).toEqual([])
    expect(viewFormats(P['oud-noir'], 'unknown')).toEqual(bottleFormats(P['oud-noir']))
  })

  it('filters by view: every spray, the five oils, a sample of all fifteen', () => {
    expect(shown({})).toHaveLength(15)
    expect(shown({ format: 'spray' })).toEqual(ids(PRODUCTS).filter((id) => !ATTARS.includes(id)))
    expect(shown({ format: 'oil' })).toEqual(OILS)
    expect(shown({ format: 'sample' })).toHaveLength(15)
  })

  it('meets price and concentration with a format of the view', () => {
    // Sprays between 40 and 50 KWD: the two 50 ml sprays under 50, not Oud Noir's 29 KWD oil.
    expect(shown({ format: 'spray', priceRange: [48000, 50000] })).toEqual(['citron-de-mer', 'fleur-de-neroli'])
    expect(shown({ format: 'all', priceRange: [24000, 30000] })).toEqual(['oud-noir', 'ward-taifi'])
    // Samples of 4 KWD or less.
    const cheap = PRODUCTS.filter((product) => product.formats.at(-1).priceFils <= 4000).map((product) => product.id)
    expect(shown({ format: 'sample', priceRange: [3000, 4000] })).toEqual(cheap)
    // A spray is never an attar; among the oils only attar is offered.
    expect(shown({ format: 'spray', concentrations: ['attar'] })).toEqual([])
    expect(shown({ format: 'oil', concentrations: ['extrait'] })).toEqual([])
    expect(shown({ format: 'oil', concentrations: ['attar'] })).toEqual(OILS)
    // A vial is its fragrance's own concentration.
    expect(shown({ format: 'sample', concentrations: ['attar'] })).toEqual(ATTARS)
  })

  it('reads "For the heat" as heat resistance of HEAT_MIN or more', () => {
    const hot = PRODUCTS.filter((product) => product.heatResistance >= HEAT_MIN).map((product) => product.id)
    expect(HEAT_MIN).toBe(4)
    expect(hot).toHaveLength(7)
    expect(shown({ heat: true })).toEqual(hot)
    expect(shown({ heat: true, format: 'oil' })).toEqual(ATTARS)
    expect(forTheHeat(P['citron-de-mer'])).toBe(true)
    expect(forTheHeat(P['ambre-royale'])).toBe(false)
  })

  it('selects several families at once, either-or, in any view', () => {
    expect(shown({ families: ['amber', 'bukhoor-oils'] })).toEqual(['ambre-royale', 'dehn-al-oud', 'ward-taifi'])
    expect(shown({ families: ['amber', 'bukhoor-oils'], format: 'spray' })).toEqual(['ambre-royale'])
  })

  it('lists the concentrations each view offers', () => {
    expect([...viewConcentrations(PRODUCTS, 'oil')]).toEqual(['attar'])
    expect(viewConcentrations(PRODUCTS, 'spray').has('attar')).toBe(false)
    expect(viewConcentrations(PRODUCTS, 'sample').size).toBe(4)
    expect(viewConcentrations(PRODUCTS, 'all').size).toBe(4)
  })
})

describe('cardOffer', () => {
  const offer = (id, filters) => {
    const { format, priceFils, from } = cardOffer(P[id], sanitizeFilters(filters))
    return [format.id, priceFils, from]
  }

  it('adds the first bottle and leads with the cheapest bottle or oil, with no filters', () => {
    expect(offer('oud-noir', {})).toEqual(['full', 29000, true])
    expect(offer('dehn-al-oud', {})).toEqual(['tola', 35000, true])
    expect(offer('qahwa', {})).toEqual(['full', 62000, true])
  })

  it('in the sample view is the 2 ml vial at its own price, not "from"', () => {
    expect(offer('oud-noir', { format: 'sample' })).toEqual(['sample', 4500, false])
    expect(offer('dehn-al-oud', { format: 'sample' })).toEqual(['sample', 6500, false])
  })

  it('follows the view and the filters', () => {
    expect(offer('oud-noir', { format: 'oil' })).toEqual(['quarter-tola', 29000, false])
    expect(offer('oud-noir', { format: 'spray' })).toEqual(['full', 75000, true])
    expect(offer('oud-noir', { concentrations: ['attar'] })).toEqual(['quarter-tola', 29000, false])
    expect(offer('ambre-royale', { concentrations: ['extrait'], priceRange: [24000, 100000] })).toEqual(['spray50', 89000, false])
    expect(offer('citron-de-mer', { format: 'spray', priceRange: [48000, 60000] })).toEqual(['spray50', 49500, false])
  })

  it('falls back to the view, then the bottles, when the filters leave nothing', () => {
    // An attar has no spray: its card in the spray view (never shown) would offer its oils.
    expect(offer('dehn-al-oud', { format: 'spray' })).toEqual(['tola', 35000, true])
    expect(offer('qahwa', { priceRange: [24000, 25000] })).toEqual(['full', 62000, true])
  })

  it("leaves the 'all' view's card price exactly as it was", () => {
    for (const product of PRODUCTS) expect(displayPriceFils(product, {})).toBe(fromPriceFils(product))
  })
})

describe('sorting and counting in a view', () => {
  it('sorts by the price the card shows: the sample in the sample view', () => {
    const sorted = sortProducts(PRODUCTS, 'price-asc', { filters: sanitizeFilters({ format: 'sample' }) })
    const prices = sorted.map((product) => product.formats.find((entry) => entry.id === 'sample').priceFils)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    expect(filterProducts(PRODUCTS, { format: 'sample', sort: 'price-desc' })[0].id).toBe('dehn-al-oud')
  })

  it('counts families and concentrations inside the view', () => {
    expect(facetCounts(PRODUCTS, { format: 'oil' }, 'families')).toMatchObject({
      'oud-musk': 1,
      amber: 1,
      rose: 0,
      'french-arabic': 1,
      'bukhoor-oils': 2,
    })
    const conc = facetCounts(PRODUCTS, { format: 'oil' }, 'concentrations')
    expect(conc).toEqual({ extrait: 0, edp: 0, edt: 0, attar: 5 })
    expect(facetCounts(PRODUCTS, { format: 'spray' }, 'concentrations').attar).toBe(0)
  })

  it('agrees with filterProducts for every facet value in every view, with the heat flag on and off', () => {
    for (const format of VIEWS) {
      for (const heat of [false, true]) {
        for (const facet of ['families', 'concentrations', 'genders']) {
          const counts = facetCounts(PRODUCTS, { format, heat }, facet)
          for (const [id, count] of Object.entries(counts)) {
            expect(filterProducts(PRODUCTS, { format, heat, [facet]: [id] })).toHaveLength(count)
          }
        }
      }
    }
  })

  it('counts each view as switching to it would leave the filters', () => {
    expect(viewCounts(PRODUCTS, {})).toEqual({ all: 15, spray: 13, oil: 5, sample: 15 })
    expect(viewCounts(PRODUCTS, { families: ['amber'] })).toEqual({ all: 1, spray: 1, oil: 1, sample: 1 })
    // Attar is let go on the way into the sprays, kept for the oils and samples.
    expect(viewCounts(PRODUCTS, { concentrations: ['attar'] })).toEqual({ all: 5, spray: 13, oil: 5, sample: 2 })
    for (const view of VIEWS) {
      const filters = { heat: true, families: ['rose', 'bukhoor-oils'] }
      expect(viewCounts(PRODUCTS, filters)[view]).toBe(filterProducts(PRODUCTS, switchView(PRODUCTS, filters, view)).length)
    }
  })

  it('counts what "For the heat" would show', () => {
    expect(heatCount(PRODUCTS, {})).toBe(7)
    expect(heatCount(PRODUCTS, { format: 'oil' })).toBe(2)
    expect(heatCount(PRODUCTS, { heat: true, families: ['rose'] })).toBe(1)
  })
})

describe('switchView', () => {
  it("opens the new view's price range and lets go of concentrations it does not offer", () => {
    const from = sanitizeFilters({ priceRange: [30000, 60000], concentrations: ['extrait', 'attar'], families: ['rose'], heat: true })
    const spray = switchView(PRODUCTS, from, 'spray')
    expect(spray.format).toBe('spray')
    expect(spray.priceRange).toEqual(priceBounds('spray'))
    expect(spray.concentrations).toEqual(['extrait'])
    expect(spray.families).toEqual(['rose'])
    expect(spray.heat).toBe(true)
    expect(switchView(PRODUCTS, from, 'oil').concentrations).toEqual(['attar'])
    expect(switchView(PRODUCTS, from, 'sample').priceRange).toEqual([3000, 7000])
  })

  it('changes nothing when the view is the same', () => {
    const filters = sanitizeFilters({ format: 'oil', priceRange: [30000, 40000] })
    expect(switchView(PRODUCTS, filters, 'oil')).toEqual(filters)
  })
})

describe('sanitizeFilters with views and flags', () => {
  it('defaults to every bottle and oil, no flags', () => {
    expect(DEFAULT_FILTERS).toMatchObject({ format: 'all', heat: false, gift: false })
    expect(sanitizeFilters({ format: 'bottles', heat: 'yes', gift: 1 })).toMatchObject({ format: 'all', heat: false, gift: false })
    expect(sanitizeFilters({ format: 'oil', heat: true, gift: true })).toMatchObject({ format: 'oil', heat: true, gift: true })
  })

  it("holds the price range to the view's bounds; one wholly outside reads as the whole view", () => {
    expect(sanitizeFilters({ format: 'sample' }).priceRange).toEqual([3000, 7000])
    expect(sanitizeFilters({ format: 'sample', priceRange: [4000, 99000] }).priceRange).toEqual([4000, 7000])
    expect(sanitizeFilters({ format: 'sample', priceRange: [...FULL_RANGE] }).priceRange).toEqual([3000, 7000])
    expect(sanitizeFilters({ priceRange: [3000, 7000] }).priceRange).toEqual([...FULL_RANGE])
    expect(isFullRange([3000, 7000], 'sample')).toBe(true)
    expect(isFullRange([3000, 7000])).toBe(false)
  })

  it('counts neither the view nor the flags as filters; families can be left out', () => {
    expect(activeFilterCount(sanitizeFilters({ format: 'sample', heat: true, gift: true }))).toBe(0)
    expect(activeFilterCount(sanitizeFilters({ format: 'sample', priceRange: [4000, 7000] }))).toBe(1)
    const filters = sanitizeFilters({ families: ['rose', 'amber'], notes: ['saffron'] })
    expect(activeFilterCount(filters)).toBe(3)
    expect(activeFilterCount(filters, { exclude: ['families'] })).toBe(1)
  })
})

describe('the /shop address', () => {
  const ADDRESSES = [
    '',
    '?family=amber',
    '?family=oud-musk,rose&q=oud+rose&sort=price-asc',
    '?format=sample',
    '?format=sample&min=4&max=5',
    '?format=oil&heat=1',
    '?heat=1&gift=1',
    '?min=30',
    '?max=90',
    '?q=%D8%B9%D9%88%D8%AF&notes=saffron&conc=extrait&sillage=strong&gender=unisex&min=40&max=100&gift=1',
  ]

  it('round-trips every parameter through the catalogue filters', () => {
    for (const address of ADDRESSES) {
      const shop = parseShop(address)
      expect(shopSearch(toShop(fromShop(shop)))).toBe(shopSearch(shop))
      expect(toShop(fromShop(shop))).toEqual(sanitizeShop(shop))
    }
  })

  it('turns whole dinars into a fils range inside the view, and back', () => {
    expect(fromShop(parseShop('?format=sample&min=4&max=5')).priceRange).toEqual([4000, 5000])
    expect(fromShop(parseShop('?min=30')).priceRange).toEqual([30000, FULL_RANGE[1]])
    expect(fromShop(parseShop('?format=oil&family=amber')).families).toEqual(['amber'])
    expect(toShop(sanitizeFilters({ priceRange: [30000, FULL_RANGE[1]] }))).toMatchObject({ min: 30, max: null })
    expect(toShop(DEFAULT_FILTERS)).toEqual({ ...SHOP_DEFAULTS })
  })

  it('writes the query trimmed', () => {
    expect(toShop(sanitizeFilters({ query: '  oud  ' })).query).toBe('oud')
  })
})
