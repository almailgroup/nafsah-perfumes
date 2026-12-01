import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ProductCard from './ProductCard'
import QuickAdd from './QuickAdd'
import AddToCart from './AddToCart'
import { CartContext } from '../../context/cart-context'
import { PRODUCTS, PRODUCTS_BY_ID } from '../../data/products'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { cardOffer, sanitizeFilters } from '../../lib/catalogue'
import { formatPrice } from '../../lib/format'

/*
 * ProductCard v4 as a grid first renders it (no DOM in this run): the image
 * tile, the one badge, what it names, what it prices, which format its Add
 * to cart adds, and in what order a keyboard meets its controls.
 *
 * The launch sells the 50 ml spray alone (src/data/launch.js), so most
 * fragrances have one size; the views and pinned formats below still work
 * for whatever sizes the data holds.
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
const withProduct = (product, props = {}, lang = 'en') => render(<ProductCard product={product} {...props} />, lang)
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
// Add to cart: the labelled button that is not the wishlist heart.
const addLabel = (html) => html.match(/<button(?![^>]*data-wishlist)[^>]*aria-label="([^"]*)"/)?.[1]
const addButton = (html) => html.match(/<button(?![^>]*data-wishlist)[^>]*aria-label="[^"]*"[^>]*>(.*?)<\/button>/)?.[1]
// The price line under the description: the price, a struck usual price on a
// deal, "from" only when the view sells more than one size.
const priceLine = (html) => text(html.match(/<p class="mt-auto[^"]*">.*?<\/p>/)[0])
const glassLabel = (html) => html.match(/<text[^>]*fill-opacity="0.72"[^>]*>([^<]*)<\/text>/i)?.[1]
// The image tile, and the one badge in its top-start corner.
const tile = (html) => html.match(/<div class="relative aspect-\[4\/5\][^"]*">/)?.[0]
const badge = (html) => {
  const tag = html.match(/<span class="absolute start-3 top-3[^"]*">(.*?)<\/span>(?=<\/div>)/)
  return tag ? text(tag[1]) : null
}
const fmt = (fils) => `KWD ${(fils / 1000).toFixed(3)}`
const priced = (product) => cardOffer(product)

// The tests see every size and no deals (src/test/setup.js), so the launch's
// one-size card and a deal are built here: Oud Noir as the 50 ml spray alone,
// and the same at a deal price with its usual price kept as compareAtFils.
const OUD = PRODUCTS_BY_ID['oud-noir']
const ONE_SIZE = { ...OUD, formats: OUD.formats.filter((entry) => entry.id === 'spray50') }
const atDeal = (product, priceFils) => ({
  ...product,
  formats: product.formats.map((entry) => ({ ...entry, priceFils, compareAtFils: entry.priceFils })),
})
const DEAL = atDeal(ONE_SIZE, Math.round(ONE_SIZE.formats[0].priceFils * 0.85))

describe('ProductCard v4', () => {
  it('names the fragrance in a heading whose button opens it, with one line of description', () => {
    const html = card('oud-noir')
    expect(html).toMatch(/^<article aria-labelledby="[^"]+-name"/)
    expect(html).toMatch(/<h3 id="[^"]+-name"[^>]*><button type="button" aria-haspopup="dialog"/)
    expect(text(html)).toContain('Oud Noir — View details')
    // The tagline, held to one line.
    expect(html).toMatch(/<p class="[^"]*\btruncate\b[^"]*">Smoked oud, ink-dark and unhurried<\/p>/)
    // No arch: the image is a 4:5 tile on fog.
    expect(html).not.toContain('arch')
    expect(tile(html)).toContain('bg-snow-100')
  })

  it('draws the bottle when there is no photograph, and shows the photograph when there is', () => {
    const drawn = card('oud-noir')
    expect(drawn).not.toContain('<img')
    expect(drawn).toContain('<svg viewBox="0 0 200 300" aria-hidden="true"')
    expect(glassLabel(drawn)).toBe('EXTRAIT')

    const product = { ...PRODUCTS_BY_ID['oud-noir'], images: ['/images/oud-noir.webp', '/images/oud-noir-2.webp'] }
    const photo = withProduct(product)
    expect(photo).toMatch(/<img src="\/images\/oud-noir.webp" alt="Oud Noir" loading="lazy" decoding="async" class="[^"]*object-contain/)
    expect(photo).not.toContain('<svg viewBox="0 0 200 300"')
    // The same tile either way, so every card's image is the same size.
    expect(tile(photo)).toBe(tile(drawn))
    expect(withProduct(product, {}, 'ar')).toContain(`alt="${translateValue('ar', product.name)}"`)
    // An empty or non-string entry is no photograph.
    expect(withProduct({ ...product, images: [''] })).not.toContain('<img')
    expect(withProduct({ ...product, images: [{ src: 'x' }] })).not.toContain('<img')
  })

  it('prices a one-size fragrance plainly, and adds that size', () => {
    const offer = priced(ONE_SIZE)
    expect(offer.from).toBe(false)
    const html = withProduct(ONE_SIZE)
    expect(priceLine(html)).toBe(fmt(offer.priceFils))
    expect(text(html)).not.toMatch(/\bfrom\b/i)
    expect(addLabel(html)).toMatch(new RegExp(`^Add to cart: ${translateValue('en', ONE_SIZE.name)}, .*, ${fmt(offer.format.priceFils).replace('.', '\\.')}$`))
  })

  it('shows a deal as its saving, with the usual price struck through beside the price', () => {
    const { priceFils, compareAtFils } = priced(DEAL)
    const off = Math.round((1 - priceFils / compareAtFils) * 100)
    expect(off).toBe(15)
    const html = withProduct(DEAL)
    expect(priceLine(html)).toBe(`${fmt(priceFils)} Was ${fmt(compareAtFils)}`)
    expect(html).toMatch(/<s class="[^"]*"><span class="sr-only">Was <\/span>KWD/)
    expect(html).toContain(`<span aria-hidden="true">−${off}%</span><span class="sr-only">${off}% off</span>`)
    expect(badge(html)).toBe(`−${off}% ${off}% off`)
    // The deal outranks New and Bestseller: one badge only.
    expect(html.match(/class="absolute start-3 top-3/g)).toHaveLength(1)

    const ar = withProduct(DEAL, {}, 'ar')
    expect(ar).toMatch(/<span aria-hidden="true">خصم [٠-٩]+٪<\/span>/)
    expect(text(ar)).not.toMatch(/[0-9]/)
  })

  it('falls back to the deal flag when the saving rounds to nothing', () => {
    const usual = ONE_SIZE.formats[0].priceFils
    expect(badge(withProduct(atDeal(ONE_SIZE, usual - 100)))).toBe('Deal')
    // No saving at all is no deal: the badge is the data's again.
    expect(badge(withProduct({ ...ONE_SIZE, formats: [{ ...ONE_SIZE.formats[0], compareAtFils: usual }] }))).toBe('Bestseller')
  })

  it('badges only what the data says, one at most: New, Bestseller, or nothing', () => {
    expect(badge(card('nuit-de-jasmin'))).toBe('New')
    expect(badge(card('oud-noir'))).toBe('Bestseller')
    const plain = PRODUCTS.find((product) => !product.isNew && !product.bestseller && !priced(product).compareAtFils)
    expect(badge(card(plain.id))).toBeNull()
    expect(badge(card('oud-noir', {}, 'ar'))).toBe('الأكثر مبيعاً')
    const both = { ...PRODUCTS_BY_ID['oud-noir'], isNew: true, bestseller: true }
    expect(badge(withProduct(both))).toBe('New')
  })

  it('carries a full-width black Add to cart with a bag, whose name says what it adds', () => {
    const html = card('oud-noir')
    const label = addLabel(html)
    // The name begins with the words on the button (WCAG 2.5.3).
    expect(label).toMatch(/^Add to cart: Oud Noir, .+, KWD \d+\.\d{3}$/)
    expect(text(addButton(html))).toBe('Add to Cart')
    expect(html).toMatch(/<button type="button" aria-label="Add to cart[^"]*" class="[^"]*\bw-full\b[^"]*\bbg-ink-950\b[^"]*\btext-snow-50\b/)
    expect(addButton(html)).toContain('lucide-shopping-bag')
    // Always in the flow: nothing hides it until hover.
    expect(html).not.toMatch(/opacity-0/)
    expect(html).toContain('<p role="status" class="sr-only"></p>')
  })

  it('in the sample view is priced and added as the 2 ml vial', () => {
    for (const product of PRODUCTS) {
      const sample = product.formats.find((entry) => entry.id === 'sample')
      if (!sample) continue
      const html = card(product.id, { view: 'sample' })
      expect(priceLine(html)).toBe(fmt(sample.priceFils))
      expect(addLabel(html)).toContain(', 2 ml sample, ')
    }
  })

  it('follows the view and the filters it is given', () => {
    const product = PRODUCTS_BY_ID['ambre-royale']
    for (const filters of [sanitizeFilters({ format: 'spray' }), { format: 'spray', priceRange: [0, 200000] }]) {
      const offer = cardOffer(product, sanitizeFilters(filters))
      const html = card('ambre-royale', { filters })
      expect(priceLine(html)).toContain(fmt(offer.priceFils))
      expect(addLabel(html)).toContain(fmt(offer.format.priceFils))
    }
    expect(glassLabel(card('ambre-royale'))).toBe('EXTRAIT')
  })

  it('can pin a format it offers, priced as that format, and ignores one it does not', () => {
    const spray = OUD.formats.find((entry) => entry.id === 'spray50')
    expect(cardOffer(OUD).format.id).not.toBe('spray50')
    const pinned = card('oud-noir', { formatId: 'spray50' })
    expect(addLabel(pinned)).toContain(`50ml Spray, 50 ml, ${fmt(spray.priceFils)}`)
    expect(priceLine(pinned)).toBe(fmt(spray.priceFils))
    expect(card('oud-noir', { formatId: 'no-such-format' })).toBe(card('oud-noir'))
    // An oil pinned prints ATTAR on the drawn label.
    expect(glassLabel(card('oud-noir', { formatId: 'quarter-tola' }))).toBe('ATTAR')
  })

  it('leads with "from" only when the view sells more than one size', () => {
    expect(priceLine(card('oud-noir'))).toBe(`from ${fmt(cardOffer(OUD).priceFils)}`)
    expect(priceLine(withProduct(ONE_SIZE))).toBe(fmt(ONE_SIZE.formats[0].priceFils))
  })

  it('in gift mode adds as a gift', () => {
    const html = card('qahwa', { gift: true })
    expect(addLabel(html)).toMatch(/^Add to cart: Qahwa, .+, KWD \d+\.\d{3}, as a gift$/)
    expect(addButton(html)).toContain('lucide-gift')
  })

  it('says what it is and who it is for above the name', () => {
    const tag = (html) => text(html.match(/<p class="mb-1\.5 font-sans[^"]*">(.*?)<\/p>/)[1])
    expect(tag(card('oud-noir'))).toBe(`Perfume · ${translate('en', `shop.card.wearer.${OUD.gender}`)}`)
    expect(tag(card('rose-veil-all-over'))).toBe('All Over Spray · Women’s')
    expect(tag(card('majlis-oud-home'))).toBe('Home Spray')
    expect(tag(card('rose-veil-all-over', {}, 'ar'))).toBe('بخاخ الجسم، نسائي')
  })

  it('carries no notes, no format toggle, no rating and no stock', () => {
    const html = card('oud-noir')
    expect(html).not.toContain('radiogroup')
    expect(html).not.toContain('<dl')
    expect(text(html)).not.toMatch(/left|in stock|★|rating/i)
  })

  it('meets the keyboard at the heart, the name, then Add to cart: the image is no tab stop', () => {
    const html = card('oud-noir')
    const buttons = [...html.matchAll(/<button[^>]*>/g)].map((match) => match[0])
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toContain('aria-label="Save Oud Noir to your wishlist"')
    expect(buttons[0]).toContain('aria-pressed="false"')
    expect(buttons[1]).toContain('aria-haspopup="dialog"')
    expect(buttons[2]).toContain('aria-label="Add to cart: Oud Noir')
    expect(html).not.toMatch(/tabindex|<a /)
    const quiet = card('oud-noir', { quickAdd: false })
    expect(quiet).not.toContain('aria-label="Add')
    // Only the heart's own announcement is left.
    expect(quiet.match(/role="status"/g)).toHaveLength(1)
  })

  it('scales the image only under a mouse, and never under reduced motion', () => {
    const html = card('oud-noir')
    expect(html).toContain('[@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:group-hover:scale-[1.03]')
    expect(html).toContain('motion-reduce:transition-none')
  })

  it('takes the heading level of the page it sits on', () => {
    expect(card('oud-noir', { headingLevel: 'h2' })).toMatch(/<h2 id=/)
    expect(card('oud-noir', { headingLevel: 'div' })).toMatch(/<h3 id=/)
  })

  it('reads in Arabic with Arabic-Indic digits, logical placement and no Latin middle dot', () => {
    const html = card('oud-noir', {}, 'ar')
    expect(priceLine(html)).toBe(`يبدأ من ${formatPrice(priced(OUD).priceFils, 'ar')}`)
    expect(priceLine(withProduct(ONE_SIZE, {}, 'ar'))).toBe(formatPrice(ONE_SIZE.formats[0].priceFils, 'ar'))
    expect(addLabel(html)).toMatch(/^أضف إلى السلة: العود الأسود، .+، د\.ك\. [٠-٩]+(\.[٠-٩]{3})?$/)
    expect(text(addButton(html))).toBe('أضف إلى السلة')
    expect(text(html)).not.toMatch(/[0-9]/)
    expect(text(html)).not.toContain('·')
    // The badge sits at the reading start: start-*, never left-* or right-*.
    expect(html).not.toMatch(/class="[^"]*\b(?:left|right)-[0-9][^"]*"[^>]*>[^<]*الأكثر/)
    const gift = card('oud-noir', { gift: true }, 'ar')
    expect(addLabel(gift)).toMatch(/، هديةً$/)
  })
})

describe('AddToCart', () => {
  it('reads "Add to cart" until it has added, and says so in a status line', () => {
    const html = render(<AddToCart product={PRODUCTS_BY_ID['musc-blanc']} />)
    expect(html).toMatch(/^<div><button type="button" aria-label="Add to cart: Musc Blanc, /)
    expect(html).toContain('<p role="status" class="sr-only"></p>')
    expect(html).toContain('motion-reduce:transition-none')
  })

  it('renders nothing for a fragrance with no format to sell', () => {
    expect(render(<AddToCart product={{ ...PRODUCTS_BY_ID['musc-blanc'], formats: [] }} />)).toBe('')
  })
})

describe('QuickAdd', () => {
  it('on its own adds the first bottle on sale, or the format it is given', () => {
    const musc = PRODUCTS_BY_ID['musc-blanc']
    const html = render(<QuickAdd product={musc} />)
    expect(html).toContain(`aria-label="Add to cart: Musc Blanc, `)
    expect(html).toContain(fmt(cardOffer(musc).format.priceFils))
    const last = musc.formats.at(-1)
    expect(render(<QuickAdd product={musc} formatId={last.id} tone="dark" />)).toContain(fmt(last.priceFils))
  })
})
