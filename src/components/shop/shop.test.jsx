import { useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import FacetPopover from '../catalogue/FacetPopover'
import FilterSheet from '../catalogue/FilterSheet'
import ShopPage from '../../pages/ShopPage'
import GiftBanner from './GiftBanner'
import ShopToolbar from './ShopToolbar'
import { EMPTY_KEEPS, INTERLUDE_AFTER, SAMPLE_FROM_FILS, TOOLBAR_FACETS, TOOLBAR_KEEPS, interludeIndex, shopHeading } from './shop-logic'
import { addressFor, destinationFor } from './useShopUrlSync'
import { CartContext } from '../../context/cart-context'
import { PRODUCTS } from '../../data/products'
import { FAMILIES, FAMILY_BY_ID } from '../../data/taxonomy'
import { catalogueReducer, useCatalogue } from '../../hooks/useCatalogue'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { DEFAULT_FILTERS, filterProducts, fromShop, priceBounds, toShop } from '../../lib/catalogue'
import { parseShop } from '../../lib/shop-url'
import { RouterContext } from '../../router/router-context'

/*
 * /shop as it first renders for an address (no DOM in this run): the
 * address read into the catalogue, the page's h1, the grid, the toolbar and
 * the sheet — and the address written back from the state.
 */

const noop = () => {}

const localeFor = (lang) => ({
  lang,
  dir: lang === 'ar' ? 'rtl' : 'ltr',
  isRtl: lang === 'ar',
  t: (key, vars) => translate(lang, key, vars),
  tc: (key, count, vars) => translateCount(lang, key, count, vars),
  tr: (value) => translateValue(lang, value),
  switching: false,
  toggle: noop,
})

/** The catalogue as /shop leaves it once the address is read (useShopUrlSync). */
function AtAddress({ search, children }) {
  const catalogue = useCatalogue()
  const [read, setRead] = useState(false)
  if (!read) {
    setRead(true)
    catalogue.applyShop(parseShop(search))
  }
  return children(catalogue)
}

function render(node, { lang = 'en', search = '', lines = [] } = {}) {
  const router = { path: '/shop', search, hash: '', key: 0, navigate: noop, replaceSearch: noop }
  const cart = { lines, openCart: noop, addItem: () => true, maxQty: 10 }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={localeFor(lang)}>
      <RouterContext.Provider value={router}>
        <CartContext.Provider value={cart}>{node}</CartContext.Provider>
      </RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

const page = (search, options = {}) =>
  render(
    <AtAddress search={search}>
      {(catalogue) => <ShopPage catalogue={catalogue} onOpenProduct={noop} />}
    </AtAddress>,
    { ...options, search },
  )

const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const h1s = (html) => [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map((match) => text(match[1]))
const cards = (html) => html.match(/<article /g)?.length ?? 0
const priceLines = (html) => [...html.matchAll(/<p class="mt-auto[^"]*">(.*?)<\/p>/g)].map((match) => text(match[1]))
const addLabels = (html) =>
  [...html.matchAll(/<button[^>]*aria-label="(Add [^"]*|أضف [^"]*)"/g)].map((match) => match[1])

// What a component returned on its last render here, its own handlers and
// refs on it. With no DOM in this run, a handler is called by hand, on
// stand-ins for the nodes it would see.
let probed = null
function Probe({ component: Component, ...props }) {
  probed = Component(props)
  return probed
}

/** The first element of a returned tree that `test` accepts. */
function findElement(node, test) {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, test)
      if (found) return found
    }
    return null
  }
  return test(node) ? node : findElement(node.props?.children, test)
}

/** A stand-in for a DOM node: it contains itself and whatever its children contain. */
const stand = (...children) => {
  const self = { contains: (other) => other === self || children.some((child) => child.contains(other)) }
  return self
}

/** The address the page writes back after reading `search`: read, applied, written. */
const written = (search) => {
  const state = catalogueReducer(DEFAULT_FILTERS, { type: 'apply', patch: fromShop(parseShop(search)) })
  return addressFor(toShop(state))
}

describe('the /shop address, through the catalogue and back', () => {
  const EVERY = [
    '?family=amber',
    '?family=oud-musk,rose',
    '?q=oud+rose',
    '?sort=price-asc',
    '?sort=price-desc',
    '?sort=newest',
    '?format=spray',
    '?format=oil',
    '?format=sample',
    '?heat=1',
    '?notes=saffron',
    '?notes=cambodi-oud,taif-rose',
    '?conc=extrait,edp',
    '?sillage=strong,beast',
    '?gender=unisex',
    '?min=30',
    '?max=80',
    '?min=30&max=80',
    '?format=sample&min=4&max=6',
    '?gift=1',
  ]

  it('writes every parameter back exactly as it read it', () => {
    for (const search of EVERY) expect(written(search), search).toBe(search)
  })

  it('round-trips them all at once, in the fixed order', () => {
    const all =
      '?family=amber,rose&q=taif&sort=price-desc&format=spray&heat=1&notes=taif-rose&conc=extrait&sillage=strong&gender=unisex&min=70&max=100&gift=1'
    expect(written(all)).toBe(all)
  })

  it('canonicalises a pasted address: unknown values dropped, order fixed, defaults left out', () => {
    expect(written('?gift=1&family=rose,nonsense&colour=red&sort=featured&format=all')).toBe('?family=rose&gift=1')
    expect(written('')).toBe('')
    // A price at the view's own bound is no filter at all.
    expect(written('?min=0&max=9999')).toBe('')
  })

  it('renders the grid the address names', () => {
    for (const search of ['?family=rose', '?format=oil', '?heat=1', '?conc=extrait&gender=unisex']) {
      const expected = filterProducts(PRODUCTS, fromShop(parseShop(search)))
      expect(cards(page(search)), search).toBe(expected.length)
    }
  })
})

describe('/shop', () => {
  it('has one h1, "All perfumes", and every fragrance with the Scent Finder after the sixth', () => {
    const html = page('')
    expect(h1s(html)).toEqual(['Shop All'])
    expect(cards(html)).toBe(PRODUCTS.length)
    expect(text(html)).toContain(`${PRODUCTS.length} fragrances`)
    expect(html).toMatch(/<main id="main"/)
    // The tile follows the sixth card.
    const finder = html.indexOf('Not sure? Five questions')
    const articles = [...html.matchAll(/<article /g)].map((match) => match.index)
    expect(finder).toBeGreaterThan(articles[INTERLUDE_AFTER - 1])
    expect(finder).toBeLessThan(articles[INTERLUDE_AFTER])
    expect(html).toContain('href="/scent-finder"')
  })

  it('in the sample view shows all fifteen, each priced and added as its 2 ml vial', () => {
    const html = page('?format=sample')
    expect(h1s(html)).toEqual(['2 ml samples'])
    expect(cards(html)).toBe(15)
    const prices = priceLines(html)
    expect(prices).toHaveLength(15)
    const shown = filterProducts(PRODUCTS, fromShop(parseShop('?format=sample')))
    shown.forEach((product, index) => {
      const sample = product.formats.find((entry) => entry.id === 'sample')
      expect(prices[index]).toBe(`KWD ${(sample.priceFils / 1000).toFixed(3)}`)
    })
    for (const label of addLabels(html)) expect(label).toContain(', 2 ml sample, ')
    expect(SAMPLE_FROM_FILS).toBe(3500)
  })

  it('names the page after one family, a wearer, a category or a collection, in either language', () => {
    expect(h1s(page('?family=amber'))).toEqual(['Amber'])
    expect(h1s(page('?family=amber', { lang: 'ar' }))).toEqual([FAMILY_BY_ID.amber.ar])
    // Two families: the page is Shop All again, the filters say which.
    expect(h1s(page('?family=amber,rose'))).toEqual(['Shop All'])
    expect(h1s(page('?category=perfume&gender=women'))).toEqual(['Women’s'])
    expect(h1s(page('?category=perfume'))).toEqual(['All Perfumes'])
    expect(h1s(page('?collection=deals'))).toEqual(['Deals'])
  })

  it('titles the views, the heat and the newest from the dictionaries', () => {
    const locale = localeFor('en')
    expect(shopHeading({ format: 'oil' }, locale)).toMatchObject({ title: 'Perfume oils', lede: 'Pure oils by the tola and the quarter tola.' })
    expect(shopHeading({ format: 'spray' }, locale).title).toBe('Sprays')
    expect(shopHeading({ heat: true }, locale)).toMatchObject({
      title: 'For the heat',
      lede: 'Fragrances the house rates “Comfortable in summer heat” or higher.',
    })
    expect(shopHeading({ sort: 'newest' }, locale).title).toBe('New arrivals')
    // A family outranks the view.
    expect(shopHeading({ families: ['rose'], format: 'sample' }, locale).title).toBe('Rose & Florals')
    const ar = shopHeading({ format: 'sample' }, localeFor('ar'))
    expect(ar.title).toBe('عيّنات ٢ مل')
    expect(ar.lede).toContain('٣٫٥٠٠')
  })

  it('shows the banners, then the categories and the wearers, with their counts', () => {
    const html = page('?category=perfume&gender=women')
    expect(html).toContain('aria-roledescription="carousel"')
    const radios = html.match(/<input type="radio"[^>]*>/g)
    expect(radios.slice(0, 4).map((tag) => tag.match(/value="([^"]+)"/)[1])).toEqual([
      'all', 'perfume', 'all-over-spray', 'home-spray',
    ])
    expect(radios.filter((tag) => tag.includes('checked=""'))[0]).toContain('value="perfume"')
    expect(html).toMatch(/<button type="button" aria-pressed="true"[^>]*>Women/)
    expect(html).toMatch(/<button type="button" aria-pressed="false"[^>]*>Men/)
    // The banners come before the categories.
    expect(html.indexOf('aria-roledescription="carousel"')).toBeLessThan(html.indexOf('value="all-over-spray"'))
  })

  it('lists every category, and the bundles on the bundles collection', () => {
    for (const category of ['perfume', 'all-over-spray', 'home-spray']) {
      expect(text(page(`?category=${category}`))).not.toContain('Coming soon')
    }
    expect(text(page('?collection=bundles'))).toContain('Add the bundle')
  })

  it('on the gift landing explains the bag’s gift switch and quick-adds as gifts', () => {
    const html = page('?gift=1')
    expect(text(html)).toContain('Choose a fragrance, then turn on “Send as a gift” in your bag.')
    expect(html).not.toContain('Gift options in your bag')
    const labels = addLabels(html)
    expect(labels).toHaveLength(PRODUCTS.length)
    for (const label of labels) expect(label).toMatch(/, as a gift$/)
    const withItems = page('?gift=1', { lines: [{ id: 'oud-noir:full' }] })
    expect(withItems).toContain('Gift options in your bag')
    // No banner off the gift landing.
    expect(page('')).not.toContain('Send as a gift')
  })

  it('hands focus to the results when "Shop without gifting" takes its own banner away', () => {
    const calls = []
    render(
      <AtAddress search="?gift=1">
        {(catalogue) => (
          <Probe
            component={ShopPage}
            catalogue={{ ...catalogue, setGiftLanding: (value) => calls.push(['gift', value]) }}
            onOpenProduct={noop}
          />
        )}
      </AtAddress>,
      { search: '?gift=1' },
    )
    const banner = findElement(probed, (node) => node.type === GiftBanner)
    const results = findElement(probed, (node) => node.type === 'h2' && node.props.tabIndex === -1)
    results.ref.current = { focus: (options) => calls.push(['focus', options]) }
    banner.props.onLeave()
    expect(calls).toEqual([
      ['gift', false],
      ['focus', { preventScroll: true }],
    ])
  })

  it('names every filter in the empty state, with "Clear all" and the Scent Finder', () => {
    const html = page('?family=amber&q=zzzz&format=oil')
    expect(cards(html)).toBe(0)
    const body = text(html)
    expect(body).toContain('Nothing matches that yet')
    for (const label of ['Remove Perfume oils', 'Remove Amber', 'Remove Search: “zzzz”']) {
      expect(html).toContain(`aria-label="${label}"`)
    }
    expect(body).toContain('Clear all')
    expect(body).toContain('Not sure where to begin? Let us suggest a fragrance')
    expect(html).not.toContain('Not sure? Five questions')
  })
})

describe('the /shop filters', () => {
  const toolbar = (search) =>
    render(<AtAddress search={search}>{(catalogue) => <ShopToolbar catalogue={catalogue} />}</AtAddress>, { search })

  it('offers the families in the toolbar and leaves the wearers to the tabs', () => {
    expect(TOOLBAR_FACETS.map((config) => config.facet)).toEqual(['families', 'concentrations', 'sillage'])
    const html = toolbar('?family=amber&gender=unisex')
    const body = text(html)
    for (const label of ['Notes', 'Family', 'Concentration', 'Projection', 'Price', 'Sort']) expect(body).toContain(label)
    expect(html).toContain('aria-label="Remove Amber"')
    expect(html).not.toContain('aria-label="Remove Unisex"')
  })

  it('offers no Family group in the sheet, and keeps it on the homepage', () => {
    const sheet = (props) =>
      render(
        <AtAddress search="?family=amber">
          {(catalogue) => <FilterSheet open onClose={noop} catalogue={catalogue} {...props} />}
        </AtAddress>,
      )
    const shop = sheet({ showFamilies: false })
    expect(shop).not.toContain('<legend class="t-eyebrow mb-3 text-snow-600">Family</legend>')
    expect(shop).toContain('<legend class="t-eyebrow mb-3 text-snow-600">Concentration</legend>')
    for (const family of FAMILIES) expect(shop).not.toContain(`value="${family.id}"`)
    const home = sheet({})
    expect(home).toContain('<legend class="t-eyebrow mb-3 text-snow-600">Family</legend>')
  })

  it('prices the slider in the view’s own bounds', () => {
    const sheet = (search) =>
      render(
        <AtAddress search={search}>
          {(catalogue) => <FilterSheet open onClose={noop} catalogue={catalogue} showFamilies={false} />}
        </AtAddress>,
      )
    const range = (html) => html.match(/type="range" min="(\d+)" max="(\d+)"/).slice(1).map(Number)
    expect(range(sheet('?format=sample'))).toEqual(priceBounds('sample'))
    expect(range(sheet(''))).toEqual(priceBounds('all'))
    expect(priceBounds('sample')[1]).toBeLessThan(priceBounds('all')[0])
  })

  it('"Clear all" keeps the tabs, the collection and the gift landing; the empty state lets the wearer go too', () => {
    const busy = catalogueReducer(DEFAULT_FILTERS, {
      type: 'apply',
      patch: fromShop(
        parseShop('?category=perfume&family=amber&q=oud&format=oil&heat=1&notes=saffron&gender=men&gift=1&sort=newest'),
      ),
    })
    const kept = catalogueReducer(busy, { type: 'reset', keep: TOOLBAR_KEEPS })
    expect(addressFor(toShop(kept))).toBe('?category=perfume&sort=newest&gender=men&gift=1')
    const emptied = catalogueReducer(busy, { type: 'reset', keep: EMPTY_KEEPS })
    expect(addressFor(toShop(emptied))).toBe('?category=perfume&sort=newest&gift=1')
  })
})

describe('a facet popover inside a focused <main>', () => {
  it('stays open when a press on its own ground hands focus to <main>, and closes when focus moves on', () => {
    const changes = []
    render(<Probe component={FacetPopover} label="Concentration" open onOpenChange={(open) => changes.push(open)} />)
    const popover = probed
    const checkbox = stand()
    const root = stand(stand(stand(checkbox))) // the popover, its panel, a label
    const sort = stand()
    // <main tabindex="-1">, as the router or the skip link leave it while it has focus.
    const main = stand(root, sort)
    popover.ref.current = root
    const blur = (relatedTarget) => popover.props.onBlur({ relatedTarget })

    blur(main) // a press on a label: the browser hands focus to the region holding it
    blur(checkbox) // into the panel
    blur(null) // to nothing focusable, or out of the window
    expect(changes).toEqual([])

    blur(sort) // on to another control
    expect(changes).toEqual([false])
  })
})

describe('interludeIndex', () => {
  it('puts the Scent Finder after the sixth card, or after the last of fewer', () => {
    expect(interludeIndex(15)).toBe(5)
    expect(interludeIndex(6)).toBe(5)
    expect(interludeIndex(2)).toBe(1)
    expect(interludeIndex(0)).toBe(-1)
  })
})

describe('leaving a collection page', () => {
  const at = (search) => destinationFor(parseShop(search))
  it('moves to the collection page that holds the new filters, the rest in its query', () => {
    expect(at('?gender=men')).toBe('/collections/mens')
    expect(at('?category=home-spray')).toBe('/collections/home-spray')
    expect(at('?collection=deals&sort=price-asc')).toBe('/collections/deals?sort=price-asc')
    // A tie goes to the first in menu order: the category before the wearer.
    expect(at('?category=perfume&gender=women')).toBe('/collections/all-perfumes?gender=women')
  })

  it('falls back to /shop when no collection sets any of them', () => {
    expect(at('')).toBe('/shop')
    expect(at('?family=amber')).toBe('/shop?family=amber')
  })
})
