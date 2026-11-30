/* eslint-disable react-refresh/only-export-components -- preloadFor sits with the pages it fetches */
import { lazy, useState } from 'react'
import { isShopPath, productIdAt } from '../router/routes'
import { ACCOUNT, CONTACT, FAQ, PRIVACY, SCENT_FINDER, SHIPPING, TERMS, TRACK_ORDER, WISHLIST } from '../router/routes'

/**
 * A page fetched when first needed, like React.lazy, that can also be
 * fetched ahead (`preload`). Once fetched it renders at once rather than
 * through Suspense: the page served with its words already in the HTML
 * (scripts/prerender.mjs) is then replaced by the same page in one step,
 * not by an empty placeholder first, which would shift the layout.
 *
 * Each mount keeps the component it started with, so a page first shown
 * through Suspense is not remounted when its code later arrives.
 */
function lazyPage(load) {
  let loaded = null
  const fetchPage = () =>
    load().then((module) => {
      loaded = module.default
      return module
    })
  const Lazy = lazy(fetchPage)
  function Page(props) {
    const [Component] = useState(() => loaded ?? Lazy)
    return <Component {...props} />
  }
  Page.preload = fetchPage
  return Page
}

// The homepage ships in the first load; every other page is fetched when it
// is first needed, or before the app starts on it (preloadFor).
export const AccountPage = lazyPage(() => import('./AccountPage'))
export const ContactPage = lazyPage(() => import('../components/ContactPage'))
export const FaqPage = lazyPage(() => import('../components/FaqPage'))
export const ScentFinderPage = lazyPage(() => import('../components/finder/ScentFinderPage'))
export const LegalPage = lazyPage(() => import('./LegalPage'))
export const ShippingPage = lazyPage(() => import('./ShippingPage'))
export const ShopPage = lazyPage(() => import('./ShopPage'))
export const TrackOrderPage = lazyPage(() => import('./TrackOrderPage'))
export const ProductModal = lazyPage(() => import('../components/ProductModal'))
export const WishlistPage = lazyPage(() => import('./WishlistPage'))

const PAGE_AT = {
  [ACCOUNT]: AccountPage,
  [CONTACT]: ContactPage,
  [FAQ]: FaqPage,
  [SCENT_FINDER]: ScentFinderPage,
  [PRIVACY]: LegalPage,
  [TERMS]: LegalPage,
  [SHIPPING]: ShippingPage,
  [TRACK_ORDER]: TrackOrderPage,
  [WISHLIST]: WishlistPage,
}

/** Fetch the code the page at `path` first shows, so the app can start on it whole. */
export function preloadFor(path) {
  const pages = []
  if (isShopPath(path) || productIdAt(path)) pages.push(ShopPage)
  if (productIdAt(path)) pages.push(ProductModal)
  if (PAGE_AT[path]) pages.push(PAGE_AT[path])
  return Promise.all(pages.map((page) => page.preload()))
}
