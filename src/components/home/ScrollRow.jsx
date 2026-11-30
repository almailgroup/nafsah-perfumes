import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'

/**
 * The row itself: one line of cards that scrolls along the reading
 * direction, snapping card by card. On a phone it runs to the screen's edges
 * (a swipe); from sm it sits inside the page's margins. No scrollbar: the
 * arrows, a swipe, a trackpad or Shift and the wheel move it.
 */
const ROW =
  '-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto overscroll-x-contain px-[var(--gutter)] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:scroll-px-0 sm:px-0'

const ARROW =
  'absolute top-[var(--row-arrow-top,38%)] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-snow-300 bg-snow-50/95 text-ink-950 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-[opacity,background-color,border-color] duration-300 hover:border-ink-950 hover:bg-snow-50 sm:grid'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * A row of cards to scroll through, left to right (right to left in Arabic),
 * with a back and a forward arrow on its edges from sm. Each arrow shows only
 * while there is more to see its way, and moves the row by about a screen.
 *
 * label      what the row holds, for the arrows' names ("Deals")
 * children   the row's <li> items; give each its width and `shrink-0 snap-start`
 * className  on the <ul> (its gap, its top margin)
 */
export default function ScrollRow({ label, className, children }) {
  const { t, isRtl } = useLocale()
  const ref = useRef(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: true })

  // In Arabic scrollLeft runs from 0 to negative, so read its size.
  const measure = useCallback(() => {
    const row = ref.current
    if (!row) return
    const position = Math.abs(row.scrollLeft)
    const max = row.scrollWidth - row.clientWidth
    const atStart = position <= 2
    const atEnd = position >= max - 2
    setEdges((current) => (current.atStart === atStart && current.atEnd === atEnd ? current : { atStart, atEnd }))
  }, [])

  useEffect(() => {
    const row = ref.current
    if (!row) return undefined
    measure()
    row.addEventListener('scroll', measure, { passive: true })
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    resize?.observe(row)
    return () => {
      row.removeEventListener('scroll', measure)
      resize?.disconnect()
    }
  }, [measure])

  // A filter can change what the row holds, and so whether it scrolls.
  useEffect(measure)

  const move = (step) => {
    const row = ref.current
    if (!row) return
    const by = Math.max(row.clientWidth * 0.85, 200) * step * (isRtl ? -1 : 1)
    row.scrollBy({ left: by, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div className="relative">
      <ul ref={ref} className={classNames(ROW, className)}>
        {children}
      </ul>
      <button
        type="button"
        onClick={() => move(-1)}
        disabled={edges.atStart}
        aria-label={t('home.sections.back', { section: label })}
        className={classNames(ARROW, '-start-3 lg:-start-5', edges.atStart && 'pointer-events-none opacity-0')}
      >
        <ChevronLeft aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        disabled={edges.atEnd}
        aria-label={t('home.sections.forward', { section: label })}
        className={classNames(ARROW, '-end-3 lg:-end-5', edges.atEnd && 'pointer-events-none opacity-0')}
      >
        <ChevronRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" strokeWidth={1.5} />
      </button>
    </div>
  )
}
