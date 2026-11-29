import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import BottleVisual from './BottleVisual'
import { PRODUCTS_BY_ID } from '../data/products'
import { LocaleContext, translate, translateCount, translateValue } from '../i18n/locale-context'

function render(lang, isRtl) {
  const value = {
    lang,
    ...(isRtl === undefined ? {} : { isRtl }),
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={value}>
      <BottleVisual palette={PRODUCTS_BY_ID['ambre-royale'].palette} catalogue="04" label="EDP" />
    </LocaleContext.Provider>,
  )
}

const catalogueText = (html) => html.match(/<text[^>]*y="219"[^>]*>([\s\S]*?)<\/text>/)
const textOf = (match) => match[1].replace(/<!-- -->/g, '')
const decode = (html) => html.replace(/&#x27;/g, "'")

describe('BottleVisual', () => {
  it('prints the catalogue number in Jost in English', () => {
    const match = catalogueText(render('en'))
    expect(textOf(match)).toBe('No. 04')
    // The family the site registers (src/fonts.js), not a bare Jost that matches nothing.
    expect(decode(match[0])).toContain(`font-family="'Jost Variable', Jost, Futura, sans-serif"`)
  })

  it('sets the whole printed label in the registered Jost: the N, the strength and the number', () => {
    const families = [...decode(render('en')).matchAll(/<text[^>]*font-family="([^"]*)"/g)].map((m) => m[1])
    expect(families).toHaveLength(3)
    for (const family of families) expect(family.startsWith("'Jost Variable', ")).toBe(true)
  })

  it('prints it in Arabic words and digits, in the Arabic face, in Arabic', () => {
    const match = catalogueText(render('ar'))
    expect(textOf(match)).toBe('رقم ٠٤')
    expect(match[0]).toContain('IBM Plex Sans Arabic')
    expect(match[0]).toContain('letter-spacing="0"')
  })

  // The light falls from the reading start, as in the arches: left in English, right in Arabic.
  const streak = (html) => html.match(/<rect x="([\d.]+)" y="116" width="7"/)?.[1]
  const glass = (html) => html.match(/<linearGradient id="gl-[^"]*" x1="([\d.]+)" y1="0" x2="([\d.]+)"/)?.slice(1)
  const liquid = (html) => html.match(/<linearGradient id="lq-[^"]*" x1="([\d.]+)" y1="0" x2="([\d.]+)"/)?.slice(1)
  const glint = (html) => html.match(/<path d="(M[^"]+)" fill="#ffffff" opacity="0.2"/)?.[1]
  const catchLight = (html) => html.match(/<circle cx="([\d.]+)" cy="77.4"/)?.[1]

  it('lights the glass from the left in English', () => {
    const html = render('en')
    expect(streak(html)).toBe('57')
    expect(glass(html)).toEqual(['0', '1'])
    expect(liquid(html)).toEqual(['0', '0.85'])
    expect(glint(html)).toBe('M84 9 L91 9 L89 24 L82 22 Z')
    expect(catchLight(html)).toBe('97.4')
  })

  it('mirrors the highlight, the glint, the catch-light and the sheen in Arabic', () => {
    const html = render('ar')
    expect(streak(html)).toBe('136')
    expect(glass(html)).toEqual(['1', '0'])
    expect(liquid(html)).toEqual(['1', '0.15'])
    expect(glint(html)).toBe('M116 9 L109 9 L111 24 L118 22 Z')
    expect(Number(catchLight(html))).toBeCloseTo(102.6, 5)
    // The direction from the provider wins over the language when it is given.
    expect(streak(render('ar', false))).toBe('57')
    expect(streak(render('en', true))).toBe('136')
  })

  it('never mirrors the label: the text stays centred, upright and unflipped', () => {
    for (const lang of ['en', 'ar']) {
      const html = render(lang)
      expect(html).not.toMatch(/transform|scale\(-1|-scale-x/)
      const texts = [...html.matchAll(/<text x="([\d.]+)"[^>]*text-anchor="middle"/g)].map(([, at]) => at)
      expect(texts.length).toBeGreaterThanOrEqual(3)
      expect(new Set(texts)).toEqual(new Set(['100']))
    }
  })
})
