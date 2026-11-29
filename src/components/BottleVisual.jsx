import { useId } from 'react'
import { useLocale } from '../i18n/locale-context'
import { classNames, formatOrdinal } from '../lib/format'
import { TOKENS, displayPalette } from '../lib/palette'

/**
 * Vector stand-in for product photography.
 *
 * An apothecary vial rather than a designer flacon: a black stopper, sloped
 * shoulders, a wrapped white label carrying the catalogue number, and a grey
 * wax seal at the neck — the house's black, white and ornament grey. The
 * glass is achromatic and the liquid is the fragrance's own `palette`, drawn
 * through displayPalette — in grey while the house is MONOCHROME, so the
 * fifteen differ by shade alone and read as one collection.
 *
 * `label` is the concentration printed under the N ('EXTRAIT', 'EDP', 'EDT',
 * 'ATTAR' — CONCENTRATIONS[].abbr); without one that line stays blank.
 *
 * `ground` is what the vial stands against: 'light' (white or fog, the
 * default) or 'dark' (a black niche). On black the glass and the black
 * stopper take a fog edge instead of an ink one, so the stopper does not
 * vanish into the ground; the label is printed in ink either way.
 *
 * The light comes from the reading start, as it does in every arch: the
 * glass's highlight, the stopper's glint, the seal's catch-light and the
 * liquid's sheen sit on the left in English and on the right in Arabic. Only
 * the light is mirrored, never the vial's label, which reads as printed.
 *
 * Swap this component for an <img> once real photography exists.
 */

const BODY_TOP = 96
const BODY_BOTTOM = 268

const SILHOUETTE =
  'M84 32 L116 32 L116 62 C116 67 118 71 123 74 L143 88 C150 94 154 104 154 114 ' +
  'L154 250 C154 261 146 268 136 268 L64 268 C54 268 46 261 46 250 L46 114 ' +
  'C46 104 50 94 57 88 L77 74 C82 71 84 67 84 62 Z'

const STOPPER = 'M80 4 L120 4 L123 18 C123 25 113 30 100 30 C87 30 77 25 77 18 Z'

// The label's Latin face. The site registers Jost under the family name
// 'Jost Variable' (src/fonts.js); a bare Jost would find nothing and print
// the label in the system sans.
const LATIN_FACE = "'Jost Variable', Jost, Futura, sans-serif"

// The vial is symmetric about x = 100, so mirroring the light is x → 200 − x.
const VIEW_WIDTH = 200
// The stopper's glint, as points on the lit side.
const GLINT = [
  [84, 9],
  [91, 9],
  [89, 24],
  [82, 22],
]
// The long highlight down the glass: its x and width on the lit side.
const STREAK_X = 57
const STREAK_WIDTH = 7

export default function BottleVisual({ palette, fillLevel = 0.88, catalogue, label, ground = 'light', className }) {
  const { lang, t, isRtl } = useLocale()
  const arabic = lang === 'ar'
  // The light falls from the reading start: from the right in Arabic.
  const mirrored = isRtl ?? arabic
  const x = (value) => (mirrored ? VIEW_WIDTH - value : value)
  const glint = `M${GLINT.map(([px, py]) => `${x(px)} ${py}`).join(' L')} Z`
  const uid = useId().replace(/:/g, '')
  const liquid = `lq-${uid}`
  const glass = `gl-${uid}`
  const clip = `cl-${uid}`

  const surfaceY = BODY_BOTTOM - (BODY_BOTTOM - BODY_TOP) * fillLevel
  const colours = displayPalette(palette)

  // The label's print, and the glass's edge: ink on light grounds, fog on black.
  const contour = TOKENS.ink
  const dark = ground === 'dark'
  const edge = dark ? TOKENS.hairlineStrong : contour
  const contourOpacity = dark ? 0.42 : 0.5
  const stopperFill = TOKENS.ink
  const labelFill = TOKENS.paper

  return (
    // Decorative: the product's name is always beside it in text.
    <svg
      viewBox="0 0 200 300"
      aria-hidden="true"
      className={classNames('h-full w-full', className)}
    >
      <defs>
        <linearGradient id={liquid} x1={mirrored ? 1 : 0} y1="0" x2={mirrored ? 0.15 : 0.85} y2="1">
          <stop offset="0%" stopColor={colours.from} />
          <stop offset="55%" stopColor={colours.via} />
          <stop offset="100%" stopColor={colours.to} />
        </linearGradient>

        <linearGradient id={glass} x1={mirrored ? 1 : 0} y1="0" x2={mirrored ? 0 : 1} y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="16%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="58%" stopColor="#000000" stopOpacity="0.26" />
          <stop offset="86%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.16" />
        </linearGradient>

        <clipPath id={clip}>
          <path d={SILHOUETTE} />
        </clipPath>
      </defs>

      {/* Ground-glass stopper */}
      <path d={STOPPER} fill={stopperFill} />
      <path d={STOPPER} fill="none" stroke={edge} strokeOpacity={contourOpacity} strokeWidth="1.1" />
      <path d={glint} fill="#ffffff" opacity="0.2" />
      <rect x="88" y="29" width="24" height="6" fill={stopperFill} />
      <rect
        x="88"
        y="29"
        width="24"
        height="6"
        fill="none"
        stroke={edge}
        strokeOpacity={contourOpacity * 0.7}
        strokeWidth="1"
      />

      {/* Vial: glass shell, then liquid clipped inside it */}
      <path d={SILHOUETTE} fill={edge} fillOpacity={dark ? 0.05 : 0.07} />
      <g clipPath={`url(#${clip})`}>
        <rect x="40" y={surfaceY} width="120" height={BODY_BOTTOM - surfaceY} fill={`url(#${liquid})`} />
        <rect x="40" y={surfaceY} width="120" height="1.75" fill="#ffffff" opacity="0.4" />
        <path d={SILHOUETTE} fill={`url(#${glass})`} />
        <rect
          x={mirrored ? VIEW_WIDTH - STREAK_X - STREAK_WIDTH : STREAK_X}
          y="116"
          width={STREAK_WIDTH}
          height="128"
          fill="#ffffff"
          opacity="0.26"
        />
      </g>
      <path d={SILHOUETTE} fill="none" stroke={edge} strokeOpacity={contourOpacity} strokeWidth="1.2" />

      {/* Wax seal at the neck, in the ornament grey */}
      <circle cx="100" cy="80" r="7.5" fill={TOKENS.ornament} />
      <circle cx="100" cy="80" r="7.5" fill="none" stroke={edge} strokeOpacity="0.3" strokeWidth="0.8" />
      <circle cx={x(97.4)} cy="77.4" r="2.1" fill="#ffffff" opacity="0.18" />

      {/* Wrapped paper label carrying the catalogue number */}
      <rect x="68" y="168" width="64" height="56" fill={labelFill} />
      <rect
        x="68"
        y="168"
        width="64"
        height="56"
        fill="none"
        stroke={contour}
        strokeOpacity="0.3"
        strokeWidth="0.8"
      />
      <rect
        x="70.5"
        y="170.5"
        width="59"
        height="51"
        fill="none"
        stroke={contour}
        strokeOpacity="0.18"
        strokeWidth="0.5"
      />
      <text
        x="100"
        y="193"
        textAnchor="middle"
        fontFamily={LATIN_FACE}
        fontSize="20"
        letterSpacing="1"
        fontWeight="500"
        fill={contour}
      >
        N
      </text>
      <line x1="78" y1="199" x2="122" y2="199" stroke={contour} strokeOpacity="0.3" strokeWidth="0.6" />
      {label && (
        <text
          x="100"
          y="210"
          textAnchor="middle"
          fontFamily={LATIN_FACE}
          fontSize="6"
          letterSpacing="1.5"
          fill={contour}
          fillOpacity="0.72"
        >
          {label}
        </text>
      )}
      {catalogue && (
        <text
          x="100"
          y="219"
          textAnchor="middle"
          fontFamily={arabic ? "'IBM Plex Sans Arabic','Noto Sans Arabic',sans-serif" : LATIN_FACE}
          fontSize="5.5"
          letterSpacing={arabic ? '0' : '1.2'}
          fill={contour}
          fillOpacity="0.55"
        >
          {/* Jost has no Arabic: in Arabic the number reads as it does on the card. */}
          {arabic ? t('product.catalogueNo', { no: formatOrdinal(catalogue, lang) }) : <>No. {catalogue}</>}
        </text>
      )}

      {/* Contact shadow */}
      <ellipse
        cx="100"
        cy="271"
        rx="56"
        ry="5"
        fill={contour}
        opacity="0.14"
      />
    </svg>
  )
}
