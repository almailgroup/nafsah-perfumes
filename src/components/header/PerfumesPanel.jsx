import { useId } from 'react'
import { FORMAT_BY_ID, CONCENTRATIONS } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatMl } from '../../lib/format'
import { sameShop, shopHref } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { SCENT_FINDER } from '../../router/router-context'
import { Eyebrow, Lozenge, Swatch, Wrap } from '../ui/Ornament'
import { FAMILY_COUNTS, SHOP_LINKS, STOCKED_FAMILIES, TOTAL, oilShare } from './counts'
import { Count, UNDERLINE } from './parts'

function ColumnHead({ id, children }) {
  return (
    <p id={id} className="t-eyebrow flex items-center gap-3 border-b border-snow-400/35 pb-4 text-snow-600">
      {children}
    </p>
  )
}

/**
 * The Perfumes panel under the desktop bar (docs/redesign.md §2): Shop,
 * By family, By strength, and the Scent Finder on black. Every link is a
 * /shop address built by shopHref, so it lands on exactly the view it names;
 * the one the shopper is on reads as current. `current` is the parsed /shop
 * address when /shop is the page, else null. `onNavigate` runs after any of
 * its links is followed (the header folds the panel away).
 *
 * Rendered closed as well as open, so it can fade: shut, it is invisible and
 * inert — out of the tab order and the accessibility tree.
 */
export default function PerfumesPanel({ id, open, current = null, onNavigate, holdProps, scrimProps }) {
  const { lang, t, tr } = useLocale()
  const uid = useId()
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)

  const isCurrent = (filters) => Boolean(current) && sameShop(current, filters)
  const linkProps = (filters) => ({
    to: shopHref(filters),
    onNavigate,
    'aria-current': isCurrent(filters) ? 'page' : undefined,
  })

  const primary = [
    { key: 'all', label: t('nav.panel.all'), count: TOTAL },
    { key: 'new', label: t('nav.panel.new') },
    { key: 'oils', label: t('nav.panel.oils') },
    { key: 'samples', label: t('nav.samples', { vial }) },
  ]

  // The quiet rows of columns two and three: a label and, at the end, a
  // figure. The bar's thick underline would be too heavy at this size, and
  // a dimmed row would read as unavailable: the label takes a fine rule
  // under the pointer, and keeps it on the view the shopper is on (UNDERLINE).
  const row = 'group flex items-center gap-3 py-[7px] text-ink-950'
  const rowLabel = classNames('font-sans text-[15px] font-normal leading-snug rtl:font-sans-ar rtl:text-[15px]', UNDERLINE)
  const figure = 'ms-auto ps-4 font-sans text-[13px] text-snow-600 [font-feature-settings:"tnum"] rtl:font-sans-ar'

  return (
    <div
      id={id}
      {...(open ? {} : { inert: '', 'aria-hidden': true })}
      className={classNames(
        'absolute inset-x-0 top-full z-20 duration-400 ease-house',
        // Shown at once on opening (a Tab straight after Enter must find the
        // links), hidden only once the fade out has finished.
        open ? 'visible opacity-100 transition-opacity' : 'invisible opacity-0 transition-[opacity,visibility]',
      )}
    >
      {/* The page dims under the open panel; mounted only while open, so a
          shut panel adds nothing to the page's height. */}
      {open && (
        <div
          aria-hidden="true"
          {...scrimProps}
          className="absolute inset-x-0 top-0 h-[100dvh] animate-fade-in bg-ink-950/[0.14]"
        />
      )}
      <div
        {...holdProps}
        className={classNames(
          'relative border-b border-snow-400/40 bg-snow-50 shadow-[0_44px_70px_-52px_rgba(11,11,11,0.55)]',
          'transition-transform duration-600 ease-house',
          open ? 'translate-y-0' : '-translate-y-1.5',
        )}
      >
        <Wrap className="grid grid-cols-[1.2fr_1fr_1fr_1.1fr] gap-x-8 pb-12 pt-10 xl:grid-cols-[1.15fr_1fr_1fr_1fr] xl:gap-x-14">
          <div>
            <ColumnHead id={`${uid}-shop`}>{t('nav.panel.shop')}</ColumnHead>
            <ul aria-labelledby={`${uid}-shop`} className="mt-5 space-y-1.5">
              {primary.map((item) => (
                <li key={item.key}>
                  <Link
                    {...linkProps(SHOP_LINKS[item.key])}
                    className="group inline-flex items-baseline gap-2.5 py-1 text-ink-950"
                  >
                    <span
                      className={classNames(
                        'text-balance font-display text-[clamp(1.125rem,0.6rem+0.85vw,1.375rem)] font-light leading-tight tracking-[-0.012em] rtl:font-display-ar rtl:text-[clamp(1.1rem,0.6rem+0.8vw,1.3rem)] rtl:font-normal rtl:leading-normal rtl:tracking-normal',
                        UNDERLINE,
                      )}
                    >
                      {item.label}
                    </span>
                    {item.count != null && (
                      <Count
                        n={item.count}
                        className="font-sans text-[12px] text-snow-600 [font-feature-settings:'tnum'] rtl:font-sans-ar"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnHead id={`${uid}-family`}>{t('nav.panel.byFamily')}</ColumnHead>
            <ul aria-labelledby={`${uid}-family`} className="mt-4">
              {STOCKED_FAMILIES.map((family) => (
                <li key={family.id}>
                  <Link {...linkProps({ families: [family.id] })} className={row}>
                    <Swatch family={family.id} size={11} />
                    <span className={rowLabel}>{tr(family.short)}</span>
                    <Count n={FAMILY_COUNTS[family.id]} className={figure} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnHead id={`${uid}-strength`}>{t('nav.panel.byStrength')}</ColumnHead>
            <ul aria-labelledby={`${uid}-strength`} className="mt-4">
              {CONCENTRATIONS.map((concentration) => (
                <li key={concentration.id}>
                  <Link {...linkProps({ concentrations: [concentration.id] })} className={row}>
                    <span className={rowLabel}>{tr(concentration)}</span>
                    <span className={figure}>{oilShare(concentration.id, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            {/* One link, the whole card: its name is everything it says. */}
            <Link
              to={SCENT_FINDER}
              onNavigate={onNavigate}
              className="band-dark group flex h-full min-h-[15.5rem] flex-col p-6 xl:p-8"
            >
              <Eyebrow tone="dark" as="span">
                {t('finder.teaser.eyebrow')}
              </Eyebrow>
              <span className="t-h3 mt-4 block max-w-[16ch] text-balance text-snow-50">{t('finder.teaser.title')}</span>
              <span className="t-small mt-3 flex items-center gap-2.5 text-snow-300">
                <Lozenge tone="light" size={4} />
                {t('finder.teaser.duration')}
              </span>
              <span className="mt-auto block pt-7">
                <span className="btn-paper w-full px-5 group-hover:bg-snow-200">
                  <span className="xl:hidden">{t('finder.intro.start')}</span>
                  <span className="hidden xl:inline">{t('finder.teaser.cta')}</span>
                </span>
              </span>
            </Link>
          </div>
        </Wrap>
      </div>
    </div>
  )
}
