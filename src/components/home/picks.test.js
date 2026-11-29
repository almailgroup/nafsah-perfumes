import { describe, expect, it } from 'vitest'
import { HERO_PRODUCT_ID } from './HeroNiche'
import {
  HOME_PICKS,
  RITUAL_QUOTE,
  SAMPLE_FROM_FILS,
  editFeature,
  editGrid,
  homeFragranceIds,
  ritualQuote,
  ritualSteps,
} from './picks'
import { PRODUCTS, PRODUCTS_BY_ID, concentrationFor, formatOf } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { STRINGS } from '../../i18n/strings'

describe('homepage picks', () => {
  it('names only fragrances that exist', () => {
    for (const id of homeFragranceIds()) expect(PRODUCTS_BY_ID[id], id).toBeDefined()
  })

  it('shows each fragrance at most once on the page', () => {
    const ids = homeFragranceIds()
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('counts every section that shows a fragrance', () => {
    // The hero, the feature plate, four cards and three ritual steps.
    expect(homeFragranceIds()).toHaveLength(9)
    expect(homeFragranceIds()).toEqual([
      'ambre-royale',
      'oud-noir',
      'rose-imperiale',
      'nuit-de-jasmin',
      'qahwa',
      'citron-de-mer',
      'cedre-fume',
      'ward-taifi',
      'musc-blanc',
    ])
  })

  it('agrees with the cover about its fragrance', () => {
    expect(HOME_PICKS.hero).toBe(HERO_PRODUCT_ID)
  })

  it('gives the edit one feature plate and a 2 × 2 grid', () => {
    expect(editFeature().id).toBe('oud-noir')
    expect(editGrid().map((product) => product.id)).toEqual([
      'rose-imperiale',
      'nuit-de-jasmin',
      'qahwa',
      'citron-de-mer',
    ])
  })
})

describe('the ritual', () => {
  const steps = ritualSteps()

  it('runs in the Gulf order: bukhoor, oil, spray', () => {
    expect(steps.map((step) => step.kind)).toEqual(['bukhoor', 'attar', 'spray'])
  })

  it('reuses the existing step copy in both languages', () => {
    for (const { key } of steps) {
      for (const lang of ['en', 'ar']) {
        expect(STRINGS[lang][`${key}Title`], `${lang} ${key}Title`).toBeTruthy()
        expect(STRINGS[lang][`${key}Body`], `${lang} ${key}Body`).toBeTruthy()
      }
    }
  })

  it('opens each pairing on a format the fragrance is sold in', () => {
    for (const step of steps) {
      expect(step.format, `${step.productId} ${step.formatId}`).toEqual(formatOf(step.product, step.formatId))
      expect(step.format.priceFils).toBeGreaterThan(0)
    }
  })

  it('pairs the bukhoor step with a fragrance the house layers over bukhoor', () => {
    const [bukhoor] = steps
    expect(bukhoor.product.layering.some((entry) => entry.kind === 'bukhoor')).toBe(true)
  })

  it('shows an oil as the oil, by the tola', () => {
    const oil = steps[1]
    expect(oil.product.concentration).toBe('attar')
    expect(FORMAT_BY_ID[oil.formatId].kind).toBe('oil')
    expect(oil.formatId).toBe('tola')
  })

  it('shows a spray as the spray', () => {
    const spray = steps[2]
    expect(FORMAT_BY_ID[spray.formatId].kind).toBe('spray')
    expect(concentrationFor(spray.product, spray.formatId)).not.toBe('attar')
  })

  it('quotes a layering note the product data really carries, in both languages', () => {
    const quote = ritualQuote()
    expect(quote).not.toBeNull()
    expect(quote.product.id).toBe(RITUAL_QUOTE.productId)
    expect(PRODUCTS_BY_ID[RITUAL_QUOTE.partnerId]).toBeDefined()
    expect(quote.entry.how.en.length).toBeGreaterThan(20)
    expect(quote.entry.how.ar.length).toBeGreaterThan(20)
  })
})

describe('samples', () => {
  it('quotes the cheapest sample vial in the catalogue', () => {
    const samples = PRODUCTS.map((product) => formatOf(product, 'sample')?.priceFils).filter(Boolean)
    expect(samples).toHaveLength(PRODUCTS.length)
    expect(SAMPLE_FROM_FILS).toBe(Math.min(...samples))
    expect(SAMPLE_FROM_FILS).toBe(3500)
  })
})

/*
 * The assembled homepage as it first renders (no DOM in this run): the
 * sections in the spec's order, one h1, the footer's anchors, and the
 * fragrances and prices the picks promise.
 */
