import { describe, expect, it } from 'vitest'
import config from '../../tailwind.config.js'
import { PRODUCTS } from '../data/products'
import { FAMILIES } from '../data/taxonomy'
import {
  FAMILY_LEADS,
  INK,
  MONOCHROME,
  PAPER,
  TOKENS,
  alpha,
  contrast,
  displayColor,
  displayPalette,
  familyPalette,
  liquidGradient,
  liquidTone,
  luminance,
  mix,
  parseHex,
  shade,
  tint,
  toHex,
} from './palette'

const colors = config.theme.colors

describe('tokens', () => {
  it('are tailwind.config.js’s values', () => {
    expect(TOKENS).toEqual({
      paper: colors.snow[50],
      panel: colors.snow[100],
      hairline: colors.snow[200],
      hairlineStrong: colors.snow[300],
      ornament: colors.snow[400],
      control: colors.snow[500],
      muted: colors.snow[600],
      ink: colors.ink[950],
      inkRaised: colors.ink[800],
    })
    expect(PAPER).toBe(colors.snow[50])
    expect(INK).toBe(colors.ink[950])
  })
})

describe('hex', () => {
  it('parses long and short forms, with or without #', () => {
    expect(parseHex('#8a5a2b')).toEqual({ r: 138, g: 90, b: 43 })
    expect(parseHex('8A5A2B')).toEqual({ r: 138, g: 90, b: 43 })
    expect(parseHex('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(parseHex(' #0a0 ')).toEqual({ r: 0, g: 170, b: 0 })
  })

  it('refuses what is not a hex colour', () => {
    for (const bad of ['', 'red', '#12345', '#ggg', null, undefined, 12]) {
      expect(() => parseHex(bad), String(bad)).toThrow(TypeError)
    }
  })

  it('writes lower-case six-digit hex, rounding and clamping channels', () => {
    expect(toHex({ r: 138, g: 90, b: 43 })).toBe('#8a5a2b')
    expect(toHex({ r: 300, g: -4, b: 127.5 })).toBe('#ff0080')
  })
})

describe('mix, tint and shade', () => {
  it('mixes linearly in sRGB', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000')
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff')
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mix('#000000', '#ffffff')).toBe('#808080')
    expect(mix('#102030', '#203040', 0.25)).toBe('#142434')
  })

  it('holds the weight between 0 and 1', () => {
    expect(mix('#000', '#fff', -2)).toBe('#000000')
    expect(mix('#000', '#fff', 7)).toBe('#ffffff')
    expect(mix('#000', '#fff', Number.NaN)).toBe('#000000')
  })

  it('tints toward paper and shades toward ink', () => {
    expect(tint('#8a5a2b', 0)).toBe('#8a5a2b')
    expect(tint('#8a5a2b', 1)).toBe(PAPER)
    expect(shade('#8a5a2b', 1)).toBe(INK)
    expect(tint('#8a5a2b', 0.5, '#ffffff')).toBe(mix('#8a5a2b', '#ffffff', 0.5))
    // Lighter as it goes, never past paper.
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => luminance(tint('#4a2c1a', t)))
    for (let i = 1; i < steps.length; i += 1) expect(steps[i]).toBeGreaterThan(steps[i - 1])
  })
})

describe('alpha, luminance and contrast', () => {
  it('writes a colour at an opacity', () => {
    expect(alpha('#8a5a2b', 0.4)).toBe('rgb(138 90 43 / 0.4)')
    expect(alpha('#fff')).toBe('rgb(255 255 255 / 1)')
    expect(alpha('#000', 3)).toBe('rgb(0 0 0 / 1)')
  })

  it('is monochrome: no green, gold or alert token is left to reach for, bronze aside', () => {
    // The whole palette, not an extension of Tailwind's, so none of its hues exists either.
    expect(config.theme.extend.colors).toBeUndefined()
    expect(Object.keys(colors).sort()).toEqual(['bronze', 'current', 'inherit', 'ink', 'snow', 'transparent'])
    // The one hue: the house's name (Wordmark.jsx), legible on white and on black.
    expect(Object.keys(colors.bronze).sort()).toEqual(['DEFAULT', 'light'])
    expect(contrast(colors.bronze.DEFAULT, TOKENS.paper)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(colors.bronze.light, TOKENS.ink)).toBeGreaterThanOrEqual(4.5)
    for (const hex of Object.values(TOKENS)) {
      const { r, g, b } = parseHex(hex)
      // Neutral: the channels within a hair of each other.
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(4)
    }
  })

  it('measures WCAG contrast, and the house figures hold', () => {
    expect(luminance('#000')).toBe(0)
    expect(luminance('#fff')).toBe(1)
    expect(contrast('#000', '#fff')).toBeCloseTo(21, 5)
    expect(contrast('#fff', '#000')).toBeCloseTo(21, 5)
    // The README's figures.
    expect(contrast(TOKENS.ink, TOKENS.paper)).toBeGreaterThan(19.5)
    expect(contrast(TOKENS.ink, TOKENS.panel)).toBeGreaterThan(17)
    expect(contrast(TOKENS.muted, TOKENS.paper)).toBeGreaterThan(6.5)
    expect(contrast(TOKENS.muted, TOKENS.panel)).toBeGreaterThanOrEqual(4.5) // muted text on fog
    expect(contrast(TOKENS.muted, TOKENS.hairline)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(TOKENS.hairlineStrong, TOKENS.ink)).toBeGreaterThan(11) // muted text on black
    expect(contrast(TOKENS.hairlineStrong, TOKENS.inkRaised)).toBeGreaterThan(8.5)
    expect(contrast(TOKENS.paper, TOKENS.inkRaised)).toBeGreaterThan(15) // white on the lift
    expect(contrast(TOKENS.ornament, TOKENS.paper)).toBeGreaterThanOrEqual(3) // holds as a rule…
    expect(contrast(TOKENS.ornament, TOKENS.paper)).toBeLessThan(4.5) // …but is never text
  })
})

const neutral = (hex) => {
  const { r, g, b } = parseHex(hex)
  return r === g && g === b
}

describe('the monochrome door: displayColor and displayPalette', () => {
  it('is on: the house shows no colour', () => {
    expect(MONOCHROME).toBe(true)
  })

  it('draws a colour as a neutral grey, held off black and lifted a little toward fog', () => {
    for (const hex of ['#8a5a2b', '#006039', '#b0452f', '#ff0080', '#0a0605', '#f7e6a8', '#000000', '#ffffff']) {
      const shown = displayColor(hex)
      expect(shown, hex).toMatch(/^#[0-9a-f]{6}$/)
      expect(neutral(shown), `${hex} → ${shown}`).toBe(true)
    }
    // Black lifts toward fog; fog itself stays fog-light; nothing passes white.
    expect(luminance(displayColor('#000000'))).toBeGreaterThan(luminance('#1f1f1f'))
    expect(luminance(displayColor('#ffffff'))).toBeLessThanOrEqual(1)
    expect(contrast(displayColor(TOKENS.panel), TOKENS.panel)).toBeLessThan(1.1)
    expect(displayColor('#ffffff')).not.toBe(TOKENS.paper)
  })

  it('keeps the order of light and dark, so liquids still differ by shade', () => {
    const hexes = PRODUCTS.flatMap((p) => Object.values(p.palette))
    const sorted = [...hexes].sort((a, b) => luminance(a) - luminance(b))
    for (let i = 1; i < sorted.length; i += 1) {
      expect(luminance(displayColor(sorted[i]))).toBeGreaterThanOrEqual(luminance(displayColor(sorted[i - 1])))
    }
    // The contrast curve: a middle sinks below its own luminance, a light holds near it.
    for (const hex of ['#8a5a2b', '#c07c2a', '#b06a7d', '#57a6a0']) {
      expect(luminance(displayColor(hex)), hex).toBeLessThan(luminance(hex))
    }
    expect(Math.abs(luminance(displayColor('#f2d79a')) - luminance('#f2d79a'))).toBeLessThan(0.08)
  })

  it('spreads the liquids from dark to light: oud dark, amber mid, rose and citrus light', () => {
    const level = (id) => parseHex(displayPalette(PRODUCTS.find((p) => p.id === id).palette).via).r
    // Oud Noir is 'ink-dark', and dehn al oud darker still.
    expect(level('oud-noir')).toBeLessThanOrEqual(80)
    expect(level('dehn-al-oud')).toBeLessThanOrEqual(80)
    expect(level('dehn-al-oud')).toBeLessThan(level('oud-noir'))
    // Amber in the middle, rose and citrus above it.
    expect(level('ambre-royale')).toBeGreaterThan(level('oud-noir') + 40)
    expect(level('rose-imperiale')).toBeGreaterThan(level('ambre-royale') + 20)
    expect(level('citron-de-mer')).toBeGreaterThan(level('ambre-royale') + 40)
    // White musk reads pale, though its family is the darkest.
    expect(level('musc-blanc')).toBeGreaterThan(level('ambre-royale'))
    // The family pools: the darkest and lightest lead at least 110 levels apart…
    const leads = Object.values(FAMILY_LEADS).map((p) => level(p.id))
    expect(Math.max(...leads) - Math.min(...leads)).toBeGreaterThanOrEqual(110)
    // …and across the catalogue no more than four liquids in any 30-level band.
    const all = PRODUCTS.filter((p) => (p.category ?? 'perfume') === 'perfume').map((p) => level(p.id))
    for (let start = 0; start < 256; start += 5) {
      expect(all.filter((v) => v >= start && v < start + 30).length, `band ${start}`).toBeLessThanOrEqual(4)
    }
  })

  it('tones a fragrance by its family, or by itself, and leaves an unknown palette to the curve', () => {
    expect(liquidTone(PRODUCTS.find((p) => p.id === 'oud-noir'))).toBeGreaterThan(1)
    expect(liquidTone(PRODUCTS.find((p) => p.id === 'rose-imperiale'))).toBeLessThan(1)
    expect(liquidTone(PRODUCTS.find((p) => p.id === 'musc-blanc'))).toBeLessThan(1)
    expect(liquidTone(null)).toBe(1)
    expect(liquidTone({ id: 'new', family: 'unheard-of' })).toBe(1)
    // A palette the catalogue does not hold is drawn by displayColor alone.
    const loose = { from: '#4a2c1a', via: '#8a5a2b', to: '#c9a961' }
    expect(displayPalette(loose).via).toBe(displayColor(loose.via))
    // The order within a palette survives the tone.
    for (const product of PRODUCTS) {
      const shown = displayPalette(product.palette)
      expect(luminance(shown.from), product.id).toBeLessThanOrEqual(luminance(shown.via))
      expect(luminance(shown.via), product.id).toBeLessThanOrEqual(luminance(shown.to))
    }
  })

  it('keeps the darkest oil reading as glass on the black niche', () => {
    const darkest = PRODUCTS.flatMap((p) => Object.values(p.palette)).sort((a, b) => luminance(a) - luminance(b))[0]
    expect(contrast(displayColor(darkest), TOKENS.ink)).toBeGreaterThan(1.3)
    // …and oud deeper than citrus.
    const via = (id) => luminance(displayPalette(PRODUCTS.find((p) => p.id === id).palette).via)
    expect(via('dehn-al-oud')).toBeLessThan(via('ambre-royale'))
    expect(via('ambre-royale')).toBeLessThan(via('bergamote-dor'))
  })

  it('shows every product palette in grey, and once only', () => {
    for (const product of PRODUCTS) {
      const shown = displayPalette(product.palette)
      expect(Object.keys(shown), product.id).toEqual(Object.keys(product.palette))
      for (const hex of Object.values(shown)) expect(neutral(hex), `${product.id} ${hex}`).toBe(true)
      // Stable, and never lifted twice when handed on.
      expect(displayPalette(product.palette)).toBe(shown)
      expect(displayPalette(shown)).toBe(shown)
      expect(Object.isFrozen(shown)).toBe(true)
    }
    // The data keeps its colours.
    expect(PRODUCTS.find((p) => p.id === 'ambre-royale').palette.via).toBe('#c07c2a')
    expect(displayPalette(null)).toBeNull()
    expect(displayPalette(undefined)).toBeNull()
  })

  it('hands colour back untouched when monochrome is off', () => {
    const palette = PRODUCTS[0].palette
    expect(displayColor('#c07c2a', false)).toBe('#c07c2a')
    expect(displayPalette(palette, false)).toBe(palette)
  })
})

describe('liquid gradients and family leads', () => {
  const palette = { from: '#4a2c1a', via: '#8a5a2b', to: '#c9a961' }
  const shown = displayPalette(palette)

  it('lays the liquid light to deep, in grey, tinted toward paper on request', () => {
    expect(liquidGradient(palette)).toBe(`linear-gradient(180deg, ${shown.to} 0%, ${shown.via} 52%, ${shown.from} 100%)`)
    expect(liquidGradient(palette, { tint: 1 })).toBe(
      `linear-gradient(180deg, ${PAPER} 0%, ${PAPER} 52%, ${PAPER} 100%)`,
    )
    expect(liquidGradient(palette, { tint: 0.3, angle: 90 })).toBe(
      `linear-gradient(90deg, ${tint(shown.to, 0.3)} 0%, ${tint(shown.via, 0.3)} 52%, ${tint(shown.from, 0.3)} 100%)`,
    )
    for (const hex of liquidGradient(palette, { tint: 0.3 }).match(/#[0-9a-f]{6}/g)) expect(neutral(hex), hex).toBe(true)
  })

  it('lifts the light end more than the deep end', () => {
    expect(liquidGradient(palette, { tint: 0.2, lift: 0.2 })).toBe(
      `linear-gradient(180deg, ${tint(shown.to, 0.4)} 0%, ${tint(shown.via, 0.3)} 52%, ${tint(shown.from, 0.2)} 100%)`,
    )
  })

  it('names the first fragrance of every family as its lead', () => {
    for (const family of FAMILIES) {
      const first = PRODUCTS.find((p) => p.family === family.id)
      expect(FAMILY_LEADS[family.id], family.id).toBe(first)
      expect(familyPalette(family.id), family.id).toBe(first.palette)
    }
    expect(FAMILY_LEADS.amber.id).toBe('ambre-royale')
    expect(familyPalette('nope')).toBeNull()
  })

  it('every product palette is hex the helpers can read', () => {
    for (const product of PRODUCTS) {
      for (const hex of Object.values(product.palette)) expect(() => parseHex(hex), product.id).not.toThrow()
    }
  })
})
