import { useId } from 'react'
import { Check } from 'lucide-react'
import { kindOnSale } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { VIEWS } from '../../lib/catalogue'
import { classNames, formatMl, formatNumber } from '../../lib/format'

/** The views worth offering: 'all' and each kind with a size on sale — none while only one kind sells. */
export const VIEWS_ON_SALE = (() => {
  const kinds = VIEWS.filter((id) => id !== 'all' && kindOnSale(id))
  return kinds.length > 1 ? ['all', ...kinds] : []
})()

/**
 * The format view (All formats, Sprays, Perfume oils, 2 ml samples) as a
 * column of native radios, and "For the heat" as a checkbox, for the filter
 * bar's panel and the phone sheet. The format choice shows only while more
 * than one kind of size is on sale (src/data/launch.js).
 */
export default function ViewOptions({ catalogue, className }) {
  const { lang, t, tc } = useLocale()
  const name = useId()
  const { format, setFormat, heat, setHeat, viewCounts, heatCount } = catalogue
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)
  const row = 'group flex min-h-11 cursor-pointer items-center gap-3 py-1.5'
  const box = (on, round) =>
    classNames(
      'grid h-[18px] w-[18px] shrink-0 place-items-center border transition-colors duration-300',
      round && 'rounded-full',
      'peer-focus-visible:ring-2 peer-focus-visible:ring-ink-950 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-snow-50',
      on ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-500 bg-snow-50 group-hover:border-ink-950',
    )
  const text = 'font-sans text-[15px] leading-snug text-ink-950 rtl:font-sans-ar'
  const figure = 't-figure ms-auto ps-4 text-[12px] text-snow-600'

  return (
    <div className={className}>
      {VIEWS_ON_SALE.length > 0 && (
        <fieldset className="mb-3">
          <legend className="sr-only">{t('shop.view.label')}</legend>
          {VIEWS_ON_SALE.map((id) => (
            <label key={id} className={row}>
              <input type="radio" name={name} checked={format === id} onChange={() => setFormat(id)} className="peer sr-only" />
              <span aria-hidden="true" className={box(format === id, true)}>
                {format === id && <span className="h-1.5 w-1.5 rounded-full bg-snow-50" />}
              </span>
              <span className={text}>{t(`shop.view.${id}`, { vial })}</span>
              <span aria-hidden="true" className={figure}>
                {formatNumber(viewCounts?.[id] ?? 0, lang)}
              </span>
              <span className="sr-only"> ({tc('catalogue.count', viewCounts?.[id] ?? 0)})</span>
            </label>
          ))}
        </fieldset>
      )}
      <label className={row}>
        <input type="checkbox" checked={heat} onChange={(event) => setHeat(event.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className={box(heat)}>
          {heat && <Check className="h-3 w-3" strokeWidth={2} />}
        </span>
        <span className={text}>{t('shop.flag.heat')}</span>
        <span aria-hidden="true" className={figure}>
          {formatNumber(heatCount ?? 0, lang)}
        </span>
        <span className="sr-only"> ({tc('catalogue.count', heatCount ?? 0)})</span>
      </label>
    </div>
  )
}
