import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { Link } from '../../router/RouterProvider'
import { SCENT_FINDER } from '../../router/router-context'
import { ArchSlot } from '../ui/Arch'
import { Lozenge } from '../ui/Ornament'

/**
 * A pause in the grid (docs/redesign.md §5.6), after the sixth card: the
 * Scent Finder, laid out like a card so the grid keeps its rhythm — a
 * green-700 arch where the vial would stand, then a name, a line and a way
 * in. The whole tile is one link to /scent-finder.
 *
 * headingLevel  the title's heading, as the cards beside it ('h3')
 */
export default function FinderInterlude({ headingLevel = 'h3', className }) {
  const { t, isRtl } = useLocale()
  const Heading = headingLevel
  const Arrow = isRtl ? ArrowLeft : ArrowRight

  return (
    <Link
      to={SCENT_FINDER}
      className={classNames('group relative grid h-full grid-rows-[auto_1fr] text-ink-950', className)}
    >
      <ArchSlot
        tone="green"
        ratio="3 / 4"
        lattice
        frameInset={8}
        className="w-full transition-transform duration-600 ease-house motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1"
      >
        {/* The khatim, the eight-pointed star of the house's lattice, in gold hairline. */}
        <span aria-hidden="true" className="absolute inset-x-0 top-[30%] flex justify-center">
          <svg viewBox="0 0 100 100" className="w-[46%] overflow-visible text-gold-300" fill="none" stroke="currentColor">
            <circle cx="50" cy="50" r="44" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <rect x="21" y="21" width="58" height="58" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <rect
              x="21"
              y="21"
              width="58"
              height="58"
              transform="rotate(45 50 50)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="50" cy="50" r="13" strokeOpacity="0.7" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d="M50 44.5 55.5 50 50 55.5 44.5 50Z" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-[12%] flex justify-center">
          <Lozenge tone="light" size={6} />
        </span>
      </ArchSlot>
      <div className="flex min-w-0 flex-col pt-4 sm:pt-5">
        <span className="t-eyebrow text-green-600">{t('finder.name')}</span>
        <Heading className="mt-2 font-display text-[17px] font-normal leading-snug tracking-[-0.005em] transition-colors duration-400 ease-house group-hover:text-green-600 rtl:font-display-ar rtl:text-[18px] rtl:leading-[1.5] rtl:tracking-normal rtl:[word-spacing:.14em]">
          {t('shop.finder.title')}
        </Heading>
        <span className="t-small mt-1 text-snow-600">{t('finder.teaser.duration')}</span>
        <span className="t-eyebrow mt-auto flex items-center gap-2.5 pt-3 text-ink-950">
          {t('finder.intro.start')}
          <Arrow
            aria-hidden="true"
            strokeWidth={1.25}
            className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 group-focus-visible:translate-x-1 rtl:group-hover:-translate-x-1 rtl:group-focus-visible:-translate-x-1"
          />
        </span>
      </div>
    </Link>
  )
}
