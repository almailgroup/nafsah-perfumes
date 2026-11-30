import { useCallback, useId, useState } from 'react'
import { Package, Search } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { parseShop, sameShop } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { HOME, SHOP, TRACK_ORDER, parseLocation, useRouter } from '../../router/router-context'
import BagButton from './BagButton'
import Wordmark from '../ui/Wordmark'
import LanguageSelector from './LanguageSelector'
import MobileMenu from './MobileMenu'
import ProfileMenu from './ProfileMenu'
import WishlistLink from './WishlistLink'
import SearchSheet from './SearchSheet'

/** Two hairlines, the menu's mark: quieter than three bars. */
function MenuGlyph() {
  return (
    <span aria-hidden="true" className="flex w-[22px] flex-col gap-[7px]">
      <span className="block h-px w-full bg-current" />
      <span className="block h-px w-[68%] bg-current" />
    </span>
  )
}

// A phone's header icons: narrower boxes, the 44px touch target kept by .tap.
const PHONE_ICON = 'tap max-sm:w-9 max-[339px]:w-8'

const ICON =
  'grid h-10 w-10 place-items-center text-ink-950 transition-colors duration-300 hover:text-snow-600 sm:h-11 sm:w-11'

/**
 * The site header: one sticky bar at every width — the menu (the hamburger,
 * then search on a phone) at the start, the NAFSAH wordmark in the centre,
 * and at the end the language selector, the account, search (from sm) and
 * the bag. 60px on a phone, 76px from lg; white at 95% over a blur, one
 * hairline below.
 *
 * Every catalogue way in lives in the menu (MENU_ITEMS); `onOpenProduct`
 * opens a fragrance from the search sheet. The cart comes from the
 * CartProvider above it.
 */
export default function Header({ onOpenProduct }) {
  const { t } = useLocale()
  const { path, search } = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  /** Whether `to` is the page on show (a /shop address: the same view). */
  const isCurrent = useCallback(
    (to) => {
      const target = parseLocation(to)
      if (target.path !== path) return false
      return target.path === SHOP ? sameShop(parseShop(search), parseShop(target.search)) : true
    },
    [path, search],
  )

  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const openSearch = () => setSearchOpen(true)
  const current = (active) => (active ? 'page' : undefined)

  const searchButton = (className) => (
    <button
      type="button"
      onClick={openSearch}
      aria-expanded={searchOpen}
      aria-haspopup="dialog"
      aria-label={t('search')}
      className={classNames(ICON, className)}
    >
      <Search aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={1.25} />
    </button>
  )

  return (
    <>
      <header data-header="bar" className="sticky top-0 z-40">
        {/* The ground on a layer of its own: a backdrop filter on the header
            itself would make it the containing block of every fixed element
            inside it, and the search sheet's scrim would stop at the bar. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 border-b border-snow-400/40 bg-snow-50/95 backdrop-blur-md"
        />

        {/* On a phone: the menu and search, the wordmark in the space between,
            then the wishlist, order tracking, account and the bag (the
            language is in the menu). From sm: the wordmark centred between two
            equal sides, with the language and search at the end. */}
        <div className="wrap grid h-[60px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-2 lg:h-[76px] lg:gap-6">
          {/* Start: the menu, and search beside it on a phone. */}
          <div className="-ms-2 flex min-w-0 items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('openMenu')}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-haspopup="dialog"
              className={classNames(ICON, PHONE_ICON, 'lg:flex lg:w-auto lg:items-center lg:gap-3 lg:px-2')}
            >
              <MenuGlyph />
              <span className="t-eyebrow hidden text-ink-950 lg:inline">{t('nav.menu')}</span>
            </button>
            {searchButton(classNames(PHONE_ICON, 'sm:hidden'))}
          </div>

          {/* Centre: the wordmark, NAFSAH in bronze over the house's three words. */}
          <Link to={HOME} aria-current={current(path === HOME)} className="tap block shrink-0 justify-self-center leading-none">
            <Wordmark size="header" />
          </Link>

          {/* End: language, the wishlist, order tracking, account, search (from
              sm), the bag. On a phone the icons sit a little closer, each
              keeping a 44px touch target. */}
          <div className="-me-2 flex min-w-0 items-center justify-end gap-0 sm:gap-1 lg:gap-2">
            <LanguageSelector className="max-sm:hidden" />
            <WishlistLink className={classNames(ICON, PHONE_ICON)} />
            {/* Order tracking, straight after the heart. */}
            <Link
              to={TRACK_ORDER}
              aria-current={current(path === TRACK_ORDER)}
              aria-label={t('nav.trackOrder')}
              data-header="track"
              className={classNames(ICON, PHONE_ICON)}
            >
              <Package aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={1.25} />
            </Link>
            <ProfileMenu buttonClassName={classNames(ICON, PHONE_ICON)} />
            {searchButton('hidden sm:grid')}
            <BagButton onOpen={() => setMenuOpen(false)} className={PHONE_ICON} />
          </div>
        </div>

        <SearchSheet open={searchOpen} onClose={closeSearch} onOpenProduct={onOpenProduct} />
      </header>

      <MobileMenu
        id={menuId}
        open={menuOpen}
        onClose={closeMenu}
        isCurrent={isCurrent}
        onSearch={() => {
          setMenuOpen(false)
          setSearchOpen(true)
        }}
      />
    </>
  )
}
