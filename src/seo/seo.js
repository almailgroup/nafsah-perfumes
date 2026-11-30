/*
 * What each page tells search engines and link previews: its title,
 * description, canonical address, share image and structured data
 * (schema.org JSON-LD). Read at build time by src/entry-server.jsx and
 * scripts/prerender.mjs, which write it into every page's <head>.
 *
 * English, the language every page is first served in; descriptions carry a
 * short Arabic line too, as the site's own descriptions always have, so the
 * page answers a search in either language.
 */
import ROUTE_META from 'virtual:route-meta'
import { EMAIL, PHONE, whatsappHref } from '../data/contact'
import { FAQ } from '../data/help'
import { fillPolicy } from '../data/policy'
import { PRODUCTS, concentrationFor, hasDeal } from '../data/products'
import { RETURN_WINDOW_DAYS } from '../data/delivery'
import { CATEGORY_BY_ID, CONCENTRATION_BY_ID, GENDER_BY_ID } from '../data/taxonomy'
import { translate } from '../i18n/locale-context'
import { filterProducts, fromShop } from '../lib/catalogue'
import { sanitizeShop } from '../lib/shop-url'
import { COLLECTIONS, HOME, ROUTE_TABLE, collectionPath, productPath } from '../router/routes'

/** The address the site is served from: nafsah.com answers by redirecting here. */
export const ORIGIN = 'https://www.nafsah.com'

const BRAND = 'NAFSAH'
const SITE_NAME = 'Nafsah Perfumes'

/** The share picture: the desert night banner, 1600 × 900. */
export const SHARE_IMAGE = {
  url: `${ORIGIN}/images/banners/nafsah-desert-night.jpg`,
  width: 1600,
  height: 900,
  alt: 'NAFSAH perfume bottles on desert sand in Kuwait at night',
}

/**
 * A page's canonical address. GitHub Pages answers an inner page at its
 * directory, /faq/, and redirects /faq there, so the slash form is the one
 * served without a redirect.
 */
export const canonical = (path) => `${ORIGIN}${path === HOME ? '/' : `${path}/`}`

const en = (key, vars) => translate('en', key, vars)
const kwd = (fils) => (fils / 1000).toFixed(3)

/** Trim to a search snippet's length on a word, with an ellipsis. */
function snippet(text, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:—–-]$/, '')}…`
}

/** Each collection page: why someone would land on it, then in Arabic. */
const COLLECTION_COPY = {
  'shop-all': [
    'Shop every NAFSAH fragrance: perfumes, all over body sprays, home sprays and gift bundles in 50 ml. Same-day delivery across Kuwait.',
    'تسوّق جميع عطور نَفْسَة في الكويت.',
  ],
  'all-perfumes': [
    'NAFSAH perfumes for women, men and unisex: extraits de parfum, eaux de parfum and oud, in 50 ml sprays. Same-day delivery in Kuwait.',
    'جميع عطور نَفْسَة.',
  ],
  'all-over-spray': [
    'All over body sprays by NAFSAH: light fragrance mists for skin and hair, for women, men and unisex. Delivered across Kuwait.',
    'بخاخات الجسم من نَفْسَة.',
  ],
  'home-spray': [
    'NAFSAH home sprays: oud, jasmine and fresh room fragrances for the majlis and the home. Delivered across Kuwait.',
    'معطّرات المنزل من نَفْسَة.',
  ],
  'bundles-gifts': [
    'Perfume gift sets and bundles from NAFSAH: two fragrances chosen to be worn together, for less than apart. Gift wrapping and delivery in Kuwait.',
    'مجموعات وهدايا عطور نَفْسَة.',
  ],
  deals: [
    'Perfume offers from NAFSAH: lower prices on selected 50 ml sprays, while they last. Same-day delivery in Kuwait.',
    'عروض عطور نَفْسَة.',
  ],
  womens: [
    'Women’s perfumes by NAFSAH: rose, jasmine, neroli, musk and amber, as perfumes and all over sprays. Same-day delivery in Kuwait.',
    'عطور نسائية من نَفْسَة.',
  ],
  mens: [
    'Men’s perfumes by NAFSAH: vetiver, cedar, saffron and woods, as perfumes and all over sprays. Same-day delivery in Kuwait.',
    'عطور رجالية من نَفْسَة.',
  ],
  unisex: [
    'Unisex perfumes by NAFSAH: oud, musk, sandalwood, coffee and citrus, made to be shared. Same-day delivery in Kuwait.',
    'عطور للجنسين من نَفْسَة.',
  ],
  'new-arrivals': [
    'New arrivals at NAFSAH: the latest perfumes, body sprays and home fragrances from the house. Delivered across Kuwait.',
    'وصل حديثاً من نَفْسَة.',
  ],
  'best-sellers': [
    'NAFSAH best sellers: the perfumes Kuwait comes back for, from Oud Noir to Rose Impériale. Same-day delivery in Kuwait.',
    'الأكثر مبيعاً من نَفْسَة.',
  ],
}

const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#organization`,
  name: SITE_NAME,
  alternateName: ['NAFSAH', 'نَفْسَة', 'عطور نفسة'],
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/apple-touch-icon.png`,
  areaServed: { '@type': 'Country', name: 'Kuwait' },
  email: EMAIL,
  telephone: PHONE.replace(/\s/g, ''),
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'customer service', email: EMAIL, telephone: PHONE.replace(/\s/g, ''), areaServed: 'KW', availableLanguage: ['en', 'ar'] },
    { '@type': 'ContactPoint', contactType: 'customer service', name: 'WhatsApp', url: whatsappHref(), areaServed: 'KW', availableLanguage: ['en', 'ar'] },
  ],
}

const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  name: SITE_NAME,
  url: `${ORIGIN}/`,
  inLanguage: ['en', 'ar'],
  publisher: { '@id': ORGANIZATION['@id'] },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${canonical(collectionPath('shop-all'))}?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}

function breadcrumbs(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: canonical(path),
    })),
  }
}

/** The picture a product is shown with: its photograph, or its drawn bottle. */
export const productImage = (product) =>
  product.images?.[0] ? `${ORIGIN}${product.images[0]}` : `${ORIGIN}/images/products/${product.id}.svg`

/** A product's offer: the 50 ml spray (its first size on sale) at its price, in stock in Kuwait. */
function offer(product) {
  const format = product.formats[0]
  return {
    '@type': 'Offer',
    url: canonical(productPath(product.id)),
    priceCurrency: 'KWD',
    price: kwd(format.priceFils),
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', '@id': ORGANIZATION['@id'], name: SITE_NAME, url: `${ORIGIN}/` },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'KW',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: RETURN_WINDOW_DAYS,
    },
  }
}

function productFacts(product) {
  const format = product.formats[0]
  const category = CATEGORY_BY_ID[product.category ?? 'perfume']
  const concentration = CONCENTRATION_BY_ID[concentrationFor(product, format.id)]
  const gender = GENDER_BY_ID[product.gender]
  const notes = [...product.topNotes, ...product.heartNotes, ...product.baseNotes].slice(0, 3).map((note) => note.en)
  return { format, category, concentration, gender, notes }
}

/** A product's search snippet: what it is, who it is for, its notes and price. */
function productDescription(product) {
  const { format, category, concentration, gender, notes } = productFacts(product)
  const kind =
    (product.category ?? 'perfume') === 'perfume' ? (concentration?.en ?? 'Perfume') : category.en.replace(/s$/, '')
  const forWhom = (product.category ?? 'perfume') === 'home-spray' ? '' : gender ? ` ${gender.en.toLowerCase()}` : ''
  const parts = [
    `${product.name.en}: ${product.tagline.en}.`,
    `${kind}${forWhom}, ${format.ml} ml${notes.length ? `, with ${notes.join(', ').toLowerCase()}` : ''}.`,
    `KWD ${kwd(format.priceFils)}, same-day delivery in Kuwait.`,
  ]
  return snippet(`${parts.join(' ')} ${product.name.ar}`, 200)
}

function productSchema(product) {
  const { category, gender } = productFacts(product)
  return {
    '@type': 'Product',
    '@id': `${canonical(productPath(product.id))}#product`,
    name: product.name.en,
    alternateName: product.name.ar,
    description: product.description.en,
    sku: product.id,
    image: productImage(product),
    brand: { '@type': 'Brand', name: BRAND },
    category: category.en,
    ...(gender && (product.category ?? 'perfume') !== 'home-spray'
      ? { audience: { '@type': 'PeopleAudience', suggestedGender: SUGGESTED_GENDER[product.gender] } }
      : {}),
    offers: offer(product),
  }
}

// schema.org's words for who a fragrance is for.
const SUGGESTED_GENDER = { women: 'female', men: 'male', unisex: 'unisex' }

const SHOP_ALL = collectionPath('shop-all')

/**
 * Every page the build writes, with its <head>: route pages from their own
 * HTML entry, collection and product pages from the shop's.
 *
 * { path, template, title, description, canonical, image, type, jsonLd[] }
 */
export function seoPages() {
  const pages = []

  for (const route of ROUTE_TABLE) {
    const title = en(route.titleKey)
    const page = {
      path: route.path,
      template: route.entry,
      title,
      description: ROUTE_META[route.path]?.description ?? '',
      canonical: canonical(route.path),
      image: SHARE_IMAGE,
      type: 'website',
      jsonLd: [],
    }
    if (route.path === HOME) {
      page.jsonLd.push(ORGANIZATION, WEBSITE)
    } else {
      page.jsonLd.push(breadcrumbs([['Home', HOME], [title.replace(/\s+[—|].*$/, ''), route.path]]))
    }
    if (route.input === 'faq') page.jsonLd.push(faqSchema())
    pages.push(page)
  }

  for (const collection of COLLECTIONS) {
    const [copy, arabic] = COLLECTION_COPY[collection.slug]
    const products = filterProducts(PRODUCTS, fromShop(sanitizeShop(collection.filters)))
    const url = canonical(collection.path)
    pages.push({
      path: collection.path,
      template: 'shop/index.html',
      title: en(collection.titleKey),
      description: `${copy} ${arabic}`,
      canonical: url,
      image: SHARE_IMAGE,
      type: 'website',
      jsonLd: [
        {
          '@type': 'CollectionPage',
          '@id': `${url}#page`,
          name: collection.title,
          url,
          isPartOf: { '@id': WEBSITE['@id'] },
          ...(products.length
            ? {
                mainEntity: {
                  '@type': 'ItemList',
                  numberOfItems: products.length,
                  itemListElement: products.map((product, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    url: canonical(productPath(product.id)),
                    name: product.name.en,
                  })),
                },
              }
            : {}),
        },
        breadcrumbs([['Home', HOME], [collection.title, collection.path]]),
      ],
    })
  }

  for (const product of PRODUCTS) {
    const path = productPath(product.id)
    pages.push({
      path,
      template: 'shop/index.html',
      title: en('product.pageTitle', { name: product.name.en }),
      description: productDescription(product),
      canonical: canonical(path),
      image: product.images?.[0]
        ? { url: `${ORIGIN}${product.images[0]}`, alt: product.name.en }
        : SHARE_IMAGE,
      type: 'product',
      price: { amount: kwd(product.formats[0].priceFils), currency: 'KWD' },
      deal: hasDeal(product),
      jsonLd: [productSchema(product), breadcrumbs([['Home', HOME], ['Shop All', SHOP_ALL], [product.name.en, path]])],
    })
  }

  return pages
}

/** The FAQ's questions and answers, in English, as search engines read them. */
function faqSchema() {
  return {
    '@type': 'FAQPage',
    mainEntity: FAQ.groups.flatMap((group) =>
      group.items.map((item) => ({
        '@type': 'Question',
        name: item.q.en,
        acceptedAnswer: { '@type': 'Answer', text: fillPolicy(item.a.en, 'en') },
      })),
    ),
  }
}
