import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CartContext } from '../../context/cart-context'
import { NOTES } from '../../data/notes'
import { PRODUCTS } from '../../data/products'
import { FAMILIES } from '../../data/taxonomy'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { DEFAULT_FILTERS, NOTE_VARIETIES, filterProducts, hasNote } from '../../lib/catalogue'
import { formatNumber } from '../../lib/format'
import { parseShop, shopHref } from '../../lib/shop-url'
import { RouterContext } from '../../router/router-context'
import {
  FAMILY_COUNTS,
  NOTE_CHIPS,
  SEARCH_LIMIT,
  SHOP_LINKS,
  STOCKED_FAMILIES,
  TOTAL,
  oilShare,
  searchCatalogue,
} from './counts'
import { dismissOnEscape, isOutside, isPlainClick, modalIsOpen } from './disclosure'
import Header from './Header'
import MobileMenu from './MobileMenu'
import PerfumesPanel from './PerfumesPanel'

const noop = () => {}

function render(node, { lang = 'en', path = '/', search = '', count = 0 } = {}) {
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
  const router = { path, search, hash: '', key: 0, navigate: noop, replaceSearch: noop }
  const cart = { totals: { count }, openCart: noop, lastAddedAt: null }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>
        <CartContext.Provider value={cart}>{node}</CartContext.Provider>
      </RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

/** The opening tag of the element that follows the language switch, among its siblings. */
function afterSwitch(html, from = 0) {
  const at = html.indexOf('data-header="language"', from)
  expect(at).toBeGreaterThan(-1)
  const close = html.indexOf('</button>', at)
  return { tag: html.slice(close + '</button>'.length).match(/^<[a-z]+[^>]*>/)?.[0] ?? '', at }
}

describe('Escape on the Perfumes panel', () => {
  const opener = () => ({ focus: vi.fn() })

  it('closes the open panel and returns focus to its button', () => {
    const close = vi.fn()
    const button = opener()
    expect(dismissOnEscape({ key: 'Escape' }, { open: true, close, opener: button })).toBe(true)
    expect(close).toHaveBeenCalledTimes(1)
    expect(button.focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('leaves the key alone when shut, used, composing, another key, or under a dialog', () => {
    const cases = [
      [{ key: 'Escape' }, { open: false }],
      [{ key: 'Enter' }, { open: true }],
      [{ key: 'Escape', defaultPrevented: true }, { open: true }],
      [{ key: 'Escape', isComposing: true }, { open: true }],
      [{ key: 'Escape' }, { open: true, blocked: true }],
    ]
    for (const [event, state] of cases) {
      const close = vi.fn()
      const button = opener()
      expect(dismissOnEscape(event, { close, opener: button, ...state })).toBe(false)
      expect(close).not.toHaveBeenCalled()
      expect(button.focus).not.toHaveBeenCalled()
    }
  })

  it('only counts dialogs that are open (not inert) as taking Escape', () => {
    const dialog = (inert) => ({ closest: (selector) => (selector === '[inert]' && inert ? {} : null) })
    expect(modalIsOpen({ querySelectorAll: () => [dialog(true), dialog(true)] })).toBe(false)
    expect(modalIsOpen({ querySelectorAll: () => [dialog(true), dialog(false)] })).toBe(true)
    expect(modalIsOpen(null)).toBe(false)
  })

  it('reads a click outside the panel and its button, and plain clicks only', () => {
    const inside = {}
    const root = { contains: (node) => node === inside }
    expect(isOutside(inside, [root])).toBe(false)
    expect(isOutside({}, [root, null])).toBe(true)
    expect(isOutside(null, [root])).toBe(false)
    expect(isPlainClick({ button: 0 })).toBe(true)
    expect(isPlainClick({ button: 0, metaKey: true })).toBe(false)
    expect(isPlainClick({ button: 1 })).toBe(false)
  })
})

describe('the language switch sits directly before Contact', () => {
  for (const lang of ['en', 'ar']) {
    it(`in the desktop bar (${lang})`, () => {
      const html = render(<Header onOpenProduct={noop} />, { lang })
      const { tag } = afterSwitch(html)
      expect(tag).toMatch(/^<a href="\/contact"/)
      // Exactly one switch in the bar; the phone menu has its own.
      expect(html.match(/data-header="language"/g)).toHaveLength(2)
    })

    it(`in the phone menu (${lang})`, () => {
      const html = render(<MobileMenu id="menu" open onClose={noop} />, { lang })
      const { tag } = afterSwitch(html)
      expect(tag).toMatch(/^<a href="\/contact"/)
    })

    it(`names the other language in its own script (${lang})`, () => {
      const html = render(<Header onOpenProduct={noop} />, { lang })
      const button = html.match(/<button[^>]*data-header="language"[^>]*>([^<]*)</)
      expect(button[0]).toContain(`lang="${lang === 'en' ? 'ar' : 'en'}"`)
      expect(button[1]).toBe(lang === 'en' ? 'العربية' : 'English')
    })
  }
})

describe('the header markup', () => {
  it('ties the Perfumes button to its panel and leaves the panel shut and inert', () => {
    const html = render(<Header onOpenProduct={noop} />)
    const button = html.match(/<button[^>]*aria-expanded="false"[^>]*aria-controls="([^"]+)"[^>]*>Perfumes/)
    expect(button).not.toBeNull()
    expect(html).toMatch(new RegExp(`<div id="${button[1]}" inert="" aria-hidden="true"`))
  })

  it('links every catalogue entry to its /shop address', () => {
    const html = render(<Header onOpenProduct={noop} />)
    expect(html).toContain('href="/shop?format=oil"')
    expect(html).toContain('href="/shop?gift=1"')
    expect(html).toContain('href="/scent-finder"')
    expect(html).toContain('href="/shop?format=sample"')
    expect(html).toContain('href="/shop?sort=newest"')
    for (const family of FAMILIES) expect(html).toContain(`href="/shop?family=${family.id}"`)
  })

  it('says the bag count in words and shows it in the active script', () => {
    const en = render(<Header onOpenProduct={noop} />, { count: 3 })
    expect(en).toContain('aria-label="Cart, 3 pieces"')
    const ar = render(<Header onOpenProduct={noop} />, { lang: 'ar', count: 2 })
    expect(ar).toContain('aria-label="السلة، قطعتان"')
    expect(ar).toMatch(/aria-hidden="true"[^>]*>٢<\/span>/)
    expect(render(<Header onOpenProduct={noop} />)).toContain('aria-label="Cart, 0 pieces"')
  })

  it('marks the view on show as the current page', () => {
    const html = render(<Header onOpenProduct={noop} />, { path: '/shop', search: '?format=oil' })
    expect(html).toMatch(/<a href="\/shop\?format=oil" aria-current="page"/)
    const panel = render(<PerfumesPanel id="p" open current={parseShop('?family=amber')} />)
    expect(panel).toMatch(/<a href="\/shop\?family=amber" aria-current="page"/)
    expect(panel.match(/aria-current="page"/g)).toHaveLength(1)
  })

  // Monochrome: the view on show keeps a rule under its label, as the bar's
  // current label keeps its underline; it is never greyed, which would read
  // as unavailable.
  it('marks the current view and the pointer with a rule, never by dimming', () => {
    const panel = render(<PerfumesPanel id="p" open current={parseShop('?family=amber')} />)
    const menu = render(<MobileMenu id="m" open onClose={noop} isCurrent={(to) => to === '/shop?family=amber'} />)
    for (const html of [panel, menu]) {
      expect(html).not.toMatch(/aria-\[current=page\]:text-snow-600/)
      expect(html).not.toMatch(/<a [^>]*hover:text-snow-600/)
      const [current] = html.match(/<a href="\/shop\?family=amber" aria-current="page"[^>]*>[\s\S]*?<\/a>/)
      expect(current).toMatch(/group-aria-\[current=page\]:decoration-current/)
      expect(current).toMatch(/group-hover:decoration-current/)
    }
  })
})

describe('header counts', () => {
  it('counts every fragrance, and every family as /shop will', () => {
    expect(TOTAL).toBe(PRODUCTS.length)
    const sum = Object.values(FAMILY_COUNTS).reduce((a, b) => a + b, 0)
    expect(sum).toBe(TOTAL)
    for (const family of FAMILIES) {
      const shown = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, families: [family.id] }).length
      expect(FAMILY_COUNTS[family.id]).toBe(shown)
      expect(FAMILY_COUNTS[family.id]).toBe(PRODUCTS.filter((p) => p.family === family.id).length)
    }
    expect(STOCKED_FAMILIES.every((family) => FAMILY_COUNTS[family.id] > 0)).toBe(true)
  })

  it('prints the counts in the panel in the active script', () => {
    const ar = render(<PerfumesPanel id="p" open />, { lang: 'ar' })
    expect(ar).toContain(`>${formatNumber(TOTAL, 'ar')}</span>`)
    expect(ar).not.toMatch(/>\d+<\/span>/)
    expect(ar).toContain('٢٠–٣٠٪')
  })

  it('suggests the notes most fragrances carry, never a variety twice', () => {
    const varieties = new Set(Object.values(NOTE_VARIETIES).flat())
    const carried = (note) => PRODUCTS.filter((product) => hasNote(product, note.id)).length
    expect(NOTE_CHIPS.length).toBeGreaterThan(3)
    for (const note of NOTE_CHIPS) {
      expect(NOTES[note.id]).toBe(note)
      expect(varieties.has(note.id)).toBe(false)
      expect(carried(note)).toBeGreaterThanOrEqual(2)
    }
    const counts = NOTE_CHIPS.map(carried)
    expect([...counts].sort((a, b) => b - a)).toEqual(counts)
  })

  it('writes oil shares in either script', () => {
    expect(oilShare('extrait', 'en')).toBe('20–30%')
    expect(oilShare('extrait', 'ar')).toBe('٢٠–٣٠٪')
    expect(oilShare('attar', 'en')).toBe('100%')
    expect(oilShare('nope', 'en')).toBe('')
  })

  it('searches as /shop?q= does: the same total, six at most, named matches first', () => {
    const { results, total } = searchCatalogue('rose')
    const shop = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, query: 'rose' })
    expect(total).toBe(shop.length)
    expect(results.length).toBe(Math.min(SEARCH_LIMIT, total))
    expect(results[0].name.en).toMatch(/rose/i)
    expect(searchCatalogue('  ').total).toBe(0)
    expect(searchCatalogue('zzzz')).toEqual({ results: [], total: 0 })
    expect(searchCatalogue('عود').total).toBeGreaterThan(0)
  })

  it('puts a fragrance named by an Arabic query first, its article or clitics notwithstanding', () => {
    const ids = (query) => searchCatalogue(query, TOTAL).results.map((product) => product.id)
    // ليلة الياسمين, المسك الأبيض: the name carries the article the query lacks.
    expect(ids('ياسمين')[0]).toBe('nuit-de-jasmin')
    expect(ids('مسك')[0]).toBe('musc-blanc')
    // ...or the query carries a clitic the name lacks.
    expect(ids('والياسمين')[0]).toBe('nuit-de-jasmin')
    // الوردة الإمبراطورية is named by "ورد"; Oud Noir only carries rose.
    expect(ids('ورد').indexOf('rose-imperiale')).toBeLessThan(ids('ورد').indexOf('oud-noir'))
    expect(ids('ورد').slice(0, 2).sort()).toEqual(['rose-imperiale', 'ward-taifi'])
    // دهن العود ranks with Oud Noir, as "oud" ranks them in English.
    expect(ids('عود').slice(0, 2)).toEqual(ids('oud').slice(0, 2))
    // Ranking only reorders: every total is still the one /shop?q= lists.
    for (const query of ['ياسمين', 'مسك', 'والياسمين', 'ورد', 'عود']) {
      expect(searchCatalogue(query).total, query).toBe(filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, query }).length)
    }
  })

  it('builds the header ways into /shop', () => {
    expect(shopHref(SHOP_LINKS.all)).toBe('/shop')
    expect(shopHref(SHOP_LINKS.new)).toBe('/shop?sort=newest')
    expect(shopHref(SHOP_LINKS.oils)).toBe('/shop?format=oil')
    expect(shopHref(SHOP_LINKS.samples)).toBe('/shop?format=sample')
    expect(shopHref(SHOP_LINKS.gifting)).toBe('/shop?gift=1')
  })
})
