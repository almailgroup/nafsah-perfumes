import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import ROUTE_META from 'virtual:route-meta'
import AnnouncementBar from './components/AnnouncementBar'
import CartDrawer from './components/CartDrawer'
import WhatsAppButton from './components/WhatsAppButton'
import Footer from './components/footer/Footer'
import Header from './components/header/Header'
import Home from './components/home/Home'
import { CartProvider } from './context/CartProvider'
import { useCart } from './context/cart-context'
import { LocaleProvider } from './i18n/LocaleProvider'
import { useLocale } from './i18n/locale-context'
import { useCatalogue } from './hooks/useCatalogue'
import {
  AccountPage,
  ContactPage,
  FaqPage,
  LegalPage,
  ProductModal,
  ScentFinderPage,
  ShippingPage,
  ShopPage,
  TrackOrderPage,
  WishlistPage,
} from './pages/lazy-pages'
import { PRODUCTS_BY_ID } from './data/products'
import { shopHref } from './lib/shop-url'
import { RouterProvider } from './router/RouterProvider'
import { focusQuietly, scrollBehavior } from './router/focus'
import {
  ACCOUNT,
  CONTACT,
  FAQ,
  HOME,
  PRIVACY,
  SCENT_FINDER,
  SHIPPING,
  collectionAt,
  collectionPath,
  isShopPath,
  productIdAt,
  TERMS,
  TITLE_KEY,
  TRACK_ORDER,
  WISHLIST,
  useRouter,
} from './router/router-context'

// The homepage ships in the first load; every other page is fetched when it
// is first needed (src/pages/lazy-pages.jsx), and the checkout when the bag opens.
const loadProductPage = ProductModal.preload
const loadCheckout = () => import('./components/CheckoutModal')
const CheckoutModal = lazy(loadCheckout)

/** Run `task` when the browser is next idle (or after a short wait); returns a cancel function. */
function whenIdle(task, timeout = 3000) {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(task, { timeout })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(task, 1200)
  return () => window.clearTimeout(id)
}

/**
 * The checkout, mounted the first time it opens and kept mounted after, so an
 * order half filled in survives closing it (it keeps its draft in its own
 * state and renders nothing while closed). Its code is fetched as soon as the
 * cart opens, one step ahead of the shopper.
 */
function LazyCheckout() {
  const { isCheckoutOpen, isCartOpen } = useCart()
  const [wanted, setWanted] = useState(false)
  if (isCheckoutOpen && !wanted) setWanted(true)
  useEffect(() => {
    if (isCartOpen) loadCheckout().catch(() => {})
  }, [isCartOpen])
  return wanted ? (
    <Suspense fallback={null}>
      <CheckoutModal />
    </Suspense>
  ) : null
}

/**
 * The product page, out of the first download. Its code is fetched once the
 * page is idle and it is mounted closed as soon as it arrives, so by the time
 * a card is clicked it opens exactly as a built-in dialog would; a click that
 * comes first mounts it on demand.
 */
function LazyProductModal({ opened, onClose, onOpenProduct }) {
  const [wanted, setWanted] = useState(Boolean(opened))
  if (opened && !wanted) setWanted(true)
  useEffect(
    () =>
      whenIdle(() => {
        loadProductPage().then(
          () => setWanted(true),
          () => {},
        )
      }),
    [],
  )
  return wanted ? (
    <Suspense fallback={null}>
      <ProductModal
        product={opened?.product ?? null}
        initialFormatId={opened?.formatId ?? null}
        onClose={onClose}
        onOpenProduct={onOpenProduct}
      />
    </Suspense>
  ) : null
}

/**
 * Glide to a section of the homepage (a jump under reduced motion) and
 * continue from there: focus goes first, so the next Tab starts inside the
 * section and the smooth scroll is not cut short.
 */
function revealSection(id) {
  const section = document.getElementById(id)
  if (!section) return
  focusQuietly(section)
  section.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
}

/**
 * The skip link. It moves focus as well as the view, to the page's
 * <main id="main">, so the next Tab continues from there, in either
 * direction of reading.
 */
function SkipLink() {
  const { t } = useLocale()
  const skip = (event) => {
    const element = document.getElementById('main') ?? document.querySelector('main')
    if (!element) return
    event.preventDefault()
    focusQuietly(element)
    element.scrollIntoView({ block: 'start' })
  }
  return (
    <a
      href="#main"
      onClick={skip}
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:bg-ink-950 focus:px-6 focus:py-3 focus:font-sans focus:text-[10px] focus:uppercase focus:tracking-label focus:text-snow-50 rtl:focus:font-sans-ar rtl:focus:text-[13px] rtl:focus:normal-case rtl:focus:tracking-normal"
    >
      {t('skipToContent')}
    </a>
  )
}

/**
 * Everything outside <main> is shared by every page, so the header, footer and
 * the three overlays live here and only the page body swaps. The cart and the
 * catalogue filters survive navigation because they never unmount: /shop
 * keeps the one catalogue in step with its address.
 */
function Shell() {
  const { t, tr } = useLocale()
  const { path, key, navigate } = useRouter()
  const catalogue = useCatalogue()
  // The product page on show, with the format its card was showing; on a
  // product's own address, that product from the first render.
  const [opened, setOpened] = useState(() => {
    const product = PRODUCTS_BY_ID[productIdAt(path)] ?? null
    return product ? { product, formatId: null } : null
  })
  const openProduct = useCallback(
    (product, formatId = null) => setOpened(product ? { product, formatId } : null),
    [],
  )
  // A product's own address (/products/<id>): Shop All with that fragrance
  // open. Closing it leaves for Shop All; an id the shop does not sell goes
  // straight there.
  const productId = productIdAt(path)
  const pathProduct = productId ? (PRODUCTS_BY_ID[productId] ?? null) : null
  const closeProduct = useCallback(() => {
    setOpened(null)
    if (productIdAt(path)) navigate(collectionPath('shop-all'), { replace: true, scroll: false })
  }, [path, navigate])

  useEffect(() => {
    if (!productId) return
    if (pathProduct) setOpened({ product: pathProduct, formatId: null })
    else navigate(collectionPath('shop-all'), { replace: true })
  }, [productId, pathProduct, navigate])
  // Holds a section id when a jump fires from another page: the homepage is
  // not mounted yet, so the scroll has to wait for it.
  const pendingScroll = useRef(null)

  const onHome = path === HOME

  // The tab title follows the language; the description follows the page, and
  // is the same text its own HTML entry serves to a direct hit.
  useEffect(() => {
    document.title = pathProduct
      ? t('product.pageTitle', { name: tr(pathProduct.name) })
      : t(TITLE_KEY[path] ?? 'titleHome')
  }, [path, pathProduct, t, tr])

  useEffect(() => {
    const description = ROUTE_META[path]?.description
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [path])

  // The footer's "Our story" (#house) and "Wear it the Gulf way" (#ritual):
  // a glide on the homepage, the homepage and then the glide from anywhere else.
  const goToSection = useCallback(
    (id) => {
      if (onHome) {
        revealSection(id)
        return
      }
      pendingScroll.current = id
      navigate(HOME, { scroll: false })
    },
    [onHome, navigate],
  )

  useEffect(() => {
    if (!onHome || !pendingScroll.current) return
    const id = pendingScroll.current
    pendingScroll.current = null
    // One frame for the homepage to mount and the section to exist.
    const frame = requestAnimationFrame(() => revealSection(id))
    return () => cancelAnimationFrame(frame)
  }, [onHome])

  // The Scent Finder's "see all matches": /shop on the families its answers
  // point at plus those of its three closest matches, so every fragrance it
  // just showed is there.
  const seeFinderMatches = useCallback((families) => navigate(shopHref({ families })), [navigate])

  return (
    <CartProvider>
      <SkipLink />

      <AnnouncementBar />
      <Header onOpenProduct={openProduct} />

      {/* No id="main" on the placeholder: the router waits for the page's own
          <main> to move focus to it. */}
      <Suspense fallback={<div aria-busy="true" className="min-h-[60vh]" />}>
        {(isShopPath(path) || productId) && (
          <ShopPage catalogue={catalogue} onOpenProduct={openProduct} preset={collectionAt(path)?.filters ?? null} />
        )}
        {path === CONTACT && <ContactPage />}
        {path === ACCOUNT && <AccountPage />}
        {path === TRACK_ORDER && <TrackOrderPage />}
        {path === WISHLIST && <WishlistPage onOpenProduct={openProduct} />}
        {path === PRIVACY && <LegalPage doc="privacy" />}
        {path === TERMS && <LegalPage doc="terms" />}
        {path === SHIPPING && <ShippingPage />}
        {path === FAQ && <FaqPage />}
        {path === SCENT_FINDER && (
          <ScentFinderPage key={key} onOpenProduct={openProduct} onSeeAll={seeFinderMatches} />
        )}
        {onHome && <Home onOpenProduct={openProduct} />}
      </Suspense>

      <Footer onGoToSection={goToSection} />

      <LazyProductModal opened={opened} onClose={closeProduct} onOpenProduct={openProduct} />
      <WhatsAppButton />
      <CartDrawer />
      <LazyCheckout />
    </CartProvider>
  )
}

export default function App() {
  return (
    <LocaleProvider>
      <RouterProvider>
        <Shell />
      </RouterProvider>
    </LocaleProvider>
  )
}
