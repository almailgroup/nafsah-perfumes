import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CORE, STRINGS } from '../i18n/strings'
import { focusQuietly, scrollBehavior } from './focus'
import {
  ACCOUNT,
  COLLECTIONS,
  HOME,
  LEGACY_HASHES,
  ROUTES,
  ROUTE_TABLE,
  SCENT_FINDER,
  SHOP,
  TITLE_KEY,
  TRACK_ORDER,
  collectionAt,
  collectionPath,
  isShopPath,
  normalise,
  parseLocation,
} from './routes'
import * as context from './router-context'

const root = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url))

describe('route table', () => {
  it('claims every page once, the finder included', () => {
    expect(new Set(ROUTES).size).toBe(ROUTES.length)
    expect(ROUTES).toContain(SCENT_FINDER)
    expect(ROUTES[0]).toBe(HOME)
    expect(new Set(ROUTE_TABLE.map((route) => route.input)).size).toBe(ROUTE_TABLE.length)
  })

  it('has an HTML entry with its own title, description and pre-paint script for every route', () => {
    for (const route of ROUTE_TABLE) {
      expect(existsSync(root(route.entry)), route.entry).toBe(true)
      const html = readFileSync(root(route.entry), 'utf8')
      expect(html, route.entry).toMatch(/<title>[^<]+<\/title>/)
      expect(html, route.entry).toMatch(/<meta\s[^>]*name="description"/)
      expect(html, route.entry).toContain("localStorage.getItem('nafsah.lang.v1')")
      // The pre-paint script follows the charset so the charset stays first.
      expect(html.indexOf('<meta charset')).toBeLessThan(html.indexOf('<script>'))
    }
  })

  it('serves All perfumes at /shop under its own title', () => {
    expect(ROUTES).toContain(SHOP)
    expect(TITLE_KEY[SHOP]).toBe('titleShop')
    expect(readFileSync(root('shop/index.html'), 'utf8')).toContain('<title>All Perfumes — Nafsah</title>')
  })

  it('serves My account at /account and Track your order at /track-order, each from its own entry', () => {
    expect(ACCOUNT).toBe('/account')
    expect(TRACK_ORDER).toBe('/track-order')
    expect(ROUTE_TABLE).toContainEqual({ path: ACCOUNT, entry: 'account/index.html', input: 'account', titleKey: 'titleAccount' })
    expect(ROUTE_TABLE).toContainEqual({
      path: TRACK_ORDER,
      entry: 'track-order/index.html',
      input: 'trackOrder',
      titleKey: 'titleTrackOrder',
    })
    expect(readFileSync(root('account/index.html'), 'utf8')).toContain('<title>My Account — Nafsah</title>')
    expect(readFileSync(root('track-order/index.html'), 'utf8')).toContain('<title>Track Your Order — Nafsah</title>')
    expect(STRINGS.en.titleAccount).toBe('My Account — Nafsah')
    expect(STRINGS.en.titleTrackOrder).toBe('Track Your Order — Nafsah')
    // Components import every route from the router context.
    expect(context.ACCOUNT).toBe(ACCOUNT)
    expect(context.TRACK_ORDER).toBe(TRACK_ORDER)
  })

  it('sends every legacy hash to a page the site claims', () => {
    for (const [hash, to] of Object.entries(LEGACY_HASHES)) {
      expect(ROUTES, hash).toContain(parseLocation(to).path)
      expect(parseLocation(to).hash, hash).toBe('')
    }
    expect(LEGACY_HASHES['#collection']).toBe(SHOP)
  })

  it('gives every route a title in both languages', () => {
    for (const [path, key] of Object.entries(TITLE_KEY)) {
      expect(STRINGS.en[key], `${path} en`).toBeTruthy()
      expect(STRINGS.ar[key], `${path} ar`).toBeTruthy()
    }
    // The finder's title is the finder's own string, not a core one.
    expect(Object.hasOwn(CORE.en, TITLE_KEY[SCENT_FINDER])).toBe(false)
  })
})

describe('parseLocation', () => {
  it('splits route, query and hash, normalising a trailing slash', () => {
    expect(parseLocation('/scent-finder/?occasion=office#top')).toMatchObject({
      path: '/scent-finder',
      search: '?occasion=office',
      hash: '#top',
    })
    expect(parseLocation('/faq#gifting')).toMatchObject({ path: '/faq', search: '', hash: '#gifting' })
    expect(parseLocation('/')).toMatchObject({ path: '/', search: '', hash: '' })
    expect(normalise('/contact///')).toBe('/contact')
    expect(normalise('')).toBe('/')
  })

  it('resolves relative addresses against the current one and reports other origins', () => {
    expect(parseLocation('?vibe=floral', 'https://nafsah.com/scent-finder')).toMatchObject({
      path: '/scent-finder',
      search: '?vibe=floral',
    })
    expect(parseLocation('https://example.com/x', 'https://nafsah.com/').origin).toBe('https://example.com')
  })
})

/**
 * A stand-in element (no DOM in this run): its attributes, its blur
 * listeners and the document's active element, which focus() and blur()
 * move as a browser would. During a blur that moves focus on, the browser
 * no longer counts the element active; when the window loses focus, it does.
 */
function fakeElement(attributes = {}) {
  const attrs = new Map(Object.entries(attributes))
  const listeners = new Set()
  const ownerDocument = { activeElement: null }
  const element = {
    ownerDocument,
    focusCalls: [],
    listeners,
    hasAttribute: (name) => attrs.has(name),
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => attrs.set(name, String(value)),
    removeAttribute: (name) => attrs.delete(name),
    addEventListener: (type, listener) => type === 'blur' && listeners.add(listener),
    removeEventListener: (type, listener) => type === 'blur' && listeners.delete(listener),
    focus: (options) => {
      element.focusCalls.push(options)
      ownerDocument.activeElement = element
    },
    blur: ({ windowOnly = false } = {}) => {
      if (!windowOnly) ownerDocument.activeElement = null
      for (const listener of [...listeners]) listener()
    },
  }
  return element
}

describe('focusQuietly', () => {
  it('focuses without scrolling, and makes a region focusable only while it holds focus', () => {
    const main = fakeElement()
    focusQuietly(main)
    expect(main.focusCalls).toEqual([{ preventScroll: true }])
    expect(main.getAttribute('tabindex')).toBe('-1')
    // Focus moves on (a click on a filter, Tab): <main> is plain ground again,
    // so a press on a label inside it no longer pulls focus onto it.
    main.blur()
    expect(main.hasAttribute('tabindex')).toBe(false)
    expect(main.listeners.size).toBe(0)
  })

  it('keeps it focusable while only the window has lost focus', () => {
    const main = fakeElement()
    focusQuietly(main)
    main.blur({ windowOnly: true })
    expect(main.getAttribute('tabindex')).toBe('-1')
    main.blur()
    expect(main.hasAttribute('tabindex')).toBe(false)
  })

  it('leaves a tabindex the element already had, and never stacks listeners', () => {
    const heading = fakeElement({ tabindex: '-1' })
    focusQuietly(heading)
    heading.blur()
    expect(heading.getAttribute('tabindex')).toBe('-1')
    expect(heading.listeners.size).toBe(0)
    const section = fakeElement()
    focusQuietly(section)
    focusQuietly(section)
    expect(section.listeners.size).toBe(1)
  })
})

describe('scrollBehavior', () => {
  afterEach(() => vi.unstubAllGlobals())
  const prefers = (reduce) =>
    vi.stubGlobal('window', { matchMedia: (query) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }) })

  it('glides, unless the shopper asks for less motion', () => {
    prefers(false)
    expect(scrollBehavior()).toBe('smooth')
    prefers(true)
    expect(scrollBehavior()).toBe('auto')
    vi.stubGlobal('window', {})
    expect(scrollBehavior()).toBe('smooth')
  })
})

describe('collection pages', () => {
  it('gives each menu collection its own address, title and shop filters', () => {
    expect(COLLECTIONS.map((collection) => collection.slug)).toEqual([
      'shop-all', 'all-perfumes', 'all-over-spray', 'home-spray', 'bundles-gifts', 'deals',
      'womens', 'mens', 'unisex', 'new-arrivals', 'best-sellers',
    ])
    for (const collection of COLLECTIONS) {
      expect(collection.path).toBe(collectionPath(collection.slug))
      expect(ROUTES).toContain(collection.path)
      expect(TITLE_KEY[collection.path]).toBe(collection.titleKey)
      expect(collectionAt(collection.path)).toBe(collection)
      expect(isShopPath(collection.path)).toBe(true)
    }
    expect(collectionAt('/collections/womens').filters).toEqual({ genders: ['women'] })
    expect(collectionAt('/collections/deals').filters).toEqual({ collection: 'deals' })
    expect(isShopPath(SHOP)).toBe(true)
    expect(isShopPath('/collections/nothing')).toBe(false)
    expect(collectionAt(SHOP)).toBeNull()
  })
})
