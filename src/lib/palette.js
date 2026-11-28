/**
 * Colour helpers for the drawn art: the liquid pools in the family arches,
 * the family swatches and the caustic under a vial. Every colour starts as a
 * fragrance's own `palette` (src/data/products.js) or a house token, and is
 * only ever mixed toward paper or ink from there, so nothing off-palette
 * reaches the page. A fragrance's own colour reaches the page only through
 * displayColor / displayPalette below, which draw it in grey while the house
 * is MONOCHROME.
 *
 * Mixing is linear in sRGB, the way CSS gradients interpolate, so a tint
 * computed here matches the gradient it sits beside.
 */
import { PRODUCTS } from '../data/products'

/**
 * The house tokens the art draws with, for code that cannot take a Tailwind
 * class (SVG fills, computed gradients). The values are tailwind.config.js's;
 * palette.test.js holds the two together. The house is monochrome: there is
 * no brand hue here, only white, fog and black. The drawn materials (the
 * chest's wood and metal, the boxes' linen and weave) are mixed from these
 * in components/home/art/materials.js.
 */
export const TOKENS = Object.freeze({
  paper: '#ffffff', // snow-50 — white
  panel: '#efefed', // snow-100 — fog
  hairline: '#e2e2df', // snow-200
  hairlineStrong: '#c6c6c2', // snow-300
  ornament: '#8e8e8a', // snow-400 — rules, frames, seals, lozenge outlines
  control: '#767672', // snow-500 — the resting outline of a field (≥3:1 on white and fog)
  muted: '#5a5a58', // snow-600
  ink: '#0b0b0b', // ink-950 — black
  inkRaised: '#262626', // ink-800 — the lift on black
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

/*
 * MONOCHROME. The house shows nothing in colour, not even a fragrance's own
 * liquid: while this is true, every product and family colour that reaches
 * the page (the vials, the arch pools, the sample rack, the swatches, every
 * thumbnail) is drawn in grey. The product data keeps its real colours; set
 * this to false and they return everywhere at once.
 *
 * A grey has only its shade to tell one liquid from another, and the data's
 * colours, taken at their own luminance, bunch into one mid-grey band (every
 * palette runs dark to light around a middle that sits near 128). So the
 * grey is drawn in three steps: the colour's luminance, through a contrast
 * curve that lets dark oils sink; a tone by family (and, rarely, by
 * fragrance) that moves the curve, so oud reads dark, amber mid and rose or citrus light; then a
 * small lift toward fog, so the darkest still reads as glass on the black
 * niche rather than as a hole in the page.
 */
export const MONOCHROME = true

// The contrast curve: a gamma on the 0–255 level. 1 would keep the
// colour's own luminance; above it the darks sink and the lights hold.
const LIQUID_CURVE = 1.35
// The range a liquid grey is held to before the lift, so the deepest oil
// keeps a shade of glass and the palest never matches the page.
const LIQUID_FLOOR = 18
const LIQUID_CEILING = 244
// How far every liquid grey is then lifted toward fog.
const LIQUID_LIFT = 0.1

/*
 * The tone, applied while the house is MONOCHROME: art direction for the
 * greys, never a change to the data. It scales the contrast curve's gamma,
 * so it moves a liquid's middle and leaves its ends where they are (black
 * stays black, white white, and the order within a palette holds): above 1
 * the liquid sinks, below 1 it rises. Oud and the oils sink; gourmand, the
 * woods and amber keep the curve; rose, white flowers and citrus rise. A
 * fragrance listed in TONE_BY_PRODUCT takes that tone instead of its
 * family's: Musc Blanc is the oud & musk family's white musk, pale where its
 * family is dark.
 */
const TONE_BY_FAMILY = Object.freeze({
  'oud-musk': 1.4,
  'bukhoor-oils': 1.1,
  gourmand: 1,
  'french-arabic': 1,
  amber: 1,
  rose: 0.55,
  'fresh-aquatic': 0.55,
})
const TONE_BY_PRODUCT = Object.freeze({
  'musc-blanc': 0.75,
})

/** The tone a fragrance's liquid is drawn with in grey: 1 (the curve alone) for one the house does not know. */
export const liquidTone = (product) =>
  product ? (TONE_BY_PRODUCT[product.id] ?? TONE_BY_FAMILY[product.family] ?? 1) : 1

// A WCAG luminance back to an sRGB channel level, 0–255.
const srgb = (y) => (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055) * 255

// The fog the liquids lift toward: the neutral grey of the panel's luminance.
const FOG_LEVEL = srgb(luminance(TOKENS.panel))

// A colour as the liquid grey's 0–255 level: curve (scaled by the tone), hold, lift.
function liquidLevel(hex, tone = 1) {
  const level = srgb(luminance(hex))
  const curved = 255 * (level / 255) ** (LIQUID_CURVE * tone)
  const held = Math.min(LIQUID_CEILING, Math.max(LIQUID_FLOOR, curved))
  return held + (FOG_LEVEL - held) * LIQUID_LIFT
}

const grey = (level) => toHex({ r: level, g: level, b: level })

/**
 * The colour a liquid is drawn in: while the house is MONOCHROME (or
 * `monochrome` is passed true), its grey — the luminance through the
 * contrast curve, held between floor and ceiling and lifted LIQUID_LIFT of
 * the way toward fog (no tone: that belongs to a fragrance, and
 * displayPalette applies it); otherwise the colour itself. Always a neutral
 * '#rrggbb' in monochrome, so nothing chromatic can reach the page, and
 * always in the same order of light and dark as the colours themselves.
 */
export function displayColor(hex, monochrome = MONOCHROME) {
  if (!monochrome) return hex
  return grey(liquidLevel(hex))
}

// Which fragrance each data palette belongs to, so displayPalette can give
// it its tone. Keyed by the palette object itself: the family pools and
// swatches hand on their lead's very palette (familyPalette).
const OWNER = new Map(PRODUCTS.map((product) => [product.palette, product]))

// One display palette per data palette, so its identity is stable across
// renders; and a display palette passed back in is returned as it is, so
// drawing it twice (an arch handing its vial on) never lifts it twice.
const DISPLAYED = new WeakMap()
const IS_DISPLAY = new WeakSet()

/**
 * A fragrance's `palette` ({ from, via, to, glass }) as the page draws it:
 * in monochrome, every colour as its liquid grey, with the tone of the
 * fragrance the palette belongs to (none for a palette the catalogue does
 * not hold). The one door a product or family colour takes to the page —
 * BottleVisual, the arch pools and caustics, the sample rack and the
 * swatches all draw through it. null stays null.
 */
export function displayPalette(palette, monochrome = MONOCHROME) {
  if (!palette || !monochrome || IS_DISPLAY.has(palette)) return palette ?? null
  const known = DISPLAYED.get(palette)
  if (known) return known
  const tone = liquidTone(OWNER.get(palette))
  const shown = Object.freeze(
    Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, grey(liquidLevel(hex, tone))])),
  )
  IS_DISPLAY.add(shown)
  DISPLAYED.set(palette, shown)
  return shown
}

/**
 * A fragrance's liquid as a CSS gradient, softened toward paper by `tint`
 * (0 is the liquid as bottled; the family pools use about 0.3). `lift`
 * softens the light end further than the deep end — light entering the
 * liquid — the middle stop by half as much. `angle` is the CSS gradient
 * angle; the deepest colour sits at its end, as liquid settles in a glass.
 */
export function liquidGradient(palette, { tint: amount = 0, lift = 0, angle = 180, toward = PAPER } = {}) {
  const liquid = displayPalette(palette)
  const stops = [
    tint(liquid.to, amount + lift, toward),
    tint(liquid.via, amount + lift / 2, toward),
    tint(liquid.from, amount, toward),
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

/** A family's lead palette as the data holds it, or null (draw it through displayPalette or liquidGradient). */
export const familyPalette = (familyId) => FAMILY_LEADS[familyId]?.palette ?? null
