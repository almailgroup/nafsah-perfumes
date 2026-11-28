import { useId } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PRODUCTS } from '../../data/products'
import { FAMILIES } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber, formatOrdinal } from '../../lib/format'
import { familyPalette } from '../../lib/palette'
import { shopHref } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { SHOP } from '../../router/router-context'
import { ArchSlot } from '../ui/Arch'
import { LinkCta, SectionHead, Swatch, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

// How many fragrances each family holds, by each one's main family.
const COUNTS = Object.fromEntries(
  FAMILIES.map((family) => [family.id, PRODUCTS.filter((product) => product.family === family.id).length]),
)

// The name takes a fine rule while its card is pointed at or focused: a mark
// that keeps it black, where a dimmed name would read as unavailable.
const NAME_RULE =
  'underline decoration-transparent decoration-1 underline-offset-[0.28em] transition-[text-decoration-color] duration-400 ease-house group-hover:decoration-current group-focus-within:decoration-current'

// The whole card answers the pointer; the name alone is the link's accessible
// name, and the ring is drawn round the card it stands for.
const STRETCHED =
  'outline-none after:absolute after:inset-0 after:content-[""] focus-visible:ring-0 focus-visible:ring-offset-0 ' +
  'focus-visible:after:ring-2 focus-visible:after:ring-ink-950 focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-snow-50'

/**
 * The seven families (docs/redesign.md §3.3), each a way into /shop?family=id.
 *
 * lg and up, an arcade of seven arches: a fog niche with a faint lattice and
 * a pool of the family's lead fragrance at the foot, then the short name, the
 * count and the family's blurb. Hover or focus lifts the arch 4px and draws a
 * fine rule under the name. Below lg, an index: numbered rows with the short
 * name large, the count, the blurb and a slim arch swatch.
 */
export default function Families() {
  const { lang, t, tc, tr, isRtl } = useLocale()
  const titleId = useId()
  const Chevron = isRtl ? ChevronLeft : ChevronRight

  return (
    <section id="families" aria-labelledby={titleId} className="bg-snow-50 py-12 sm:py-24">
      <Wrap>
        <SectionHead
          id={titleId}
          eyebrow={t('home.families.eyebrow')}
          title={t('home.families.title')}
          action={<LinkCta to={SHOP}>{t('home.allCount', { count: formatNumber(PRODUCTS.length, lang) })}</LinkCta>}
        />

        {/* The arcade. */}
        {/* One subgrid per arch, so names, counts and blurbs share their rows
            across all seven however a name wraps. */}
        <ul className="mt-14 hidden grid-cols-7 grid-rows-[repeat(5,auto)] gap-x-4 lg:grid xl:mt-16 xl:gap-x-6 2xl:gap-x-8">
          {FAMILIES.map((family, index) => (
            <Reveal as="li" key={family.id} delay={index * 70} className="group relative row-span-5 grid grid-rows-subgrid content-start">
              <ArchSlot
                tone="tint"
                ratio="1 / 1.9"
                lattice
                pool={familyPalette(family.id)}
                poolLevel={0.42}
                frameInset={7}
                className="transition-transform duration-600 ease-house group-focus-within:-translate-y-1 group-hover:-translate-y-1"
              />
              <p className="t-eyebrow mt-6 text-snow-600" aria-hidden="true">
                {formatOrdinal(index + 1, lang)}
              </p>
              <h3
                className={classNames(
                  't-h3 mt-2 text-[1.1875rem] leading-tight text-ink-950 xl:text-[1.3125rem] [[dir=rtl]_&]:text-[1.25rem] xl:[[dir=rtl]_&]:text-[1.375rem]',
                  NAME_RULE,
                )}
              >
                <Link to={shopHref({ families: [family.id] })} className={STRETCHED}>
                  {tr(family.short)}
                </Link>
              </h3>
              <p className="t-small mt-1 text-snow-600">{tc('catalogue.count', COUNTS[family.id])}</p>
              <p className="t-small mt-4 border-t border-snow-200 pt-4 text-snow-600">{tr(family.blurb)}</p>
            </Reveal>
          ))}
        </ul>

        {/* The index. */}
        <ol className="mt-8 border-t border-snow-400/50 sm:mt-14 lg:hidden">
          {FAMILIES.map((family, index) => (
            <li
              key={family.id}
              className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-snow-200 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-6"
            >
              <span aria-hidden="true" className="t-eyebrow self-start pt-[0.6em] text-ink-950">
                {formatOrdinal(index + 1, lang)}
              </span>
              <div className="min-w-0 sm:grid sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:items-baseline sm:gap-x-10">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className={classNames('t-h3 text-ink-950', NAME_RULE)}>
                    <Link to={shopHref({ families: [family.id] })} className={STRETCHED}>
                      {tr(family.short)}
                    </Link>
                  </h3>
                  <p className="t-small text-snow-600">{tc('catalogue.count', COUNTS[family.id])}</p>
                </div>
                <p className="t-small mt-1 text-snow-600 sm:mt-0">{tr(family.blurb)}</p>
              </div>
              <span aria-hidden="true" className="flex items-center gap-3 sm:gap-5">
                <Swatch family={family.id} shape="arch" size={16} />
                <Chevron
                  strokeWidth={1.25}
                  className={classNames(
                    'h-4 w-4 text-snow-600 transition-transform duration-600 ease-house group-hover:text-ink-950',
                    'group-hover:translate-x-1 rtl:group-hover:-translate-x-1',
                  )}
                />
              </span>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  )
}
