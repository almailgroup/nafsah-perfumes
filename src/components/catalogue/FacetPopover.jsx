import { useEffect, useId, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'

/**
 * A facet in the desktop filter bar: a disclosure button that names the facet
 * and how many of its values are on, opening a panel of choices beneath it.
 * One panel is open at a time (the bar holds which). It closes on Escape —
 * handing focus back to its button — on a press outside it, and when focus
 * leaves it.
 */
export default function FacetPopover({ label, count = 0, open, onOpenChange, wide = false, children }) {
  const { lang } = useLocale()
  const panelId = useId()
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) onOpenChange(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, onOpenChange])

  const onKeyDown = (event) => {
    if (event.key !== 'Escape' || !open || event.defaultPrevented) return
    event.preventDefault()
    onOpenChange(false)
    buttonRef.current?.focus()
  }

  // Focus moving on to another control — Tab past the last choice, a click
  // on the sort — closes the panel. Focus that lands on a region holding the
  // popover (a <main> the router or the skip link focused) does not: it is
  // a press on the panel's own plain ground, a label or its padding, handed
  // to the nearest focusable ancestor. A press truly outside is caught by
  // the pointerdown above.
  const onBlur = (event) => {
    const to = event.relatedTarget
    if (open && to && !rootRef.current?.contains(to) && !to.contains(rootRef.current)) onOpenChange(false)
  }

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        // Black at rest, muted under the pointer; a facet in use says so
        // with its black count, so the hover stays the same for both.
        className="t-eyebrow relative inline-flex h-10 items-center gap-2 px-3 text-ink-950 transition-colors duration-400 ease-house hover:text-snow-600"
      >
        {label}
        {count > 0 && (
          <span className="t-figure grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink-950 px-1 text-[10px] leading-none text-snow-50">
            <span className="sr-only">{' ('}</span>
            {formatNumber(count, lang)}
            <span className="sr-only">)</span>
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={classNames('h-3.5 w-3.5 transition-transform duration-400 ease-house', open && 'rotate-180')}
          strokeWidth={1.25}
        />
        {/* Open: a hairline under the name, from the reading start. */}
        <span
          aria-hidden="true"
          className={classNames(
            'pointer-events-none absolute inset-x-3 bottom-1 h-px origin-left bg-current transition-transform duration-600 ease-house motion-reduce:transition-none rtl:origin-right',
            open ? 'scale-x-100' : 'scale-x-0',
          )}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label={label}
          className={classNames(
            'absolute start-0 top-full z-30 mt-2 animate-scale-in border border-t-snow-400/60 border-snow-200 bg-snow-50 p-5 shadow-[0_22px_48px_-30px_rgba(11,11,11,0.55)]',
            wide ? 'w-[24rem]' : 'w-[19rem]',
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}
