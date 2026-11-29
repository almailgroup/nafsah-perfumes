import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DEAL_PRODUCTS, PRODUCTS, PRODUCTS_BY_ID } from '../../data/products'
import { policyVars } from '../../data/policy'
import { useLocale } from '../../i18n/locale-context'
import { BUNDLES_ON_SALE } from '../../lib/bundles'
import { classNames, formatNumber } from '../../lib/format'
import { Link } from '../../router/RouterProvider'
import { SHIPPING, collectionPath } from '../../router/router-context'
import { ArchVial } from '../ui/Arch'
import { Eyebrow } from '../ui/Ornament'

// Newest first, ties in catalogue order: the newest fragrance on sale.
const NEWEST = [...PRODUCTS].filter((p) => p.isNew).sort((a, b) => b.year - a.year)[0] ?? null

/**
 * The house's offers, each one built from data the shop already holds, so a
 * banner never promises what the shop does not sell: the deals (while there
 * are any), the bundles (while any is on sale), the newest fragrance, and
 * complimentary delivery when fewer than two of those exist. Grounds alternate black and fog.
 */
function useBanners() {
  const { lang, t, tr } = useLocale()
  const banners = [
    {
      id: 'collection',
      tone: 'dark',
      image: {
        src: '/images/banners/nafsah-desert-night.jpg',
        webp: '/images/banners/nafsah-desert-night.webp',
        webp800: '/images/banners/nafsah-desert-night-800.webp',
        alt: t('shop.banner.collection.alt'),
      },
      eyebrow: t('shop.banner.collection.eyebrow'),
      title: t('shop.banner.collection.title'),
      body: t('shop.banner.collection.body'),
      cta: t('shop.banner.collection.cta'),
      to: collectionPath('shop-all'),
    },
  ]
  if (DEAL_PRODUCTS.length) {
    banners.push({
      id: 'deals',
      tone: 'dark',
      product: DEAL_PRODUCTS[0],
      eyebrow: t('shop.banner.deals.eyebrow'),
      title: t('shop.banner.deals.title'),
      body: t('shop.banner.deals.body'),
      cta: t('shop.banner.deals.cta'),
      to: collectionPath('deals'),
    })
  }
  if (BUNDLES_ON_SALE.length) {
    banners.push({
      id: 'bundles',
      tone: 'dark',
      product: BUNDLES_ON_SALE[0].items[0].product,
      eyebrow: t('shop.banner.bundles.eyebrow'),
      title: t('shop.banner.bundles.title'),
      body: t('shop.banner.bundles.body'),
      cta: t('shop.banner.bundles.cta'),
      to: collectionPath('bundles-gifts'),
    })
  }
  if (NEWEST) {
    banners.push({
      id: 'new',
      tone: 'fog',
      product: NEWEST,
      eyebrow: t('shop.banner.new.eyebrow'),
      title: t('shop.banner.new.title'),
      body: t('shop.banner.new.body', { name: tr(NEWEST.name), tagline: tr(NEWEST.tagline) }),
      cta: t('shop.banner.new.cta'),
      to: collectionPath('new-arrivals'),
    })
  }
  banners.push({
    id: 'delivery',
    tone: 'fog',
    product: PRODUCTS_BY_ID['ambre-royale'] ?? PRODUCTS[0],
    eyebrow: t('shop.banner.delivery.eyebrow'),
    title: t('shop.banner.delivery.title'),
    body: t('shop.banner.delivery.body', { threshold: policyVars(lang).threshold }),
    cta: t('shop.banner.delivery.cta'),
    to: `${SHIPPING}#what-delivery-costs`,
  })
  // Three slides: the collection, then the offers; delivery only to make up the count.
  return banners.slice(0, 3)
}

/** The banner's words: eyebrow, title, one line and the button. */
function BannerCopy({ banner, headingLevel: Heading, dark, compact }) {
  return (
    <div className="min-w-0">
      <Eyebrow tone={dark ? 'dark' : 'paper'}>{banner.eyebrow}</Eyebrow>
      <Heading className="t-h2x mt-3 text-balance text-[clamp(1.6rem,1rem+3vw,3.4rem)] sm:mt-4">{banner.title}</Heading>
      <p className={classNames('t-copy mt-3 max-w-[42ch] sm:mt-4', compact && 'max-sm:hidden', dark ? 'text-snow-300' : 'text-snow-600')}>
        {banner.body}
      </p>
      <Link to={banner.to} className={classNames(compact ? 'mt-4' : 'mt-6', 'w-full sm:mt-8 sm:w-auto', dark ? 'btn-paper' : 'btn-ink')}>
        {banner.cta}
      </Link>
    </div>
  )
}

function Banner({ banner, headingLevel, compact }) {
  const dark = banner.tone === 'dark'

  // The collection banner: the words on the left, the picture on the right
  // (stacked, picture first, on a phone), on the same dark ground and in the
  // same frame as the drawn banners.
  if (banner.image) {
    return (
      <div className="on-dark grid h-full items-center overflow-hidden bg-ink-950 text-snow-50 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className={classNames('order-2 px-6 sm:px-10 sm:py-10 lg:order-1 lg:py-12 lg:pe-6 lg:ps-16', compact ? 'py-6' : 'py-8')}>
          <BannerCopy banner={banner} headingLevel={headingLevel} dark compact={compact} />
        </div>
        <picture className="order-1 block aspect-[16/9] w-full lg:order-2">
          <source type="image/webp" srcSet={`${banner.image.webp800} 800w, ${banner.image.webp} 1600w`} sizes="(min-width: 1024px) 60vw, 100vw" />
          <img
            src={banner.image.src}
            alt={banner.image.alt}
            width={1600}
            height={900}
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
    )
  }

  return (
    <div
      className={classNames(
        'grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 overflow-hidden px-6 sm:gap-x-10 sm:px-10 sm:py-10 lg:px-16 lg:py-12',
        compact ? 'py-6' : 'py-8',
        dark ? 'on-dark bg-ink-950 text-snow-50' : 'bg-snow-100 text-ink-950',
      )}
    >
      <BannerCopy banner={banner} headingLevel={headingLevel} dark={dark} compact={compact} />
      <ArchVial
        product={banner.product}
        tone={dark ? 'dark' : 'paper'}
        ratio="3 / 4.4"
        lattice
        className="w-[30vw] max-w-[9.5rem] shrink-0 sm:w-56 sm:max-w-none lg:w-72"
      />
    </div>
  )
}

/**
 * The promotional banners at the top of the homepage and of /shop: one
 * offer at a time, swiped on a phone or moved with the arrows and the dots
 * (it never moves by itself). Each banner is a slide group with its own
 * heading and one link.
 *
 * headingLevel  the element for each banner's title (h2 by default)
 * compact       on a phone, drop the body line and tighten the padding, so
 *               the products below are a short scroll away (/shop)
 */
export default function PromoBanners({ headingLevel = 'h2', compact = false, className }) {
  const { lang, t, isRtl } = useLocale()
  const banners = useBanners()
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)
  const total = banners.length

  const onScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setIndex(Math.round(Math.abs(track.scrollLeft) / track.clientWidth))
  }, [])

  useEffect(() => {
    onScroll()
  }, [onScroll, lang])

  const go = (next) => {
    const track = trackRef.current
    if (!track) return
    const target = (next + total) % total
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: (isRtl ? -1 : 1) * target * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  const Back = isRtl ? ChevronRight : ChevronLeft
  const Forward = isRtl ? ChevronLeft : ChevronRight
  const control =
    'grid h-10 w-10 place-items-center border border-snow-300 bg-snow-50 text-ink-950 transition-colors duration-300 hover:border-ink-950'

  return (
    <section aria-roledescription="carousel" aria-label={t('shop.banners.label')} className={className}>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((banner, i) => (
          <div
            key={banner.id}
            role="group"
            aria-roledescription="slide"
            aria-label={t('shop.banners.go', { n: formatNumber(i + 1, lang), total: formatNumber(total, lang) })}
            className="w-full shrink-0 snap-start snap-always"
          >
            <Banner banner={banner} headingLevel={headingLevel} compact={compact} />
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="-ms-2.5 flex items-center">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => go(i)}
                aria-label={t('shop.banners.go', { n: formatNumber(i + 1, lang), total: formatNumber(total, lang) })}
                aria-current={i === index ? 'true' : undefined}
                className="group grid h-11 w-11 place-items-center"
              >
                <span
                  className={classNames(
                    'block h-px transition-all duration-500',
                    i === index ? 'w-7 bg-ink-950' : 'w-4 bg-snow-400 group-hover:bg-snow-600',
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label={t('shop.banners.prev')} className={control}>
              <Back aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label={t('shop.banners.next')} className={control}>
              <Forward aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
