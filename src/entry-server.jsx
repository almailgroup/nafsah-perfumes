/* eslint-disable react-refresh/only-export-components -- the build-time renderer, never hot-reloaded */
/*
 * The build-time renderer (scripts/prerender.mjs). Each page the site serves
 * is rendered here, in English, with the same components the browser uses,
 * and written into that page's HTML file inside <div id="root">. Search
 * engines and link previews read the page's words, links and prices without
 * running JavaScript; in the browser, src/main.jsx renders the app over it.
 *
 * Also the page's <head>: its title, description, canonical address, Open
 * Graph and Twitter tags and its structured data (src/seo/seo.js).
 *
 * Rendered with fixed contexts rather than the app's providers, which read
 * the address and the visitor's saved language and cart from the browser:
 * every page renders as a first visit in English, with an empty bag.
 */
import { renderToString } from 'react-dom/server'
import AnnouncementBar from './components/AnnouncementBar'
import BottleVisual from './components/BottleVisual'
import ContactPage from './components/ContactPage'
import FaqPage from './components/FaqPage'
import ProductModal from './components/ProductModal'
import ScentFinderPage from './components/finder/ScentFinderPage'
import Footer from './components/footer/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import Header from './components/header/Header'
import Home from './components/home/Home'
import { CartProvider } from './context/CartProvider'
import { CONCENTRATION_BY_ID } from './data/taxonomy'
import { PRODUCTS, concentrationFor } from './data/products'
import { useCatalogue } from './hooks/useCatalogue'
import { sanitizeShop } from './lib/shop-url'
import { LocaleContext, translate, translateCount, translateValue } from './i18n/locale-context'
import { STRINGS } from './i18n/strings'
import AccountPage from './pages/AccountPage'
import LegalPage from './pages/LegalPage'
import ShippingPage from './pages/ShippingPage'
import ShopPage from './pages/ShopPage'
import TrackOrderPage from './pages/TrackOrderPage'
import WishlistPage from './pages/WishlistPage'
import {
  ACCOUNT,
  CONTACT,
  FAQ,
  HOME,
  PRIVACY,
  RouterContext,
  SCENT_FINDER,
  SHIPPING,
  TERMS,
  TRACK_ORDER,
  WISHLIST,
  collectionAt,
  isShopPath,
  productIdAt,
} from './router/router-context'
import { ORIGIN, seoPages } from './seo/seo'

export { ORIGIN, seoPages }

/** The products search results show as their drawn bottle: those with no photograph yet. */
export const PRODUCT_IMAGES = PRODUCTS.filter((product) => !product.images?.[0])

const noop = () => {}

function locale(lang) {
  const dict = STRINGS[lang]
  return {
    lang,
    dir: dict.dir,
    isRtl: dict.dir === 'rtl',
    localeTag: dict.localeTag,
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (value) => translateValue(lang, value),
    announce: dict.announce,
    switching: false,
    toggle: noop,
  }
}

/** The page body for a path, as Shell in src/App.jsx lays it out. */
function Page({ path }) {
  const preset = collectionAt(path)?.filters
  const catalogue = useCatalogue(preset ? sanitizeShop(preset) : null)
  const productId = productIdAt(path)
  const product = productId ? PRODUCTS.find((entry) => entry.id === productId) : null
  return (
    <>
      <AnnouncementBar />
      <Header onOpenProduct={noop} />
      {(isShopPath(path) || product) && (
        <ShopPage catalogue={catalogue} onOpenProduct={noop} preset={collectionAt(path)?.filters ?? null} />
      )}
      {path === CONTACT && <ContactPage />}
      {path === ACCOUNT && <AccountPage />}
      {path === TRACK_ORDER && <TrackOrderPage />}
      {path === WISHLIST && <WishlistPage onOpenProduct={noop} />}
      {path === PRIVACY && <LegalPage doc="privacy" />}
      {path === TERMS && <LegalPage doc="terms" />}
      {path === SHIPPING && <ShippingPage />}
      {path === FAQ && <FaqPage />}
      {path === SCENT_FINDER && <ScentFinderPage onOpenProduct={noop} onSeeAll={noop} />}
      {path === HOME && <Home onOpenProduct={noop} />}
      <Footer onGoToSection={noop} />
      <WhatsAppButton />
      {product && <ProductModal product={product} onClose={noop} onOpenProduct={noop} />}
    </>
  )
}

/** The markup for one page, to go inside <div id="root">. */
export function render(path) {
  const router = { path, search: '', hash: '', key: 0, navigate: noop, replaceSearch: noop }
  return renderToString(
    <LocaleContext.Provider value={locale('en')}>
      <RouterContext.Provider value={router}>
        <CartProvider>
          <Page path={path} />
        </CartProvider>
      </RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

/**
 * A product's picture for search results while it has no photograph: its
 * bottle as drawn on the site, as a standalone SVG on the site's light ground.
 */
export function productImageSvg(product) {
  const label = CONCENTRATION_BY_ID[concentrationFor(product, product.formats[0]?.id)]?.abbr
  const bottle = renderToString(
    <LocaleContext.Provider value={locale('en')}>
      <BottleVisual palette={product.palette} label={label} />
    </LocaleContext.Provider>,
  )
  const inner = bottle.replace(/^<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  const viewBox = bottle.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 200 300'
  const [, , w, h] = viewBox.split(/\s+/).map(Number)
  // A square tile, the bottle centred on the house's fog.
  const size = Math.max(w, h) * 1.25
  const x = (size - w) / 2
  const y = (size - h) / 2
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="1200" height="1200">` +
    `<rect width="100%" height="100%" fill="#f4f3f1"/>` +
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${viewBox}">${inner}</svg></svg>`
  )
}
