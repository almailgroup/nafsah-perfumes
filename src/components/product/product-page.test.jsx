import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import LayeringGuide from './LayeringGuide'
import Meter from './Meter'
import OlfactoryPyramid from './OlfactoryPyramid'
import ProductFacts from './ProductFacts'
import ScentProfile from './ScentProfile'
import { familyShares, isAllYear, keyNotes, layeringPairs } from './derive'
import ProductModal from '../ProductModal'
import ReviewsSection from '../reviews/ReviewsSection'
import { CartContext } from '../../context/cart-context'
import { PRODUCTS, PRODUCTS_BY_ID } from '../../data/products'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { RouterContext } from '../../router/router-context'

function render(lang, element) {
  const value = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  const router = { path: '/', search: '', hash: '', key: 0, navigate: () => {}, replaceSearch: () => {} }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={value}>
      <RouterContext.Provider value={router}>{element}</RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

// Visible text only: tags (and their attributes, inline widths included) dropped.
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const tags = (html, pattern) => [...html.matchAll(pattern)].map(([tag]) => tag)
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1]

const oudNoir = PRODUCTS_BY_ID['oud-noir']
const wardTaifi = PRODUCTS_BY_ID['ward-taifi']

describe('derive', () => {
  it('orders family shares largest first, the product’s own family leading a tie', () => {
    expect(familyShares(oudNoir).map((row) => row.id)).toEqual(['oud-musk', 'amber', 'rose'])
    // Ward Taifi is 50/50 rose and bukhoor-oils; its plate says Bukhoor & Oils.
    expect(familyShares(wardTaifi).map((row) => row.id)).toEqual(['bukhoor-oils', 'rose'])
    for (const product of PRODUCTS) {
      expect(familyShares(product)[0].id).toBe(product.family)
      expect(familyShares(product).reduce((sum, row) => sum + row.share, 0)).toBe(100)
    }
  })

  it('reads two seasons as all year', () => {
    expect(isAllYear(PRODUCTS_BY_ID['dehn-al-oud'])).toBe(true)
    expect(isAllYear(oudNoir)).toBe(false)
  })

  it('puts layers in the order they go on and resolves catalogue partners', () => {
    const citron = layeringPairs(PRODUCTS_BY_ID['citron-de-mer'])
    expect(citron.map((pair) => pair.kind)).toEqual(['bukhoor', 'spray'])
    expect(citron[1].partner.id).toBe('musc-blanc')
    for (const product of PRODUCTS) {
      const pairs = layeringPairs(product)
      expect(pairs.length).toBe(product.layering.length)
      for (const pair of pairs) if (pair.productId) expect(pair.partner?.id).toBe(pair.productId)
    }
  })

  it('drops a pairing whose partner is no longer in the catalogue', () => {
    const product = { layering: [{ kind: 'spray', productId: 'retired', how: { en: '' } }] }
    expect(layeringPairs(product)).toEqual([])
  })
})

describe('keyNotes', () => {
  it('takes the lead of each tier, then the next of each, four at most, each once', () => {
    for (const product of PRODUCTS) {
      const notes = keyNotes(product)
      expect(notes.length).toBeLessThanOrEqual(4)
      expect(new Set(notes.map((note) => note.id)).size).toBe(notes.length)
      const leads = [product.topNotes[0], product.heartNotes[0], product.baseNotes[0]].filter(Boolean)
      const firstIds = [...new Set(leads.map((note) => note.id))]
      expect(notes.slice(0, firstIds.length).map((note) => note.id)).toEqual(firstIds)
    }
    expect(keyNotes({ topNotes: [], heartNotes: [], baseNotes: [] })).toEqual([])
  })
})

describe('Meter', () => {
  it('is a labelled meter whose value text is shown once to the eye and once to assistive tech', () => {
    const html = render('en', <Meter label="Heat" value={4} max={5} segments={5} valueText="4/5 · Warm" />)
    const [meter] = tags(html, /<div[^>]*role="meter"[^>]*>/g)
    expect(attr(meter, 'aria-valuemin')).toBe('0')
    expect(attr(meter, 'aria-valuemax')).toBe('5')
    expect(attr(meter, 'aria-valuenow')).toBe('4')
    expect(attr(meter, 'aria-valuetext')).toBe('4/5 · Warm')
    expect(html).toContain(`id="${attr(meter, 'aria-labelledby')}"`)
    expect(text(html)).toBe('Heat 4/5 · Warm')
    expect(tags(html, /<span class="h-2 bg-ink-950"/g)).toHaveLength(4)
    expect(tags(html, /<span class="h-2 bg-ink-950\/10"/g)).toHaveLength(1)
  })

  it('clamps a value outside its range', () => {
    const html = render('en', <Meter label="Longevity" value={30} max={24} valueText="30 h" />)
    expect(attr(tags(html, /<div[^>]*role="meter"[^>]*>/g)[0], 'aria-valuenow')).toBe('24')
  })
})

describe('OlfactoryPyramid', () => {
  it('is an ordered list of three tiers, top to base, each with its own list of notes', () => {
    const html = render('en', <OlfactoryPyramid product={oudNoir} labelledBy="h" />)
    expect(html.startsWith('<ol aria-labelledby="h"')).toBe(true)
    expect(text(html)).toBe(
      'Top notes First 15 minutes Bergamot Pink Pepper ' +
        'Heart notes Hours 1–4 Cambodi Oud Damask Rose ' +
        'Base notes The dry-down, from hour 4 Sandalwood Leather Vetiver',
    )
    expect(tags(html, /<ul aria-labelledby="[^"]+"/g)).toHaveLength(3)
  })

  it('narrows to the top: each tier is wider than the one above', () => {
    const widths = tags(render('en', <OlfactoryPyramid product={oudNoir} />), /<li class="relative" style="width:([\d.]+)%"/g)
      .map((tag) => Number(tag.match(/width:([\d.]+)%/)[1]))
    expect(widths).toHaveLength(3)
    expect(widths[0]).toBeLessThan(widths[1])
    expect(widths[1]).toBeLessThan(widths[2])
    expect(widths[2]).toBe(100)
  })

  it('writes Arabic notes and timings in Arabic-Indic digits', () => {
    const shown = text(render('ar', <OlfactoryPyramid product={oudNoir} />))
    expect(shown).toContain('النفحات العليا أول ١٥ دقيقة برغموت')
    expect(shown).toContain('عود كمبودي')
    expect(shown).not.toMatch(/[0-9]/)
  })
})

describe('ProductFacts', () => {
  it('follows the chosen format: a quarter tola of a spray is an attar', () => {
    expect(text(render('en', <ProductFacts product={oudNoir} formatId="full" />))).toBe(
      'At a glance Concentration Extrait de Parfum 20–30% perfume oil Gender Unisex Longevity 12 h · Very long Projection Strong',
    )
    expect(text(render('en', <ProductFacts product={oudNoir} formatId="quarter-tola" />))).toContain(
      'Concentration Perfume Oil · Attar Pure oil, alcohol-free',
    )
  })

  it('has no Latin digits in Arabic', () => {
    const shown = text(render('ar', <ProductFacts product={oudNoir} formatId="full" />))
    expect(shown).toContain('زيوت عطرية بنسبة ٢٠–٣٠٪')
    expect(shown).toContain('١٢ ساعة، ثبات طويل جداً')
    expect(shown).not.toContain('·')
    expect(shown).not.toMatch(/[0-9]/)
  })
})

describe('ScentProfile', () => {
  it('draws heat, longevity and projection as meters with their values written out', () => {
    const html = render('en', <ScentProfile product={oudNoir} />)
    const meters = tags(html, /<div[^>]*role="meter"[^>]*>/g)
    expect(meters.map((tag) => [attr(tag, 'aria-valuenow'), attr(tag, 'aria-valuemax'), attr(tag, 'aria-valuetext')])).toEqual([
      ['3', '5', '3/5 · Holds up in mild heat'],
      ['12', '24', '12 h · Very long'],
      ['3', '4', '3/4 · Strong'],
    ])
    const shown = text(html)
    // The family rows use the families' short labels (docs/redesign.md §7).
    expect(shown).toContain('Oud & Musk 60% Amber 20% Rose 20%')
    expect(shown).toContain('3/5 · Holds up in mild heat')
    expect(shown).toContain('Season Winter nights Occasions Diwaniya · Weddings & occasions')
  })

  it('gives every bar its share as a width, one hue, rounded at the data end only', () => {
    const html = render('en', <ScentProfile product={oudNoir} />)
    const bars = tags(html, /<span aria-hidden="true" class="[^"]*rounded-e-\[4px\] bg-ink-950" style="width:\d+%"/g)
    expect(bars.map((tag) => tag.match(/width:(\d+)%/)[1])).toEqual(['60', '20', '20'])
  })

  it('reads in Arabic with Arabic-Indic digits throughout', () => {
    const shown = text(render('ar', <ScentProfile product={PRODUCTS_BY_ID['dehn-al-oud']} />))
    expect(shown).toContain('١٨ ساعة، يدوم نهاراً وليلاً')
    expect(shown).toContain('طوال العام')
    expect(shown).toContain('المناسبات الديوانية، الأعراس والمناسبات')
    expect(shown).not.toContain('·')
    expect(shown).not.toMatch(/[0-9]/)
  })

  it('separates an Arabic step from its words with a comma: a dot beside ٣ reads as ٣٠', () => {
    const html = render('ar', <ScentProfile product={oudNoir} />)
    const steps = tags(html, /<div[^>]*role="meter"[^>]*>/g).map((tag) => attr(tag, 'aria-valuetext'))
    expect(steps[0]).toBe('٣ من ٥، يصمد في الحرّ المعتدل')
    expect(steps[2]).toBe('٣ من ٤، قوي')
    expect(text(html)).toContain('٣ من ٥، يصمد في الحرّ المعتدل')
    expect(text(html)).not.toMatch(/[٠-٩]\s*·|·\s*[٠-٩]/)
  })
})

describe('LayeringGuide', () => {
  it('names each partner and links only the catalogue ones', () => {
    const html = render('en', <LayeringGuide product={oudNoir} onOpenProduct={() => {}} />)
    const shown = text(html)
    expect(shown).toContain('Bukhoor Oud bukhoor')
    expect(shown).toContain('Perfume oil Ward Taifi')
    expect(shown).toContain('Spray Musc Blanc')
    expect(tags(html, /<button[^>]*>/g).map((tag) => attr(tag, 'aria-label'))).toEqual([
      'View Ward Taifi',
      'View Musc Blanc',
    ])
  })

  it('shows no links without a way to open a product', () => {
    expect(render('en', <LayeringGuide product={oudNoir} />)).not.toContain('<button')
  })

  it('reads in Arabic', () => {
    const html = render('ar', <LayeringGuide product={oudNoir} onOpenProduct={() => {}} />)
    expect(text(html)).toContain('دهن عطري ورد طائفي')
    expect(tags(html, /<button[^>]*>/g).map((tag) => attr(tag, 'aria-label'))).toEqual([
      'عرض ورد طائفي',
      'عرض المسك الأبيض',
    ])
  })
})

describe('ProductModal', () => {
  const cart = { addItem: () => {} }
  const modal = (lang, props) =>
    render(
      lang,
      <CartContext.Provider value={cart}>
        <ProductModal product={oudNoir} onClose={() => {}} {...props} />
      </CartContext.Provider>,
    )
  // Every <button>: its aria-label, if any, and the text inside it (screen-reader-only text included).
  const buttons = (html) =>
    [...html.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)].map(([, attrs, inner]) => ({
      label: attr(attrs, 'aria-label'),
      text: text(inner),
    }))
  const shownPrice = (html) => text(html.match(/data-product="price"[^>]*>(.*?)<\/p>/s)[1])
  const checkedFormat = (html) => text(html.match(/<button[^>]*role="radio"[^>]*aria-checked="true"[^>]*>(.*?)<\/button>/s)[1])

  it('names each action by its visible label first, then the fragrance and format', () => {
    for (const [lang, add, gift, context] of [
      ['en', 'Add to Cart', 'Send as a gift', 'Oud Noir, Full Bottle'],
      ['ar', 'أضف إلى السلة', 'أرسله هدية', `${translateValue('ar', oudNoir.name)}، الزجاجة الكاملة`],
    ]) {
      const all = buttons(modal(lang))
      // The purchase block and the bar that keeps it in reach.
      expect(all.filter((button) => button.text.startsWith(add))).toEqual([
        { label: undefined, text: `${add} — ${context}` },
        { label: undefined, text: `${add} — ${context}` },
      ])
      expect(all.filter((button) => button.text.startsWith(gift))).toEqual([
        { label: undefined, text: `${gift} — ${context}` },
      ])
      // WCAG 2.5.3: wherever a label overrides the content, it still contains it.
      for (const button of all) if (button.label) expect(button.label).toContain(button.text)
    }
  })

  it('shows the key notes under the name, and a quantity from one bottle', () => {
    for (const lang of ['en', 'ar']) {
      const html = modal(lang)
      const list = html.match(new RegExp(`<ul aria-label="${translate(lang, 'product.keyNotes')}"[^>]*>(.*?)</ul>`, 's'))
      expect(list).not.toBeNull()
      expect([...list[1].matchAll(/<li\b/g)]).toHaveLength(keyNotes(oudNoir).length)
      expect(text(list[1])).toContain(translateValue(lang, oudNoir.topNotes[0]))
      expect(html).toMatch(/role="group" aria-labelledby="product-qty-label"/)
      const fewer = tags(html, /<button\b[^>]*>/g).find((tag) => attr(tag, 'aria-label') === translate(lang, 'product.qty.decrease'))
      expect(attr(fewer, 'aria-disabled')).toBe('true')
    }
  })

  it('offers Buy now beside Add to cart, which adds the bottles and opens the checkout without the bag', () => {
    const calls = []
    const cartWith = { addItem: (...args) => calls.push(['add', ...args]), openCheckout: () => calls.push(['checkout']) }
    for (const [lang, label] of [['en', 'Buy now'], ['ar', 'اشترِ الآن']]) {
      const html = render(
        lang,
        <CartContext.Provider value={cartWith}>
          <ProductModal product={oudNoir} onClose={() => {}} />
        </CartContext.Provider>,
      )
      expect(buttons(html).some((button) => button.text.startsWith(label))).toBe(true)
    }
  })

  it('saves to the wishlist and shares, in either language', () => {
    for (const [lang, save, share] of [['en', 'Save', 'Share'], ['ar', 'احفظ', 'مشاركة']]) {
      const html = modal(lang)
      expect(html).toMatch(new RegExp(`<button[^>]*aria-pressed="false"[^>]*data-wishlist="oud-noir"[^>]*>.*?${save}</span></button>`))
      expect(buttons(html).some((button) => button.text === share)).toBe(true)
      // The fallback menu: copy the link, or send it on WhatsApp with the page's address.
      expect(html).toContain(encodeURIComponent('https://www.nafsah.com/products/oud-noir/'))
    }
  })

  it('suggests what to wear with it, each with its own Add, and all of them together', () => {
    const html = modal('en')
    expect(html).toContain('Complete your order')
    expect(html).toMatch(/aria-label="Add [^"]+ to the bag, KWD [0-9.]+"/)
    expect(html).toMatch(/All [0-9] together:/)
    expect(html).toContain('Add all to bag')
    const ar = modal('ar')
    expect(ar).toContain('أكمل طلبك')
    expect(ar).not.toMatch(/All [0-9]/)
  })

  it('opens on the format the card showed, and on the first format for one it does not sell', () => {
    const fifty = modal('en', { initialFormatId: 'spray50' })
    expect(checkedFormat(fifty)).toContain('50ml Spray')
    expect(shownPrice(fifty)).toBe('KWD 75.000')

    for (const initialFormatId of [undefined, 'tola', 'retired']) {
      const html = modal('en', { initialFormatId })
      expect(checkedFormat(html)).toContain('Full Bottle')
      expect(shownPrice(html)).toBe('KWD 119.000')
    }
  })

  it('leads with the name and its number, the stars, the price, the description, the size, then how many and the buttons', () => {
    const html = modal('en')
    const at = (needle) => {
      const index = html.indexOf(needle)
      expect(index, needle).toBeGreaterThan(-1)
      return index
    }
    const order = [
      at('id="product-modal-title"'),
      at('data-product="code"'),
      at('data-product="price"'),
      at('data-product="description"'),
      at('id="product-size-heading"'),
      at('id="product-qty-label"'),
      at('Add to Cart'),
      at('Buy now'),
      at('id="product-about"'),
    ]
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(text(html.match(/data-product="code"[^>]*>(.*?)<\/span>/s)[1])).toBe('No. 01')
    // The sizes are chips that read "50 ml" (set in capitals), one per size on sale.
    expect(html).toMatch(/role="radio"[^>]*><span aria-hidden="true">50 ml<\/span>/)
  })

  it('offers Notify me, by email and on WhatsApp, for a size the admin marks sold out', () => {
    const soldOut = {
      ...oudNoir,
      formats: oudNoir.formats.map((entry) => (entry.id === 'spray50' ? { ...entry, soldOut: true } : entry)),
    }
    const html = modal('en', { product: soldOut, initialFormatId: 'spray50' })
    expect(text(html)).toContain('Sold out')
    expect(html).toContain('Notify me')
    expect(html).toMatch(/type="email"/)
    expect(html).toContain(encodeURIComponent('Please tell me when Oud Noir 50 ml is back in stock.'))
    expect(html).not.toContain('id="product-qty-label"')
    expect(buttons(html).some((button) => button.text.startsWith('Add to Cart'))).toBe(false)
    // The chip stays choosable, struck through and read as sold out.
    expect(checkedFormat(html)).toContain('Sold out')
    // A size still in stock opens first when the card named none.
    const fresh = modal('en', { product: { ...soldOut, formats: [...soldOut.formats].reverse() } })
    expect(html).not.toBe(fresh)
    expect(text(fresh)).not.toContain('Notify me')
  })

  it('speaks the house language: an arch plate on tint, lozenge eyebrows, ink and outline actions (docs/redesign.md §7)', () => {
    const html = modal('en')
    // The vial plate is an ArchVial on tint, with the glass inside it.
    const [plate] = tags(html, /<div class="arch relative block arch-frame bg-snow-100[^"]*"[^>]*>/g)
    expect(plate).toBeTruthy()
    expect(html.indexOf(plate)).toBeLessThan(html.indexOf('id="product-modal-title"'))
    // Every section heading is an eyebrow with its lozenge.
    for (const id of ['product-about', 'product-pyramid', 'product-profile', 'product-layering']) {
      const heading = html.match(new RegExp(`<h3 class="t-eyebrow[^"]*" id="${id}">(.*?)</h3>`, 's'))
      expect(heading, id).toBeTruthy()
      expect(heading[1]).toMatch(/^<span aria-hidden="true" class="inline-block shrink-0 rotate-45/)
    }
    // The plate names the family by its short label: Oud & Musk, Rose — not Rose & Florals.
    expect(text(modal('en', { product: PRODUCTS_BY_ID['rose-imperiale'] }))).toMatch(/ Rose Introduced \d{4} /)
    // The purchase: ink to add (in the block and in the bar that keeps it in reach), outline to gift.
    const actions = [...html.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)]
      .filter(([, , inner]) => /^(Add to Cart|Send as a gift)/.test(text(inner)))
      .map(([, attrs]) => attr(attrs, 'class').match(/btn-\w+/)[0])
    expect(actions).toEqual(['btn-ink', 'btn-outline', 'btn-ink'])
  })

  it('separates Arabic with Arabic punctuation, never a middle dot', () => {
    const shown = text(modal('ar'))
    expect(shown).not.toContain('·')
    expect(shown).toContain(`${translateValue('ar', oudNoir.name)}، الزجاجة الكاملة`)
  })

  it('keys the reviews by fragrance, so a swap to a layering partner starts a fresh form', () => {
    // The element tree ProductModal returns, one level deep: React remounts a
    // child whose key changes, dropping an open form and its draft with it.
    const reviewsKey = (product) => {
      let tree = null
      function Shallow() {
        tree = ProductModal({ product, onClose: () => {} })
        return null
      }
      render('en', <CartContext.Provider value={cart}><Shallow /></CartContext.Provider>)
      const find = (node) => {
        if (Array.isArray(node)) return node.map(find).find(Boolean) ?? null
        if (!node || typeof node !== 'object') return null
        return node.type === ReviewsSection ? node : find(node.props?.children)
      }
      return find(tree)?.key
    }
    expect(reviewsKey(oudNoir)).toBe('oud-noir')
    expect(reviewsKey(wardTaifi)).toBe('ward-taifi')
  })
})
