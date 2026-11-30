import { useId, useMemo, useState } from 'react'
import ProductCard from '../product-card/ProductCard'
import { CATEGORIES, productCategory } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { LinkCta, SectionHead, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'
import ScrollRow from './ScrollRow'

const WEARERS = ['women', 'men', 'unisex']

/** One filter chip: a toggle button, black when chosen. */
function Chip({ pressed, onClick, children, count }) {
  const { lang } = useLocale()
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={classNames(
        'inline-flex h-10 shrink-0 items-center gap-2 border px-4 font-sans text-[14px] leading-none transition-colors duration-300 rtl:font-sans-ar',
        pressed ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-300 bg-transparent text-ink-950 hover:border-ink-950',
      )}
    >
      {children}
      {count != null && (
        <span aria-hidden="true" className={classNames('t-figure text-[11px]', pressed ? 'text-snow-300' : 'text-snow-600')}>
          {formatNumber(count, lang)}
        </span>
      )}
    </button>
  )
}

/**
 * One homepage product section — Deals, New Arrivals, Best Sellers: a title,
 * a line under it, "View all" to the matching /shop collection, and its own
 * filters — All, Perfumes, All Over Spray, Home Spray, and under Perfumes
 * and All Over Spray the wearer (All, Women's, Men's, Unisex) — over the product cards: a grid
 * (four across from lg) or one row to scroll through (`layout`). A category with nothing in it yet says it is coming.
 * Renders nothing when the section has no products at all.
 *
 * id         the section's id (#deals, #new-arrivals, #best-sellers)
 * title      the heading; lede the line under it
 * products   the fragrances, in order
 * to         the "View all" address, or none
 * tone       'paper' (white ground) or 'fog'
 * layout     'grid' (default): one row to swipe on a phone, the grid from sm;
 *            'row': one row to scroll through at every size (ScrollRow)
 */
/**
 * On a phone a section is one row to swipe through, two cards and the edge
 * of the next in view, snapping card by card and running to the screen's
 * edges; from sm it is the grid. Keeps the home page short on a phone.
 */
export const SWIPE_ROW =
  '-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:snap-none sm:overflow-visible sm:px-0 sm:pb-0'

export default function Shelf({ id, title, lede, products, to, tone = 'paper', layout = 'grid', onOpenProduct }) {
  const { t, tc } = useLocale()
  const titleId = useId()
  const [category, setCategory] = useState('all')
  const [wearer, setWearer] = useState(null)

  const inCategory = useMemo(
    () => (category === 'all' ? products : products.filter((p) => productCategory(p) === category)),
    [products, category],
  )
  const shown = wearer ? inCategory.filter((p) => p.gender === wearer) : inCategory
  const countIn = (cat) => (cat === 'all' ? products.length : products.filter((p) => productCategory(p) === cat).length)
  // Who it is for matters for perfumes and all over sprays; a home spray is for the room.
  const byWearer = category === 'perfume' || category === 'all-over-spray'

  if (!products.length) return null

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={classNames('scroll-mt-24 py-12 sm:py-16 lg:py-20', tone === 'fog' ? 'bg-snow-100' : 'bg-snow-50')}
    >
      <Wrap>
        <SectionHead
          id={titleId}
          title={title}
          lede={lede}
          action={to ? <LinkCta to={to}>{t('home.sections.viewAll')}</LinkCta> : null}
        />

        <div role="group" aria-label={t('home.sections.filter', { section: title })} className="mt-7 space-y-3">
          <div className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
            {['all', ...CATEGORIES.map((entry) => entry.id)].map((id) => (
              <Chip
                key={id}
                pressed={category === id}
                count={countIn(id)}
                onClick={() => {
                  setCategory(id)
                  setWearer(null)
                }}
              >
                {t(`home.sections.cat.${id}`)}
              </Chip>
            ))}
          </div>
          {byWearer && (
            <div
              role="group"
              aria-label={t('home.sections.wearer')}
              className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
            >
              <Chip pressed={!wearer} onClick={() => setWearer(null)} count={inCategory.length}>
                {t('shop.allWearers')}
              </Chip>
              {WEARERS.map((gender) => (
                <Chip
                  key={gender}
                  pressed={wearer === gender}
                  onClick={() => setWearer(gender)}
                  count={inCategory.filter((p) => p.gender === gender).length}
                >
                  {t(`home.sections.wearer.${gender}`)}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <p aria-live="polite" className="sr-only">
          {tc('catalogue.count', shown.length)}
        </p>
        {shown.length && layout === 'row' ? (
          // Two cards and the edge of a third on a phone, three on a tablet, four from lg.
          <ScrollRow label={title} className="mt-8 gap-x-3 sm:mt-10 sm:gap-x-5 lg:gap-x-6">
            {shown.slice(0, 12).map((product, index) => (
              <Reveal
                as="li"
                key={product.id}
                delay={(index % 4) * 70}
                className="w-[44%] min-w-0 shrink-0 snap-start sm:w-[30%] lg:w-[22%]"
              >
                <ProductCard product={product} onOpen={onOpenProduct} />
              </Reveal>
            ))}
          </ScrollRow>
        ) : shown.length ? (
          <ul className={classNames(SWIPE_ROW, 'mt-8 gap-x-3 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 xl:gap-x-8')}>
            {shown.slice(0, 8).map((product, index) => (
              <Reveal as="li" key={product.id} delay={(index % 4) * 70} className="w-[44%] min-w-0 shrink-0 snap-start sm:w-auto">
                <ProductCard product={product} onOpen={onOpenProduct} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="t-copy mt-8 border-y border-snow-300 py-10 text-center text-snow-600">
            {inCategory.length
              ? t('noMatch')
              : t('home.sections.soon', { category: t(`shop.category.${category}`) })}
          </p>
        )}
      </Wrap>
    </section>
  )
}
