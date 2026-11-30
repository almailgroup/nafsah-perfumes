import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Home from './Home'
import { CartContext } from '../../context/cart-context'
import { DEAL_PRODUCTS, PRODUCTS } from '../../data/products'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { BUNDLES_ON_SALE } from '../../lib/bundles'
import { RouterContext } from '../../router/router-context'

function renderHome(lang = 'en') {
  const locale = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (value) => translateValue(lang, value),
    toggle: () => {},
  }
  const router = { path: '/', search: '', hash: '', key: 'home', navigate: () => {}, replaceSearch: () => {} }
  const cart = { addItem: () => true, maxQty: 10, lines: [], openCart: () => {} }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>
        <CartContext.Provider value={cart}>
          <Home onOpenProduct={() => {}} />
        </CartContext.Provider>
      </RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

const sectionIds = (html) => [...html.matchAll(/<section[^>]* id="([^"]+)"/g)].map(([, id]) => id)

describe('the homepage', () => {
  for (const lang of ['en', 'ar']) {
    it(`leads with the banners, then Deals, Bundles, New Arrivals, Best Sellers and the information (${lang})`, () => {
      const html = renderHome(lang)
      expect(html.startsWith('<main id="main">')).toBe(true)
      expect(html.match(/<h1[^>]*>/g)).toHaveLength(1)
      const carousel = html.indexOf('aria-roledescription="carousel"')
      expect(carousel).toBeGreaterThan(-1)
      expect(carousel).toBeLessThan(html.indexOf('id="bundles"'))
      const expected = ['deals', 'bundles', 'new-arrivals', 'best-sellers', 'info']
      // A section with nothing to show stands aside (the test catalogue has no deals).
      expect(sectionIds(html)).toEqual(DEAL_PRODUCTS.length ? expected : expected.slice(1))
    })
  }

  it('shows two or three banner slides', () => {
    const slides = renderHome().match(/aria-roledescription="slide"/g)
    expect(slides.length).toBeGreaterThanOrEqual(2)
    expect(slides.length).toBeLessThanOrEqual(3)
  })

  it('opens each product section on All, with tabs for every category', () => {
    const html = renderHome()
    const section = html.slice(html.indexOf('id="new-arrivals"'), html.indexOf('id="best-sellers"'))
    for (const label of ['All', 'Perfumes', 'All Over Spray', 'Home Spray']) expect(section).toContain(`>${label}<`)
    expect(section).toMatch(/aria-pressed="true"[^>]*>All</)
    // The wearer pills appear only once Perfumes or All Over Spray is chosen.
    expect(section).not.toContain('>Women’s<')
  })

  it('lays Deals, Bundles and New Arrivals out as one row to scroll at every size, Best Sellers as a grid from sm', () => {
    const html = renderHome()
    const listOf = (id) => {
      const section = html.slice(html.indexOf(`id="${id}"`))
      return section.match(/<ul class="([^"]*)"/)[1]
    }
    // The tests hold no deals, so Deals is not shown here.
    for (const id of ['bundles', 'new-arrivals']) {
      const cls = listOf(id)
      expect(cls, id).toMatch(/\boverflow-x-auto\b/)
      expect(cls, id).toMatch(/\bsnap-x\b/)
      expect(cls, id).not.toMatch(/\bsm:grid\b/)
    }
    expect(listOf('best-sellers')).toMatch(/\bsm:grid\b/)
    // Each row has a back and a forward arrow, named for its section.
    expect(html).toContain('aria-label="Scroll New Arrivals forward"')
    expect(html).toContain('aria-label="Scroll Bundles back"')
  })

  it('lists the new arrivals, the best sellers and every bundle on sale', () => {
    const html = renderHome()
    for (const product of PRODUCTS.filter((p) => p.isNew || p.bestseller)) expect(html).toContain(product.name.en)
    for (const bundle of BUNDLES_ON_SALE) expect(html).toContain(bundle.name.en.replace(/&/g, '&amp;'))
    // The test catalogue has no deals, so the section stands aside.
    expect(DEAL_PRODUCTS).toHaveLength(0)
  })

  it('explains returns and delivery from the policy data, and links to the help pages', () => {
    const html = renderHome()
    expect(html).toContain('Returns')
    expect(html).toContain('Shipping &amp; delivery')
    for (const href of ['/shipping', '/track-order', '/faq', '/contact']) expect(html).toContain(`href="${href}"`)
  })
})
