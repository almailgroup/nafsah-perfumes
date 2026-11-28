import { useId } from 'react'
import { FAMILIES } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { Swatch } from '../ui/Ornament'

/**
 * The families as tabs across the top of the grid (docs/redesign.md §5.3):
 * "All", then the seven, each with its liquid swatch and how many
 * fragrances it would add with every other filter as it is. Several may be
 * on at once (either-or); "All" clears them. Toggle buttons (aria-pressed)
 * in a labelled group, since more than one can be pressed — not a tablist.
 *
 * selected   family ids on (useCatalogue().families)
 * counts     { [familyId]: n } (useCatalogue().counts.families)
 * onToggle   onToggle(familyId); onAll() clears the families
 *
 * Phones: one row that scrolls sideways, edge to edge; from sm the row
 * wraps on the page's measure.
 */
export default function FamilyTabs({ selected, counts, onToggle, onAll, className }) {
  const { lang, t, tc, tr } = useLocale()
  const labelId = useId()
  const all = selected.length === 0
  const allCount = FAMILIES.reduce((sum, family) => sum + (counts?.[family.id] ?? 0), 0)

  const tab = (pressed) =>
    classNames(
      'group inline-flex h-10 shrink-0 items-center gap-2.5 border px-3.5 font-sans text-[14px] leading-none text-ink-950 transition-colors duration-400 ease-house rtl:font-sans-ar sm:px-4',
      // Fog at rest, an ornament line under the pointer, white with a black
      // line once chosen: three steps that read without a hue.
      pressed ? 'border-ink-950 bg-snow-50' : 'border-snow-100 bg-snow-100 hover:border-snow-400',
    )
  const figure = 't-figure text-[11px] font-normal leading-none text-snow-600'

  return (
    <div role="group" aria-labelledby={labelId} className={className}>
      <h2 id={labelId} className="sr-only">
        {t('shop.families')}
      </h2>
      <ul className="relative -mx-[var(--gutter)] flex gap-2 overflow-x-auto overscroll-x-contain px-[var(--gutter)] py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        <li className="shrink-0">
          <button type="button" aria-pressed={all} onClick={onAll} className={tab(all)}>
            {t('shop.allFamilies')}
            <span aria-hidden="true" className={figure}>
              {formatNumber(allCount, lang)}
            </span>
            <span className="sr-only"> ({tc('catalogue.count', allCount)})</span>
          </button>
        </li>
        {FAMILIES.map((family) => {
          const pressed = selected.includes(family.id)
          const count = counts?.[family.id] ?? 0
          return (
            <li key={family.id} className="shrink-0">
              <button
                type="button"
                aria-pressed={pressed}
                onClick={() => onToggle(family.id)}
                className={classNames(tab(pressed), !pressed && count === 0 && '!text-snow-600')}
              >
                <Swatch family={family.id} size={10} />
                {tr(family.short)}
                <span aria-hidden="true" className={figure}>
                  {formatNumber(count, lang)}
                </span>
                <span className="sr-only"> ({tc('catalogue.count', count)})</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
