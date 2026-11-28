import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ProductCard from './ProductCard'
import QuickAdd from './QuickAdd'
import { CartContext } from '../../context/cart-context'
import { PRODUCTS, PRODUCTS_BY_ID } from '../../data/products'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { sanitizeFilters } from '../../lib/catalogue'

/*
 * ProductCard v3 as a grid first renders it (no DOM in this run): what it
 * names, what it prices, which format its quick-add adds, and in what order
 * a keyboard meets its controls.
 */
function render(node, lang = 'en') {
  const locale = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <CartContext.Provider value={{ addItem: () => true, maxQty: 10 }}>{node}</CartContext.Provider>
    </LocaleContext.Provider>,
  )
}

const card = (id, props = {}, lang = 'en') => render(<ProductCard product={PRODUCTS_BY_ID[id]} {...props} />, lang)
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const addLabel = (html) => html.match(/<button[^>]*aria-label="([^"]*)"/)?.[1]
// The price line under the tagline: "from KWD 29.000", or the price alone.
const priceLine = (html) => text(html.match(/<p class="mt-auto[^"]*">.*?<\/p>/)[0])
const glassLabel = (html) => html.match(/<text[^>]*fill-opacity="0.72"[^>]*>([^<]*)<\/text>/i)?.[1]

describe('ProductCard v3', () => {
  it('names the fragrance in a heading whose button opens it, with its one descriptor line', () => {
    const html = card('oud-noir')
    expect(html).toMatch(/<h3 id="[^"]+-name"[^>]*><button type="button" aria-haspopup="dialog"/)
    expect(text(html)).toContain('Oud Noir — View details')
    expect(text(html)).toContain('Smoked oud, ink-dark and unhurried')
    expect(html).toMatch(/^<article aria-labelledby="[^"]+-name"/)
  })

  it('leads with the "from" price and quick-adds the full bottle, with no filters', () => {
    const html = card('oud-noir')
    expect(priceLine(html)).toBe('from KWD 29.000')
    expect(addLabel(html)).toBe('Add Oud Noir, Full Bottle, 100 ml, KWD 119.000, to your bag')
    expect(text(html)).toMatch(/Add\s+100 ml\s+KWD 119\.000/)
    expect(glassLabel(html)).toBe('EXTRAIT')
  })

  it('in the sample view is priced and added as the 2 ml vial', () => {
    for (const product of PRODUCTS) {
      const html = card(product.id, { view: 'sample' })
      const sample = product.formats.find((entry) => entry.id === 'sample')
      expect(priceLine(html)).toBe(`KWD ${(sample.priceFils / 1000).toFixed(3)}`)
      expect(addLabel(html)).toContain(', 2 ml sample, ')
    }
  })

  it('follows the view and the filters it is given', () => {
    const oil = card('oud-noir', { filters: sanitizeFilters({ format: 'oil' }) })
    expect(priceLine(oil)).toBe('KWD 29.000')
    expect(addLabel(oil)).toBe('Add Oud Noir, Quarter Tola Oil, 3 ml, KWD 29.000, to your bag')
    expect(glassLabel(oil)).toBe('ATTAR')

    const spray = card('ambre-royale', { filters: { format: 'spray', priceRange: [48000, 100000] } })
    expect(priceLine(spray)).toBe('KWD 89.000')
    expect(addLabel(spray)).toContain('50ml Spray, 50 ml, KWD 89.000')
  })

  it('honours the concentration facet, alone and with the price range', () => {
    // Attar alone: a spray opens on its oil, priced alone; an attar is as it was.
    const oil = card('oud-noir', { filters: { concentrations: ['attar'] } })
    expect(priceLine(oil)).toBe('KWD 29.000')
    expect(addLabel(oil)).toContain('Quarter Tola Oil, 3 ml, KWD 29.000')
    expect(glassLabel(oil)).toBe('ATTAR')
    expect(card('ward-taifi', { filters: { concentrations: ['attar'] } })).toBe(card('ward-taifi'))

    // Extrait inside 24–100 KWD: the 50ml spray, the one bottle that fits.
    const spray = card('ambre-royale', { filters: { concentrations: ['extrait'], priceRange: [24000, 100000] } })
    expect(priceLine(spray)).toBe('KWD 89.000')
    expect(addLabel(spray)).toContain('50ml Spray, 50 ml, KWD 89.000')
    expect(glassLabel(spray)).toBe('EXTRAIT')

    // More than one bottle fits: "from" the cheapest of them.
    const both = card('ambre-royale', { filters: { concentrations: ['extrait', 'attar'], priceRange: [24000, 100000] } })
    expect(priceLine(both)).toBe('from KWD 34.000')
    expect(addLabel(both)).toContain('50ml Spray')
  })

  it('adds an attar by the tola, and can pin a format', () => {
    expect(addLabel(card('dehn-al-oud'))).toBe('Add Dehn Al Oud, Tola Oil, 12 ml, KWD 120.000, to your bag')
    expect(addLabel(card('ward-taifi', { formatId: 'quarter-tola' }))).toContain('Quarter Tola Oil, 3 ml, KWD 24.000')
    // A format the fragrance does not offer is ignored.
    expect(addLabel(card('ward-taifi', { formatId: 'full' }))).toContain('Tola Oil, 12 ml, KWD 85.000')
  })

  it('in gift mode adds as a gift', () => {
    expect(addLabel(card('qahwa', { gift: true }))).toBe('Add Qahwa, Full Bottle, 100 ml, KWD 98.000, as a gift')
  })

  it('flags only what the data says: New, Bestseller, or nothing', () => {
    // The flag sits between two ornament hairlines in the arch's head.
    const flag = (html) => html.match(/bg-snow-400\/70"><\/span><span class="t-eyebrow[^"]*">([^<]*)<\/span>/)?.[1] ?? null
    expect(flag(card('nuit-de-jasmin'))).toBe('New')
    expect(flag(card('oud-noir'))).toBe('Bestseller')
    expect(flag(card('citron-de-mer'))).toBeNull()
    expect(flag(card('oud-noir', {}, 'ar'))).toBe('الأكثر مبيعاً')
  })

  it('carries no notes, no format toggle, no rating and no stock', () => {
    const html = card('oud-noir')
    expect(html).not.toContain('radiogroup')
    expect(html).not.toContain('<dl')
    expect(text(html)).not.toMatch(/left|in stock|★|rating/i)
  })

  it('meets the keyboard name first, then quick-add, and announces in a status line', () => {
    const html = card('oud-noir')
    const buttons = [...html.matchAll(/<button[^>]*>/g)].map((match) => match[0])
    expect(buttons).toHaveLength(2)
    expect(buttons[0]).toContain('aria-haspopup="dialog"')
    expect(buttons[1]).toContain('aria-label="Add Oud Noir')
    expect(html).toContain('<p role="status" class="sr-only">')
    expect(card('oud-noir', { quickAdd: false })).not.toContain('aria-label="Add')
  })

  it('takes the heading level of the page it sits on', () => {
    expect(card('oud-noir', { headingLevel: 'h2' })).toMatch(/<h2 id=/)
    expect(card('oud-noir', { headingLevel: 'div' })).toMatch(/<h3 id=/)
  })

  it('reads in Arabic with Arabic-Indic digits and no Latin middle dot', () => {
    const html = card('oud-noir', {}, 'ar')
    expect(priceLine(html)).toBe('يبدأ من د.ك. ٢٩٫٠٠٠')
    expect(addLabel(html)).toBe('أضف العود الأسود، الزجاجة الكاملة، ١٠٠ مل، د.ك. ١١٩٫٠٠٠، إلى السلة')
    expect(text(html)).toContain('١٠٠ مل')
    expect(text(html)).not.toMatch(/[0-9]/)
    expect(text(html)).not.toContain('·')
    const sample = card('oud-noir', { view: 'sample', gift: true }, 'ar')
    expect(addLabel(sample)).toBe('أضف العود الأسود، عيّنة ٢ مل، د.ك. ٤٫٥٠٠، هديةً')
  })
})

describe('QuickAdd', () => {
  it('on its own adds the first bottle, or the format it is given', () => {
    expect(render(<QuickAdd product={PRODUCTS_BY_ID['musc-blanc']} />)).toContain(
      'aria-label="Add Musc Blanc, Full Bottle, 100 ml, KWD 91.000, to your bag"',
    )
    expect(render(<QuickAdd product={PRODUCTS_BY_ID['ward-taifi']} formatId="tola" tone="dark" />)).toContain(
      'aria-label="Add Ward Taifi, Tola Oil, 12 ml, KWD 85.000, to your bag"',
    )
  })
})
