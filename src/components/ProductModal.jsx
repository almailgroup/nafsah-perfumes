import { useEffect, useRef, useState } from 'react'
import { Gift, Minus, Plus, X, Zap } from 'lucide-react'
import FormatToggle from './product/FormatToggle'
import LayeringGuide from './product/LayeringGuide'
import OlfactoryPyramid from './product/OlfactoryPyramid'
import NotifyMe from './product/NotifyMe'
import ProductFacts from './product/ProductFacts'
import ScentProfile from './product/ScentProfile'
import { CompleteOrderProduct } from './product/CompleteOrder'
import ShareButton from './product/ShareButton'
import WishlistButton from './product-card/WishlistButton'
import { keyNotes } from './product/derive'
import RatingBadge from './reviews/RatingBadge'
import ReviewsSection from './reviews/ReviewsSection'
import DeliveryBadge from './trust/DeliveryBadge'
import { TryFirstBanner } from './trust/TryFirst'
import WhatsAppIcon from './ui/WhatsAppIcon'
import { whatsappHref } from '../data/contact'
import { productPath } from '../router/routes'
import { ArchVial } from './ui/Arch'
import { Eyebrow } from './ui/Ornament'
import { MAX_QTY, useCart } from '../context/cart-context'
import { CATALOGUE_NUMBERS, formatOf, isSoldOut } from '../data/products'
import { FAMILY_BY_ID, FORMAT_BY_ID } from '../data/taxonomy'
import { useOverlay } from '../hooks/useOverlay'
import { useLocale } from '../i18n/locale-context'
import { classNames, formatMl, formatNumber, formatOrdinal, formatPrice } from '../lib/format'

const TITLE_ID = 'product-modal-title'
// The reviews block's wrapper; ReviewsSection itself carries id="reviews".
const REVIEWS_ID = 'product-reviews'

const QTY_BUTTON = 'grid h-10 w-10 place-items-center text-snow-600 transition-colors duration-300'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** A ruled section of the page; its heading is the house eyebrow, lozenge first. */
function Section({ id, title, lede, children, className }) {
  return (
    <section aria-labelledby={id} className={classNames('mt-12 border-t border-snow-200 pt-10', className)}>
      <Eyebrow as="h3" id={id}>
        {title}
      </Eyebrow>
      {lede && <p className="t-body mt-3 max-w-[36rem] text-snow-600">{lede}</p>}
      <div className="mt-7">{children}</div>
    </section>
  )
}

/**
 * The product page, as an overlay. There is no router here and no second URL:
 * a fragrance opens over the catalogue, fills the screen, and closes back onto
 * the grid position it came from.
 *
 * One scroll for the whole page. On large screens the vial plate stays put
 * while the column beside it scrolls through the purchase, the composition,
 * the profile, the layering and the reviews; once the purchase block has
 * scrolled away, a slim bar at the foot of the column keeps it in reach.
 *
 * `onOpenProduct(product)` swaps the overlay to another fragrance; the
 * layering guide's links to partner scents are its caller.
 *
 * `initialFormatId` is the format the card was showing, so the page opens on
 * the size and price the shopper just saw. The layering guide's swap passes
 * none: a partner fragrance starts on its first format.
 */
export default function ProductModal({ product, onClose, onOpenProduct, initialFormatId = null }) {
  const { addItem, openCheckout } = useCart()
  const { lang, t, tr } = useLocale()
  const panelRef = useRef(null)
  const scrollRef = useRef(null)
  const titleRef = useRef(null)
  const actionsRef = useRef(null)
  const shownId = useRef(null)
  // The choice belongs to one fragrance and one visit: opening another, or the
  // same one again, starts on the format it was opened with.
  const [choice, setChoice] = useState({ productId: null, formatId: null })
  // How many bottles Add to cart adds: one per visit, like the format.
  const [count, setCount] = useState({ productId: null, qty: 1 })
  const [actionsInView, setActionsInView] = useState(true)
  const isOpen = Boolean(product)

  useOverlay(isOpen, onClose, panelRef)

  // A swap from the layering guide starts the new fragrance at the top, and
  // takes focus to its name so the change is announced, not just painted.
  useEffect(() => {
    const previous = shownId.current
    shownId.current = product?.id ?? null
    if (!previous || !product || previous === product.id) return
    scrollRef.current?.scrollTo({ top: 0 })
    titleRef.current?.focus({ preventScroll: true })
  }, [product])

  // Watch the purchase block; the bar at the foot shows only while it is out of view.
  useEffect(() => {
    const root = scrollRef.current
    const target = actionsRef.current
    if (!isOpen || !root || !target || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setActionsInView(entry.isIntersecting), {
      root,
    })
    observer.observe(target)
    return () => {
      observer.disconnect()
      // The next opening starts with the bar tucked away until the observer reports.
      setActionsInView(true)
    }
  }, [isOpen])

  // Closing forgets the choice, so the next opening follows the card again.
  useEffect(() => {
    if (!isOpen) {
      setChoice({ productId: null, formatId: null })
      setCount({ productId: null, qty: 1 })
    }
  }, [isOpen])

  if (!product) return null

  const format =
    (choice.productId === product.id && formatOf(product, choice.formatId)) ||
    formatOf(product, initialFormatId) ||
    product.formats.find((entry) => !isSoldOut(entry)) ||
    product.formats[0]
  const soldOut = isSoldOut(format)
  const qty = count.productId === product.id ? count.qty : 1
  const setQty = (next) => setCount({ productId: product.id, qty: Math.min(MAX_QTY, Math.max(1, next)) })
  const notes = keyNotes(product)
  const formatLabel = tr(FORMAT_BY_ID[format.id])
  const sizeLabel = formatMl(format.ml, lang)
  const catalogue = CATALOGUE_NUMBERS[product.id]
  const family = FAMILY_BY_ID[product.family]
  const name = tr(product.name)
  const price = formatPrice(format.priceFils, lang)
  const year = formatNumber(product.year, lang, { useGrouping: false })
  // Read after each action's visible label, which has to lead its name: speech
  // input calls a button by the words it shows.
  const context = t('trust.card.addContext', { name, format: formatLabel })

  // addItem opens the cart drawer, which sits below this overlay, so hand the
  // screen over to it rather than stacking the two. A gift opens it on the gift panel.
  const handleAdd = () => {
    addItem(product, format.id, { qty })
    onClose()
  }
  // Buy now: the bottles go into the bag and the checkout opens straight
  // away, without the bag on the way. Anything already in the bag stays in
  // the order, as in a bag.
  const handleBuyNow = () => {
    addItem(product, format.id, { qty, open: false })
    onClose()
    openCheckout()
  }
  const handleGift = () => {
    addItem(product, format.id, { qty, gift: true })
    onClose()
  }

  // Scroll the page's own column, never scrollIntoView: that also shifts the
  // clipped panel and the fixed layer around it once the column hits bottom.
  const scrollToReviews = () => {
    const root = scrollRef.current
    const target = document.getElementById(REVIEWS_ID)
    if (!root || !target) return
    const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop
    root.scrollTo({ top: Math.max(0, top - 24), behavior: reducedMotion() ? 'auto' : 'smooth' })
    target.focus({ preventScroll: true })
  }

  const showBar = !actionsInView

  return (
    <div className="fixed inset-0 z-[55] flex items-stretch justify-center sm:items-center sm:p-6 lg:p-8">
      <div onClick={onClose} className="absolute inset-0 animate-fade-in bg-ink-950/40 backdrop-blur-sm" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={TITLE_ID}
        className="relative flex h-full w-full max-w-[1400px] animate-scale-in flex-col overflow-clip border border-snow-200 bg-snow-50 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)] sm:h-auto sm:max-h-[92vh] lg:h-[92vh]"
      >
        <button
          data-autofocus
          type="button"
          onClick={onClose}
          aria-label={t('closeDetails')}
          className="absolute end-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full border border-snow-200 bg-snow-50/85 text-ink-950 backdrop-blur-sm transition-colors duration-300 hover:border-snow-300 hover:bg-snow-200"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <div className="lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            {/* The vial plate: the house arch on tint, the vial on its shelf,
                lit from the reading start. Decorative art and two lines of
                record: no figure semantics, since nothing here captions an
                image. The arch is sized to its box (a size container), so it
                keeps its 3:4 whatever the column's height. */}
            <div className="relative flex flex-col justify-between gap-5 overflow-hidden border-b border-snow-200 bg-snow-50 px-6 py-6 sm:px-10 sm:py-7 lg:sticky lg:top-0 lg:h-[calc(92vh-2px)] lg:self-start lg:border-b-0 lg:border-e lg:py-9">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pe-12 lg:pe-0">
                <Eyebrow as="span">{t('product.catalogueNo', { no: formatOrdinal(catalogue, lang) })}</Eyebrow>
                {(product.isNew || product.bestseller) && (
                  <span className="t-eyebrow text-snow-600">
                    {product.isNew ? t('newBadge') : t('bestsellerBadge')}
                  </span>
                )}
              </div>

              <div className="flex h-[19rem] w-full items-center justify-center [container-type:size] sm:h-[26rem] lg:h-auto lg:min-h-0 lg:flex-1">
                <ArchVial
                  product={product}
                  formatId={format.id}
                  tone="tint"
                  lattice
                  vial={0.58}
                  floor={0.84}
                  frameInset={12}
                  photo={product.images?.[0]}
                  alt={product.images?.[0] ? tr(product.name) : undefined}
                  className="w-[min(100cqw,75cqh)]"
                />
              </div>

              <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <span className="t-eyebrow text-snow-600">{tr(family?.short ?? family)}</span>
                <span className="t-eyebrow text-snow-600">{t('product.introducedIn', { year })}</span>
              </p>
            </div>

            <div className="px-6 pt-9 sm:px-10 lg:px-12 lg:pt-11">
              <div className="max-w-[40rem]">
                {/* The top, in the order a shopper reads it: the name and its
                    number, the stars, the price, a few words on the scent, the
                    size, then how many and the buttons (or, for a sold-out
                    size, a way to hear when it is back). The rest follows. */}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pe-12">
                  <h2
                    ref={titleRef}
                    id={TITLE_ID}
                    tabIndex={-1}
                    className="t-h2x text-ink-950 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  >
                    {name}
                  </h2>
                  <span data-product="code" className="t-eyebrow text-snow-600">
                    {t('product.catalogueNo', { no: formatOrdinal(catalogue, lang) })}
                  </span>
                </div>
                <div className="mt-3 empty:hidden">
                  <RatingBadge productId={product.id} onClick={scrollToReviews} />
                </div>
                <p aria-live="polite" aria-atomic="true" data-product="price" className="mt-5 flex flex-wrap items-baseline gap-x-3">
                  <span className="t-figure text-[1.75rem] leading-none text-ink-950">{price}</span>
                  {soldOut && <span className="t-eyebrow text-snow-600">{t('product.soldOut')}</span>}
                </p>
                <p data-product="description" className="t-body mt-5 text-snow-600">
                  {tr(product.description)}
                </p>

                <div className="mt-7">
                  <p id="product-size-heading" className="t-eyebrow text-ink-950">
                    {t('product.size')}
                  </p>
                  <div className="mt-3">
                    <FormatToggle
                      product={product}
                      value={format.id}
                      variant="chips"
                      onChange={(formatId) => setChoice({ productId: product.id, formatId })}
                      labelledBy="product-size-heading"
                    />
                  </div>
                </div>

                {/* Watched for the bar at the foot, whichever of the two it holds. */}
                <div ref={actionsRef}>
                {soldOut ? (
                  <div className="mt-6">
                    <NotifyMe key={`${product.id}-${format.id}`} product={product} sizeLabel={sizeLabel} />
                  </div>
                ) : (
                  <>
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <span id="product-qty-label" className="t-eyebrow text-ink-950">
                        {t('product.qty.label')}
                      </span>
                      <div role="group" aria-labelledby="product-qty-label" className="flex items-center border border-snow-300">
                        <button
                          type="button"
                          onClick={() => qty > 1 && setQty(qty - 1)}
                          aria-disabled={qty <= 1 || undefined}
                          aria-label={t('product.qty.decrease')}
                          className={classNames(QTY_BUTTON, qty <= 1 ? 'cursor-not-allowed opacity-40' : 'hover:bg-snow-100 hover:text-ink-950')}
                        >
                          <Minus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                        <span aria-live="polite" aria-atomic="true" className="t-figure w-10 text-center text-[15px] text-ink-950">
                          {formatNumber(qty, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => qty < MAX_QTY && setQty(qty + 1)}
                          aria-disabled={qty >= MAX_QTY || undefined}
                          aria-label={t('product.qty.increase')}
                          className={classNames(QTY_BUTTON, qty >= MAX_QTY ? 'cursor-not-allowed opacity-40' : 'hover:bg-snow-100 hover:text-ink-950')}
                        >
                          <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button type="button" onClick={handleAdd} className="btn-ink w-full px-4">
                        <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                        {t('addToCart')}
                        <span className="sr-only"> — {context}</span>
                      </button>
                      <button type="button" onClick={handleBuyNow} className="btn-outline w-full px-4">
                        <Zap aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                        {t('product.buyNow')}
                        <span className="sr-only"> — {context}</span>
                      </button>
                      <button type="button" onClick={handleGift} className="btn-outline col-span-2 w-full">
                        <Gift aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                        {t('product.gift')}
                        <span className="sr-only"> — {context}</span>
                      </button>
                    </div>
                  </>
                )}
                </div>

                {/* Further down: saving and sharing, delivery and a question
                    on WhatsApp, the notes, the facts, what goes with it. */}
                <div className="mt-6 flex flex-wrap gap-2">
                  <WishlistButton product={product} variant="inline" />
                  <ShareButton product={product} />
                </div>

                <div className="mt-6 space-y-4 border-t border-snow-200 pt-5">
                  <DeliveryBadge variant="inline" />
                  {!soldOut && FORMAT_BY_ID[format.id]?.tryFirst && <TryFirstBanner variant="compact" />}
                  <a
                    href={whatsappHref(
                      t('trust.whatsapp.product', { name, url: `https://www.nafsah.com${productPath(product.id)}/` }),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 font-sans text-[14px] leading-snug text-ink-950 rtl:font-sans-ar"
                  >
                    <WhatsAppIcon className="h-[18px] w-[18px]" />
                    <span>
                      {t('trust.whatsapp.ask', { name })}{' '}
                      <span className="underline decoration-snow-400 underline-offset-4 group-hover:decoration-ink-950">
                        {t('trust.whatsapp.chat')}
                      </span>
                    </span>
                  </a>
                </div>

                <section aria-labelledby="product-about" className="mt-10">
                  <Eyebrow as="h3" id="product-about">
                    {t('product.about')}
                  </Eyebrow>
                  <p className="t-lede mt-3 text-snow-600">{tr(product.tagline)}</p>
                  {notes.length > 0 && (
                    <ul aria-label={t('product.keyNotes')} className="mt-5 flex flex-wrap gap-2">
                      {notes.map((note) => (
                        <li
                          key={note.id}
                          className="border border-snow-300 px-3 py-1.5 font-sans text-[12.5px] leading-none text-ink-950 rtl:font-sans-ar rtl:text-[13.5px]"
                        >
                          {tr(note)}
                        </li>
                      ))}
                    </ul>
                  )}
                  <ProductFacts product={product} formatId={format.id} className="mt-7" />
                </section>

                <CompleteOrderProduct key={product.id} product={product} onOpenProduct={onOpenProduct} className="mt-10" />

                {/* A product added in the admin without its notes yet shows no pyramid. */}
                {product.topNotes.length + product.heartNotes.length + product.baseNotes.length > 0 && (
                  <Section id="product-pyramid" title={t('product.pyramid.title')} lede={t('product.pyramid.lede')}>
                    <OlfactoryPyramid product={product} labelledBy="product-pyramid" />
                  </Section>
                )}

                <Section id="product-profile" title={t('product.profile.title')} lede={t('product.profile.lede')}>
                  <ScentProfile product={product} />
                </Section>

                {product.layering?.length > 0 && (
                  <Section id="product-layering" title={t('product.layering.title')}>
                    <LayeringGuide product={product} onOpenProduct={onOpenProduct} />
                  </Section>
                )}

                <div
                  id={REVIEWS_ID}
                  tabIndex={-1}
                  className="mt-12 scroll-mt-6 border-t border-snow-200 pt-10 empty:hidden focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                >
                  {/* Keyed: a swap to a partner fragrance starts a fresh review, not this one's draft. */}
                  <ReviewsSection key={product.id} product={product} />
                </div>
              </div>

              {/* The purchase, kept in reach once its block has scrolled away. */}
              <div
                aria-hidden={!showBar}
                className={classNames(
                  'sticky bottom-0 z-10 -mx-6 mt-14 border-t border-snow-200 bg-snow-50/95 px-6 py-3 backdrop-blur-sm transition-[opacity,transform,visibility] duration-300 sm:-mx-10 sm:px-10 lg:-mx-12 lg:px-12',
                  showBar ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0',
                )}
              >
                <div className="flex max-w-[40rem] items-center gap-4">
                  <p className="min-w-0 flex-1">
                    <span className="block truncate font-sans text-[13px] leading-snug text-snow-600 rtl:font-sans-ar">
                      {name}
                      {t('product.sep')}
                      {sizeLabel}
                    </span>
                    <span className="t-figure block text-[1.05rem] leading-snug text-ink-950">{price}</span>
                  </p>
                  {soldOut ? (
                    <span className="t-eyebrow shrink-0 text-snow-600">{t('product.soldOut')}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAdd}
                      tabIndex={showBar ? 0 : -1}
                      className="btn-ink shrink-0 px-6"
                    >
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {t('addToCart')}
                      <span className="sr-only"> — {context}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
