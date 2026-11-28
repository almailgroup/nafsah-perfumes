import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GIFT_BOXES } from '../data/gifting'
import { PRODUCTS } from '../data/products'
import { FAMILIES } from '../data/taxonomy'
import { LocaleContext, translate, translateCount, translateValue } from '../i18n/locale-context'
import { RouterContext } from '../router/router-context'
import BottleVisual from './BottleVisual'
import BoxSwatch from './gifting/BoxSwatch'
import GiftCardPreview from './gifting/GiftCardPreview'
import HeroNiche from './home/HeroNiche'
import GiftStill from './home/art/GiftStill'
import HouseSeal from './home/art/HouseSeal'
import Mabkhara from './home/art/Mabkhara'
import SampleRack from './home/art/SampleRack'
import { ArchSlot, ArchVial } from './ui/Arch'
import { Swatch } from './ui/Ornament'

/*
 * The house is strictly monochrome (tailwind.config.js, lib/palette.js
 * MONOCHROME): every colour a drawing writes into the page — fills, strokes,
 * gradient stops, inline styles, data-URI tiles — must be a neutral grey,
 * product liquids included. The tokens themselves carry the faintest warmth
 * (a channel spread of 4 at most), so that is the tolerance.
 */

const router = { path: '/', search: '', hash: '', key: 0, navigate: () => {}, replaceSearch: () => {} }

function render(node, lang = 'en') {
  const locale = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>{node}</RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

const HEX = /(?:#|%23)([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z-])/gi
const RGB = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/gi

/** Every colour literal in a piece of markup, as [label, r, g, b]. */
function coloursIn(html) {
  const found = []
  for (const [match, hex] of html.matchAll(HEX)) {
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
    found.push([match, ...[0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))])
  }
  for (const [match, r, g, b] of html.matchAll(RGB)) found.push([match, Number(r), Number(g), Number(b)])
  return found
}

function expectMonochrome(name, html) {
  const colours = coloursIn(html)
  expect(colours.length, `${name} draws something`).toBeGreaterThan(0)
  for (const [label, r, g, b] of colours) {
    expect(Math.max(r, g, b) - Math.min(r, g, b), `${name}: ${label} is not neutral`).toBeLessThanOrEqual(4)
  }
}

describe('strict monochrome: every drawing is black, white and fog', () => {
  it('draws every fragrance’s vial, arch and pool in grey, in both languages', () => {
    for (const lang of ['en', 'ar']) {
      for (const product of PRODUCTS) {
        expectMonochrome(`BottleVisual ${product.id}`, render(<BottleVisual palette={product.palette} catalogue="01" />, lang))
        for (const tone of ['paper', 'tint', 'dark']) {
          expectMonochrome(`ArchVial ${product.id} ${tone}`, render(<ArchVial product={product} tone={tone} lattice />, lang))
        }
        expectMonochrome(`pool ${product.id}`, render(<ArchSlot pool={product.palette} floor={0.84} />, lang))
      }
    }
  })

  it('draws every family swatch in grey', () => {
    for (const family of FAMILIES) {
      const dot = render(<Swatch family={family.id} />)
      if (!dot) continue
      expectMonochrome(`Swatch dot ${family.id}`, dot)
      expectMonochrome(`Swatch arch ${family.id}`, render(<Swatch family={family.id} shape="arch" />))
    }
  })

  it('draws the house’s art — boxes, chest, mabkhara, rack, seal, niche, card — without a hue', () => {
    for (const lang of ['en', 'ar']) {
      expectMonochrome('GiftStill', render(<GiftStill />, lang))
      expectMonochrome('Mabkhara', render(<Mabkhara />, lang))
      expectMonochrome('SampleRack', render(<SampleRack />, lang))
      expectMonochrome('HouseSeal', render(<HouseSeal />, lang))
      expectMonochrome('HeroNiche', render(<HeroNiche />, lang))
    }
    for (const box of GIFT_BOXES) expectMonochrome(`BoxSwatch ${box.id}`, render(<BoxSwatch boxId={box.id} />))
    // The card draws with classes only; it must not reach for a colour literal at all.
    expect(coloursIn(render(<GiftCardPreview message="Hello" from="A" />)).every(([, r, g, b]) => r === g && g === b)).toBe(
      true,
    )
  })

  it('names no colour for the house’s own packaging', () => {
    const signature = GIFT_BOXES.find((box) => box.id === 'signature')
    expect(signature.blurb.en).toMatch(/black linen/)
    for (const text of [signature.blurb.en, signature.blurb.ar]) {
      expect(text).not.toMatch(/green|gold|أخضر|الأخضر|ذهب/i)
    }
  })
})
