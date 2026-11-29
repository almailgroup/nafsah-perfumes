import { useId, useMemo, useState } from 'react'
import ProductCard from '../product-card/ProductCard'
import { CATEGORIES, GENDER_BY_ID, productCategory } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { LinkCta, SectionHead, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

const WEARERS = ['men', 'women', 'unisex']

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
 * filters — Perfumes, All Over Spray, Home Spray, and under Perfumes the
 * wearer (Men, Women, Unisex) — over the product cards (two across on a
 * phone, four from lg). A category with nothing in it yet says it is coming.
 * Renders nothing when the section has no products at all.
 *
 * id         the section's id (#deals, #new-arrivals, #best-sellers)
 * title      the heading; lede the line under it
 * products   the fragrances, in order
 * to         the "View all" address, or none
 * tone       'paper' (white ground) or 'fog'
 */
export default function Shelf({ id, title, lede, products, to, tone = 'paper', onOpenProduct }) {
  const { t, tc, tr } = useLocale()
  const titleId = useId()
  const [category, setCategory] = useState('perfume')
  const [wearer, setWearer] = useState(null)

  const inCategory = useMemo(() => products.filter((p) => productCategory(p) === category), [products, category])
  const shown = wearer ? inCategory.filter((p) => p.gender === wearer) : inCategory
  const countIn = (cat) => products.filter((p) => productCategory(p) === cat).length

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
            {CATEGORIES.map((entry) => (
              <Chip
                key={entry.id}
                pressed={category === entry.id}
                count={countIn(entry.id)}
                onClick={() => {
                  setCategory(entry.id)
                  setWearer(null)
                }}
              >
                {t(`shop.category.${entry.id}`)}
              </Chip>
            ))}
          </div>
          {category === 'perfume' && (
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
                  {tr(GENDER_BY_ID[gender])}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <p aria-live="polite" className="sr-only">
          {tc('catalogue.count', shown.length)}
        </p>
        {shown.length ? (
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:mt-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 xl:gap-x-8">
            {shown.slice(0, 8).map((product, index) => (
              <Reveal as="li" key={product.id} delay={(index % 4) * 70} className="min-w-0">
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
