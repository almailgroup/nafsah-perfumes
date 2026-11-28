import { useId } from 'react'
import { useLocale } from '../../../i18n/locale-context'
import { classNames } from '../../../lib/format'
import { TOKENS, shade, tint } from '../../../lib/palette'
import { CONTOUR, LINEN as CLOTH, METAL, SADU_GROUND, SEAL, WOOD } from './materials'

/*
 * The gifting still life (docs/redesign.md §3.7), drawn for a 4 : 5 paper
 * arch: a shelf at 80% of the height and on it the three boxes of
 * GIFT_BOXES and the message card, as the house describes them —
 *
 *   the wooden majlis chest, at the back, with metal straps and a hasp;
 *   the Al Sadu keepsake box, wrapped in the weave (selvedge, teeth and
 *     the field of lozenges, as its swatch in the bag);
 *   the black linen signature box in front, closed with the white N seal;
 *   the message card, leaning at the end — the house's own stationery,
 *     so it is white with a fog frame and a black lozenge.
 *
 * Seen a little from above, lit from the reading start; shadows fall toward
 * the reading end. For Arabic the arrangement is mirrored and the seal's N
 * is turned back, so it still reads. Like the whole house the drawing is
 * black, white and fog: the materials (./materials) differ by tone alone —
 * limed grey wood, polished metal, the black linen and its white seal, the weave
 * in black, white and fog. Decorative (the section's copy names the boxes).
 *
 * The drawing covers its box and is anchored at the foot, so a squatter
 * arch (a phone) crops the empty head, never the boxes or the shelf.
 */

const { ink: INK, paper: PAPER, ornament: ORNAMENT } = TOKENS
const METAL_BASE = METAL.base
const METAL_LIT = METAL.lit

/** The face of a box seen from slightly above: the front, and the lid's top as a trapezoid. */
const topFace = (x, y, w, depth, inset) =>
  `M${x} ${y} L${x + w} ${y} L${x + w - inset} ${y - depth} L${x + inset} ${y - depth} Z`

/** A soft shadow on the shelf, cast toward the reading end from an object's foot. */
function FloorShadow({ x, y, w, id, strength = 0.22 }) {
  return <ellipse cx={x + w * 0.62} cy={y + 2} rx={w * 0.62} ry={7} fill={`url(#${id})`} opacity={strength / 0.22} />
}

// Al Sadu as the keepsake box wears it, laid out as its swatch in the bag
// (gifting/BoxSwatch.jsx): a fog ground, black bands edged with teeth, and a
// white band of black lozenges with fog hearts down the middle.
function SaduFace({ x, y, w, h }) {
  const at = (f) => y + h * f
  const teeth = Math.max(6, Math.round(w / 9))
  const tw = w / teeth
  const toothRow = (base, depth) =>
    Array.from({ length: teeth }, (_, i) => {
      const tx = x + i * tw
      return `M${tx} ${base} L${tx + tw / 2} ${base + depth} L${tx + tw} ${base} Z`
    }).join(' ')
  const band = { top: at(0.4), bottom: at(0.6) }
  const mid = (band.top + band.bottom) / 2
  const r = (band.bottom - band.top) * 0.36
  const count = Math.max(4, Math.round(w / (r * 3.4)))
  const step = w / count
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={SADU_GROUND} />
      {/* Black bands with their teeth, a hair of pale thread on each edge. */}
      <rect x={x} y={at(0.12)} width={w} height={h * 0.17} fill={INK} />
      <rect x={x} y={at(0.71)} width={w} height={h * 0.17} fill={INK} />
      <path d={toothRow(at(0.29), h * 0.065)} fill={INK} />
      <path d={toothRow(at(0.71), -h * 0.065)} fill={INK} />
      <rect x={x} y={at(0.105)} width={w} height="1.2" fill={PAPER} opacity="0.7" />
      <rect x={x} y={at(0.88)} width={w} height="1.2" fill={PAPER} opacity="0.7" />
      {/* The pale band of lozenges. */}
      <rect x={x} y={band.top} width={w} height={band.bottom - band.top} fill={PAPER} />
      {Array.from({ length: count }, (_, i) => {
        const cx = x + step * (i + 0.5)
        return (
          <g key={cx}>
            <path d={`M${cx} ${mid - r} L${cx + r} ${mid} L${cx} ${mid + r} L${cx - r} ${mid} Z`} fill={INK} />
            <rect x={cx - r * 0.24} y={mid - r * 0.24} width={r * 0.48} height={r * 0.48} fill={SADU_GROUND} />
          </g>
        )
      })}
    </g>
  )
}

// The four pieces, in the drawing's own units (400 × 500, shelf at y 400).
const CHEST = { x: 204, y: 268, w: 160, h: 140, depth: 13, inset: 9, lid: 34 }
const SADU = { x: 50, y: 306, w: 140, h: 122, depth: 12, inset: 8 }
const LINEN = { x: 112, y: 352, w: 180, h: 100, depth: 13, inset: 9, lid: 26 }
const CARD = { x: 296, y: 376, w: 60, h: 82 }
// The group is set a little larger than drawn, from the middle of its foot.
const SET = 'translate(204 452) scale(1.12) translate(-204 -452)'

export default function GiftStill({ className }) {
  const { isRtl } = useLocale()
  const uid = useId().replace(/:/g, '')
  const ids = {
    wood: `gw-${uid}`,
    woodTop: `gwt-${uid}`,
    linen: `gl-${uid}`,
    linenWeave: `glw-${uid}`,
    shadow: `gs-${uid}`,
    seal: `gsl-${uid}`,
    light: `glt-${uid}`,
    shelf: `gsh-${uid}`,
  }
  const seal = { cx: LINEN.x + LINEN.w / 2, cy: LINEN.y + LINEN.lid }

  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={classNames('block h-full w-full', className)}
    >
      <defs>
        <linearGradient id={ids.wood} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={WOOD.lit} />
          <stop offset="45%" stopColor={WOOD.base} />
          <stop offset="100%" stopColor={WOOD.deep} />
        </linearGradient>
        <linearGradient id={ids.woodTop} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={WOOD.top} />
          <stop offset="100%" stopColor={WOOD.lit} />
        </linearGradient>
        <linearGradient id={ids.linen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={tint(CLOTH.base, 0.12)} />
          <stop offset="50%" stopColor={CLOTH.base} />
          <stop offset="100%" stopColor={shade(CLOTH.base, 0.28)} />
        </linearGradient>
        {/* Linen: a fine tabby weave in paper, barely there. */}
        <pattern id={ids.linenWeave} width="3" height="3" patternUnits="userSpaceOnUse">
          <rect width="3" height="1" fill={PAPER} opacity="0.07" />
          <rect width="1" height="3" fill={INK} opacity="0.09" />
        </pattern>
        <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={INK} stopOpacity="0.24" />
          <stop offset="60%" stopColor={INK} stopOpacity="0.08" />
          <stop offset="100%" stopColor={INK} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ids.seal} cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor={SEAL.lit} />
          <stop offset="58%" stopColor={SEAL.base} />
          <stop offset="100%" stopColor={SEAL.deep} />
        </radialGradient>
        {/* Light from the start side, across every front face. */}
        <linearGradient id={ids.light} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={PAPER} stopOpacity="0.1" />
          <stop offset="100%" stopColor={PAPER} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.shelf} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={INK} stopOpacity="0.05" />
          <stop offset="55%" stopColor={INK} stopOpacity="0.015" />
          <stop offset="100%" stopColor={INK} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* The shelf: where the wall meets the ledge, and the ledge. */}
      <rect x="-400" y="400" width="1200" height="100" fill={`url(#${ids.shelf})`} />
      <rect x="-400" y="400" width="1200" height="1" fill={INK} opacity="0.1" />
      <rect x="-400" y="401" width="1200" height="1" fill={PAPER} opacity="0.9" />

      <g transform={isRtl ? `translate(400 0) scale(-1 1) ${SET}` : SET}>
        {/* Shadows first, under everything. */}
        <FloorShadow x={CHEST.x} y={CHEST.y + CHEST.h + 6} w={CHEST.w} id={ids.shadow} />
        <FloorShadow x={SADU.x} y={SADU.y + SADU.h} w={SADU.w} id={ids.shadow} />
        <FloorShadow x={LINEN.x} y={LINEN.y + LINEN.h} w={LINEN.w} id={ids.shadow} strength={0.3} />
        <FloorShadow x={CARD.x - 4} y={CARD.y + CARD.h} w={CARD.w} id={ids.shadow} strength={0.16} />

        {/* The majlis chest. */}
        <g>
          {[CHEST.x + 8, CHEST.x + CHEST.w - 20].map((fx) => (
            <rect key={fx} x={fx} y={CHEST.y + CHEST.h} width="12" height="6" fill={WOOD.deep} />
          ))}
          <path d={topFace(CHEST.x, CHEST.y, CHEST.w, CHEST.depth, CHEST.inset)} fill={`url(#${ids.woodTop})`} />
          <rect x={CHEST.x} y={CHEST.y} width={CHEST.w} height={CHEST.h} fill={`url(#${ids.wood})`} />
          {/* Grain, and the lid's line. */}
          {[0.3, 0.52, 0.71, 0.86].map((f) => (
            <line
              key={f}
              x1={CHEST.x + 4}
              x2={CHEST.x + CHEST.w - 4}
              y1={CHEST.y + CHEST.lid + (CHEST.h - CHEST.lid) * f}
              y2={CHEST.y + CHEST.lid + (CHEST.h - CHEST.lid) * f + 1.5}
              stroke={WOOD.grain}
              strokeWidth="0.7"
            />
          ))}
          <rect x={CHEST.x} y={CHEST.y + CHEST.lid} width={CHEST.w} height="1.4" fill={INK} opacity="0.4" />
          <rect x={CHEST.x} y={CHEST.y + CHEST.lid + 1.4} width={CHEST.w} height="1" fill={PAPER} opacity="0.12" />
          {/* Metal straps over the lid and down the front. */}
          {[CHEST.x + 30, CHEST.x + CHEST.w - 36].map((sx) => (
            <g key={sx}>
              <path d={`M${sx} ${CHEST.y - CHEST.depth + 2} L${sx + 6} ${CHEST.y - CHEST.depth + 2} L${sx + 6} ${CHEST.y} L${sx} ${CHEST.y} Z`} fill={METAL_BASE} opacity="0.85" />
              <rect x={sx} y={CHEST.y} width="6" height={CHEST.h} fill={METAL_BASE} />
              <rect x={sx} y={CHEST.y} width="1.6" height={CHEST.h} fill={METAL_LIT} opacity="0.8" />
              {/* A hair of shade on the far edge seats the strap on the wood. */}
              <rect x={sx + 6} y={CHEST.y} width="1" height={CHEST.h} fill={INK} opacity="0.28" />
              {[0.12, 0.5, 0.88].map((f) => (
                <circle key={f} cx={sx + 3} cy={CHEST.y + CHEST.h * f} r="1.3" fill={METAL.deep} />
              ))}
            </g>
          ))}
          {/* Corner plates. */}
          {[
            [CHEST.x, CHEST.y, 1, 1],
            [CHEST.x + CHEST.w, CHEST.y, -1, 1],
            [CHEST.x, CHEST.y + CHEST.h, 1, -1],
            [CHEST.x + CHEST.w, CHEST.y + CHEST.h, -1, -1],
          ].map(([cx, cy, dx, dy]) => (
            <path
              key={`${cx}-${cy}`}
              d={`M${cx} ${cy} L${cx + 14 * dx} ${cy} L${cx + 14 * dx} ${cy + 4 * dy} L${cx + 4 * dx} ${cy + 4 * dy} L${cx + 4 * dx} ${cy + 14 * dy} L${cx} ${cy + 14 * dy} Z`}
              fill={METAL_BASE}
            />
          ))}
          {/* The hasp. */}
          <rect x={CHEST.x + CHEST.w / 2 - 9} y={CHEST.y + CHEST.lid - 12} width="18" height="26" fill={METAL_BASE} />
          <rect x={CHEST.x + CHEST.w / 2 - 9} y={CHEST.y + CHEST.lid - 12} width="18" height="26" fill="none" stroke={METAL.deep} strokeWidth="0.8" />
          <circle cx={CHEST.x + CHEST.w / 2} cy={CHEST.y + CHEST.lid + 6} r="3.6" fill="none" stroke={shade(METAL_BASE, 0.45)} strokeWidth="1.4" />
          <rect x={CHEST.x} y={CHEST.y} width={CHEST.w} height={CHEST.h} fill={`url(#${ids.light})`} />
          <rect x={CHEST.x} y={CHEST.y} width={CHEST.w} height={CHEST.h} fill="none" stroke={CONTOUR} strokeWidth="1" />
          <path d={topFace(CHEST.x, CHEST.y, CHEST.w, CHEST.depth, CHEST.inset)} fill="none" stroke={CONTOUR} strokeWidth="1" />
        </g>

        {/* The Al Sadu keepsake box. */}
        <g>
          <path d={topFace(SADU.x, SADU.y, SADU.w, SADU.depth, SADU.inset)} fill={tint(SADU_GROUND, 0.12)} />
          <path
            d={`M${SADU.x + SADU.inset * 0.5} ${SADU.y - SADU.depth * 0.5} L${SADU.x + SADU.w - SADU.inset * 0.5} ${SADU.y - SADU.depth * 0.5}`}
            stroke={INK}
            strokeOpacity="0.85"
            strokeWidth="2.2"
          />
          <SaduFace x={SADU.x} y={SADU.y} w={SADU.w} h={SADU.h} />
          <rect x={SADU.x} y={SADU.y} width={SADU.w} height={SADU.h} fill={`url(#${ids.light})`} />
          <rect x={SADU.x} y={SADU.y} width={SADU.w} height={SADU.h} fill="none" stroke={CONTOUR} strokeWidth="1" />
          <path d={topFace(SADU.x, SADU.y, SADU.w, SADU.depth, SADU.inset)} fill="none" stroke={CONTOUR} strokeWidth="1" />
        </g>

        {/* The black linen signature box, closed with the house seal. */}
        <g>
          <path d={topFace(LINEN.x - 2, LINEN.y, LINEN.w + 4, LINEN.depth, LINEN.inset)} fill={tint(CLOTH.base, 0.2)} />
          <path d={topFace(LINEN.x - 2, LINEN.y, LINEN.w + 4, LINEN.depth, LINEN.inset)} fill={`url(#${ids.linenWeave})`} />
          <rect x={LINEN.x} y={LINEN.y + LINEN.lid} width={LINEN.w} height={LINEN.h - LINEN.lid} fill={`url(#${ids.linen})`} />
          <rect x={LINEN.x - 2} y={LINEN.y} width={LINEN.w + 4} height={LINEN.lid} fill={`url(#${ids.linen})`} />
          <rect x={LINEN.x - 2} y={LINEN.y} width={LINEN.w + 4} height={LINEN.h} fill={`url(#${ids.linenWeave})`} />
          {/* The lid's lip casts a hair of shadow on the box. */}
          <rect x={LINEN.x} y={LINEN.y + LINEN.lid} width={LINEN.w} height="3" fill={INK} opacity="0.28" />
          {/* A fog hairline round the lid. */}
          <rect x={LINEN.x + 4} y={LINEN.y + 5} width={LINEN.w - 8} height={LINEN.lid - 10} fill="none" stroke={SEAL.deep} strokeOpacity="0.45" strokeWidth="0.8" />
          <rect x={LINEN.x - 2} y={LINEN.y} width={LINEN.w + 4} height={LINEN.h} fill={`url(#${ids.light})`} />
          <rect x={LINEN.x} y={LINEN.y + LINEN.lid} width={LINEN.w} height={LINEN.h - LINEN.lid} fill="none" stroke={CONTOUR} strokeWidth="1" />
          <rect x={LINEN.x - 2} y={LINEN.y} width={LINEN.w + 4} height={LINEN.lid} fill="none" stroke={CONTOUR} strokeWidth="1" />
          <path d={topFace(LINEN.x - 2, LINEN.y, LINEN.w + 4, LINEN.depth, LINEN.inset)} fill="none" stroke={CONTOUR} strokeWidth="1" />
          {/* The seal over the lid's edge: a white disc, a raised rim, the N. */}
          <circle cx={seal.cx + 1.5} cy={seal.cy + 2} r="15" fill={INK} opacity="0.4" />
          <circle cx={seal.cx} cy={seal.cy} r="15" fill={`url(#${ids.seal})`} />
          <circle cx={seal.cx} cy={seal.cy} r="11.6" fill="none" stroke={SEAL.mark} strokeOpacity="0.55" strokeWidth="0.8" />
          <g transform={isRtl ? `translate(${seal.cx * 2} 0) scale(-1 1)` : undefined}>
            <path
              d={`M${seal.cx - 5} ${seal.cy + 6} L${seal.cx - 5} ${seal.cy - 6} L${seal.cx + 5} ${seal.cy + 6} L${seal.cx + 5} ${seal.cy - 6}`}
              fill="none"
              stroke={SEAL.mark}
              strokeWidth="1.7"
              strokeLinejoin="miter"
            />
          </g>
        </g>

        {/* The message card, leaning toward the reading end. */}
        <g transform={`rotate(7 ${CARD.x} ${CARD.y + CARD.h})`}>
          <rect x={CARD.x + 2} y={CARD.y + 2} width={CARD.w} height={CARD.h} fill={INK} opacity="0.1" />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} fill={PAPER} />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} fill="none" stroke={CONTOUR} strokeWidth="0.8" />
          <rect x={CARD.x + 4.5} y={CARD.y + 4.5} width={CARD.w - 9} height={CARD.h - 9} fill="none" stroke={ORNAMENT} strokeOpacity="0.75" strokeWidth="0.7" />
          <path
            d={`M${CARD.x + CARD.w / 2} ${CARD.y + 13} l3.2 3.2 l-3.2 3.2 l-3.2 -3.2 Z`}
            fill={INK}
          />
          {/* A few lines in a hand: the message, unread. */}
          {[0, 1, 2].map((line) => (
            <path
              key={line}
              d={`M${CARD.x + 12} ${CARD.y + 34 + line * 10} c 6 -2 ${CARD.w * 0.25} 2 ${CARD.w - (line === 2 ? 38 : 24)} -1`}
              fill="none"
              stroke={INK}
              strokeOpacity="0.32"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>
    </svg>
  )
}
