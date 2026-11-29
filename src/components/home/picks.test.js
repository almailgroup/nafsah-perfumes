import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HERO_PRODUCT_ID } from './HeroNiche'
import Home from './Home'
import {
  HOME_PICKS,
  RITUAL_QUOTE,
  SAMPLE_FROM_FILS,
  editFeature,
  editGrid,
  homeFragranceIds,
  ritualQuote,
  ritualSteps,
} from './picks'
import { PRODUCTS, PRODUCTS_BY_ID, concentrationFor, formatOf } from '../../data/products'
import { CartContext } from '../../context/cart-context'
import { GIFT_BOXES } from '../../data/gifting'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { STRINGS } from '../../i18n/strings'
import { formatPrice } from '../../lib/format'
import { RouterContext } from '../../router/router-context'

describe('homepage picks', () => {
  it('names only fragrances that exist', () => {
    for (const id of homeFragranceIds()) expect(PRODUCTS_BY_ID[id], id).toBeDefined()
  })

  it('shows each fragrance at most once on the page', () => {
    const ids = homeFragranceIds()
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('counts every section that shows a fragrance', () => {
    // The hero, the feature plate, four cards and three ritual steps.
    expect(homeFragranceIds()).toHaveLength(9)
    expect(homeFragranceIds()).toEqual([
      'ambre-royale',
      'oud-noir',
      'rose-imperiale',
      'nuit-de-jasmin',
      'qahwa',
      'citron-de-mer',
      'cedre-fume',
      'ward-taifi',
      'musc-blanc',
    ])
  })

  it('agrees with the cover about its fragrance', () => {
    expect(HOME_PICKS.hero).toBe(HERO_PRODUCT_ID)
  })

  it('gives the edit one feature plate and a 2 × 2 grid', () => {
    expect(editFeature().id).toBe('oud-noir')
    expect(editGrid().map((product) => product.id)).toEqual([
      'rose-imperiale',
      'nuit-de-jasmin',
      'qahwa',
      'citron-de-mer',
    ])
  })
})

describe('the ritual', () => {
  const steps = ritualSteps()

  it('runs in the Gulf order: bukhoor, oil, spray', () => {
    expect(steps.map((step) => step.kind)).toEqual(['bukhoor', 'attar', 'spray'])
  })

  it('reuses the existing step copy in both languages', () => {
    for (const { key } of steps) {
      for (const lang of ['en', 'ar']) {
        expect(STRINGS[lang][`${key}Title`], `${lang} ${key}Title`).toBeTruthy()
        expect(STRINGS[lang][`${key}Body`], `${lang} ${key}Body`).toBeTruthy()
      }
    }
  })

  it('opens each pairing on a format the fragrance is sold in', () => {
    for (const step of steps) {
      expect(step.format, `${step.productId} ${step.formatId}`).toEqual(formatOf(step.product, step.formatId))
      expect(step.format.priceFils).toBeGreaterThan(0)
    }
  })

  it('pairs the bukhoor step with a fragrance the house layers over bukhoor', () => {
    const [bukhoor] = steps
    expect(bukhoor.product.layering.some((entry) => entry.kind === 'bukhoor')).toBe(true)
  })

  it('shows an oil as the oil, by the tola', () => {
    const oil = steps[1]
    expect(oil.product.concentration).toBe('attar')
    expect(FORMAT_BY_ID[oil.formatId].kind).toBe('oil')
    expect(oil.formatId).toBe('tola')
  })

  it('shows a spray as the spray', () => {
    const spray = steps[2]
    expect(FORMAT_BY_ID[spray.formatId].kind).toBe('spray')
    expect(concentrationFor(spray.product, spray.formatId)).not.toBe('attar')
  })

  it('quotes a layering note the product data really carries, in both languages', () => {
    const quote = ritualQuote()
    expect(quote).not.toBeNull()
    expect(quote.product.id).toBe(RITUAL_QUOTE.productId)
    expect(PRODUCTS_BY_ID[RITUAL_QUOTE.partnerId]).toBeDefined()
    expect(quote.entry.how.en.length).toBeGreaterThan(20)
    expect(quote.entry.how.ar.length).toBeGreaterThan(20)
  })
})

describe('samples', () => {
  it('quotes the cheapest sample vial in the catalogue', () => {
    const samples = PRODUCTS.map((product) => formatOf(product, 'sample')?.priceFils).filter(Boolean)
    expect(samples).toHaveLength(PRODUCTS.length)
    expect(SAMPLE_FROM_FILS).toBe(Math.min(...samples))
    expect(SAMPLE_FROM_FILS).toBe(3500)
  })
})

/*
 * The assembled homepage as it first renders (no DOM in this run): the
 * sections in the spec's order, one h1, the footer's anchors, and the
 * fragrances and prices the picks promise.
 */
function renderHome(lang = 'en') {
  const locale = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (value) => translateValue(lang, value),
  }
  const router = { path: '/', search: '', hash: '', key: 'home', navigate: () => {}, replaceSearch: () => {} }
  const cart = { addItem: () => true, maxQty: 10, lines: [], openCart: () => {} }
  return renderToStaticMarkup(
    h(
      LocaleContext.Provider,
      { value: locale },
      h(RouterContext.Provider, { value: router }, h(CartContext.Provider, { value: cart }, h(Home, { onOpenProduct: () => {} }))),
    ),
  )
}

const sectionIds = (html) => [...html.matchAll(/<section[^>]* id="([^"]+)"/g)].map(([, id]) => id)
const section = (html, id) => html.slice(html.lastIndexOf('<section', html.indexOf(` id="${id}"`))).split('</section>')[0]
const headings = (html, level) => [...html.matchAll(new RegExp(`<h${level}[^>]*>([\\s\\S]*?)</h${level}>`, 'g'))].map(([, inner]) => inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())

describe('the homepage', () => {
  for (const lang of ['en', 'ar']) {
    const html = renderHome(lang)

    it(`is one <main id="main"> with every section in the spec's order (${lang})`, () => {
      expect(html.startsWith('<main id="main">')).toBe(true)
      expect(sectionIds(html)).toEqual(['top', 'promises', 'families', 'finder', 'edit', 'ritual', 'gifting', 'samples', 'house'])
    })

    it(`has one h1 (the cover's) and a titled h2 for every other section (${lang})`, () => {
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
      expect(section(html, 'top')).toMatch(/<h1[\s>]/)
      expect(headings(html, 2).filter(Boolean)).toHaveLength(8)
    })

    it(`names the edit's five fragrances once each, in headings (${lang})`, () => {
      const names = headings(section(html, 'edit'), 3)
      for (const product of [editFeature(), ...editGrid()]) {
        const name = translateValue(lang, product.name)
        expect(names.filter((heading) => heading.startsWith(name)), name).toHaveLength(1)
      }
    })

    it(`pairs each ritual step with its fragrance at the price of the format it opens (${lang})`, () => {
      const ritual = section(html, 'ritual')
      for (const step of ritualSteps()) {
        expect(ritual).toContain(translateValue(lang, step.product.name))
        expect(ritual).toContain(formatPrice(step.format.priceFils, lang))
      }
      expect(ritual).not.toContain('class="sadu')
    })

    it(`prices the gift boxes and the samples from the data (${lang})`, () => {
      const gifting = section(html, 'gifting')
      for (const box of GIFT_BOXES.filter((entry) => entry.priceFils > 0)) {
        expect(gifting).toContain(formatPrice(box.priceFils, lang))
      }
      expect(section(html, 'samples')).toContain(formatPrice(SAMPLE_FROM_FILS, lang))
    })
  }

  // What the retired trust badges and Scent Finder teaser promised, kept on
  // the sections that took their place.
  const words = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

  it('names the Try First formats from the policy data, and links each promise somewhere real', () => {
    const en = section(renderHome('en'), 'promises')
    expect(words(en)).toContain('A free 2 ml vial of the same scent with every Full Bottle, 50ml Spray, and Tola Oil.')
    expect(en).toContain('href="/shop?heat=1"')
    expect(en).toContain('href="/shipping#what-delivery-costs"')
    expect(en).toMatch(/<button[^>]*aria-haspopup="dialog"/)
    expect(words(en)).not.toContain('{')

    const ar = words(section(renderHome('ar'), 'promises'))
    expect(ar).toContain('عيّنة مجانية بحجم ٢ مل من العطر نفسه.')
    expect(ar).not.toContain('{')
  })

  it('starts the Scent Finder on the page: question 1 of 5, each answer a link that keeps it', () => {
    const finder = section(renderHome('en'), 'finder')
    const links = [...finder.matchAll(/<a href="([^"]+)"/g)].map(([, href]) => href)
    expect(links).toEqual(['diwaniya', 'office', 'wedding', 'everyday'].map((id) => `/scent-finder?occasion=${id}`))
    expect(words(finder)).toContain('Question 1 of 5')
    // The four questions still to come, named under the answers.
    expect(words(finder)).toMatch(/Then\s+\S/)
    expect([...finder.matchAll(/class="inline-flex items-center gap-3"/g)]).toHaveLength(4)
  })

  it('writes every figure in the reader\'s digits in Arabic', () => {
    const html = renderHome('ar')
    for (const id of ['edit', 'ritual', 'gifting', 'samples', 'house']) {
      // Text outside tags, SVG drawing commands and attributes aside.
      const words = section(html, id)
        .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
      expect(words, id).not.toMatch(/[0-9]/)
    }
  })
})
