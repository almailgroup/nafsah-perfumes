import { useId, useRef } from 'react'
import { X } from 'lucide-react'
import { HEADER_LOGO } from '../../brand'
import { useOverlay } from '../../hooks/useOverlay'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { ACCOUNT, FAQ, HOME, SCENT_FINDER, SHIPPING, TRACK_ORDER } from '../../router/router-context'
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
export default function MobileMenu({ id, open, onClose, isCurrent = () => false }) {
  const { t, switching } = useLocale()
  const uid = useId()
  const panelRef = useRef(null)
  const go = useCloseThenNavigate(onClose)

  useOverlay(open, onClose, panelRef)

  const secondary = [
    { key: 'account', to: ACCOUNT, label: t('nav.account') },
    { key: 'track', to: TRACK_ORDER, label: t('nav.trackOrder') },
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
            <img
              src={HEADER_LOGO.src}
              alt={t('brand')}
              width={HEADER_LOGO.width}
              height={HEADER_LOGO.height}
              className="block h-6 w-auto"
            />
          </OverlayLink>
          <h2 id={`${uid}-title`} className="sr-only">
            {t('nav.menu')}
          </h2>
        </div>

        <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto overscroll-contain">
          <div className="wrap pb-10 pt-4">
            <ul>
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
