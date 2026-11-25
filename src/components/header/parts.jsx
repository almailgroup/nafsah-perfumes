import { useLocale } from '../../i18n/locale-context'
import { formatNumber } from '../../lib/format'
import { isPlainClick } from './disclosure'

/**
 * A link out of a dialog (the search sheet, the phone menu). A real anchor,
 * so a modified click opens a new tab as usual; a plain click hands the
 * address to `go` — useCloseThenNavigate — which shuts the dialog before
 * the page changes.
 */
export function OverlayLink({ to, go, onClick, children, ...rest }) {
  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event)
        if (!isPlainClick(event)) return
        event.preventDefault()
        go(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

/**
 * A count beside a label: the figure for the eye, in the active script, and
 * the counted noun for a screen reader ("15" / "15 fragrances").
 */
export function Count({ n, className }) {
  const { lang, tc } = useLocale()
  return (
    <>
      <span aria-hidden="true" className={className}>
        {formatNumber(n, lang)}
      </span>
      <span className="sr-only">{` (${tc('catalogue.count', n)})`}</span>
    </>
  )
}
