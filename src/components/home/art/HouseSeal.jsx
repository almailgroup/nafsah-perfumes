import { useId } from 'react'
import { HOUSE_FOUNDED } from '../../../data/policy'
import { useLocale } from '../../../i18n/locale-context'
import { STRINGS } from '../../../i18n/strings'
import { classNames, formatNumber } from '../../../lib/format'
import { TOKENS, alpha } from '../../../lib/palette'

/*
 * The house seal (docs/redesign.md §3.8): a round blind stamp in gold
 * hairline — the Arabic name نَفْسَة at its centre under a small khatim star,
 * the Latin name round the top of the ring and the founding year round the
 * bottom, with a lozenge at either side. Both names are the dictionaries'
 * own `brand`, the year is HOUSE_FOUNDED (in the reader's digits). Gold is
 * ornament only here; the letters are green-600 and ink, as on paper they
 * must be. Decorative: the house text beside it carries the same facts.
 */

const { gold: GOLD, green: GREEN, ink: INK, panel: PANEL } = TOKENS

const C = 120
const R_OUTER = 116
const R_RING_OUT = 110
const R_RING_IN = 86
const R_TEXT = 94

// The khatim: two squares, one turned 45°.
const khatim = (cx, cy, s) => {
  const h = s / 2
  const d = s * 0.7071
  return [
    `M${cx - h} ${cy - h} h${s} v${s} h${-s} Z`,
    `M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z`,
  ].join(' ')
}

export default function HouseSeal({ className }) {
  const { lang } = useLocale()
  const uid = useId().replace(/:/g, '')
  const top = `st-${uid}`
  const bottom = `sb-${uid}`
  const year = formatNumber(HOUSE_FOUNDED, lang, { useGrouping: false })
  const latin = STRINGS.en.brand.toUpperCase()
  const arabic = STRINGS.ar.brand

  return (
    <svg viewBox="0 0 240 240" aria-hidden="true" className={classNames('block h-auto', className ?? 'w-full')}>
      <defs>
        {/* Round the top, left to right; round the bottom, also left to right (so it stands upright). */}
        <path id={top} d={`M${C - R_TEXT} ${C} A${R_TEXT} ${R_TEXT} 0 0 1 ${C + R_TEXT} ${C}`} />
        <path id={bottom} d={`M${C - R_TEXT - 7} ${C} A${R_TEXT + 7} ${R_TEXT + 7} 0 0 0 ${C + R_TEXT + 7} ${C}`} />
      </defs>

      <circle cx={C} cy={C} r={R_OUTER} fill={PANEL} />
      <circle cx={C} cy={C} r={R_OUTER} fill="none" stroke={GOLD} strokeOpacity="0.85" strokeWidth="0.9" />
      <circle cx={C} cy={C} r={R_RING_OUT} fill="none" stroke={GOLD} strokeOpacity="0.55" strokeWidth="0.6" />
      <circle cx={C} cy={C} r={R_RING_IN} fill="none" stroke={GOLD} strokeOpacity="0.85" strokeWidth="0.9" />
      <circle cx={C} cy={C} r={R_RING_IN - 5} fill="none" stroke={GOLD} strokeOpacity="0.4" strokeWidth="0.5" />

      {/* The ring: the Latin name over the top, the year under the bottom, a lozenge each side. */}
      <text
        direction="ltr"
        fontFamily="'Jost Variable', Jost, Futura, sans-serif"
        fontSize="11"
        fontWeight="500"
        letterSpacing="7"
        fill={INK}
        fillOpacity="0.78"
      >
        <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">
          {latin}
        </textPath>
      </text>
      <text
        direction="ltr"
        fontFamily={lang === 'ar' ? "'IBM Plex Sans Arabic', sans-serif" : "'Jost Variable', Jost, Futura, sans-serif"}
        fontSize={lang === 'ar' ? '12' : '10.5'}
        fontWeight="500"
        letterSpacing={lang === 'ar' ? '2' : '5'}
        fill={INK}
        fillOpacity="0.78"
      >
        <textPath href={`#${bottom}`} startOffset="50%" textAnchor="middle">
          {year}
        </textPath>
      </text>
      {[C - (R_RING_OUT + R_RING_IN) / 2, C + (R_RING_OUT + R_RING_IN) / 2].map((x) => (
        <path key={x} d={`M${x} ${C - 4} L${x + 4} ${C} L${x} ${C + 4} L${x - 4} ${C} Z`} fill={GOLD} />
      ))}

      {/* The centre: a khatim, the Arabic name, a short rule. */}
      <path d={khatim(C, 78, 13)} fill="none" stroke={GOLD} strokeWidth="0.9" />
      <circle cx={C} cy={78} r="1.6" fill={GOLD} />
      <text
        x={C}
        y={C + 16}
        textAnchor="middle"
        direction="rtl"
        fontFamily="'Reem Kufi', 'Noto Kufi Arabic', sans-serif"
        fontSize="42"
        fill={GREEN}
      >
        {arabic}
      </text>
      <line x1={C - 22} x2={C - 6} y1={C + 34} y2={C + 34} stroke={GOLD} strokeOpacity="0.8" strokeWidth="0.8" />
      <line x1={C + 6} x2={C + 22} y1={C + 34} y2={C + 34} stroke={GOLD} strokeOpacity="0.8" strokeWidth="0.8" />
      <path d={`M${C} ${C + 31} L${C + 3} ${C + 34} L${C} ${C + 37} L${C - 3} ${C + 34} Z`} fill={alpha(GOLD, 0.9)} />
    </svg>
  )
}
