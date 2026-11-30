import { useCallback, useEffect, useId, useMemo, useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ActiveFilters from '../components/catalogue/ActiveFilters'
import ProductCard from '../components/product-card/ProductCard'
import FinderInterlude from '../components/shop/FinderInterlude'
import GiftBanner from '../components/shop/GiftBanner'
import ShopToolbar from '../components/shop/ShopToolbar'
import WearerTabs from '../components/shop/WearerTabs'
import CategoryTabs from '../components/shop/CategoryTabs'
import PromoBanners from '../components/promo/PromoBanners'
import { BundleGrid } from '../components/home/Bundles'
import { EMPTY_KEEPS, interludeIndex, shopHeading } from '../components/shop/shop-logic'
import { useShopUrlSync } from '../components/shop/useShopUrlSync'
import { Lozenge, Wrap } from '../components/ui/Ornament'
import Reveal from '../components/ui/Reveal'
import { useLocale } from '../i18n/locale-context'
import { Link } from '../router/RouterProvider'
import { SCENT_FINDER } from '../router/router-context'

/**
 * Nothing found (docs/redesign.md §5.7): every filter that narrowed the grid
 * — the view, "For the heat", the families and the rest — named and
 * removable, "Clear all", and the Scent Finder.
 */
function EmptyState({ catalogue, onSettled }) {
  const { t, isRtl } = useLocale()
  const { activeChips, viewChips, removeChip, reset } = catalogue
  const chips = useMemo(() => [...viewChips, ...activeChips], [viewChips, activeChips])
  const Forward = isRtl ? ArrowLeft : ArrowRight

  return (
    <div className="flex animate-fade-in flex-col items-center border-y border-snow-400/45 px-6 py-16 text-center sm:py-24">
      <Lozenge tone="outline" size={9} />
      <h3 className="t-h3 mt-7 text-ink-950">{t('noMatch')}</h3>
      <p className="t-copy mt-3 max-w-[40ch] text-snow-600">{t('catalogue.empty.body')}</p>
      <ActiveFilters
        chips={chips}
        onRemove={removeChip}
        onEmpty={onSettled}
        showClear={false}
        className="mt-8 max-w-2xl justify-center [&>ul]:justify-center"
      />
      <button
        type="button"
        onClick={() => {
          onSettled()
          reset({ keep: EMPTY_KEEPS })
        }}
        className="btn-ink mt-9"
      >
        {t('catalogue.clearAll')}
      </button>
      <Link
        to={SCENT_FINDER}
        className="group t-small mt-7 inline-flex max-w-sm items-center gap-2 text-ink-950 underline decoration-snow-400/60 underline-offset-[6px] transition-colors hover:decoration-ink-950"
      >
        {t('catalogue.empty.finder')}
        <Forward
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
          strokeWidth={1.25}
        />
      </Link>
    </div>
  )
}

/**
 * /shop — All perfumes (docs/redesign.md §5).
 *
 * The page head (the h1 follows the family, view or flag on show), the view
 * switch with "For the heat", the family tabs, the gift banner on the gift
 * landing, the filter bar, then the grid — four columns on desktop, three on
 * a tablet, two on a phone — with the Scent Finder after the sixth card, or
 * the empty state. Everything is kept in the address (useShopUrlSync), so a
 * link, a reload, back and forward all land on the same grid.
 *
 * catalogue      useCatalogue(), held above the routes so the header and the
 *                Scent Finder drive the same state
 * onOpenProduct  onOpenProduct(product, formatId): opens the product page on
 *                the format the card shows (the 2 ml vial in the sample view)
 *
 * Render it lazily, and not keyed on the router's key: the address is read
 * on every navigation without remounting the page.
 */
export default function ShopPage({ catalogue, onOpenProduct, preset = null }) {
  useShopUrlSync(catalogue, preset)
  const locale = useLocale()
  const { t, tc } = locale
  const titleId = useId()
  const resultsId = useId()
  const resultsRef = useRef(null)

  const {
    results, filters, sort, genders, setFacet, counts, gift, setGiftLanding,
    category, setCategory, categoryCounts, collection, setCollection,
  } = catalogue

  const focusResults = useCallback(() => resultsRef.current?.focus({ preventScroll: true }), [])

  // A chip removed from the empty state can bring the grid back, and the
  // whole block — the chip that had focus with it — goes. Focus left on the
  // page itself comes back to the results.
  const empty = results.length === 0
  const wasEmpty = useRef(empty)
  useEffect(() => {
    if (wasEmpty.current === empty) return
    wasEmpty.current = empty
    if (document.activeElement === document.body) focusResults()
  }, [empty, focusResults])

  // "Shop without gifting" takes its own banner away with it: focus goes on
  // to the results it changed (their quick-adds no longer add as gifts),
  // never down to the page itself.
  const leaveGift = useCallback(() => {
    setGiftLanding(false)
    focusResults()
  }, [setGiftLanding, focusResults])

  const finderAt = interludeIndex(results.length)
  const heading = shopHeading({ ...filters, sort }, locale)
  // A category the house has not stocked yet says it is coming, rather than
  // that nothing matched.
  const soon = category !== 'all' && categoryCounts.stock[category] === 0
  const bundles = collection === 'bundles'
  // Wearers belong to the perfumes: offered on Shop All and All Perfumes.
  const wearers = category === 'all' || category === 'perfume'
  // The house banners belong to Shop All (and /shop itself); a collection
  // opens straight on its own name and products.
  const showBanners = !preset || Object.keys(preset).length === 0

  return (
    <main id="main" aria-labelledby={titleId} className="bg-snow-50 pb-24 sm:pb-32 lg:pb-40">
      <Wrap className="pt-6 sm:pt-10">
        {/* The page's name, first thing on screen: a link from the menu lands
            on "Women's" or "Deals" with its products right under it. Shop All
            keeps the house banners under its name. */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 id={titleId} tabIndex={-1} className="t-h2 text-ink-950 focus:outline-none">
              {heading.title}
            </h1>
            <p aria-live="polite" aria-atomic="true" className="t-small mt-2 text-snow-600">
              {!soon && !bundles && tc('catalogue.count', results.length)}
            </p>
          </div>
          {collection !== 'all' && (
            <button
              type="button"
              onClick={() => setCollection('all')}
              className="t-small text-ink-950 underline decoration-snow-400 underline-offset-[6px] hover:decoration-ink-950"
            >
              {t('shop.collection.clear')}
            </button>
          )}
        </div>

        {/* Compact on a phone, so the products are a short scroll away. */}
        {showBanners && (
          <div className="mt-6 sm:mt-8">
            <PromoBanners compact />
          </div>
        )}

        <CategoryTabs
          category={category}
          counts={categoryCounts.shown}
          onChange={(id) => {
            setCategory(id)
            if (id !== 'all' && id !== 'perfume') setFacet('genders', [])
          }}
          className="mt-6 sm:mt-8"
        />

        {!soon && !bundles && wearers && (
          <WearerTabs
            selected={genders}
            counts={counts.genders}
            onSelect={(id) => setFacet('genders', id ? [id] : [])}
            className="mt-5 sm:mt-6"
          />
        )}

        {gift && <GiftBanner onLeave={leaveGift} className="mt-8 sm:mt-10" />}
      </Wrap>

      {soon ? (
        <Wrap className="mt-10">
          <ComingSoon category={category} onShopAll={() => setCategory('all')} />
        </Wrap>
      ) : bundles ? (
        <Wrap className="mt-10">
          <BundleGrid onOpenProduct={onOpenProduct} />
        </Wrap>
      ) : (
        /* One container for the filter bar and the grid, so the phone bar
           stays under the header for the whole length of the results. */
        <Wrap className="mt-6 lg:mt-8">
          <ShopToolbar catalogue={catalogue} className="lg:border-t lg:border-snow-400/45 lg:pt-6" />

          <section aria-labelledby={resultsId} className="mt-6 lg:mt-10">
            <h2 id={resultsId} ref={resultsRef} tabIndex={-1} className="sr-only">
              {t('shop.results')}
            </h2>
            {empty ? (
              <EmptyState catalogue={catalogue} onSettled={focusResults} />
            ) : (
              <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16 xl:gap-x-8">
                {results.map((product, index) => (
                  <ShopTile
                    key={product.id}
                    index={index}
                    product={product}
                    filters={filters}
                    gift={gift}
                    onOpen={onOpenProduct}
                    interlude={index === finderAt}
                  />
                ))}
              </ul>
            )}
          </section>
        </Wrap>
      )}
    </main>
  )
}

/** A category the house has not stocked yet: it is coming, and every perfume is here meanwhile. */
function ComingSoon({ category, onShopAll }) {
  const { t } = useLocale()
  return (
    <div className="flex flex-col items-center border-y border-snow-400/45 px-6 py-16 text-center sm:py-24">
      <Lozenge tone="outline" size={9} />
      <h2 className="t-h3 mt-7 text-ink-950">{t('shop.soon.title')}</h2>
      <p className="t-copy mt-3 max-w-[44ch] text-snow-600">
        {t('shop.soon.body', { category: t(`shop.category.${category}`) })}
      </p>
      <button type="button" onClick={onShopAll} className="btn-ink mt-9">
        {t('shop.soon.cta')}
      </button>
    </div>
  )
}

/** One card, and the Scent Finder after it where it falls. */
function ShopTile({ product, index, filters, gift, onOpen, interlude }) {
  const card = (
    <Reveal as="li" delay={(index % 4) * 70} className="min-w-0">
      <ProductCard product={product} filters={filters} gift={gift} onOpen={onOpen} />
    </Reveal>
  )
  if (!interlude) return card
  return (
    <>
      {card}
      <Reveal as="li" delay={((index + 1) % 4) * 70} className="min-w-0">
        <FinderInterlude />
      </Reveal>
    </>
  )
}
