import { useId, useMemo } from 'react'
import AddToCart from './AddToCart'
import CardMedia from './CardMedia'
import WishlistButton from './WishlistButton'
import { formatOf } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { cardOffer, sanitizeFilters } from '../../lib/catalogue'
import { classNames, formatNumber, formatPrice } from '../../lib/format'

const HEADINGS = new Set(['h2', 'h3', 'h4'])

// The image's one movement: a slow 3% scale under a mouse, never on touch
// and never under reduced motion.
const ZOOM =
  'transition-transform duration-800 ease-house will-change-transform motion-reduce:transition-none ' +
  '[@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:group-hover:scale-[1.03]'

/**
 * ProductCard v4: a 4:5 image tile on fog with the bottle (or its
 * photograph) large and centred, one small badge in the image's top-start
 * corner where it means something, its kind and wearer (cardTag), the name, one line of description, the
 * price in KWD, and a full-width black Add to cart.
 *
 * product     the fragrance
 * filters     the catalogue's filters (useCatalogue().filters), or any part of
 *             them: the view (`format`), the price range and the
 *             concentrations decide the format the card adds and the price it
 *             shows (lib/catalogue cardOffer). None: the 'all' view.
 * view        shorthand for filters.format: 'all' | 'spray' | 'oil' | 'sample'
 * formatId    pin the format the card adds (and the label on the bottle), if
 *             the fragrance offers it — e.g. the ritual's tola
 * gift        the gift landing: the card adds as a gift (the bag opens on its
 *             gift panel)
 * quickAdd    false leaves the Add to cart button off
 * onOpen      onOpen(product, formatId): the image and the name open the
 *             product page, on the format the card shows
 * headingLevel  'h3' (default) | 'h2' | 'h4' — the name's heading
 * className   on the <article>
 *
 * The badge is one of, in this order: the deal ("−15%", from the usual
 * price cardOffer returns as compareAtFils), New, Bestseller — or nothing.
 * The price is the view's: "from" only when the view sells more than one
 * size, and on a deal the usual price struck through beside it.
 *
 * Two tab stops: the name (which opens the product) and Add to cart. The
 * image is a pointer target for the same action as the name, not a second
 * stop. Under a mouse the image scales by 3% on hover and nothing else
 * moves; the button is always there, on every screen.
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
  // A pinned format shows its own price; otherwise the view's.
  const pinned = format.id !== offer.format.id
  const priceFils = pinned ? format.priceFils : offer.priceFils
  const compareAtFils = pinned ? (format.compareAtFils ?? null) : offer.compareAtFils
  const from = !pinned && offer.from

  const name = tr(product.name)
  const open = () => onOpen?.(product, format.id)

  return (
    <article
      aria-labelledby={`${uid}-name`}
      className={classNames('group relative flex h-full flex-col', className)}
    >
      {/* The image: a pointer target for the same action as the name, not a
          second tab stop. */}
      <div onClick={open} className="cursor-pointer">
        <CardMedia product={product} formatId={format.id} zoom={ZOOM}>
          <Badge product={product} priceFils={priceFils} compareAtFils={compareAtFils} />
        </CardMedia>
      </div>
      {/* The heart, over the picture's top-end corner (the badge holds the start). */}
      <WishlistButton product={product} className="absolute end-2 top-2 z-[2] sm:end-3 sm:top-3" />

      <div className="flex min-w-0 flex-1 flex-col pt-3.5 sm:pt-4">
        <p className="mb-1.5 font-sans text-[11px] font-medium uppercase leading-[1.35] tracking-[0.12em] text-snow-600 rtl:font-sans-ar rtl:text-[12px] rtl:normal-case rtl:tracking-normal sm:text-[11px]">
          {cardTag(product, t)}
        </p>
        <Heading
          id={`${uid}-name`}
          className="font-display text-[15.5px] font-normal leading-snug tracking-[0.005em] text-ink-950 sm:text-[17px] rtl:font-display-ar rtl:text-[17px] rtl:leading-[1.45] rtl:tracking-normal rtl:[word-spacing:.12em] sm:rtl:text-[19px]"
        >
          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            className="tap text-start decoration-1 underline-offset-[5px] hover:underline"
          >
            {name}
            <span className="sr-only"> — {t('viewDetails')}</span>
          </button>
        </Heading>
        <p className="mt-0.5 truncate font-sans text-[13px] leading-normal text-snow-600 sm:text-[13.5px] rtl:font-sans-ar rtl:text-[13.5px] rtl:leading-relaxed sm:rtl:text-[14px]">
          {tr(product.tagline)}
        </p>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2 text-ink-950 sm:pt-2.5">
          {from && <span className="font-sans text-[12px] text-snow-600 rtl:font-sans-ar">{t('from')}</span>}
          <span className="t-figure text-[14px] leading-tight sm:text-[15px] rtl:text-[14px] sm:rtl:text-[15px]">
            {formatPrice(priceFils, lang)}
          </span>
          {compareAtFils && (
            <s className="t-figure text-[12.5px] font-normal leading-tight text-snow-600 sm:text-[13px] rtl:text-[12.5px] sm:rtl:text-[13px]">
              <span className="sr-only">{t('shop.deal.was', { price: '' })}</span>
              {formatPrice(compareAtFils, lang)}
            </s>
          )}
        </p>
      </div>

      {quickAdd && <AddToCart product={product} formatId={format.id} gift={gift} className="mt-3.5 sm:mt-4" />}
    </article>
  )
}

/**
 * What the fragrance is and who it is for: "Perfume · Women's". A home
 * spray is for the room, so it names its kind alone.
 */
function cardTag(product, t) {
  const category = product.category ?? 'perfume'
  const kind = t(`shop.card.kind.${category}`)
  if (category === 'home-spray' || !product.gender) return kind
  return t('shop.card.tag', { kind, wearer: t(`shop.card.wearer.${product.gender}`) })
}

/**
 * The one badge in the image's top-start corner: a deal as its saving
 * ("−15%", a black chip), else New, else Bestseller (set small in ink on the
 * ground, no chip), else nothing.
 */
function Badge({ product, priceFils, compareAtFils }) {
  const { lang, t } = useLocale()
  const place =
    'absolute start-3 top-3 z-[1] font-sans text-[10px] font-medium uppercase leading-none tracking-[0.16em] rtl:font-sans-ar rtl:text-[12px] rtl:normal-case rtl:tracking-normal sm:start-4 sm:top-4 sm:text-[10.5px] sm:rtl:text-[12.5px]'

  if (compareAtFils && compareAtFils > priceFils) {
    const off = Math.round((1 - priceFils / compareAtFils) * 100)
    const percent = formatNumber(off, lang)
    return (
      <span className={classNames(place, 'bg-ink-950 px-2 py-[5px] text-snow-50 sm:px-2.5 sm:py-1.5')}>
        {off >= 1 ? (
          <>
            <span aria-hidden="true">{t('shop.card.off', { percent })}</span>
            <span className="sr-only">{t('shop.card.offLabel', { percent })}</span>
          </>
        ) : (
          t('shop.deal.flag')
        )}
      </span>
    )
  }
  const flag = product.isNew ? t('newBadge') : product.bestseller ? t('bestsellerBadge') : null
  if (!flag) return null
  return <span className={classNames(place, 'py-[5px] text-ink-950 sm:py-1.5')}>{flag}</span>
}
