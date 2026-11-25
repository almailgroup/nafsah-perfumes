import { useId, useMemo } from 'react'
import QuickAdd from './QuickAdd'
import { formatOf } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { cardOffer, sanitizeFilters } from '../../lib/catalogue'
import { classNames, formatPrice } from '../../lib/format'
import { ArchVial } from '../ui/Arch'

const HEADINGS = new Set(['h2', 'h3', 'h4'])

/**
 * ProductCard v3 (docs/redesign.md §4): an arch plate on tint with the vial
 * standing on its shelf, a tiny flag in the head (Bestseller / New) where
 * the data carries one, the name, one descriptor line, the price, and a
 * quick-add for the format the view selects.
 *
 * product     the fragrance
 * filters     the catalogue's filters (useCatalogue().filters), or any part of
 *             them: the view (`format`), the price range and the
 *             concentrations decide the format the card adds and the price it
 *             leads with (lib/catalogue cardOffer). None: the 'all' view.
 * view        shorthand for filters.format: 'all' | 'spray' | 'oil' | 'sample'
 * formatId    pin the format quick-add adds (and the label on the vial), if
 *             the fragrance offers it — e.g. the ritual's tola
 * gift        the gift landing: quick-add adds as a gift (the bag opens on its
 *             gift panel)
 * quickAdd    false leaves the button off
 * onOpen      onOpen(product, formatId): the plate and the name open the
 *             product page, on the format the card shows
 * headingLevel  'h3' (default) | 'h2' | 'h4' — the name's heading
 * className   on the <article>
 *
 * Quick-add is in the flow under the price on touch screens; with a mouse
 * it rests on the plate's shelf and comes up on hover and on keyboard focus.
 * Tab order: the name, then quick-add — the plate is a pointer target only.
 * No notes and no format toggle: the product page has those.
 */
export default function ProductCard({
  product,
  filters,
  view,
  formatId,
  gift = false,
  quickAdd = true,
  onOpen,
  headingLevel = 'h3',
  className,
}) {
  const { lang, t, tr } = useLocale()
  const uid = useId()
  const Heading = HEADINGS.has(headingLevel) ? headingLevel : 'h3'

  const offer = useMemo(() => {
    const clean = sanitizeFilters({ ...filters, ...(view ? { format: view } : {}) })
    return cardOffer(product, clean)
  }, [product, filters, view])
  const format = (formatId && formatOf(product, formatId)) || offer.format
  // The plate shows what the card sells: a 2 ml vial stands small on the shelf.
  const sample = FORMAT_BY_ID[format.id]?.kind === 'sample'

  const name = tr(product.name)
  const flag = product.isNew ? t('newBadge') : product.bestseller ? t('bestsellerBadge') : null
  const open = () => onOpen?.(product, format.id)

  return (
    <article
      aria-labelledby={`${uid}-name`}
      className={classNames('group relative grid h-full grid-cols-1 grid-rows-[auto_1fr_auto]', className)}
    >
      {/* The plate: a pointer target for the same action as the name, not a
          second tab stop. */}
      <div onClick={open} className="col-start-1 row-start-1 cursor-pointer">
        <ArchVial
          product={product}
          formatId={format.id}
          vial={sample ? 0.4 : 0.54}
          floor={0.78}
          frameInset={8}
          className="w-full transition-transform duration-600 ease-house motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1"
        >
          {flag && (
            <span className="absolute inset-x-0 top-[19%] z-[4] flex items-center justify-center gap-2 text-green-600">
              <span aria-hidden="true" className="h-px w-3 bg-gold-500/70" />
              <span className="t-eyebrow text-[10px] leading-none rtl:text-[12px]">{flag}</span>
              <span aria-hidden="true" className="h-px w-3 bg-gold-500/70" />
            </span>
          )}
        </ArchVial>
      </div>

      <div className="col-start-1 row-start-2 flex min-w-0 flex-col pt-4 sm:pt-5">
        <Heading
          id={`${uid}-name`}
          className="font-display text-[17px] font-normal leading-snug tracking-[-0.005em] text-ink-950 rtl:font-display-ar rtl:text-[18px] rtl:leading-[1.5] rtl:tracking-normal rtl:[word-spacing:.14em]"
        >
          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            className="text-start transition-colors duration-400 ease-house hover:text-green-600 group-hover:text-green-600"
          >
            {name}
            <span className="sr-only"> — {t('viewDetails')}</span>
          </button>
        </Heading>
        <p className="t-small mt-1 line-clamp-2 text-snow-600">{tr(product.tagline)}</p>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3 text-ink-950">
          {offer.from && <span className="t-eyebrow text-[10px] text-snow-600 rtl:text-[12px]">{t('from')}</span>}
          <span className="t-figure text-[15px] leading-tight rtl:text-[15px]">{formatPrice(offer.priceFils, lang)}</span>
        </p>
      </div>

      {quickAdd && (
        <QuickAdd
          product={product}
          formatId={format.id}
          gift={gift}
          shelf
          className={classNames(
            'relative z-[5] col-start-1 row-start-3 mt-3.5',
            // With a mouse: on the plate's shelf, up on hover and focus.
            '[@media(hover:hover)_and_(pointer:fine)]:row-start-1 [@media(hover:hover)_and_(pointer:fine)]:mx-2.5 [@media(hover:hover)_and_(pointer:fine)]:mb-2 [@media(hover:hover)_and_(pointer:fine)]:mt-0 [@media(hover:hover)_and_(pointer:fine)]:self-end',
            '[@media(hover:hover)_and_(pointer:fine)]:translate-y-1.5 [@media(hover:hover)_and_(pointer:fine)]:opacity-0',
            '[@media(hover:hover)_and_(pointer:fine)]:transition-[opacity,transform] [@media(hover:hover)_and_(pointer:fine)]:duration-600 [@media(hover:hover)_and_(pointer:fine)]:ease-house',
            '[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100',
            '[@media(hover:hover)_and_(pointer:fine)]:group-focus-within:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within:opacity-100',
            'motion-reduce:transition-none',
          )}
        />
      )}
    </article>
  )
}
