import { useCallback, useMemo, useReducer, useSyncExternalStore } from 'react'
import { NOTES } from '../data/notes'
import { PRODUCTS } from '../data/products'
import {
  CONCENTRATION_BY_ID,
  FAMILY_BY_ID,
  FORMAT_BY_ID,
  GENDER_BY_ID,
  SILLAGE_BY_ID,
} from '../data/taxonomy'
import { useLocale } from '../i18n/locale-context'
import {
  DEFAULT_FILTERS,
  FACETS,
  activeFilterCount,
  availableSorts,
  categoryCounts,
  facetCounts,
  filterProducts,
  fromShop,
  heatCount,
  isFullRange,
  priceBounds,
  sanitizeFilters,
  switchView,
  toShop,
  viewCounts,
} from '../lib/catalogue'
import { formatMl, formatPrice } from '../lib/format'
import { getAggregates, subscribeReviews } from '../lib/reviews'

// What a chip calls each value: the short family name, the full name elsewhere.
const LABEL_OF = {
  families: (id) => FAMILY_BY_ID[id]?.short,
  notes: (id) => NOTES[id],
  concentrations: (id) => CONCENTRATION_BY_ID[id],
  sillage: (id) => SILLAGE_BY_ID[id],
  genders: (id) => GENDER_BY_ID[id],
}

// The fields reset({ keep }) may carry over.
const KEEPABLE = new Set([...FACETS, 'query', 'priceRange', 'sort', 'format', 'heat', 'gift', 'category', 'collection'])

const NO_REVIEWS = Object.freeze({})

/** The state transitions behind useCatalogue, exported for its tests. */
export function catalogueReducer(state, action) {
  switch (action.type) {
    case 'query':
      return state.query === action.value ? state : { ...state, query: String(action.value ?? '') }
    case 'set':
      return sanitizeFilters({ ...state, [action.key]: action.value })
    case 'toggle': {
      const list = state[action.facet] ?? []
      const value = list.includes(action.id) ? list.filter((id) => id !== action.id) : [...list, action.id]
      return sanitizeFilters({ ...state, [action.facet]: value })
    }
    case 'apply':
      return sanitizeFilters(action.merge ? { ...state, ...action.patch } : action.patch)
    case 'family':
      // A family from the header or the tiles starts the catalogue afresh on
      // that family, so an old search cannot leave the shopper on an empty grid.
      return sanitizeFilters({ sort: state.sort, families: action.id ? [action.id] : [] })
    case 'format':
      // A new view opens its own price range and lets go of a concentration
      // it does not offer (lib/catalogue switchView).
      return action.value === state.format ? state : switchView(PRODUCTS, state, action.value)
    case 'flag': {
      // value: true or false; none toggles.
      const value = action.value === undefined ? !state[action.key] : action.value === true
      return state[action.key] === value ? state : { ...state, [action.key]: value }
    }
    case 'reset': {
      if (!action.keep.length) return DEFAULT_FILTERS
      const kept = Object.fromEntries(action.keep.map((key) => [key, state[key]]))
      return sanitizeFilters({ ...DEFAULT_FILTERS, ...kept })
    }
    default:
      return state
  }
}

/**
 * Catalogue filter state, lifted above the grid so the header, the family
 * tiles, the filter bar, /shop and the Scent Finder all drive the same
 * catalogue. The rules live in src/lib/catalogue; this keeps the state and
 * labels it.
 *
 * Beyond the facets: the view (`format`: 'all' | 'spray' | 'oil' | 'sample'),
 * "For the heat" (`heat`), the gift landing (`gift`), any number of families
 * at once, and the /shop address in both directions (`shopFilters`,
 * `applyShop`), so the page can keep the URL and the grid in step.
 */
export function useCatalogue(initialShop = null) {
  const { lang, t, tr } = useLocale()
  // `initialShop`: ShopFilters to start from, for a render that runs no
  // effects (the build-time render of a collection page, src/entry-server.jsx).
  const [filters, dispatch] = useReducer(catalogueReducer, initialShop, (shop) =>
    shop ? catalogueReducer(DEFAULT_FILTERS, { type: 'apply', patch: fromShop(shop) }) : DEFAULT_FILTERS,
  )
  // Live: a review written here or in another tab can bring "Top rated" in.
  const aggregates = useSyncExternalStore(subscribeReviews, getAggregates, () => NO_REVIEWS)

  const sorts = useMemo(() => availableSorts(aggregates), [aggregates])
  // A rating sort with nothing rated (storage cleared) reads as featured.
  const sort = sorts.some((option) => option.id === filters.sort) ? filters.sort : 'featured'

  const setQuery = useCallback((value) => dispatch({ type: 'query', value }), [])
  const setPriceRange = useCallback((value) => dispatch({ type: 'set', key: 'priceRange', value }), [])
  const setSort = useCallback((value) => dispatch({ type: 'set', key: 'sort', value }), [])
  const setFacet = useCallback((facet, value) => dispatch({ type: 'set', key: facet, value }), [])
  const toggle = useCallback((facet, id) => dispatch({ type: 'toggle', facet, id }), [])
  const clearFacet = useCallback((facet) => dispatch({ type: 'set', key: facet, value: [] }), [])
  const toggleFamily = useCallback((id) => dispatch({ type: 'toggle', facet: 'families', id }), [])
  /** Any number of families at once (the /shop tabs); [] is "All". */
  const setFamilies = useCallback((ids) => dispatch({ type: 'set', key: 'families', value: ids }), [])
  const toggleNote = useCallback((id) => dispatch({ type: 'toggle', facet: 'notes', id }), [])
  /** One family and nothing else, or (null) the whole catalogue — the header and tiles use this. */
  const selectFamily = useCallback((id) => dispatch({ type: 'family', id }), [])
  /** The view: 'all', 'spray', 'oil' or 'sample'. Opens the view's price range. */
  const setFormat = useCallback((value) => dispatch({ type: 'format', value }), [])
  /** The collection: 'all', 'deals', 'new', 'best' or 'bundles'. */
  const setCollection = useCallback((value) => dispatch({ type: 'set', key: 'collection', value }), [])
  /** The category tab: 'all', 'perfume', 'all-over-spray' or 'home-spray'. */
  const setCategory = useCallback((value) => dispatch({ type: 'set', key: 'category', value }), [])
  const setHeat = useCallback((value) => dispatch({ type: 'flag', key: 'heat', value: value === true }), [])
  const toggleHeat = useCallback(() => dispatch({ type: 'flag', key: 'heat' }), [])
  /** The gift landing (/shop?gift=1): cards add as gifts. Finds nothing different. */
  const setGiftLanding = useCallback((value) => dispatch({ type: 'flag', key: 'gift', value: value === true }), [])
  /**
   * Several filters at once, e.g. the Scent Finder's "see all matches":
   * starts from a clean catalogue unless { merge: true }. Unknown ids are
   * dropped and the price range clamped (lib/catalogue sanitizeFilters).
   */
  const applyFilters = useCallback(
    (patch, { merge = false } = {}) => dispatch({ type: 'apply', patch, merge }),
    [],
  )
  /**
   * The whole state from a /shop address (a ShopFilters object, as
   * parseShop(search) returns it): replaces everything, view and gift
   * included.
   */
  const applyShop = useCallback((shop) => dispatch({ type: 'apply', patch: fromShop(shop) }), [])
  /**
   * Back to the whole catalogue. reset({ keep: ['format', 'gift'] }) carries
   * those fields over — "Clear all" on /shop leaves the shopper in the view
   * they chose. Also usable directly as an onClick handler.
   */
  const reset = useCallback((options) => {
    const keep = Array.isArray(options?.keep) ? options.keep.filter((key) => KEEPABLE.has(key)) : []
    dispatch({ type: 'reset', keep })
  }, [])

  const results = useMemo(
    () => filterProducts(PRODUCTS, { ...filters, sort }, { aggregates }),
    [filters, sort, aggregates],
  )

  const counts = useMemo(
    () => Object.fromEntries(FACETS.map((facet) => [facet, facetCounts(PRODUCTS, filters, facet)])),
    [filters],
  )
  const views = useMemo(() => viewCounts(PRODUCTS, filters), [filters])
  const forHeat = useMemo(() => heatCount(PRODUCTS, filters), [filters])
  const categories = useMemo(() => categoryCounts(PRODUCTS, filters), [filters])

  const activeChips = useMemo(() => {
    const chips = []
    const query = filters.query.trim()
    if (query) chips.push({ facet: 'query', value: query, label: t('catalogue.chip.query', { query }) })
    for (const facet of FACETS) {
      for (const id of filters[facet]) chips.push({ facet, value: id, label: tr(LABEL_OF[facet](id)) })
    }
    if (!isFullRange(filters.priceRange, filters.format)) {
      const [min, max] = filters.priceRange
      chips.push({
        facet: 'priceRange',
        value: `${min}-${max}`,
        label: t('catalogue.chip.price', { min: formatPrice(min, lang), max: formatPrice(max, lang) }),
      })
    }
    return chips
  }, [filters, lang, t, tr])

  // The view and the heat flag as chips, for an empty state that names
  // everything that narrowed the grid; kept apart from activeChips, which
  // the filter bar shows beside a view switch that already says them.
  const viewChips = useMemo(() => {
    const chips = []
    if (filters.format !== 'all') {
      const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)
      chips.push({ facet: 'format', value: filters.format, label: t(`shop.view.${filters.format}`, { vial }) })
    }
    if (filters.heat) chips.push({ facet: 'heat', value: 'heat', label: t('shop.flag.heat') })
    return chips
  }, [filters.format, filters.heat, lang, t])

  const removeChip = useCallback((chip) => {
    if (chip.facet === 'query') dispatch({ type: 'query', value: '' })
    else if (chip.facet === 'priceRange') dispatch({ type: 'set', key: 'priceRange', value: null })
    else if (chip.facet === 'format') dispatch({ type: 'format', value: 'all' })
    else if (chip.facet === 'heat') dispatch({ type: 'flag', key: 'heat', value: false })
    else dispatch({ type: 'toggle', facet: chip.facet, id: chip.value })
  }, [])

  const activeCount = activeFilterCount(filters)
  const bounds = useMemo(() => priceBounds(filters.format), [filters.format])
  const shopFilters = useMemo(() => toShop({ ...filters, sort }), [filters, sort])

  return useMemo(
    () => ({
      filters,
      query: filters.query,
      setQuery,
      families: filters.families,
      toggleFamily,
      setFamilies,
      selectFamily,
      notes: filters.notes,
      toggleNote,
      concentrations: filters.concentrations,
      sillage: filters.sillage,
      genders: filters.genders,
      toggle,
      setFacet,
      clearFacet,
      priceRange: filters.priceRange,
      setPriceRange,
      bounds,
      sort,
      setSort,
      sorts,
      format: filters.format,
      setFormat,
      category: filters.category,
      setCategory,
      collection: filters.collection,
      setCollection,
      categoryCounts: categories,
      heat: filters.heat,
      setHeat,
      toggleHeat,
      gift: filters.gift,
      setGiftLanding,
      applyFilters,
      applyShop,
      shopFilters,
      reset,
      isFiltered: activeCount > 0,
      activeCount,
      activeChips,
      viewChips,
      removeChip,
      counts,
      viewCounts: views,
      heatCount: forHeat,
      results,
      total: PRODUCTS.length,
    }),
    [
      filters, setQuery, toggleFamily, setFamilies, selectFamily, toggleNote, toggle, setFacet, clearFacet,
      setPriceRange, bounds, sort, setSort, sorts, setFormat, setCategory, setCollection, categories, setHeat, toggleHeat, setGiftLanding,
      applyFilters, applyShop, shopFilters, reset, activeCount, activeChips, viewChips, removeChip, counts,
      views, forHeat, results,
    ],
  )
}
