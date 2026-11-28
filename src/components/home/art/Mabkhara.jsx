import { useId } from 'react'
import { useLocale } from '../../../i18n/locale-context'
import { useAmbient } from '../../../hooks/useAmbient'
import { classNames } from '../../../lib/format'
import { alpha, mix, shade } from '../../../lib/palette'
import { METAL, CONTOUR, INK, PAPER, WOOD } from './materials'

/*
 * A Gulf mabkhara, drawn for the ritual's first step (docs/redesign.md §3.6):
 * a stepped square foot, a tapering column with a round-headed metal inlay,
 * a flared bowl with a studded metal rim, and a mound of glowing coal with
 * bukhoor on it. Three wisps of smoke climb from the coal and lean toward
 * the reading end (animate-smoke); off screen, with the tab hidden or under
 * reduced motion they hold still, and the still frame is a plume at rest.
 *
 * Drawn on BottleVisual's 200 × 300 box with its foot on the same line
 * (y 268), so it stands on a shelf exactly as a vial does and takes the same
 * cast shadow. Light comes from the reading start: the drawing is mirrored
 * for Arabic (it is symmetric, so only the light moves).
 *
 * Like the house, it is black, white and fog: limed grey wood, polished metal and
 * the coal's white glow (./materials), told apart by tone on the black band.
 * Decorative: the step's title says what it is.
 */

const METAL_BASE = METAL.base
const METAL_LIT = METAL.lit

const WOOD_BASE = WOOD.base
const WOOD_LIT = WOOD.lit
const WOOD_DEEP = WOOD.deep

// The bowl flares like a trumpet's bell: its sides curve in toward the collar.
const BOWL = 'M52 151 L148 151 C137 158 128.5 171 125 188 L75 188 C71.5 171 63 158 52 151 Z'
const COLUMN = 'M78 195 L122 195 L129 244 L71 244 Z'
const INLAY = 'M90.5 235 L90.5 217 A9.5 9.5 0 0 1 109.5 217 L109.5 235 Z'
const COAL = 'M60 151 C64 138 80 131.5 100 131.5 C120 131.5 136 138 140 151 Z'

// The rim's metal studs.
const STUDS = Array.from({ length: 9 }, (_, index) => 60 + index * 10)
// Fluting on the bowl, converging toward its foot.
const FLUTES = [0.2, 0.4, 0.6, 0.8].map((f) => [52 + 96 * f, 75 + 50 * f])

// Shadows fade in from under the foot rather than starting on an edge
// (the same cast shadow ArchVial gives a vial).
const SOFT_START = 'linear-gradient(90deg, transparent 0%, #000 26%)'

// The plume, on the 80 × 100 box above the bowl (its foot, the coal, at
// 40 100). Smoke rises as one thread, then loosens, curls and parts as it
// climbs, drifting toward the reading end: a main thread, one that breaks
// away at mid-height, and a short faint one. Drawn for left-to-right and
// mirrored for Arabic.
const WISPS = [
  {
    d: 'M40 99 C39.4 92 40.8 86 40 79 C39.2 72 37.6 66.5 38.8 60 C40 53.5 44.6 49.5 45.6 43 C46.6 36.5 42.6 32 43.6 25 C44.6 18 50.5 14 52.5 6',
    width: 1.35,
    opacity: 0.62,
    delay: '0s',
    duration: '7s',
  },
  {
    d: 'M40.2 99 C40.8 92 39.4 85 40.6 78 C41.8 71 44.4 66 46.4 61 C48.4 56 47.6 50 50.6 46 C53.6 42 58.5 39.5 59.5 33.5 C60.3 28.5 57.6 25.5 59 21',
    width: 1.05,
    opacity: 0.44,
    delay: '-2.4s',
    duration: '8.2s',
  },
  {
    d: 'M39.8 99 C40 93 40.8 88 39.6 82 C38.4 76 34.8 72.5 35 66.5 C35.2 61 38.8 58 38.4 52.5 C38 48 35.2 46 35.6 42',
    width: 0.9,
    opacity: 0.34,
    delay: '-4.9s',
    duration: '6.4s',
  },
]

const mirrorX = (d) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${Math.round((80 - Number(x)) * 10) / 10} ${y}`)

/** One wisp: a thread of smoke with a soft body round it, fading in above the coal and out at its top. */
function Wisp({ d, width, opacity, delay, duration, gradient }) {
  return (
    <span
      className="animate-smoke absolute inset-0 block"
      style={{ opacity, animationDelay: delay, animationDuration: duration, transformOrigin: '50% 100%' }}
    >
      <svg viewBox="0 0 80 100" className="h-full w-full overflow-visible">
        <path d={d} fill="none" stroke={`url(#${gradient})`} strokeWidth={width * 4.2} strokeLinecap="round" opacity="0.16" />
        <path d={d} fill="none" stroke={`url(#${gradient})`} strokeWidth={width * 2} strokeLinecap="round" opacity="0.3" />
        <path d={d} fill="none" stroke={`url(#${gradient})`} strokeWidth={width} strokeLinecap="round" />
      </svg>
    </span>
  )
}

/**
 * className  on the box (the parent sizes it; it keeps a 2 : 3 ratio)
 * smoke      draw the rising smoke (true)
 * shadow     the cast shadow toward the reading end (true); strength its darkness (0.55, on black)
 */
export default function Mabkhara({ className, smoke = true, shadow = true, strength = 0.55 }) {
  const { isRtl } = useLocale()
  const uid = useId().replace(/:/g, '')
  const ids = {
    wood: `mw-${uid}`,
    metal: `mb-${uid}`,
    metalBand: `mbb-${uid}`,
    coal: `mc-${uid}`,
    glow: `mg-${uid}`,
    smoke: `ms-${uid}`,
  }
  const ambient = useAmbient()

  return (
    <span aria-hidden="true" className={classNames('relative inline-block h-full', className)} style={{ aspectRatio: '2 / 3' }}>
      {shadow && (
        <span
          className="absolute block rtl:-scale-x-100"
          style={{
            insetInlineStart: '30%',
            width: '150%',
            top: '85.2%',
            height: '8.4%',
            backgroundImage: `radial-gradient(farthest-side at 12% 50%, ${alpha(INK, strength)}, ${alpha(INK, strength * 0.42)} 40%, ${alpha(INK, 0)} 100%)`,
            WebkitMaskImage: SOFT_START,
            maskImage: SOFT_START,
          }}
        />
      )}

      <svg viewBox="0 0 200 300" className="relative block h-full w-full rtl:-scale-x-100">
        <defs>
          {/* Wood lit from the start side. */}
          <linearGradient id={ids.wood} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={WOOD_LIT} />
            <stop offset="38%" stopColor={mix(WOOD_LIT, WOOD_BASE, 0.6)} />
            <stop offset="72%" stopColor={WOOD_BASE} />
            <stop offset="100%" stopColor={WOOD_DEEP} />
          </linearGradient>
          <linearGradient id={ids.metal} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={METAL_LIT} />
            <stop offset="42%" stopColor={METAL_BASE} />
            <stop offset="100%" stopColor={shade(METAL_BASE, 0.38)} />
          </linearGradient>
          <linearGradient id={ids.metalBand} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={METAL_LIT} stopOpacity="0.9" />
            <stop offset="100%" stopColor={METAL_BASE} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={ids.coal} cx="50%" cy="78%" r="62%">
            <stop offset="0%" stopColor={mix(METAL_LIT, PAPER, 0.45)} />
            <stop offset="45%" stopColor={METAL_LIT} />
            <stop offset="100%" stopColor={shade(METAL_BASE, 0.35)} />
          </radialGradient>
          <radialGradient id={ids.glow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={METAL_LIT} stopOpacity="0.34" />
            <stop offset="55%" stopColor={METAL_LIT} stopOpacity="0.08" />
            <stop offset="100%" stopColor={METAL_LIT} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The glow of the coal on the air above the bowl. */}
        <ellipse cx="100" cy="140" rx="62" ry="40" fill={`url(#${ids.glow})`} />

        {/* Foot: two steps. */}
        <rect x="54" y="258" width="92" height="10" fill={`url(#${ids.wood})`} />
        <rect x="54" y="258" width="92" height="10" fill="none" stroke={CONTOUR} strokeWidth="1" />
        <rect x="55" y="258.6" width="90" height="1.2" fill={alpha(PAPER, 0.16)} />
        <rect x="62" y="250" width="76" height="8" fill={`url(#${ids.wood})`} />
        <rect x="62" y="250" width="76" height="8" fill="none" stroke={CONTOUR} strokeWidth="1" />

        {/* Waist band. */}
        <rect x="68" y="244" width="64" height="6" fill={`url(#${ids.metal})`} />
        <rect x="68" y="244" width="64" height="6" fill="none" stroke={CONTOUR} strokeWidth="0.8" />

        {/* Column with a round-headed inlay and two studs. */}
        <path d={COLUMN} fill={`url(#${ids.wood})`} />
        <path d={COLUMN} fill="none" stroke={CONTOUR} strokeWidth="1" />
        <path d={INLAY} fill={alpha(INK, 0.32)} />
        <path d={INLAY} fill="none" stroke={METAL_LIT} strokeOpacity="0.85" strokeWidth="0.9" />
        <path d="M100 221 L104 226 L100 231 L96 226 Z" fill={METAL_LIT} opacity="0.9" />
        <circle cx="84" cy="202" r="1.5" fill={METAL_LIT} />
        <circle cx="116" cy="202" r="1.5" fill={METAL_LIT} />
        <rect x="80.5" y="196" width="2.2" height="47" fill={alpha(PAPER, 0.1)} />

        {/* Collar. */}
        <rect x="74" y="188" width="52" height="7" fill={`url(#${ids.metal})`} />
        <rect x="74" y="188" width="52" height="7" fill="none" stroke={CONTOUR} strokeWidth="0.8" />

        {/* The coal and bukhoor, above the rim. */}
        <path d={COAL} fill={`url(#${ids.coal})`} />
        {/* Embers. */}
        {[
          [76, 140.5, 1.1],
          [89, 136.5, 0.9],
          [113, 136, 1.2],
          [126, 140.8, 0.9],
          [103, 141.5, 0.8],
        ].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill={mix(METAL_LIT, PAPER, 0.55)} opacity="0.9" />
        ))}
        <path d="M82 139 l6 -3 l4 3 l-5 2.6 Z M104 135.5 l7 -1 l2 3.2 l-6.5 1.6 Z M95 141.5 l4.5 -2 l3 2.4 l-4 1.6 Z" fill={WOOD_DEEP} opacity="0.85" />

        {/* Bowl, fluted, under a studded metal rim. */}
        <path d={BOWL} fill={`url(#${ids.wood})`} />
        {FLUTES.map(([top, foot]) => (
          <line key={top} x1={top} y1="152" x2={foot} y2="187" stroke={INK} strokeOpacity="0.22" strokeWidth="0.8" />
        ))}
        <path d="M59.5 153 C68 159.5 74 171 77.5 186" fill="none" stroke={alpha(PAPER, 0.16)} strokeWidth="2" />
        <path d={BOWL} fill="none" stroke={CONTOUR} strokeWidth="1" />
        <rect x="50" y="144" width="100" height="7" fill={`url(#${ids.metal})`} />
        <rect x="50" y="144" width="100" height="2.2" fill={`url(#${ids.metalBand})`} />
        <rect x="50" y="144" width="100" height="7" fill="none" stroke={CONTOUR} strokeWidth="0.8" />
        {STUDS.map((x) => (
          <circle key={x} cx={x} cy="147.5" r="1.15" fill={shade(METAL_BASE, 0.45)} />
        ))}

        {/* Contact shadow, as under a vial. */}
        <ellipse cx="100" cy="271" rx="52" ry="4.5" fill={INK} opacity="0.16" />
      </svg>

      {smoke && (
        <span ref={ambient} className="pointer-events-none absolute block" style={{ left: '22%', width: '56%', top: '-2%', height: '47%' }}>
          <svg width="0" height="0" className="absolute">
            <defs>
              <linearGradient id={ids.smoke} x1="0" y1="100" x2="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={PAPER} stopOpacity="0" />
                <stop offset="10%" stopColor={PAPER} stopOpacity="0.85" />
                <stop offset="50%" stopColor={PAPER} stopOpacity="0.5" />
                <stop offset="100%" stopColor={PAPER} stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          {WISPS.map((wisp) => (
            <Wisp key={wisp.delay} {...wisp} d={isRtl ? mirrorX(wisp.d) : wisp.d} gradient={ids.smoke} />
          ))}
        </span>
      )}
    </span>
  )
}
