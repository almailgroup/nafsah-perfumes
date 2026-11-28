import { useLocale } from '../../i18n/locale-context'
import { formatNumber } from '../../lib/format'
import { isPlainClick } from './disclosure'

/**
 * The hover and current mark of the panel's, the menu's and the search
 * sheet's quieter links, on the label inside a `group` link: a fine black
 * rule under the words. It draws in under the pointer or keyboard focus and
 * stays on the page on show (aria-current="page"), so nothing is marked by
 * colour, and nothing is dimmed to look unavailable.
 */
export const UNDERLINE =
  'underline decoration-transparent decoration-1 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 ' +
  'group-hover:decoration-current group-focus-visible:decoration-current group-aria-[current=page]:decoration-current'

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
