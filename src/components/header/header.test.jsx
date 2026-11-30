import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CartContext } from '../../context/cart-context'
import { NOTES } from '../../data/notes'
import { PRODUCTS } from '../../data/products'
import { FAMILIES } from '../../data/taxonomy'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { DEFAULT_FILTERS, NOTE_VARIETIES, filterProducts, hasNote } from '../../lib/catalogue'
import { shopHref } from '../../lib/shop-url'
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
  GENDER_COUNTS,
  MENU_ITEMS,
  WEARERS,
} from './counts'
import { dismissOnEscape, isOutside, isPlainClick, modalIsOpen } from './disclosure'
import Header from './Header'
import MobileMenu from './MobileMenu'
import { LANGUAGES } from '../../i18n/languages'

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

describe('the header bar', () => {
  for (const lang of ['en', 'ar']) {
    it(`carries the menu, the wordmark, the language selector, account, search and the bag (${lang})`, () => {
      const html = render(<Header onOpenProduct={noop} />, { lang })
      expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>.*?<\/button>/)
      expect(html).toContain(`aria-label="${translate(lang, 'openMenu')}"`)
      // The wordmark: NAFSAH in bronze over the house's three words, linking home.
      expect(html).toMatch(/<a href="\/"[^>]*>.*?text-bronze[^>]*>NAFSAH<\/span>.*?<\/a>/)
      expect(html).toContain(translate(lang, 'nav.tagline'))
      expect(html).toContain('data-header="language"')
      // The profile: a button opening a panel with the account and order tracking.
      expect(html).toMatch(new RegExp(`<button[^>]*aria-expanded="false"[^>]*aria-label="${translate(lang, 'nav.account')}"[^>]*data-header="profile"`))
      // Order tracking sits straight after the wishlist heart, from sm.
      const heart = html.indexOf('href="/wishlist"')
      const track = html.indexOf('data-header="track"')
      expect(heart).toBeGreaterThan(-1)
      expect(track).toBeGreaterThan(heart)
      // Nothing between them but the track link's own opening tag.
      expect(html.slice(heart, track).match(/<a\b|<button\b/g)).toHaveLength(1)
      expect(html).toContain(`aria-label="${translate(lang, 'nav.trackOrder')}"`)
      expect(html).toContain('href="/account#signin"')
      expect(html).toContain('href="/account#create"')
      expect(html).toContain('href="/track-order"')
      expect(html).toContain(`aria-label="${translate(lang, 'search')}"`)
      expect(html).toMatch(/aria-label="(Cart|السلة)/)
    })
  }

  it('names the other language, in its own script, on the switch', () => {
    const en = render(<Header onOpenProduct={noop} />)
    expect(en).toMatch(/<button[^>]*data-header="language"[^>]*lang="ar"[^>]*>[\s\S]*?العربية/)
    const ar = render(<Header onOpenProduct={noop} />, { lang: 'ar' })
    expect(ar).toMatch(/<button[^>]*data-header="language"[^>]*lang="en"[^>]*>[\s\S]*?English/)
    expect(LANGUAGES).toHaveLength(2)
  })

  it('says the bag count in words and shows it in the active script', () => {
    const en = render(<Header onOpenProduct={noop} />, { count: 3 })
    expect(en).toContain('aria-label="Cart, 3 pieces"')
    const ar = render(<Header onOpenProduct={noop} />, { lang: 'ar', count: 2 })
    expect(ar).toContain('aria-label="السلة، قطعتان"')
    expect(ar).toMatch(/aria-hidden="true"[^>]*>٢<\/span>/)
  })
})

describe('the site menu', () => {
  it('offers the ten ways in, in order, each to its collection or page', () => {
    expect(MENU_ITEMS.map((item) => item.key)).toEqual([
      'shopAll', 'perfumes', 'allOverSpray', 'homeSpray', 'bundles', 'deals', 'women', 'men', 'unisex', 'contact',
    ])
    expect(MENU_ITEMS.map((item) => item.to)).toEqual([
      '/collections/shop-all',
      '/collections/all-perfumes',
      '/collections/all-over-spray',
      '/collections/home-spray',
      '/collections/bundles-gifts',
      '/collections/deals',
      '/collections/womens',
      '/collections/mens',
      '/collections/unisex',
      '/contact',
    ])
    const html = render(<MobileMenu id="menu" open onClose={noop} />)
    let at = 0
    for (const item of MENU_ITEMS) {
      const next = html.indexOf(`href="${item.to.replace(/&/g, '&amp;')}"`, at)
      expect(next).toBeGreaterThan(at - 1)
      at = next
    }
    // The account and order tracking live in the header's profile panel, not the site menu.
    expect(html).not.toContain('href="/account')
    expect(html).not.toContain('href="/track-order"')
  })

  it('marks the page on show with a rule, never by dimming', () => {
    const html = render(<MobileMenu id="m" open onClose={noop} isCurrent={(to) => to === '/collections/deals'} />)
    const [current] = html.match(/<a href="\/collections\/deals" aria-current="page"[^>]*>[\s\S]*?<\/a>/)
    expect(current).toMatch(/group-aria-\[current=page\]:decoration-current/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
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

  it('counts the wearers the menu and /shop browse by', () => {
    expect(WEARERS).toEqual(['men', 'women', 'unisex'])
    for (const id of WEARERS) expect(GENDER_COUNTS[id]).toBe(PRODUCTS.filter((p) => p.gender === id).length)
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
    // Two names carry musk; the body spray's does too.
    expect(['musc-blanc', 'musk-cloud-all-over']).toContain(ids('مسك')[0])
    expect(ids('مسك').slice(0, 2)).toContain('musc-blanc')
    // ...or the query carries a clitic the name lacks.
    expect(ids('والياسمين')[0]).toBe('nuit-de-jasmin')
    // الوردة الإمبراطورية is named by "ورد"; Oud Noir only carries rose.
    expect(ids('ورد').indexOf('rose-imperiale')).toBeLessThan(ids('ورد').indexOf('oud-noir'))
    expect(ids('ورد').slice(0, 3).sort()).toEqual(['rose-imperiale', 'rose-veil-all-over', 'ward-taifi'])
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
