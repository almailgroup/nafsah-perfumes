import { useId } from 'react'
import { PRODUCTS, CATALOGUE_NUMBERS } from '../../../data/products'
import { useLocale } from '../../../i18n/locale-context'
import { classNames, formatOrdinal } from '../../../lib/format'
import { TOKENS, displayPalette, tint } from '../../../lib/palette'
import { METAL, CONTOUR, WOOD } from './materials'

/*
 * A rack of 2 ml sample vials (docs/redesign.md §3.7): one for every
 * fragrance in the catalogue, in catalogue order from the reading start,
 * each holding its own liquid (the product's palette, through displayPalette,
 * so in grey while the house is monochrome) under the house's
 * black cap with a fog collar, standing in a limed grey rack with metal pins
 * whose front rail carries the catalogue numbers in white.
 * Lit from the reading start. Decorative; the copy beside it says what it is.
 */

const { ink: INK, paper: PAPER, hairlineStrong: COLLAR } = TOKENS


const PITCH = 30
const SIDE = 22
const WIDTH = SIDE * 2 + PITCH * PRODUCTS.length
const HEIGHT = 150

// One vial's geometry, from its centre line.
const VIAL = { w: 12, capTop: 27, capBottom: 39, top: 41.5, bottom: 118, fill: 0.7 }
const RAIL = { top: 92, bottom: 110 }
const BASE = { top: 118, bottom: 128 }

export default function SampleRack({ className }) {
  const { lang, isRtl } = useLocale()
  const uid = useId().replace(/:/g, '')
  const wood = `rw-${uid}`
  const glass = `rg-${uid}`
  const shadow = `rs-${uid}`

  // Catalogue order runs from the reading start.
  const xOf = (index) => {
    const slot = isRtl ? PRODUCTS.length - 1 - index : index
    return SIDE + PITCH * slot + PITCH / 2
  }

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      className={classNames('block h-auto w-full', className)}
    >
      <defs>
        <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={WOOD.lit} />
          <stop offset="100%" stopColor={WOOD.deep} />
        </linearGradient>
        {/* Glass: brighter on the start side, where the light comes from. */}
        <linearGradient id={glass} x1={isRtl ? '1' : '0'} y1="0" x2={isRtl ? '0' : '1'} y2="0">
          <stop offset="0%" stopColor={PAPER} stopOpacity="0.55" />
          <stop offset="30%" stopColor={PAPER} stopOpacity="0.08" />
          <stop offset="70%" stopColor={INK} stopOpacity="0.14" />
          <stop offset="100%" stopColor={PAPER} stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={INK} stopOpacity="0.2" />
          <stop offset="100%" stopColor={INK} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The rack's shadow on the table, toward the reading end. */}
      <ellipse
        cx={WIDTH / 2 + (isRtl ? -14 : 14)}
        cy={BASE.bottom + 6}
        rx={WIDTH / 2 + 4}
        ry="9"
        fill={`url(#${shadow})`}
      />

      {/* The back of the rack. */}
      <rect x="12" y={RAIL.top - 8} width={WIDTH - 24} height="4" fill={WOOD.deep} />

      {PRODUCTS.map((product, index) => {
        const cx = xOf(index)
        const left = cx - VIAL.w / 2
        const surface = VIAL.bottom - (VIAL.bottom - VIAL.top) * VIAL.fill
        const liquid = `rl-${uid}-${index}`
        const colours = displayPalette(product.palette)
        return (
          <g key={product.id}>
            <defs>
              <linearGradient id={liquid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={tint(colours.to, 0.1)} />
                <stop offset="60%" stopColor={colours.via} />
                <stop offset="100%" stopColor={colours.from} />
              </linearGradient>
            </defs>
            {/* Cap, and the neck ring under it. */}
            <rect x={left + 0.5} y={VIAL.capTop} width={VIAL.w - 1} height={VIAL.capBottom - VIAL.capTop} rx="1.4" fill={INK} />
            <rect
              x={isRtl ? left + VIAL.w - 3.5 : left + 1.5}
              y={VIAL.capTop + 1.5}
              width="2"
              height={VIAL.capBottom - VIAL.capTop - 3}
              fill={PAPER}
              opacity="0.22"
            />
            <rect x={left + 0.5} y={VIAL.capBottom} width={VIAL.w - 1} height="2.5" fill={COLLAR} />
            <rect x={left + 0.5} y={VIAL.capBottom} width={VIAL.w - 1} height="0.8" fill={PAPER} />
            {/* Glass, and the liquid in it. */}
            <rect x={left} y={VIAL.top} width={VIAL.w} height={VIAL.bottom - VIAL.top} rx="0" fill={INK} opacity="0.06" />
            <rect x={left} y={surface} width={VIAL.w} height={VIAL.bottom - surface} fill={`url(#${liquid})`} />
            <rect x={left} y={surface} width={VIAL.w} height="1.1" fill={PAPER} opacity="0.45" />
            <rect x={left} y={VIAL.top} width={VIAL.w} height={VIAL.bottom - VIAL.top} fill={`url(#${glass})`} />
            <rect x={left} y={VIAL.top} width={VIAL.w} height={VIAL.bottom - VIAL.top} fill="none" stroke={CONTOUR} strokeWidth="0.8" />
          </g>
        )
      })}

      {/* The end posts that carry both rails. */}
      {[6, WIDTH - 16].map((x) => (
        <g key={x}>
          <rect x={x} y={RAIL.top - 12} width="10" height={BASE.top - RAIL.top + 12} fill={`url(#${wood})`} />
          <rect x={x} y={RAIL.top - 12} width="10" height={BASE.top - RAIL.top + 12} fill="none" stroke={CONTOUR} strokeWidth="0.8" />
          <rect x={x + 1.5} y={RAIL.top - 11} width="1.4" height={BASE.top - RAIL.top + 10} fill={PAPER} opacity="0.14" />
        </g>
      ))}

      {/* The front rail, with a metal pin at each end. */}
      <rect x="6" y={RAIL.top} width={WIDTH - 12} height={RAIL.bottom - RAIL.top} fill={`url(#${wood})`} />
      <rect x="6" y={RAIL.top} width={WIDTH - 12} height="1.2" fill={PAPER} opacity="0.2" />
      <rect x="6" y={RAIL.top} width={WIDTH - 12} height={RAIL.bottom - RAIL.top} fill="none" stroke={CONTOUR} strokeWidth="0.8" />
      {[13, WIDTH - 13].map((x) => (
        <circle key={x} cx={x} cy={(RAIL.top + RAIL.bottom) / 2} r="2.2" fill={METAL.lit} stroke={METAL.deep} strokeWidth="0.6" />
      ))}
      {PRODUCTS.map((product, index) => (
        <text
          key={product.id}
          x={xOf(index)}
          y={RAIL.bottom - 5.5}
          textAnchor="middle"
          fontFamily={lang === 'ar' ? "'IBM Plex Sans Arabic','Noto Sans Arabic',sans-serif" : "'Jost Variable', Jost, sans-serif"}
          fontSize="6.5"
          fontWeight="500"
          letterSpacing={lang === 'ar' ? '0' : '0.6'}
          fill={PAPER}
          fillOpacity="0.85"
        >
          {formatOrdinal(CATALOGUE_NUMBERS[product.id], lang)}
        </text>
      ))}

      {/* The base. */}
      <rect x="2" y={BASE.top} width={WIDTH - 4} height={BASE.bottom - BASE.top} fill={`url(#${wood})`} />
      <rect x="2" y={BASE.top} width={WIDTH - 4} height="1.2" fill={PAPER} opacity="0.18" />
      <rect x="2" y={BASE.top} width={WIDTH - 4} height={BASE.bottom - BASE.top} fill="none" stroke={CONTOUR} strokeWidth="0.8" />
    </svg>
  )
}
