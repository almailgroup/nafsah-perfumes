import { TOKENS, alpha, mix, shade, tint } from '../../../lib/palette'

/*
 * The materials the homepage's drawings share, mixed from the house tokens
 * so every piece of wood and brass on the page is the same wood and brass —
 * and the same as the gift-box swatches in the bag (gifting/BoxSwatch.jsx):
 * walnut is the house bronze warmed with the alert red and darkened with ink.
 */

// alert-600 in tailwind.config.js; the red of the Al Sadu weave on the keepsake box.
export const SADU_RED = '#b0452f'

const { ink: INK, gold: GOLD, goldLight: GOLD_LIGHT, paper: PAPER } = TOKENS

const WALNUT_BASE = mix(GOLD, SADU_RED, 0.5)

export const WOOD = {
  base: mix(WALNUT_BASE, INK, 0.4),
  lit: mix(WALNUT_BASE, INK, 0.2),
  deep: mix(WALNUT_BASE, INK, 0.62),
  top: tint(mix(WALNUT_BASE, INK, 0.2), 0.12),
  grain: alpha(INK, 0.16),
}

export const BRASS = {
  base: GOLD,
  lit: GOLD_LIGHT,
  deep: shade(GOLD, 0.4),
}

/** The outline every drawn object takes, as BottleVisual's glass does. */
export const CONTOUR = alpha(INK, 0.45)

export { INK, PAPER }
