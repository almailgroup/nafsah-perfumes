import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { HEADER_LOGO } from '../../brand'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useOverlay } from '../../hooks/useOverlay'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatMl } from '../../lib/format'
import { shopHref } from '../../lib/shop-url'
import { CONTACT, HOME, SCENT_FINDER } from '../../router/router-context'
import DeliveryBadge from '../trust/DeliveryBadge'
import { Swatch } from '../ui/Ornament'
import { FAMILY_COUNTS, SHOP_LINKS, STOCKED_FAMILIES, TOTAL } from './counts'
import { useCloseThenNavigate } from './disclosure'
import LanguageSwitch from './LanguageSwitch'
import { Count, OverlayLink, UNDERLINE } from './parts'

const WIDE = '(min-width: 1024px)'

/**
 * The phone menu (docs/redesign.md §2): a full-height sheet from the reading
 * start. The ways into the catalogue in large type, the families with their
 * swatches and counts, then the language switch directly before Contact,
 * and the delivery promise at the foot. A dialog: focus held inside, Escape
 * and the scrim close it, the page under it does not scroll (useOverlay),
 * and focus goes back to the menu button.
 *
 * `isCurrent(path, filters)` marks the link for the page on show.
 */
export default function MobileMenu({ id, open, onClose, isCurrent = () => false }) {
  const { lang, t, tr, switching } = useLocale()
  const uid = useId()
  const panelRef = useRef(null)
  const go = useCloseThenNavigate(onClose)
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)

  useOverlay(open, onClose, panelRef)

  // Widened past the phone layout while open (a rotated tablet): the menu is
  // not shown there, so it must not go on holding the page still.
  useEffect(() => {
    if (!open || !window.matchMedia) return undefined
    const wide = window.matchMedia(WIDE)
    const onChange = () => wide.matches && onClose()
    onChange()
    wide.addEventListener?.('change', onChange)
    return () => wide.removeEventListener?.('change', onChange)
  }, [open, onClose])

  const primary = [
    { key: 'all', to: shopHref(SHOP_LINKS.all), label: t('nav.panel.all'), count: TOTAL },
    { key: 'new', to: shopHref(SHOP_LINKS.new), label: t('nav.panel.new') },
    { key: 'oils', to: shopHref(SHOP_LINKS.oils), label: t('nav.oils') },
    { key: 'samples', to: shopHref(SHOP_LINKS.samples), label: t('nav.samples', { vial }) },
    { key: 'gifting', to: shopHref(SHOP_LINKS.gifting), label: t('nav.gifting') },
    { key: 'finder', to: SCENT_FINDER, label: t('nav.finder') },
  ]

  const current = (to) => (isCurrent(to) ? 'page' : undefined)

  return (
    <div
      className={classNames('fixed inset-0 z-50 lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')}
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
              {primary.map((item) => (
                <li key={item.key} className="border-b border-snow-200">
                  <OverlayLink
                    to={item.to}
                    go={go}
                    aria-current={current(item.to)}
                    className="group flex items-baseline gap-3 py-[15px] text-ink-950"
                  >
                    <span
                      className={classNames(
                        'font-display text-[1.5rem] font-light leading-tight tracking-[-0.015em] rtl:font-display-ar rtl:text-[1.4rem] rtl:font-normal rtl:leading-snug rtl:tracking-normal',
                        UNDERLINE,
                      )}
                    >
                      {item.label}
                    </span>
                    {item.count != null && (
                      <Count n={item.count} className="font-sans text-[12px] text-snow-600 [font-feature-settings:'tnum'] rtl:font-sans-ar" />
                    )}
                  </OverlayLink>
                </li>
              ))}
            </ul>

            <p id={`${uid}-families`} className="t-eyebrow mt-10 text-snow-600">
              {t('nav.panel.byFamily')}
            </p>
            <ul aria-labelledby={`${uid}-families`} className="mt-3">
              {STOCKED_FAMILIES.map((family) => {
                const to = shopHref({ families: [family.id] })
                return (
                  <li key={family.id}>
                    <OverlayLink
                      to={to}
                      go={go}
                      aria-current={current(to)}
                      className="group flex items-center gap-3.5 py-[11px] text-ink-950"
                    >
                      <Swatch family={family.id} size={12} />
                      <span className={classNames('font-sans text-[16px] leading-snug rtl:font-sans-ar', UNDERLINE)}>
                        {tr(family.short)}
                      </span>
                      <Count
                        n={FAMILY_COUNTS[family.id]}
                        className="ms-auto font-sans text-[13px] text-snow-600 [font-feature-settings:'tnum'] rtl:font-sans-ar"
                      />
                    </OverlayLink>
                  </li>
                )
              })}
            </ul>

            {/* The language switch, then Contact: the same order as the desktop bar. */}
            <div className="mt-8 border-t border-snow-400/40">
              <LanguageSwitch variant="menu" onSwitch={onClose} className="border-b border-snow-200" />
              <OverlayLink
                to={CONTACT}
                go={go}
                aria-current={current(CONTACT)}
                className="group flex items-center py-4 font-sans text-[12px] font-medium uppercase tracking-label text-ink-950 rtl:font-sans-ar rtl:text-[15px] rtl:normal-case rtl:tracking-normal"
              >
                <span className={UNDERLINE}>{t('contact')}</span>
              </OverlayLink>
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
