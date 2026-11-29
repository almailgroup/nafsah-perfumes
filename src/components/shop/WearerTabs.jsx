import { useId } from 'react'
import { GENDER_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'

/** The wearers to browse by, in the order the house names them. */
const WEARER_ORDER = ['men', 'women', 'unisex']

/**
 * Browse the perfumes by who wears them: All, Men, Women, Unisex — one at a
 * time (toggle buttons, aria-pressed), each with how many it would show with
 * every other filter as it is. "All" lets go of the choice.
 *
 * selected  the genders filter (useCatalogue().genders)
 * counts    { [genderId]: n } (useCatalogue().counts.genders)
 * onSelect  onSelect(id) for one wearer, onSelect(null) for all
 */
export default function WearerTabs({ selected, counts, onSelect, className }) {
  const { lang, t, tc, tr } = useLocale()
  const labelId = useId()
  const current = selected.length === 1 ? selected[0] : null
  const wearers = WEARER_ORDER.filter((id) => (counts?.[id] ?? 0) > 0 || current === id)
  const allCount = WEARER_ORDER.reduce((sum, id) => sum + (counts?.[id] ?? 0), 0)

  const tab = (pressed) =>
    classNames(
      'inline-flex h-11 shrink-0 items-center gap-2.5 border px-5 font-sans text-[15px] leading-none text-ink-950 transition-colors duration-400 ease-house rtl:font-sans-ar',
      pressed ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-300 bg-snow-50 hover:border-ink-950',
    )
  const figure = (pressed) =>
    classNames('t-figure text-[11px] font-normal leading-none', pressed ? 'text-snow-300' : 'text-snow-600')

  const item = (id, label, count) => {
    const pressed = id === current
    return (
      <li key={id ?? 'all'} className="shrink-0">
        <button type="button" aria-pressed={pressed} onClick={() => onSelect(id)} className={tab(pressed)}>
          {label}
          <span aria-hidden="true" className={figure(pressed)}>
            {formatNumber(count, lang)}
          </span>
          <span className="sr-only"> ({tc('catalogue.count', count)})</span>
        </button>
      </li>
    )
  }

  return (
    <div role="group" aria-labelledby={labelId} className={className}>
      <h2 id={labelId} className="sr-only">
        {t('shop.wearers')}
      </h2>
      <ul className="relative -mx-[var(--gutter)] flex gap-2 overflow-x-auto overscroll-x-contain px-[var(--gutter)] py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {item(null, t('shop.allWearers'), allCount)}
        {wearers.map((id) => item(id, tr(GENDER_BY_ID[id]), counts?.[id] ?? 0))}
      </ul>
    </div>
  )
}
