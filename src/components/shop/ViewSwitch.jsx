import { useId } from 'react'
import { Check } from 'lucide-react'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { VIEWS } from '../../lib/catalogue'
import { classNames, formatMl, formatNumber } from '../../lib/format'

/**
 * The view (docs/redesign.md §5.2): All formats, Sprays, Perfume oils, 2 ml
 * samples — one at a time, as native radios (one tab stop, arrow keys) —
 * and beside them "For the heat", a checkbox of its own. Each carries how
 * many fragrances choosing it would show with every other filter as it is.
 * Changing the view reprices the cards (the samples' price in the sample
 * view) and opens that view's price range.
 *
 * view       'all' | 'spray' | 'oil' | 'sample'
 * counts     { all, spray, oil, sample } (useCatalogue().viewCounts)
 * heat       whether "For the heat" is on; heatCount its count
 * onView     onView(view); onHeat(on)
 */
export default function ViewSwitch({ view, counts, heat, heatCount, onView, onHeat, className }) {
  const { lang, t, tc } = useLocale()
  const name = useId()
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)

  return (
    // Phones: one row that scrolls sideways, edge to edge, the heat flag at
    // its end; from md the views sit at the start and the flag at the end.
    <div
      className={classNames(
        'relative -mx-[var(--gutter)] overflow-x-auto overscroll-x-contain px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <div className="flex min-w-max items-stretch gap-x-7 border-b border-snow-200 md:min-w-0 md:justify-between md:gap-x-10">
        <fieldset className="min-w-0">
          <legend className="sr-only">{t('shop.view.label')}</legend>
          <div className="flex gap-x-7 sm:gap-x-9 lg:gap-x-11">
            {VIEWS.map((id) => {
              const count = counts?.[id] ?? 0
              const on = view === id
              return (
                <label key={id} className="group relative flex shrink-0 cursor-pointer items-baseline py-4">
                  <input
                    type="radio"
                    name={name}
                    value={id}
                    checked={on}
                    onChange={() => onView(id)}
                    className="peer sr-only"
                  />
                  <span
                    className={classNames(
                      'inline-flex items-baseline gap-1.5 whitespace-nowrap font-sans text-[15px] leading-none transition-colors duration-400 ease-house rtl:font-sans-ar sm:text-[16px]',
                      'peer-focus-visible:ring-2 peer-focus-visible:ring-ink-950 peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-snow-50',
                      // Unchosen views are muted (snow-600, 6.9:1); one that
                      // would show nothing says so by its 0, not by fading
                      // below AA.
                      on ? 'text-ink-950' : 'text-snow-600 group-hover:text-ink-950',
                    )}
                  >
                    {t(`shop.view.${id}`, { vial })}
                    <span aria-hidden="true" className="t-figure text-[11px] font-normal leading-none text-snow-600">
                      {formatNumber(count, lang)}
                    </span>
                  </span>
                  <span className="sr-only"> ({tc('catalogue.count', count)})</span>
                  {/* The chosen view's rule, drawn from the reading start over the hairline. */}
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

        <span aria-hidden="true" className="my-auto h-5 w-px shrink-0 bg-snow-300 md:hidden" />

        <label className="group relative flex shrink-0 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={heat}
            onChange={(event) => onHeat(event.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={classNames(
              'grid h-[18px] w-[18px] shrink-0 place-items-center border transition-colors duration-300',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-ink-950 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-snow-50',
              heat ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-600 bg-snow-50 group-hover:border-ink-950',
            )}
          >
            {heat && <Check className="h-3 w-3" strokeWidth={2} />}
          </span>
          {/* With nothing to show it steps down to the muted text, still AA. */}
          <span
            className={classNames(
              'whitespace-nowrap font-sans text-[15px] leading-none transition-colors duration-400 ease-house rtl:font-sans-ar sm:text-[16px]',
              !heat && !heatCount ? 'text-snow-600 group-hover:text-ink-950' : 'text-ink-950',
            )}
          >
            {t('shop.flag.heat')}
          </span>
          <span aria-hidden="true" className="t-figure text-[11px] font-normal leading-none text-snow-600">
            {formatNumber(heatCount ?? 0, lang)}
          </span>
          <span className="sr-only"> ({tc('catalogue.count', heatCount ?? 0)})</span>
        </label>
      </div>
    </div>
  )
}
