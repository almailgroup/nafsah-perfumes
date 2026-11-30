/**
 * Every address the site claims, in one table.
 *
 * Plain data with no React in it, because two very different readers need it:
 * the app (which page to render, which title to set) and vite.config.js
 * (which HTML entries to build). A route added here without its HTML entry
 * fails the build, rather than shipping a page that GitHub Pages answers
 * with a 404 and the homepage's title.
 *
 * To add a page: a constant and a row here, its <dir>/index.html (copy
 * contact/index.html: title, description, the pre-paint language script),
 * a title key in the dictionaries and a render branch in App.jsx.
 */

export const HOME = '/'
export const CONTACT = '/contact'
export const PRIVACY = '/privacy'
export const TERMS = '/terms'
export const SHIPPING = '/shipping'
export const FAQ = '/faq'
export const SCENT_FINDER = '/scent-finder'
/** All perfumes: the full catalogue, its filters kept in the address (src/lib/shop-url.js). */
export const SHOP = '/shop'
/** My account: sign in and create an account (no accounts are open yet; see AccountPage). */
export const ACCOUNT = '/account'
/** Track your order: order number plus the checkout email or phone (src/lib/orders.js). */
export const TRACK_ORDER = '/track-order'

export const WISHLIST = '/wishlist'

/** path → the HTML entry that serves it, its Rollup input name and its title key. */
export const ROUTE_TABLE = [
  { path: HOME, entry: 'index.html', input: 'main', titleKey: 'titleHome' },
  { path: SHOP, entry: 'shop/index.html', input: 'shop', titleKey: 'titleShop' },
  { path: CONTACT, entry: 'contact/index.html', input: 'contact', titleKey: 'titleContact' },
  { path: PRIVACY, entry: 'privacy/index.html', input: 'privacy', titleKey: 'titlePrivacy' },
  { path: TERMS, entry: 'terms/index.html', input: 'terms', titleKey: 'titleTerms' },
  { path: SHIPPING, entry: 'shipping/index.html', input: 'shipping', titleKey: 'titleShipping' },
  { path: FAQ, entry: 'faq/index.html', input: 'faq', titleKey: 'titleFaq' },
  { path: SCENT_FINDER, entry: 'scent-finder/index.html', input: 'scentFinder', titleKey: 'finder.pageTitle' },
  { path: ACCOUNT, entry: 'account/index.html', input: 'account', titleKey: 'titleAccount' },
  { path: TRACK_ORDER, entry: 'track-order/index.html', input: 'trackOrder', titleKey: 'titleTrackOrder' },
  { path: WISHLIST, entry: 'wishlist/index.html', input: 'wishlist', titleKey: 'account.wishlist.pageTitle' },
]

/**
 * Hashes from before the site had real pages, and the address each names
 * now. #contact and #top predate /contact; #collection and the homepage's
 * two rows predate /shop, which took the catalogue over (docs/redesign.md
 * §1). The old catalogue never wrote its filters into the address, so there
 * are no old homepage queries to carry across.
 */
export const LEGACY_HASHES = {
  '#contact': CONTACT,
  '#top': HOME,
  '#collection': SHOP,
  '#bestsellers': SHOP,
  '#new-arrivals': `${SHOP}?sort=newest`,
}

/** Every address the site claims. Anything else resolves to the homepage. */
/**
 * The collection pages: /collections/<slug>, each the /shop page opened on
 * its own filters (a ShopFilters patch, src/lib/shop-url.js). They share
 * shop/index.html: the build writes a copy at each address with the
 * collection's English `title` (vite.config.js; the app sets the tab title
 * in the reader's language from `titleKey`), so a direct hit is served the page.
 */
export const COLLECTIONS = [
  { slug: 'shop-all', title: 'Shop All', filters: {}, titleKey: 'nav.title.shopAll' },
  { slug: 'all-perfumes', title: 'All Perfumes', filters: { category: 'perfume' }, titleKey: 'nav.title.perfumes' },
  { slug: 'all-over-spray', title: 'All Over Spray', filters: { category: 'all-over-spray' }, titleKey: 'nav.title.allOverSpray' },
  { slug: 'home-spray', title: 'Home Spray', filters: { category: 'home-spray' }, titleKey: 'nav.title.homeSpray' },
  { slug: 'bundles-gifts', title: 'Bundles & Gifts', filters: { collection: 'bundles' }, titleKey: 'nav.title.bundles' },
  { slug: 'deals', title: 'Deals', filters: { collection: 'deals' }, titleKey: 'nav.title.deals' },
  { slug: 'womens', title: 'Women’s', filters: { genders: ['women'] }, titleKey: 'nav.title.women' },
  { slug: 'mens', title: 'Men’s', filters: { genders: ['men'] }, titleKey: 'nav.title.men' },
  { slug: 'unisex', title: 'Unisex', filters: { genders: ['unisex'] }, titleKey: 'nav.title.unisex' },
  { slug: 'new-arrivals', title: 'New Arrivals', filters: { collection: 'new' }, titleKey: 'nav.title.new' },
  { slug: 'best-sellers', title: 'Best Sellers', filters: { collection: 'best' }, titleKey: 'nav.title.best' },
].map((collection) => ({ ...collection, path: `/collections/${collection.slug}` }))

const COLLECTION_BY_PATH = Object.fromEntries(COLLECTIONS.map((collection) => [collection.path, collection]))

/** The collection an address names, or null. */
export const collectionAt = (path) => COLLECTION_BY_PATH[path] ?? null

/** The address of a collection by its slug. */
export const collectionPath = (slug) => `/collections/${slug}`

/** Whether a path shows the /shop page: /shop itself or a collection. */
export const isShopPath = (path) => path === SHOP || Boolean(COLLECTION_BY_PATH[path])

export const ROUTES = [...ROUTE_TABLE.map((route) => route.path), ...COLLECTIONS.map((collection) => collection.path)]

/**
 * A product's own page: /products/<id>, the shop with that fragrance open.
 * Matched by shape here, since this file is shared with vite.config.js and
 * cannot read the catalogue; the app sends an id it does not sell to Shop All.
 * The build writes a page for each product on sale (scripts/prerender.mjs).
 */
export const PRODUCT_PREFIX = '/products/'
const PRODUCT_PATH = /^\/products\/([a-z0-9]+(?:-[a-z0-9]+)*)$/

/** The address of a product's page. */
export const productPath = (id) => `${PRODUCT_PREFIX}${id}`

/** The product id a path names, or null. */
export const productIdAt = (path) => PRODUCT_PATH.exec(path)?.[1] ?? null

/** Whether the app answers a path: a route, a collection or a product page. */
export const isKnownPath = (path) => ROUTES.includes(path) || productIdAt(path) !== null

export const TITLE_KEY = Object.fromEntries([
  ...ROUTE_TABLE.map((route) => [route.path, route.titleKey]),
  ...COLLECTIONS.map((collection) => [collection.path, collection.titleKey]),
])

/* GitHub Pages serves a directory at /contact/, so a trailing slash has to
   resolve to the same route a pushState to /contact produces. */
export const normalise = (pathname) => pathname.replace(/\/+$/, '') || '/'

/**
 * Split an address into the route it names, its query string and its hash.
 * Relative addresses resolve against `base`; the path is normalised, the
 * query and hash are kept exactly as given ('' when absent).
 */
export function parseLocation(to, base = 'http://localhost/') {
  const url = new URL(String(to ?? ''), base)
  return { path: normalise(url.pathname), search: url.search, hash: url.hash, origin: url.origin }
}
