import { TOKENS, alpha, mix, shade, tint } from '../../../lib/palette'

/*
 * The materials the homepage's drawings share, so every piece of wood and
 * metal on the page is the same wood and metal — and the same as the
 * gift-box swatches in the bag (gifting/BoxSwatch.jsx).
 *
 * The house is monochrome, its drawings included: every material here is
 * mixed from the house's white, fog and black (tailwind.config.js), and the
 * objects differ by tone, never by hue. Three values keep them apart, as
 * hue did before: black is the house's own (the signature box's linen, the
 * vials' caps), the wood is a mid grey — limed, so the chest stands back
 * behind the black box and the mabkhara reads on the black band — and the
 * fittings are polished metal in fog and white. The Al Sadu weave is black,
 * white and fog.
 */

const { ink: INK, inkRaised: RAISED, paper: PAPER, panel: FOG, hairlineStrong: PALE, ornament: STONE, muted: SLATE } = TOKENS

/** The Al Sadu weave's ground (the keepsake box, its swatch): the ornament fog. */
export const SADU_GROUND = STONE

/** The signature gift box's black linen (data/gifting.js), and its seam. */
export const LINEN = {
  base: RAISED,
  seam: INK,
}

/** The house seal that closes it: white, its rim and N in fog. */
export const SEAL = {
  lit: PAPER,
  base: FOG,
  deep: PALE,
  mark: SLATE,
}

// Wood: limed, a mid grey between the ornament and the muted steps — a
// clear step lighter than the black linen in front of it, and light enough
// to hold its shape on black. Lit at the ornament step, deep at the muted
// step darkened with ink.
export const WOOD = {
  base: mix(STONE, SLATE, 0.55),
  lit: STONE,
  deep: mix(SLATE, INK, 0.3),
  top: tint(STONE, 0.2),
  grain: alpha(INK, 0.2),
}

// Metal: what was brass, now polished and grey — fog lit to white, deepening
// to the ornament step.
export const METAL = {
  base: PALE,
  lit: mix(PALE, PAPER, 0.6),
  deep: shade(STONE, 0.2),
}

/** The outline every drawn object takes, as BottleVisual's glass does. */
export const CONTOUR = alpha(INK, 0.45)

export { INK, PAPER }
