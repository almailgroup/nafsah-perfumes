import { WHATSAPP_DISPLAY, whatsappHref } from '../../data/contact'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Footer, { Column } from './Footer'
import { COLUMNS, EMAIL, PAYMENTS, PHONE } from './links'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { parseShop } from '../../lib/shop-url'
import { RouterContext } from '../../router/router-context'
import { contrast, mix } from '../../lib/palette'
import config from '../../../tailwind.config.js'

const noop = () => {}

function render(node, lang = 'en') {
  const locale = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, n, vars) => translateCount(lang, key, n, vars),
    tr: (value) => translateValue(lang, value),
    switching: false,
    toggle: noop,
  }
  const router = { path: '/', search: '', hash: '', key: 0, navigate: noop, replaceSearch: noop }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>{node}</RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
// Visible text only: tags dropped.
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const tags = (html, pattern) => [...html.matchAll(pattern)].map(([tag]) => tag)
const attr = (tag, name) => {
  const value = tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
  return value == null ? undefined : decode(value)
}
// Every in-site link the footer renders, as [href, text].
const links = (html) =>
  [...html.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, attrs, inner]) => [attr(attrs, 'href'), text(inner)])

describe('Footer', () => {
  const en = render(<Footer />)
  const ar = render(<Footer />, 'ar')

  it('is the contentinfo landmark on black, with no decorative weave band', () => {
    expect(en.startsWith('<footer class="on-dark relative bg-ink-950')).toBe(true)
    expect(en).not.toContain('class="sadu')
  })

  it('reads the wordmark once and keeps the full-width sign-off decorative', () => {
    // The name in light bronze on black, over the house's three words in either language.
    expect(en.match(/text-bronze-light[^>]*>NAFSAH</g)).toHaveLength(1)
    expect(text(en)).toContain('Luxury • Elegant • Premium')
    expect(text(ar)).toContain('فخامة، أناقة، تميّز')
    const [signOff] = tags(en, /<svg[^>]*viewBox="0 0 2000 300"[^>]*>/g)
    expect(attr(signOff, 'aria-hidden')).toBe('true')
    expect(attr(signOff, 'focusable')).toBe('false')
  })

  it('heads the private list and the three columns as h2s', () => {
    const headings = [...en.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/gs)].map(([, inner]) => text(inner))
    expect(headings).toEqual(['First access to every new composition', 'Shop', 'The House', 'Client Care'])
  })

  it('links every column somewhere real, in the order of docs/redesign.md §6', () => {
    const hrefs = links(en).map(([href]) => href)
    expect(hrefs).toEqual([
      `mailto:${EMAIL}`,
      `tel:${PHONE.replace(/\s/g, '')}`,
      whatsappHref(translate('en', 'trust.whatsapp.general')),
      '/collections/shop-all',
      '/collections/all-perfumes',
      '/collections/new-arrivals',
      '/collections/deals',
      '/collections/bundles-gifts',
      // The test catalogue sells every size, so the oils and samples show.
      '/shop?format=oil',
      '/shop?format=sample',
      '/scent-finder',
      '/#house',
      '/contact',
      '/shipping',
      '/faq',
      '/track-order',
      '/contact?subject=consultation',
      '/contact?subject=international',
      '/privacy',
      '/terms',
    ])
    expect(links(en).slice(3, 18).map(([, label]) => label)).toEqual([
      'Shop All',
      'All Perfumes',
      'New arrivals',
      'Deals',
      'Bundles & Gifts',
      'Perfume oils',
      '2 ml samples',
      'Scent Finder',
      'Our story',
      'Contact',
      'Shipping & Returns',
      'FAQ',
      'Track an order',
      'Consultation',
      'GCC & international orders',
    ])
    // The /shop addresses are canonical: they read back as the view they name.
    expect(parseShop('?collection=deals').collection).toBe('deals')
    expect(parseShop('?category=perfume').category).toBe('perfume')
  })

  it('labels each column of links by its heading', () => {
    for (const nav of tags(en, /<nav[^>]*>/g)) {
      const id = attr(nav, 'aria-labelledby')
      expect(id).toBeTruthy()
      expect(en).toContain(`id="${id}"`)
    }
    expect(tags(en, /<nav[^>]*>/g)).toHaveLength(COLUMNS.length)
  })

  it('gives the email field a visible label, a single line and an empty status line', () => {
    const [input] = tags(en, /<input[^>]*>/g)
    expect(attr(input, 'type')).toBe('email')
    expect(attr(input, 'autoComplete')).toBe('email')
    expect(en).toContain(`for="${attr(input, 'id')}"`)
    expect(text(en)).toContain('Email address')
    expect(en).toMatch(/<p role="status"[^>]*><\/p>/)
    expect(text(en)).toContain('Join')
  })

  // 17px is body text, not large: its placeholder needs 4.5:1 on the footer's black.
  it('sets the email placeholder at AA contrast on ink-950', () => {
    const { snow, ink } = config.theme.colors
    const [input] = tags(en, /<input[^>]*>/g)
    const [, step, opacity] = attr(input, 'class').match(/(?:^|\s)placeholder:text-snow-(\d+)\/(\d+)(?:\s|$)/)
    expect(en).toMatch(/<footer[^>]*\bbg-ink-950\b/)
    const shown = mix(ink[950], snow[step], Number(opacity) / 100)
    expect(contrast(shown, ink[950])).toBeGreaterThanOrEqual(4.5)
  })

  it('names the boutique, its hours and how to reach it', () => {
    const shown = text(en)
    expect(shown).toContain('Kuwait boutique Arabian Gulf Street, Kuwait City Hours: Sun–Thu, 10:00–21:00 · Sat, 14:00–21:00')
    expect(shown).toContain(`Email: ${EMAIL}`)
    expect(shown).toContain(`Telephone: ${PHONE}`)
    expect(shown).toContain('Maison de parfum, founded 1974.')
  })

  it('lists the payment methods the checkout takes, brand names in their own script', () => {
    const shown = text(en)
    for (const method of PAYMENTS) expect(shown).toContain(method)
    expect(shown).toContain('Cash on delivery')
    expect(text(ar)).toContain('الدفع عند الاستلام')
    for (const chip of tags(ar, /<li lang="en"[^>]*>/g)) expect(attr(chip, 'dir')).toBe('ltr')
  })

  it('reads in Arabic with Arabic-Indic digits and Arabic separators', () => {
    const shown = text(ar)
    expect(shown).toContain('عيّنات ٢ مل')
    expect(shown).toContain('تأسست عام ١٩٧٤')
    expect(shown).toContain('الأحد–الخميس ١٠:٠٠–٢١:٠٠، السبت ١٤:٠٠–٢١:٠٠')
    expect(shown).not.toContain('·')
    // Latin digits only where they belong: the telephone and WhatsApp numbers.
    expect(shown.replace(PHONE, '').replace(WHATSAPP_DISPLAY, '')).not.toMatch(/[0-9]/)
    expect(shown).toContain(`واتساب ${WHATSAPP_DISPLAY}`)
  })
})

describe('Column', () => {
  const shop = COLUMNS[0]

  it('is a disclosure on a phone: a button in the heading controls the list', () => {
    const closed = render(<Column column={shop} wide={false} open={false} onToggle={noop} vial="2 ml" />)
    const [button] = tags(closed, /<button[^>]*>/g)
    expect(attr(button, 'aria-expanded')).toBe('false')
    const listId = attr(button, 'aria-controls')
    const [list] = tags(closed, /<ul[^>]*>/g)
    expect(attr(list, 'id')).toBe(listId)
    expect(list).toContain(' hidden=""')
    expect(closed).toMatch(/<h2[^>]*><button/)

    const open = render(<Column column={shop} wide={false} open onToggle={noop} vial="2 ml" />)
    expect(attr(tags(open, /<button[^>]*>/g)[0], 'aria-expanded')).toBe('true')
    expect(tags(open, /<ul[^>]*>/g)[0]).not.toContain(' hidden=""')
  })

  it('is a plain heading over an open list on wider screens', () => {
    const html = render(<Column column={shop} wide open={false} onToggle={noop} vial="2 ml" />)
    expect(html).not.toContain('<button')
    expect(tags(html, /<ul[^>]*>/g)[0]).not.toContain(' hidden=""')
    expect(links(html)).toHaveLength(shop.links.length)
  })
})
