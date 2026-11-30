import { classNames } from '../../lib/format'

/*
 * The footer's full-width sign-off: NAFSAH set in the house's Open Sans,
 * spaced to run the width of the page at any size. Decorative: the readable
 * name is the footer's wordmark (components/ui/Wordmark.jsx); this repeats it.
 */
const WIDTH = 2000
const HEIGHT = 300

export default function SignOff({ className }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={classNames('block h-auto w-full', className)}
    >
      <text
        x="0"
        y="262"
        textLength={WIDTH}
        lengthAdjust="spacing"
        fill="currentColor"
        fontFamily="'Open Sans Variable', 'Open Sans', 'Segoe UI', sans-serif"
        fontSize="356"
        fontWeight="400"
      >
        NAFSAH
      </text>
    </svg>
  )
}
