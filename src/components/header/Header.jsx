import { useCallback, useId, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { HEADER_LOGO } from '../../brand'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { parseShop, sameShop, shopHref } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { CONTACT, HOME, SCENT_FINDER, SHOP, parseLocation, useRouter } from '../../router/router-context'
import BagButton from './BagButton'
import { SHOP_LINKS } from './counts'
import { useDisclosure } from './disclosure'
import LanguageSwitch from './LanguageSwitch'
import MobileMenu from './MobileMenu'
import PerfumesPanel from './PerfumesPanel'
import SearchSheet from './SearchSheet'

// The bar's labels: 11px uppercase on the house tracking in English, 13px
// Plex with neither in Arabic (.t-eyebrow), with the owner's thick, close
// underline (.nav-link) wiping in from the reading start.
//
// Between 1024 and 1280 the four start labels have to clear the centred
// wordmark by 24px or more, so the row tightens there: a little less
// tracking (English only — Arabic carries none) and closer spacing.
// Every label is black, at rest and current alike: the page on show keeps
// its rule (.nav-link-active) rather than taking a colour of its own.
const LABEL =
  'nav-link nav-link-label t-eyebrow inline-flex shrink-0 items-center whitespace-nowrap py-3 text-ink-950 lg:max-xl:tracking-[0.12em]'
const tone = (active) => (active ? 'nav-link-active' : undefined)

/** Two hairlines, the menu's mark: quieter than three bars. */
function MenuGlyph() {
  return (
    <span aria-hidden="true" className="flex w-[22px] flex-col gap-[7px]">
      <span className="block h-px w-full bg-current" />
      <span className="block h-px w-[68%] bg-current" />
    </span>
  )
}

/**
 * The site header (docs/redesign.md §2).
 *
 * Desktop (lg+): a 76px sticky bar, paper at 95% over a backdrop blur, one
 * ornament hairline below. Start: Perfumes ▾ (the panel), Perfume oils,
 * Gifting, Scent Finder. Centre: the wordmark. End: Search, the language
 * switch, Contact, the bag. Phone: a 60px bar — the menu (start), the
 * wordmark (centre), search and the bag (end).
 *
 * Every catalogue link is a /shop address from shopHref, followed through
 * the router; `onOpenProduct(product)` opens a fragrance from the search
 * sheet. The cart comes from the CartProvider above it.
 */
export default function Header({ onOpenProduct }) {
  const { t } = useLocale()
  const { path, search } = useRouter()
  const panel = useDisclosure()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const panelId = useId()
  const menuId = useId()

  // The /shop address on show, or null on any other page.
  const shop = path === SHOP ? parseShop(search) : null

  /** Whether `to` is the page on show (a /shop address: the same view). */
  const isCurrent = useCallback(
    (to) => {
      const target = parseLocation(to)
      if (target.path !== path) return false
      return target.path === SHOP ? sameShop(parseShop(search), parseShop(target.search)) : true
    },
    [path, search],
  )

  const oilsTo = shopHref(SHOP_LINKS.oils)
  const giftingTo = shopHref(SHOP_LINKS.gifting)
  const onOils = isCurrent(oilsTo)
  const onGifting = Boolean(shop?.gift)
  const onPerfumes = Boolean(shop) && !onOils && !onGifting

  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const openSearch = () => {
    panel.close()
    setSearchOpen(true)
  }

  const current = (active) => (active ? 'page' : undefined)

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

        <div className="wrap grid h-[60px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 lg:h-[76px] lg:gap-6">
          {/* Start */}
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('openMenu')}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              className="-ms-2.5 grid h-11 w-11 place-items-center text-ink-950 transition-colors duration-300 hover:text-snow-600 lg:hidden"
            >
              <MenuGlyph />
            </button>

            <nav aria-label={t('nav.main')} className="hidden lg:block">
              <ul className="flex items-center gap-[18px] xl:gap-10">
                <li ref={panel.rootRef} {...panel.rootProps}>
                  <button
                    ref={panel.buttonRef}
                    type="button"
                    aria-expanded={panel.open}
                    aria-controls={panelId}
                    {...panel.buttonProps}
                    className={classNames(LABEL, 'gap-1', tone(panel.open || onPerfumes))}
                  >
                    {t('nav.perfumes')}
                    <ChevronDown
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className={classNames(
                        'h-3 w-3 shrink-0 transition-transform duration-400 ease-house',
                        panel.open && 'rotate-180',
                      )}
                    />
                  </button>
                  <PerfumesPanel
                    id={panelId}
                    open={panel.open}
                    current={shop}
                    onNavigate={panel.close}
                    holdProps={panel.holdProps}
                    scrimProps={panel.scrimProps}
                  />
                </li>
                <li>
                  <Link to={oilsTo} aria-current={current(onOils)} className={classNames(LABEL, tone(onOils))}>
                    {t('nav.oils')}
                  </Link>
                </li>
                <li>
                  <Link to={giftingTo} aria-current={current(onGifting)} className={classNames(LABEL, tone(onGifting))}>
                    {t('nav.gifting')}
                  </Link>
                </li>
                <li>
                  <Link
                    to={SCENT_FINDER}
                    aria-current={current(path === SCENT_FINDER)}
                    className={classNames(LABEL, tone(path === SCENT_FINDER))}
                  >
                    {t('nav.finder')}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Centre: the wordmark, at the file's own proportions so nothing shifts as it loads. */}
          <Link to={HOME} aria-current={current(path === HOME)} className="block shrink-0 leading-none">
            <img
              src={HEADER_LOGO.src}
              alt={t('brand')}
              width={HEADER_LOGO.width}
              height={HEADER_LOGO.height}
              className="block h-6 w-auto lg:h-[27px] xl:h-[30px]"
            />
          </Link>

          {/* End. The language switch comes directly before Contact. */}
          <div className="-me-2.5 flex min-w-0 items-center justify-end gap-0.5 lg:me-0 lg:gap-7 xl:gap-9">
            <button
              type="button"
              onClick={openSearch}
              aria-expanded={searchOpen}
              aria-haspopup="dialog"
              aria-label={t('search')}
              className="grid h-11 w-11 place-items-center text-ink-950 transition-colors duration-300 hover:text-snow-600 lg:hidden"
            >
              <Search aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={1.25} />
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-expanded={searchOpen}
              aria-haspopup="dialog"
              className={classNames(LABEL, 'hidden gap-2 lg:inline-flex', tone(searchOpen))}
            >
              <Search aria-hidden="true" className="h-[15px] w-[15px] shrink-0" strokeWidth={1.4} />
              {t('search')}
            </button>
            <LanguageSwitch className="hidden lg:inline-block" />
            <Link
              to={CONTACT}
              aria-current={current(path === CONTACT)}
              className={classNames(LABEL, 'hidden lg:inline-flex', tone(path === CONTACT))}
            >
              {t('contact')}
            </Link>
            <BagButton
              className="lg:-me-2.5"
              onOpen={() => {
                panel.close()
                setMenuOpen(false)
              }}
            />
          </div>
        </div>

        <SearchSheet open={searchOpen} onClose={closeSearch} onOpenProduct={onOpenProduct} />
      </header>

      <MobileMenu id={menuId} open={menuOpen} onClose={closeMenu} isCurrent={isCurrent} />
    </>
  )
}
