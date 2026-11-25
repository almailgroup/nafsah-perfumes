import { describe, expect, it } from 'vitest'
import { NOTE_LIST } from '../data/notes'
import { CONCENTRATIONS, FAMILIES, GENDERS, SILLAGE } from '../data/taxonomy'
import { SHOP } from '../router/router-context'
import { sanitizeFilters } from './catalogue'
import {
  HEAT_MIN,
  QUERY_MAX,
  SHOP_DEFAULTS,
  SHOP_SORTS,
  SHOP_VIEWS,
  parseShop,
  priceRangeFils,
  sameShop,
  sanitizeShop,
  shopHref,
  shopSearch,
  withPriceRange,
} from './shop-url'

const roundTrip = (filters) => parseShop(shopHref(filters))

describe('the /shop address', () => {
  it('is /shop with nothing set', () => {
    expect(SHOP).toBe('/shop')
    expect(shopHref()).toBe('/shop')
    expect(shopHref({})).toBe('/shop')
    expect(shopHref(SHOP_DEFAULTS)).toBe('/shop')
    expect(shopSearch({})).toBe('')
    expect(parseShop('')).toEqual(SHOP_DEFAULTS)
    expect(parseShop(undefined)).toEqual(SHOP_DEFAULTS)
    expect(parseShop('?')).toEqual(SHOP_DEFAULTS)
  })

  it('writes the spec examples', () => {
    expect(shopHref({ gift: true })).toBe('/shop?gift=1')
    expect(shopHref({ format: 'sample' })).toBe('/shop?format=sample')
    expect(shopHref({ heat: true })).toBe('/shop?heat=1')
    expect(shopHref({ families: ['amber'] })).toBe('/shop?family=amber')
    expect(shopHref({ query: 'oud' })).toBe('/shop?q=oud')
    expect(shopHref({ families: ['rose', 'amber'] })).toBe('/shop?family=amber,rose')
  })

  it('reads the spec examples', () => {
    expect(parseShop('?family=amber')).toEqual({ ...SHOP_DEFAULTS, families: ['amber'] })
    expect(parseShop('?format=sample').format).toBe('sample')
    expect(parseShop('?gift=1').gift).toBe(true)
    expect(parseShop('?heat=1').heat).toBe(true)
    expect(parseShop('?q=saffron+rose').query).toBe('saffron rose')
    expect(parseShop('?q=saffron%20rose').query).toBe('saffron rose')
  })
})

describe('round trip, parameter by parameter', () => {
  const cases = {
    families: FAMILIES.map((f) => [f.id]),
    notes: NOTE_LIST.slice(0, 6).map((n) => [n.id]),
    concentrations: CONCENTRATIONS.map((c) => [c.id]),
    sillage: SILLAGE.map((s) => [s.id]),
    genders: GENDERS.map((g) => [g.id]),
  }

  for (const [field, values] of Object.entries(cases)) {
    it(`${field}: every id alone, and all of them together`, () => {
      for (const ids of values) expect(roundTrip({ [field]: ids })[field]).toEqual(ids)
      const all = values.flat()
      expect(roundTrip({ [field]: all })[field]).toEqual(all)
    })
  }

  it('q, including spaces, Arabic, and characters that need escaping', () => {
    for (const query of ['oud', 'oud rose', 'عود ورد', 'a&b=c', '50% off?', 'rose, oud', '#1 + plus']) {
      const href = shopHref({ query })
      expect(roundTrip({ query }).query, href).toBe(query)
      expect(href.indexOf('#'), href).toBe(-1)
    }
  })

  it('sort, every order', () => {
    for (const sort of SHOP_SORTS) expect(roundTrip({ sort }).sort).toBe(sort)
    expect(shopHref({ sort: 'featured' })).toBe('/shop')
    expect(shopHref({ sort: 'newest' })).toBe('/shop?sort=newest')
  })

  it('format, every view', () => {
    for (const format of SHOP_VIEWS) expect(roundTrip({ format }).format).toBe(format)
    expect(shopHref({ format: 'all' })).toBe('/shop')
    expect(shopHref({ format: 'oil' })).toBe('/shop?format=oil')
  })

  it('heat and gift, on and off', () => {
    for (const field of ['heat', 'gift']) {
      expect(roundTrip({ [field]: true })[field]).toBe(true)
      expect(roundTrip({ [field]: false })[field]).toBe(false)
      expect(shopHref({ [field]: false })).toBe('/shop')
    }
  })

  it('min and max, apart and together', () => {
    expect(roundTrip({ min: 20 })).toMatchObject({ min: 20, max: null })
    expect(roundTrip({ max: 80 })).toMatchObject({ min: null, max: 80 })
    expect(roundTrip({ min: 0, max: 5 })).toMatchObject({ min: 0, max: 5 })
    expect(shopHref({ min: 20, max: 80 })).toBe('/shop?min=20&max=80')
  })

  it('everything at once, in a stable order', () => {
    const filters = {
      gift: true,
      max: 90,
      min: 30,
      genders: ['women', 'unisex'],
      sillage: ['beast', 'strong'],
      concentrations: ['attar', 'extrait'],
      notes: ['taif-rose', 'jasmine'],
      heat: true,
      format: 'spray',
      sort: 'price-desc',
      query: 'rose',
      families: ['rose', 'oud-musk'],
    }
    const href = shopHref(filters)
    expect(href).toBe(
      '/shop?family=oud-musk,rose&q=rose&sort=price-desc&format=spray&heat=1' +
        '&notes=jasmine,taif-rose&conc=extrait,attar&sillage=strong,beast&gender=unisex,women' +
        '&min=30&max=90&gift=1',
    )
    expect(shopHref(parseShop(href))).toBe(href)
    expect(roundTrip(filters)).toEqual(sanitizeShop(filters))
    // Insertion order of the object does not matter.
    const reversed = Object.fromEntries(Object.entries(filters).reverse())
    expect(shopHref(reversed)).toBe(href)
  })

  it('canonicalises any address it reads', () => {
    const messy = '?gift=1&family=rose,amber,rose&utm_source=x&notes=jasmine&family=oud-musk&q=%20oud%20'
    const canonical = shopHref(parseShop(messy))
    expect(canonical).toBe('/shop?family=oud-musk,amber,rose&q=oud&notes=jasmine&gift=1')
    expect(shopHref(parseShop(canonical))).toBe(canonical)
  })
})

describe('unknown values are dropped', () => {
  it('ids outside the taxonomy', () => {
    const f = parseShop('?family=amber,woody,constructor,__proto__&notes=jasmine,unicorn&conc=edp,parfum&sillage=loud&gender=all')
    expect(f.families).toEqual(['amber'])
    expect(f.notes).toEqual(['jasmine'])
    expect(f.concentrations).toEqual(['edp'])
    expect(f.sillage).toEqual([])
    expect(f.genders).toEqual([])
  })

  it('a sort, a view or a flag it does not know', () => {
    expect(parseShop('?sort=cheapest').sort).toBe('featured')
    expect(parseShop('?format=bottle').format).toBe('all')
    expect(parseShop('?format=all').format).toBe('all')
    expect(parseShop('?heat=yes').heat).toBe(false)
    expect(parseShop('?heat=0').heat).toBe(false)
    expect(parseShop('?gift=true').gift).toBe(false)
    expect(parseShop('?sort=rating').sort).toBe('rating')
  })

  it('prices that are not whole dinars', () => {
    for (const bad of ['12.5', '-3', 'abc', '1e3', '', '99999', ' ']) {
      expect(parseShop(`?min=${encodeURIComponent(bad)}`).min, bad).toBeNull()
    }
    expect(parseShop('?min=٣٥').min).toBe(35)
    expect(parseShop('?min=90&max=30')).toMatchObject({ min: 30, max: 90 })
  })

  it('unknown parameters and empty lists', () => {
    expect(shopHref(parseShop('?colour=red&family=&notes=,,'))).toBe('/shop')
  })

  it('anything that is not filters at all', () => {
    expect(sanitizeShop(null)).toEqual(SHOP_DEFAULTS)
    expect(sanitizeShop('family=amber')).toEqual(SHOP_DEFAULTS)
    expect(sanitizeShop({ families: 'amber,rose' }).families).toEqual(['amber', 'rose'])
    expect(sanitizeShop({ min: 3.5, max: '7' })).toMatchObject({ min: null, max: 7 })
  })

  it('a query past the cap is cut, and whitespace trimmed', () => {
    const long = 'a'.repeat(QUERY_MAX + 40)
    expect(parseShop(`?q=${long}`).query).toHaveLength(QUERY_MAX)
    expect(parseShop('?q=+++').query).toBe('')
  })
})

describe('reading forms', () => {
  it('takes a full path, a bare query, a hash and URLSearchParams', () => {
    const expected = { ...SHOP_DEFAULTS, families: ['amber'], gift: true }
    expect(parseShop('/shop?family=amber&gift=1')).toEqual(expected)
    expect(parseShop('family=amber&gift=1')).toEqual(expected)
    expect(parseShop('?family=amber&gift=1#grid')).toEqual(expected)
    expect(parseShop(new URLSearchParams('family=amber&gift=1'))).toEqual(expected)
  })

  it('takes repeated list parameters', () => {
    expect(parseShop('?family=rose&family=amber').families).toEqual(['amber', 'rose'])
  })

  it('hands the catalogue filters it can use as they are', () => {
    const f = parseShop('?family=amber&notes=jasmine&conc=edp&gender=women&sort=newest&q=rose')
    expect(sanitizeFilters(f)).toMatchObject({
      query: 'rose',
      families: ['amber'],
      notes: ['jasmine'],
      concentrations: ['edp'],
      genders: ['women'],
      sort: 'newest',
    })
  })

  it('compares two filter objects by address', () => {
    expect(sameShop({ families: ['rose', 'amber'] }, { families: ['amber', 'rose'], sort: 'featured' })).toBe(true)
    expect(sameShop({ heat: true }, {})).toBe(false)
  })

  it('heat starts at the house’s comfortable-in-summer grade', () => {
    expect(HEAT_MIN).toBe(4)
  })
})

describe('price in fils', () => {
  const bounds = [3000, 145000]

  it('opens to the view bounds', () => {
    expect(priceRangeFils({}, bounds)).toEqual(bounds)
    expect(priceRangeFils({ min: 20 }, bounds)).toEqual([20000, 145000])
    expect(priceRangeFils({ max: 60 }, bounds)).toEqual([3000, 60000])
  })

  it('holds a price outside the view to its bounds', () => {
    expect(priceRangeFils({ min: 1, max: 500 }, bounds)).toEqual(bounds)
    expect(priceRangeFils({ min: 200 }, bounds)).toEqual([145000, 145000])
  })

  it('writes a chosen range back as whole dinars, open at the bounds', () => {
    expect(withPriceRange({}, bounds, bounds)).toMatchObject({ min: null, max: null })
    expect(withPriceRange({}, [20000, 145000], bounds)).toMatchObject({ min: 20, max: null })
    expect(withPriceRange({}, [20500, 60200], bounds)).toMatchObject({ min: 20, max: 61 })
    expect(withPriceRange({ families: ['amber'] }, [3000, 60000], bounds)).toMatchObject({
      families: ['amber'],
      min: null,
      max: 60,
    })
    const href = shopHref(withPriceRange({}, [20000, 60000], bounds))
    expect(href).toBe('/shop?min=20&max=60')
    expect(priceRangeFils(parseShop(href), bounds)).toEqual([20000, 60000])
  })
})
