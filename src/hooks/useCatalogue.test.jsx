import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { catalogueReducer, useCatalogue } from './useCatalogue'
import { LocaleContext, translate, translateCount, translateValue } from '../i18n/locale-context'
import { DEFAULT_FILTERS, FULL_RANGE, fromShop, priceBounds, sanitizeFilters } from '../lib/catalogue'
import { SHOP_DEFAULTS, parseShop, shopHref } from '../lib/shop-url'

const run = (actions, state = DEFAULT_FILTERS) => actions.reduce(catalogueReducer, state)

describe('catalogueReducer', () => {
  it('switches the view: its own price range, a concentration it does not offer let go', () => {
    const start = run([
      { type: 'set', key: 'priceRange', value: [30000, 60000] },
      { type: 'set', key: 'concentrations', value: ['extrait', 'attar'] },
    ])
    const oil = run([{ type: 'format', value: 'oil' }], start)
    expect(oil.format).toBe('oil')
    expect(oil.priceRange).toEqual(priceBounds('oil'))
    expect(oil.concentrations).toEqual(['attar'])
    expect(run([{ type: 'format', value: 'oil' }], oil)).toBe(oil)
    expect(run([{ type: 'format', value: 'nonsense' }], oil).format).toBe('all')
  })

  it('sets and toggles the heat and gift flags', () => {
    expect(run([{ type: 'flag', key: 'heat' }]).heat).toBe(true)
    expect(run([{ type: 'flag', key: 'heat' }, { type: 'flag', key: 'heat' }]).heat).toBe(false)
    expect(run([{ type: 'flag', key: 'gift', value: true }]).gift).toBe(true)
    const off = run([{ type: 'flag', key: 'gift', value: false }])
    expect(off).toBe(DEFAULT_FILTERS)
  })

  it('takes several families, either-or', () => {
    const state = run([
      { type: 'toggle', facet: 'families', id: 'amber' },
      { type: 'toggle', facet: 'families', id: 'rose' },
    ])
    expect(state.families).toEqual(['amber', 'rose'])
    expect(run([{ type: 'set', key: 'families', value: ['oud-musk', 'unknown'] }]).families).toEqual(['oud-musk'])
  })

  it('resets everything, or keeps what it is asked to', () => {
    const busy = run([
      { type: 'format', value: 'sample' },
      { type: 'flag', key: 'gift', value: true },
      { type: 'set', key: 'notes', value: ['saffron'] },
      { type: 'query', value: 'oud' },
    ])
    expect(run([{ type: 'reset', keep: [] }], busy)).toBe(DEFAULT_FILTERS)
    const kept = run([{ type: 'reset', keep: ['format', 'gift'] }], busy)
    expect(kept).toMatchObject({ format: 'sample', gift: true, notes: [], query: '', priceRange: [3000, 7000] })
  })

  it('replaces the state with a /shop address', () => {
    const state = run([{ type: 'apply', patch: fromShop(parseShop('?family=amber&format=sample&heat=1&gift=1&max=5')) }])
    expect(state).toMatchObject({ families: ['amber'], format: 'sample', heat: true, gift: true, priceRange: [3000, 5000] })
  })

  it('keeps the single-family jump of the header and tiles', () => {
    const state = run([{ type: 'format', value: 'oil' }, { type: 'family', id: 'rose' }])
    expect(state).toEqual(sanitizeFilters({ families: ['rose'] }))
    expect(state.priceRange).toEqual([...FULL_RANGE])
  })
})

describe('useCatalogue', () => {
  // What the hook hands its first render: no DOM here, so one static pass.
  function first(lang = 'en') {
    let value = null
    function Probe() {
      value = useCatalogue()
      return null
    }
    const locale = {
      lang,
      isRtl: lang === 'ar',
      t: (key, vars) => translate(lang, key, vars),
      tc: (key, count, vars) => translateCount(lang, key, count, vars),
      tr: (v) => translateValue(lang, v),
    }
    renderToStaticMarkup(
      <LocaleContext.Provider value={locale}>
        <Probe />
      </LocaleContext.Provider>,
    )
    return value
  }

  it('starts on the whole catalogue, in the all view, with the counts the view switch shows', () => {
    const catalogue = first()
    expect(catalogue.results).toHaveLength(21)
    expect(catalogue.format).toBe('all')
    expect(catalogue.heat).toBe(false)
    expect(catalogue.gift).toBe(false)
    expect(catalogue.bounds).toEqual([...FULL_RANGE])
    expect(catalogue.viewCounts).toEqual({ all: 21, spray: 19, oil: 5, sample: 15 })
    expect(catalogue.heatCount).toBe(13)
    expect(catalogue.viewChips).toEqual([])
    expect(catalogue.shopFilters).toEqual({ ...SHOP_DEFAULTS })
    expect(shopHref(catalogue.shopFilters)).toBe('/shop')
  })

  it('keeps every field the homepage catalogue already used', () => {
    const catalogue = first()
    for (const key of [
      'filters', 'query', 'setQuery', 'families', 'toggleFamily', 'selectFamily', 'notes', 'toggleNote',
      'concentrations', 'sillage', 'genders', 'toggle', 'setFacet', 'clearFacet', 'priceRange',
      'setPriceRange', 'sort', 'setSort', 'sorts', 'applyFilters', 'reset', 'isFiltered', 'activeCount',
      'activeChips', 'removeChip', 'counts', 'results', 'total',
    ]) {
      expect(catalogue).toHaveProperty(key)
    }
    expect(Object.keys(catalogue.counts)).toEqual(['families', 'notes', 'concentrations', 'sillage', 'genders'])
  })
})
