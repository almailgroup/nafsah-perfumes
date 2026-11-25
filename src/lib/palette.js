/**
 * Colour helpers for the drawn art: the liquid pools in the family arches,
 * the family swatches and the caustic under a vial. Every colour starts as a
 * fragrance's own `palette` (src/data/products.js) or a house token, and is
 * only ever mixed toward paper or ink from there, so nothing off-palette
 * reaches the page.
 *
 * Mixing is linear in sRGB, the way CSS gradients interpolate, so a tint
 * computed here matches the gradient it sits beside.
 */
import { PRODUCTS } from '../data/products'

/**
 * The house tokens the art draws with, for code that cannot take a Tailwind
 * class (SVG fills, computed gradients). The values are tailwind.config.js's;
 * palette.test.js holds the two together.
 */
export const TOKENS = Object.freeze({
  paper: '#fbfaf7', // snow-50
  panel: '#f3f1ea', // snow-100
  hairline: '#e6e2d8', // snow-200
  hairlineStrong: '#cfcabb', // snow-300
  muted: '#4a5550', // snow-600
  ink: '#08140f', // ink-950
  green: '#006039', // green-600
  greenDeep: '#004d2e', // green-700
  greenSoft: '#79c3a5', // green-300
  gold: '#a37e2c', // gold-500
  goldLight: '#dabb77', // gold-300
})

export const PAPER = TOKENS.paper
export const PANEL = TOKENS.panel
export const INK = TOKENS.ink

const SHORT = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i
const LONG = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i

/** '#rgb' or '#rrggbb' (the # optional) → { r, g, b } in 0–255. Throws on anything else. */
export function parseHex(hex) {
  const text = String(hex ?? '').trim()
  const short = text.match(SHORT)
  if (short) return { r: parseInt(short[1] + short[1], 16), g: parseInt(short[2] + short[2], 16), b: parseInt(short[3] + short[3], 16) }
  const long = text.match(LONG)
  if (long) return { r: parseInt(long[1], 16), g: parseInt(long[2], 16), b: parseInt(long[3], 16) }
  throw new TypeError(`palette: not a hex colour: ${JSON.stringify(hex)}`)
}

const channel = (value) => Math.min(255, Math.max(0, Math.round(value)))

/** { r, g, b } → '#rrggbb', lower case, channels rounded and clamped. */
export const toHex = ({ r, g, b }) =>
  `#${[r, g, b].map((value) => channel(value).toString(16).padStart(2, '0')).join('')}`

const unit = (amount) => (Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0)

/** a and b mixed: weight 0 is a, 1 is b, 0.5 halfway. */
export function mix(a, b, weight = 0.5) {
  const w = unit(weight)
  const x = parseHex(a)
  const y = parseHex(b)
  return toHex({ r: x.r + (y.r - x.r) * w, g: x.g + (y.g - x.g) * w, b: x.b + (y.b - x.b) * w })
}

/** Toward paper: tint(hex, 0) is the colour itself, tint(hex, 1) is `toward` (paper by default). */
export const tint = (hex, amount, toward = PAPER) => mix(hex, toward, amount)

/** Toward ink: shade(hex, 0) is the colour itself, shade(hex, 1) is ink. */
export const shade = (hex, amount, toward = INK) => mix(hex, toward, amount)

/** A colour at an opacity, as CSS: 'rgb(r g b / a)'. */
export function alpha(hex, opacity = 1) {
  const { r, g, b } = parseHex(hex)
  const a = Math.round(unit(opacity) * 1000) / 1000
  return `rgb(${r} ${g} ${b} / ${a})`
}

const linear = (value) => {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex) {
  const { r, g, b } = parseHex(hex)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * A fragrance's liquid as a CSS gradient, softened toward paper by `tint`
 * (0 is the liquid as bottled; the family pools use about 0.3). `lift`
 * softens the light end further than the deep end — light entering the
 * liquid — the middle stop by half as much. `angle` is the CSS gradient
 * angle; the deepest colour sits at its end, as liquid settles in a glass.
 */
export function liquidGradient(palette, { tint: amount = 0, lift = 0, angle = 180, toward = PAPER } = {}) {
  const stops = [
    tint(palette.to, amount + lift, toward),
    tint(palette.via, amount + lift / 2, toward),
    tint(palette.from, amount, toward),
  ]
  return `linear-gradient(${angle}deg, ${stops[0]} 0%, ${stops[1]} 52%, ${stops[2]} 100%)`
}

/**
 * The lead fragrance of each family — the first in catalogue order, the one
 * the family tiles have always shown — and its palette, for swatches and
 * pools. A family with nothing in it yet has no entry.
 */
export const FAMILY_LEADS = Object.freeze(
  Object.fromEntries(
    [...new Set(PRODUCTS.map((p) => p.family))].map((family) => [family, PRODUCTS.find((p) => p.family === family)]),
  ),
)

/** A family's lead palette, or null. */
export const familyPalette = (familyId) => FAMILY_LEADS[familyId]?.palette ?? null
