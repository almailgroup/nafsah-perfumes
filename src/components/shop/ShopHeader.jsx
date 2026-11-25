import { shopHeading } from './shop-logic'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { familyPalette } from '../../lib/palette'
import { ArchSlot } from '../ui/Arch'
import { Eyebrow } from '../ui/Ornament'

/**
 * The head of /shop (docs/redesign.md §5.1): the eyebrow ("The Catalogue",
 * or "Gifting" on the gift landing), the page's one h1 and its lede, and
 * the number of fragrances on show, announced as it changes. From lg the
 * title holds the start and the lede and count the end. With one family
 * chosen, that family's arch stands before the title: paper, a faint
 * lattice and the liquid of its lead fragrance — the arch the homepage's
 * arcade showed for it.
 *
 * filters   the catalogue's filters (families, format, heat, gift)
 * sort      the sort in force (useCatalogue().sort)
 * count     how many fragrances the grid shows
 * titleId   the h1's id (the page's aria-labelledby; focus lands on it)
 */
export default function ShopHeader({ filters, sort, count, titleId, className }) {
  const locale = useLocale()
  const { t, tc } = locale
  const { family, title, lede } = shopHeading({ ...filters, sort }, locale)
  const palette = family ? familyPalette(family.id) : null

  return (
    <header className={classNames('grid gap-y-5 lg:grid-cols-12 lg:items-end lg:gap-x-10', className)}>
      <div className="flex min-w-0 items-end gap-5 sm:gap-7 lg:col-span-7">
        {palette && (
          <ArchSlot
            tone="paper"
            ratio="1 / 1.9"
            lattice
            pool={palette}
            poolLevel={0.42}
            frameInset={5}
            className="w-10 shrink-0 sm:w-14 lg:w-16"
          />
        )}
        <div className="min-w-0">
          <Eyebrow>{filters.gift ? t('nav.gifting') : t('theCatalogue')}</Eyebrow>
          <h1
            id={titleId}
            tabIndex={-1}
            className="t-h2x mt-3 text-balance text-ink-950 focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-4"
          >
            {title}
          </h1>
        </div>
      </div>
      <div className="min-w-0 lg:col-span-5 lg:pb-1.5">
        <p className="t-copy max-w-[48ch] text-snow-600">{lede}</p>
        <p aria-live="polite" aria-atomic="true" className="t-eyebrow mt-4 text-snow-600 lg:mt-5">
          {tc('catalogue.count', count)}
        </p>
      </div>
    </header>
  )
}
