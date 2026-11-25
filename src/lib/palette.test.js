import { describe, expect, it } from 'vitest'
import config from '../../tailwind.config.js'
import { PRODUCTS } from '../data/products'
import { FAMILIES } from '../data/taxonomy'
import {
  FAMILY_LEADS,
  INK,
  PAPER,
  TOKENS,
  alpha,
  contrast,
  familyPalette,
  liquidGradient,
  luminance,
  mix,
  parseHex,
  shade,
  tint,
  toHex,
} from './palette'

const colors = config.theme.extend.colors

describe('tokens', () => {
  it('are tailwind.config.js’s values', () => {
    expect(TOKENS).toEqual({
      paper: colors.snow[50],
      panel: colors.snow[100],
      hairline: colors.snow[200],
      hairlineStrong: colors.snow[300],
      muted: colors.snow[600],
      ink: colors.ink[950],
      green: colors.green[600],
      greenDeep: colors.green[700],
      greenSoft: colors.green[300],
      gold: colors.gold[500],
      goldLight: colors.gold[300],
    })
    expect(PAPER).toBe(colors.snow[50])
    expect(INK).toBe(colors.ink[950])
  })
})

describe('hex', () => {
  it('parses long and short forms, with or without #', () => {
    expect(parseHex('#a37e2c')).toEqual({ r: 163, g: 126, b: 44 })
    expect(parseHex('A37E2C')).toEqual({ r: 163, g: 126, b: 44 })
    expect(parseHex('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(parseHex(' #0a0 ')).toEqual({ r: 0, g: 170, b: 0 })
  })

  it('refuses what is not a hex colour', () => {
    for (const bad of ['', 'red', '#12345', '#ggg', null, undefined, 12]) {
      expect(() => parseHex(bad), String(bad)).toThrow(TypeError)
    }
  })

  it('writes lower-case six-digit hex, rounding and clamping channels', () => {
    expect(toHex({ r: 163, g: 126, b: 44 })).toBe('#a37e2c')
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
    expect(tint('#a37e2c', 0)).toBe('#a37e2c')
    expect(tint('#a37e2c', 1)).toBe(PAPER)
    expect(shade('#a37e2c', 1)).toBe(INK)
    expect(tint('#a37e2c', 0.5, '#ffffff')).toBe(mix('#a37e2c', '#ffffff', 0.5))
    // Lighter as it goes, never past paper.
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => luminance(tint('#4a2c1a', t)))
    for (let i = 1; i < steps.length; i += 1) expect(steps[i]).toBeGreaterThan(steps[i - 1])
  })
})

describe('alpha, luminance and contrast', () => {
  it('writes a colour at an opacity', () => {
    expect(alpha('#a37e2c', 0.4)).toBe('rgb(163 126 44 / 0.4)')
    expect(alpha('#fff')).toBe('rgb(255 255 255 / 1)')
    expect(alpha('#000', 3)).toBe('rgb(0 0 0 / 1)')
  })

  it('measures WCAG contrast, and the house figures hold', () => {
    expect(luminance('#000')).toBe(0)
    expect(luminance('#fff')).toBe(1)
    expect(contrast('#000', '#fff')).toBeCloseTo(21, 5)
    expect(contrast('#fff', '#000')).toBeCloseTo(21, 5)
    // The README's figures.
    expect(contrast(TOKENS.ink, TOKENS.paper)).toBeGreaterThan(17.5)
    expect(contrast(TOKENS.muted, TOKENS.paper)).toBeGreaterThan(7)
    expect(contrast(TOKENS.green, TOKENS.paper)).toBeGreaterThan(7)
    expect(contrast(TOKENS.goldLight, TOKENS.greenDeep)).toBeGreaterThan(4.5)
    expect(contrast(TOKENS.gold, TOKENS.paper)).toBeLessThan(4.5) // never text on paper
  })
})

describe('liquid gradients and family leads', () => {
  const palette = { from: '#4a2c1a', via: '#8a5a2b', to: '#c9a961' }

  it('lays the liquid light to deep, tinted toward paper on request', () => {
    expect(liquidGradient(palette)).toBe('linear-gradient(180deg, #c9a961 0%, #8a5a2b 52%, #4a2c1a 100%)')
    expect(liquidGradient(palette, { tint: 1 })).toBe(
      `linear-gradient(180deg, ${PAPER} 0%, ${PAPER} 52%, ${PAPER} 100%)`,
    )
    expect(liquidGradient(palette, { tint: 0.3, angle: 90 })).toBe(
      `linear-gradient(90deg, ${tint('#c9a961', 0.3)} 0%, ${tint('#8a5a2b', 0.3)} 52%, ${tint('#4a2c1a', 0.3)} 100%)`,
    )
  })

  it('lifts the light end more than the deep end', () => {
    expect(liquidGradient(palette, { tint: 0.2, lift: 0.2 })).toBe(
      `linear-gradient(180deg, ${tint('#c9a961', 0.4)} 0%, ${tint('#8a5a2b', 0.3)} 52%, ${tint('#4a2c1a', 0.2)} 100%)`,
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
