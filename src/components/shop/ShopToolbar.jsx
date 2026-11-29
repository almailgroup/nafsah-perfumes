import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import ActiveFilters from '../catalogue/ActiveFilters'
import CheckboxList from '../catalogue/CheckboxList'
import FacetPopover from '../catalogue/FacetPopover'
import FilterSheet from '../catalogue/FilterSheet'
import NotePicker from '../catalogue/NotePicker'
import PriceRange from '../catalogue/PriceRange'
import SearchField from '../catalogue/SearchField'
import SortSelect from '../catalogue/SortSelect'
import ViewOptions, { VIEWS_ON_SALE } from './ViewOptions'
import { TOOLBAR_FACETS, TOOLBAR_KEEPS } from './shop-logic'
import { PRODUCTS } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { activeFilterCount, isFullRange, viewConcentrations } from '../../lib/catalogue'
import { classNames, formatNumber } from '../../lib/format'

/**
 * The /shop filter bar (docs/redesign.md §5.4), in place of the old one.
 *
 * From lg, on one line from xl (search and sort above the facets below
 * it): the search on a hairline; the facets — Notes (a combobox),
 * Concentration, Projection, Gender and Price — as quiet buttons opening
 * panels with live counts (the price slider's bounds follow the view: the
 * samples' range in the sample view; a view lists only the strengths it
 * offers); the sort. Under them what is on, as removable chips with
 * "Clear all". There is no Family facet: the tabs above are the families,
 * so their chips are not repeated here and "Clear all" leaves them, the
 * view, "For the heat" and the gift landing as they are.
 *
 * Below lg: one bar that stays under the 60px header while the grid
 * scrolls — "Filters (n)" and the sort — the chips under it, and the same
 * filters in the bottom sheet, without the families.
 *
 * Renders a fragment: give it the same container as the grid so the phone
 * bar sticks for the grid's whole length. `className` goes on the desktop
 * bar (and the phone bar's anchor).
 */
export default function ShopToolbar({ catalogue, className }) {
  const { lang, t, tc } = useLocale()
  const [openFacet, setOpenFacet] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const topRef = useRef(null)
  const deskEndRef = useRef(null)
  const barCountRef = useRef(null)

  const {
    filters, counts, results, format, bounds, sort, sorts, setSort, setQuery, setPriceRange, toggle, toggleNote,
    activeChips, viewChips, removeChip, reset,
  } = catalogue

  // The wearer is a tab above, so its chips are not repeated here; the
  // format view and "For the heat" now live in the filters, so theirs are.
  const chips = useMemo(
    () => [...viewChips, ...activeChips.filter((chip) => chip.facet !== 'genders')],
    [viewChips, activeChips],
  )
  const shown = chips.length > 0 && results.length > 0
  const active = activeFilterCount(filters, { exclude: ['genders'] }) + viewChips.length
  const clear = useCallback(() => reset({ keep: TOOLBAR_KEEPS }), [reset])

  // A view offers only some strengths (attar alone among the oils).
  const facets = useMemo(() => {
    const offered = viewConcentrations(PRODUCTS, format)
    return TOOLBAR_FACETS.map((config) =>
      config.facet === 'concentrations'
        ? { ...config, options: config.options.filter((option) => offered.has(option.id)) }
        : config,
    )
  }, [format])

  // Closing the sheet on fewer results can leave the shopper below the end
  // of a now shorter grid: bring the top of the results back under the bar.
  const closeSheet = useCallback(() => {
    setSheetOpen(false)
    requestAnimationFrame(() => {
      const anchor = topRef.current
      if (!anchor) return
      const header = document.querySelector('header[data-header="bar"]') ?? document.querySelector('header')
      const below = header ? header.getBoundingClientRect().bottom : 0
      const top = anchor.getBoundingClientRect().top
      if (top < below) window.scrollTo({ top: window.scrollY + top - below, behavior: 'instant' })
    })
  }, [])

  // The sheet is for narrow screens; widening past lg puts the bar back.
  useEffect(() => {
    if (!sheetOpen) return undefined
    const wide = window.matchMedia('(min-width: 1024px)')
    const onChange = () => wide.matches && setSheetOpen(false)
    onChange()
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [sheetOpen])

  const popover = (facet) => ({
    open: openFacet === facet,
    onOpenChange: (open) => setOpenFacet(open ? facet : null),
  })

  const facetPanel = (config) => (
    <FacetPopover key={config.facet} label={t(config.labelKey)} count={filters[config.facet].length} {...popover(config.facet)}>
      <CheckboxList
        name={`shop-${config.facet}`}
        options={config.options}
        selected={filters[config.facet]}
        counts={counts[config.facet]}
        steps={config.steps}
        onToggle={(id) => toggle(config.facet, id)}
      />
    </FacetPopover>
  )

  // A fragment, so the phone bar sticks for the whole length of the grid
  // that follows it in the same container.
  return (
    <>
      <h2 className="sr-only">{t('shop.refine')}</h2>

      {/* Desktop: one line on a hairline, the chips under it. */}
      <div className={classNames('hidden lg:block', className)}>
        {/* lg: search and sort, the facets under them; xl: all on one line. */}
        <div className="grid grid-cols-[minmax(0,20rem)_minmax(0,1fr)] items-center gap-x-8 gap-y-3 [grid-template-areas:'search_sort'_'facets_facets'] xl:grid-cols-[15rem_minmax(0,1fr)_14rem] xl:[grid-template-areas:'search_facets_sort'] 2xl:grid-cols-[17rem_minmax(0,1fr)_15rem]">
          <SearchField value={filters.query} onChange={setQuery} hideLabel className="[grid-area:search]" />
          <div className="-ms-3 flex flex-wrap items-center gap-x-1 gap-y-2 [grid-area:facets] xl:ms-0 xl:justify-center">
            <FacetPopover label={t('catalogue.facet.notes')} count={filters.notes.length} wide {...popover('notes')}>
              <NotePicker selected={filters.notes} counts={counts.notes} onToggle={toggleNote} />
            </FacetPopover>
            {facets.map(facetPanel)}
            <FacetPopover
              label={t('price')}
              count={isFullRange(filters.priceRange, format) ? 0 : 1}
              wide
              {...popover('price')}
            >
              <PriceRange range={filters.priceRange} bounds={bounds} onChange={setPriceRange} />
            </FacetPopover>
            <FacetPopover
              label={VIEWS_ON_SALE.length ? t('shop.view.label') : t('shop.flag.heat')}
              count={viewChips.length}
              {...popover('view')}
            >
              <ViewOptions catalogue={catalogue} />
            </FacetPopover>
          </div>
          <SortSelect value={sort} options={sorts} onChange={setSort} inline className="w-56 justify-self-end [grid-area:sort] xl:w-full" />
        </div>

        {/* With nothing found, the empty state lists every filter instead. */}
        {shown && (
          <ActiveFilters
            chips={chips}
            onRemove={removeChip}
            onClear={clear}
            onEmpty={() => deskEndRef.current?.focus({ preventScroll: true })}
            className="mt-5"
          />
        )}
        {/* Where focus waits when the last chip goes. */}
        <span ref={deskEndRef} tabIndex={-1} className="sr-only">
          {tc('catalogue.count', results.length)}
        </span>
      </div>

      {/* Phones and tablets */}
      <div ref={topRef} aria-hidden="true" className={classNames('lg:hidden', className)} />
      <div
        data-shop-bar
        className="sticky top-[60px] z-20 -mx-[var(--gutter)] flex items-center gap-3 border-b border-snow-200 bg-snow-50/95 px-[var(--gutter)] py-2.5 backdrop-blur-sm lg:hidden"
      >
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-haspopup="dialog"
          className="t-eyebrow inline-flex h-10 shrink-0 items-center gap-2.5 border border-ink-950 px-4 text-ink-950 transition-colors duration-400 ease-house hover:bg-ink-950 hover:text-snow-50"
        >
          <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
          {t('catalogue.filters')}
          {active > 0 && (
            <span className="t-figure grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink-950 px-1 text-[10px] leading-none text-snow-50">
              <span className="sr-only">{' ('}</span>
              {formatNumber(active, lang)}
              <span className="sr-only">)</span>
            </span>
          )}
        </button>
        {/* Where focus waits when the last chip goes. */}
        <span ref={barCountRef} tabIndex={-1} className="sr-only">
          {tc('catalogue.count', results.length)}
        </span>
        <SortSelect
          value={sort}
          options={sorts}
          onChange={setSort}
          compact
          className="ms-auto min-w-0 max-w-[13rem] flex-1"
        />
      </div>
      {shown && (
        <ActiveFilters
          chips={chips}
          onRemove={removeChip}
          onClear={clear}
          onEmpty={() => barCountRef.current?.focus({ preventScroll: true })}
          className="mt-4 lg:hidden"
        />
      )}

      <FilterSheet
        open={sheetOpen}
        onClose={closeSheet}
        catalogue={catalogue}
        showFamilies
        facets={facets}
        bounds={bounds}
        onClear={clear}
        canClear={active > 0}
      >
        <ViewOptions catalogue={catalogue} />
      </FilterSheet>
    </>
  )
}
