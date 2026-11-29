import { useId } from 'react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { SHOP_CATEGORIES } from '../../lib/shop-url'

/**
 * The catalogue's main categories, under the banners: All Perfumes, All Over
 * Spray, Home Spray — one at a time, as native radios (one tab stop, arrow
 * keys), each with how many products it would show.
 *
 * category  'all' | 'all-over-spray' | 'home-spray'
 * counts    { [id]: n } (useCatalogue().categoryCounts.shown)
 * onChange  onChange(id)
 */
export default function CategoryTabs({ category, counts, onChange, className }) {
  const { lang, t, tc } = useLocale()
  const name = useId()

  return (
    <div
      className={classNames(
        'relative -mx-[var(--gutter)] overflow-x-auto overscroll-x-contain px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <fieldset className="min-w-max border-b border-snow-200 md:min-w-0">
        <legend className="sr-only">{t('shop.category.label')}</legend>
        <div className="flex gap-x-7 sm:gap-x-10 lg:gap-x-14">
          {SHOP_CATEGORIES.map((id) => {
            const on = category === id
            const count = counts?.[id] ?? 0
            return (
              <label key={id} className="group relative flex shrink-0 cursor-pointer items-baseline py-4 sm:py-5">
                <input
                  type="radio"
                  name={name}
                  value={id}
                  checked={on}
                  onChange={() => onChange(id)}
                  className="peer sr-only"
                />
                <span
                  className={classNames(
                    'inline-flex items-baseline gap-2 whitespace-nowrap font-display text-[17px] font-normal leading-none tracking-[-0.005em] transition-colors duration-400 ease-house rtl:font-display-ar rtl:text-[18px] rtl:tracking-normal sm:text-[20px] rtl:sm:text-[21px]',
                    'peer-focus-visible:ring-2 peer-focus-visible:ring-ink-950 peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-snow-50',
                    on ? 'text-ink-950' : 'text-snow-600 group-hover:text-ink-950',
                  )}
                >
                  {t(`shop.category.${id}`)}
                  <span aria-hidden="true" className="t-figure text-[11px] font-normal leading-none text-snow-600">
                    {formatNumber(count, lang)}
                  </span>
                </span>
                <span className="sr-only"> ({tc('catalogue.count', count)})</span>
                <span
                  aria-hidden="true"
                  className={classNames(
                    'absolute inset-x-0 -bottom-px h-[2px] origin-left bg-ink-950 transition-transform duration-600 ease-house motion-reduce:transition-none rtl:origin-right',
                    on ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </label>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
