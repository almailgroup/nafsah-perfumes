import { describe, expect, it } from 'vitest'
import { ORIGIN, canonical, seoPages } from './seo'
import { render } from '../entry-server'
import { PRODUCTS } from '../data/products'
import { COLLECTIONS, ROUTE_TABLE, productPath } from '../router/routes'

const pages = seoPages()
const byPath = Object.fromEntries(pages.map((page) => [page.path, page]))

describe('seoPages', () => {
  it('covers every route, collection and product on sale', () => {
    const paths = pages.map((page) => page.path)
    for (const route of ROUTE_TABLE) expect(paths).toContain(route.path)
    for (const collection of COLLECTIONS) expect(paths).toContain(collection.path)
    for (const product of PRODUCTS) expect(paths).toContain(productPath(product.id))
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('gives each page its own title, description and canonical address', () => {
    for (const key of ['title', 'description', 'canonical']) {
      const values = pages.map((page) => page[key])
      expect(values.every(Boolean), key).toBe(true)
      expect(new Set(values).size, key).toBe(values.length)
    }
    for (const page of pages) {
      expect(page.title.length, page.path).toBeLessThanOrEqual(70)
      expect(page.description.length, page.path).toBeLessThanOrEqual(220)
      expect(page.canonical.startsWith(`${ORIGIN}/`)).toBe(true)
    }
  })

  it('writes canonical addresses as GitHub Pages serves them: the root, or a directory', () => {
    expect(canonical('/')).toBe('https://www.nafsah.com/')
    expect(canonical('/collections/womens')).toBe('https://www.nafsah.com/collections/womens/')
  })

  it('describes each product with its price in dinar and its schema.org offer', () => {
    for (const product of PRODUCTS) {
      const page = byPath[productPath(product.id)]
      const schema = page.jsonLd.find((entry) => entry['@type'] === 'Product')
      expect(schema.name).toBe(product.name.en)
      expect(schema.offers.priceCurrency).toBe('KWD')
      expect(schema.offers.price).toBe((product.formats[0].priceFils / 1000).toFixed(3))
      expect(schema.offers.url).toBe(page.canonical)
      expect(['female', 'male', 'unisex', undefined]).toContain(schema.audience?.suggestedGender)
      expect(page.description).toContain(product.name.en)
    }
  })

  it('lists each collection’s products, and puts the FAQ and the shop’s identity where they belong', () => {
    const womens = byPath['/collections/womens'].jsonLd.find((entry) => entry['@type'] === 'CollectionPage')
    const listed = womens.mainEntity.itemListElement.map((item) => item.url)
    for (const product of PRODUCTS.filter((entry) => entry.gender === 'women')) {
      expect(listed).toContain(canonical(productPath(product.id)))
    }
    expect(byPath['/faq'].jsonLd.some((entry) => entry['@type'] === 'FAQPage')).toBe(true)
    expect(byPath['/'].jsonLd.map((entry) => entry['@type'])).toEqual(['Organization', 'WebSite'])
    expect(JSON.parse(JSON.stringify(pages))).toEqual(pages)
  })
})

describe('the build-time render', () => {
  it('writes a page’s words into its HTML, in English', () => {
    const home = render('/')
    expect(home).toContain('Discover the World of NAFSAH')
    expect(home).toContain('href="/collections/shop-all"')
    const product = render(productPath('oud-noir'))
    expect(product).toContain('Oud Noir')
    expect(product).toContain('role="dialog"')
    expect(render('/faq')).toContain('Which payment methods do you accept?')
    // A collection page is rendered on its own filters: Women's lists no men's perfume.
    const womens = render('/collections/womens')
    for (const product of PRODUCTS.filter((entry) => entry.gender === 'men')) expect(womens).not.toContain(`>${product.name.en}<`)
    expect(womens).toContain('aria-pressed="true"')
  })
})
