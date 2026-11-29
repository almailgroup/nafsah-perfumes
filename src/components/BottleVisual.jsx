import { useId } from 'react'
import { useLocale } from '../i18n/locale-context'
import { classNames, formatOrdinal } from '../lib/format'
import { TOKENS, displayPalette } from '../lib/palette'

/**
 * Vector stand-in for product photography, drawn after the house's own
 * bottle: a square crystal flacon with softly rounded corners, a thick
 * clear base, a short threaded neck under a metal collar and a faceted
 * crystal cap, with a small white label carrying the catalogue number. The
 * glass is achromatic and the liquid is the fragrance's own `palette`, drawn
 * through displayPalette — in grey while the house is MONOCHROME, so the
 * fifteen differ by shade alone and read as one collection. The liquid fills
 * the inner chamber only; the heavy base stays clear glass, as on the bottle.
 *
 * `label` is the concentration printed under the N ('EXTRAIT', 'EDP', 'EDT',
 * 'ATTAR' — CONCENTRATIONS[].abbr); without one that line stays blank.
 *
 * `ground` is what the bottle stands against: 'light' (white or fog, the
 * default) or 'dark' (a black niche). On black the glass and the cap take a
 * fog edge instead of an ink one, so they do not vanish into the ground; the
 * label is printed in ink either way.
 *
 * The light comes from the reading start, as it does in every arch: the
 * glass's highlight, the cap's glint, the collar's catch-light and the
 * liquid's sheen sit on the left in English and on the right in Arabic. Only
 * the light is mirrored, never the label, which reads as printed.
 *
 * Swap this component for an <img> once real photography exists (a product's
 * `images` already does that on the card and the product page).
 */

// The glass stands on y = 268 of the 300-unit view (CardMedia places it by that foot).
const FOOT = 268
// The inner chamber the liquid fills: above the thick clear base.
const CHAMBER_TOP = 131
const CHAMBER_BOTTOM = 232

const SILHOUETTE =
  'M57 118 L143 118 C155 118 164 127 164 139 L160.5 255 C160.3 262.5 154.5 268 147 268 ' +
  'L53 268 C45.5 268 39.7 262.5 39.5 255 L36 139 C36 127 45 118 57 118 Z'

const CHAMBER =
  'M65 131 L135 131 C143.5 131 149.5 137 149.5 145 L147 217 C146.6 225.5 140.5 232 132 232 ' +
  'L68 232 C59.5 232 53.4 225.5 53 217 L50.5 145 C50.5 137 56.5 131 65 131 Z'

// A faceted crystal cap: a square block with chamfered corners.
const CAP = 'M79 40 L121 40 L128 47 L128 83 L121 90 L79 90 L72 83 L72 47 Z'
const CAP_FACE = 'M83 48 L117 48 L120 51 L120 79 L117 82 L83 82 L80 79 L80 51 Z'

// The label's Latin face. The site registers Jost under the family name
// 'Jost Variable' (src/fonts.js); a bare Jost would find nothing and print
// the label in the system sans.
const LATIN_FACE = "'Jost Variable', Jost, Futura, sans-serif"

// The bottle is symmetric about x = 100, so mirroring the light is x → 200 − x.
const VIEW_WIDTH = 200
// The cap's glint, as points on the lit side.
const GLINT = [
  [76, 50],
  [80, 46],
  [80, 82],
  [76, 80],
]
// The long highlight down the glass wall: its x and width on the lit side.
const STREAK_X = 43
const STREAK_WIDTH = 5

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
  const base = `bs-${uid}`

  const surfaceY = CHAMBER_BOTTOM - (CHAMBER_BOTTOM - CHAMBER_TOP) * fillLevel
  const colours = displayPalette(palette)

  // The label's print, and the glass's edge: ink on light grounds, fog on black.
  const contour = TOKENS.ink
  const dark = ground === 'dark'
  const edge = dark ? TOKENS.hairlineStrong : contour
  const contourOpacity = dark ? 0.42 : 0.45
  const labelFill = TOKENS.paper

  return (
    // Decorative: the product's name is always beside it in text.
    <svg viewBox="0 0 200 300" aria-hidden="true" className={classNames('h-full w-full', className)}>
      <defs>
        <linearGradient id={liquid} x1={mirrored ? 1 : 0} y1="0" x2={mirrored ? 0.15 : 0.85} y2="1">
          <stop offset="0%" stopColor={colours.from} />
          <stop offset="55%" stopColor={colours.via} />
          <stop offset="100%" stopColor={colours.to} />
        </linearGradient>

        <linearGradient id={glass} x1={mirrored ? 1 : 0} y1="0" x2={mirrored ? 0 : 1} y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="12%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="60%" stopColor="#000000" stopOpacity="0.12" />
          <stop offset="88%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
        </linearGradient>

        {/* The heavy base: clear glass, brighter where it gathers the light. */}
        <linearGradient id={base} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
        </linearGradient>

        <clipPath id={clip}>
          <path d={CHAMBER} />
        </clipPath>
        <clipPath id={`${clip}-outer`}>
          <path d={SILHOUETTE} />
        </clipPath>
      </defs>

      {/* Faceted crystal cap */}
      <path d={CAP} fill={edge} fillOpacity={dark ? 0.16 : 0.1} />
      <path d={CAP} fill={`url(#${glass})`} />
      <path d={CAP_FACE} fill="none" stroke={edge} strokeOpacity={contourOpacity * 0.55} strokeWidth="0.8" />
      <path d={CAP} fill="none" stroke={edge} strokeOpacity={contourOpacity} strokeWidth="1.1" />
      <path d={glint} fill="#ffffff" opacity="0.5" />

      {/* Metal collar over the threaded neck */}
      <rect x="85" y="90" width="30" height="12" rx="1.5" fill={TOKENS.ornament} />
      <rect x="85" y="95.5" width="30" height="0.8" fill="#000000" opacity="0.18" />
      <rect x="85" y="90" width="30" height="12" rx="1.5" fill="none" stroke={edge} strokeOpacity="0.35" strokeWidth="0.8" />
      <rect x={x(88) - (mirrored ? 5 : 0)} y="91.5" width="5" height="9" fill="#ffffff" opacity="0.35" />
      <rect x="91" y="102" width="18" height="16" fill={edge} fillOpacity={dark ? 0.14 : 0.08} />
      <rect x="91" y="102" width="18" height="16" fill="none" stroke={edge} strokeOpacity={contourOpacity * 0.6} strokeWidth="0.8" />

      {/* Flacon: glass shell, the liquid in its chamber, the clear base */}
      <path d={SILHOUETTE} fill={edge} fillOpacity={dark ? 0.08 : 0.06} />
      <g clipPath={`url(#${clip})`}>
        <rect x="45" y={surfaceY} width="110" height={CHAMBER_BOTTOM - surfaceY} fill={`url(#${liquid})`} />
        <rect x="45" y={surfaceY} width="110" height="1.5" fill="#ffffff" opacity="0.4" />
      </g>
      <rect x="40" y="234" width="120" height="33" fill={`url(#${base})`} clipPath={`url(#${clip}-outer)`} />
      <path d={SILHOUETTE} fill={`url(#${glass})`} />
      <path d={CHAMBER} fill="none" stroke={edge} strokeOpacity={contourOpacity * 0.5} strokeWidth="0.8" />
      <rect
        x={mirrored ? VIEW_WIDTH - STREAK_X - STREAK_WIDTH : STREAK_X}
        y="140"
        width={STREAK_WIDTH}
        height="112"
        fill="#ffffff"
        opacity="0.4"
      />
      <path d="M60 247 L140 247" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M55 262 L145 262" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.8" />
      <path d={SILHOUETTE} fill="none" stroke={edge} strokeOpacity={contourOpacity} strokeWidth="1.2" />

      {/* A small printed label carrying the catalogue number */}
      <rect x="73" y="157" width="54" height="52" fill={labelFill} />
      <rect x="73" y="157" width="54" height="52" fill="none" stroke={contour} strokeOpacity="0.3" strokeWidth="0.8" />
      <rect x="75.5" y="159.5" width="49" height="47" fill="none" stroke={contour} strokeOpacity="0.18" strokeWidth="0.5" />
      <text x="100" y="180" textAnchor="middle" fontFamily={LATIN_FACE} fontSize="18" letterSpacing="1" fontWeight="500" fill={contour}>
        N
      </text>
      <line x1="82" y1="186" x2="118" y2="186" stroke={contour} strokeOpacity="0.3" strokeWidth="0.6" />
      {label && (
        <text
          x="100"
          y="196"
          textAnchor="middle"
          fontFamily={LATIN_FACE}
          fontSize="5.5"
          letterSpacing="1.4"
          fill={contour}
          fillOpacity="0.72"
        >
          {label}
        </text>
      )}
      {catalogue && (
        <text
          x="100"
          y="204"
          textAnchor="middle"
          fontFamily={arabic ? "'IBM Plex Sans Arabic','Noto Sans Arabic',sans-serif" : LATIN_FACE}
          fontSize="5"
          letterSpacing={arabic ? '0' : '1.1'}
          fill={contour}
          fillOpacity="0.55"
        >
          {/* Jost has no Arabic: in Arabic the number reads as it does on the card. */}
          {arabic ? t('product.catalogueNo', { no: formatOrdinal(catalogue, lang) }) : <>No. {catalogue}</>}
        </text>
      )}

      {/* Contact shadow */}
      <ellipse cx="100" cy={FOOT + 3} rx="70" ry="5" fill={contour} opacity="0.14" />
    </svg>
  )
}
