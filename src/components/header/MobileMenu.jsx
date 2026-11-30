import { useId, useRef } from 'react'
import { Search, X } from 'lucide-react'
import Wordmark from '../ui/Wordmark'
import { useOverlay } from '../../hooks/useOverlay'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { FAQ, HOME, SCENT_FINDER, SHIPPING, WISHLIST } from '../../router/router-context'
import DeliveryBadge from '../trust/DeliveryBadge'
import { MENU_ITEMS } from './counts'
import { useCloseThenNavigate } from './disclosure'
import LanguageSwitch from './LanguageSwitch'
import { OverlayLink, UNDERLINE } from './parts'

/**
 * The site menu, behind the hamburger at every width: a sheet from the
 * reading start (full width on a phone, a side panel from sm). The client's
 * ten ways in — Shop All, All Perfumes, All Over Spray, Home Spray, Bundles &
 * Gifts, Deals, Women's, Men's, Unisex, Contact Us — in large type, each a
 * /shop collection or page; then the account, order tracking and help
 * pages, the language switch and the delivery promise. A dialog: focus held
 * inside, Escape and the scrim close it, the page under it does not scroll
 * (useOverlay), and focus goes back to the menu button.
 *
 * `isCurrent(to)` marks the link for the page on show.
 */
export default function MobileMenu({ id, open, onClose, isCurrent = () => false, onSearch }) {
  const { t, switching } = useLocale()
  const uid = useId()
  const panelRef = useRef(null)
  const go = useCloseThenNavigate(onClose)

  useOverlay(open, onClose, panelRef)

  const secondary = [
    { key: 'wishlist', to: WISHLIST, label: t('account.wishlist.link') },
    { key: 'finder', to: SCENT_FINDER, label: t('nav.finder') },
    { key: 'shipping', to: SHIPPING, label: t('finder.footer.link.shipping') },
    { key: 'faq', to: FAQ, label: t('finder.footer.link.faq') },
  ]

  const current = (to) => (isCurrent(to) ? 'page' : undefined)

  return (
    <div
      className={classNames('fixed inset-0 z-50', open ? 'pointer-events-auto' : 'pointer-events-none')}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={classNames(
          'absolute inset-0 bg-ink-950/35 backdrop-blur-sm transition-opacity duration-400',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />

      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        tabIndex={-1}
        {...(open ? {} : { inert: '' })}
        className={classNames(
          'absolute inset-y-0 start-0 flex w-full max-w-[27rem] flex-col bg-snow-50 focus:outline-none',
          // Parked off the start edge, which a language switch moves to the
          // other side: no transition while the scripts swap, or it would
          // sweep across the screen (as the cart drawer does not either).
          switching ? 'transition-none' : 'transition-[transform,box-shadow] duration-600 ease-house',
          open
            ? 'translate-x-0 shadow-[0_0_70px_-20px_rgba(0,0,0,0.75)]'
            : '-translate-x-full rtl:translate-x-full',
        )}
      >
        <div className="wrap grid h-[60px] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-snow-400/40">
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label={t('closeMenu')}
            className="-ms-2.5 grid h-11 w-11 place-items-center text-ink-950 transition-colors duration-300 hover:text-snow-600"
          >
            <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.25} />
          </button>
          <OverlayLink to={HOME} go={go} className="block leading-none">
            <Wordmark size="menu" align="start" />
          </OverlayLink>
          <h2 id={`${uid}-title`} className="sr-only">
            {t('nav.menu')}
          </h2>
        </div>

        <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto overscroll-contain">
          <div className="wrap pb-10 pt-4">
            {/* Search first, and on a phone the language beside it (the phone
                header has no room for the language). */}
            <div className="flex items-stretch gap-2">
              {onSearch && (
                <button
                  type="button"
                  onClick={onSearch}
                  aria-haspopup="dialog"
                  className="flex h-12 min-w-0 flex-1 items-center gap-3 border border-snow-300 px-4 text-start font-sans text-[15px] text-snow-600 transition-colors duration-300 hover:border-ink-950 hover:text-ink-950 rtl:font-sans-ar"
                >
                  <Search aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-ink-950" strokeWidth={1.25} />
                  <span className="truncate">{t('nav.searchPrompt')}</span>
                </button>
              )}
              <LanguageSwitch variant="bar" onSwitch={onClose} className="h-12 shrink-0 border border-snow-300 px-4 sm:hidden" />
            </div>
            <ul className={onSearch ? 'mt-3' : undefined}>
              {MENU_ITEMS.map((item) => (
                <li key={item.key} className="border-b border-snow-200">
                  <OverlayLink
                    to={item.to}
                    go={go}
                    aria-current={current(item.to)}
                    className="group flex items-baseline gap-3 py-[13px] text-ink-950"
                  >
                    <span
                      className={classNames(
                        'font-display text-[1.375rem] font-light leading-tight tracking-[-0.015em] rtl:font-display-ar rtl:text-[1.3rem] rtl:font-normal rtl:leading-snug rtl:tracking-normal',
                        UNDERLINE,
                      )}
                    >
                      {t(item.label)}
                    </span>
                  </OverlayLink>
                </li>
              ))}
            </ul>

            <p id={`${uid}-more`} className="t-eyebrow mt-10 text-snow-600">
              {t('nav.item.more')}
            </p>
            <ul aria-labelledby={`${uid}-more`} className="mt-2">
              {secondary.map((item) => (
                <li key={item.key}>
                  <OverlayLink
                    to={item.to}
                    go={go}
                    aria-current={current(item.to)}
                    className="group flex items-center py-[10px] text-ink-950"
                  >
                    <span className={classNames('font-sans text-[16px] leading-snug rtl:font-sans-ar', UNDERLINE)}>
                      {item.label}
                    </span>
                  </OverlayLink>
                </li>
              ))}
            </ul>

            <div className="mt-8 border-t border-snow-400/40">
              <LanguageSwitch variant="menu" onSwitch={onClose} className="border-b border-snow-200" />
            </div>

            <div className="mt-6 bg-snow-100 px-4 py-4">
              <DeliveryBadge variant="compact" />
            </div>
          </div>
        </nav>
      </div>
    </div>
  )
}
