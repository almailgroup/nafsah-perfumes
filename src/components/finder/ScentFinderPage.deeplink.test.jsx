import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ScentFinderPage from './ScentFinderPage'
import { CartContext } from '../../context/cart-context'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { RouterContext } from '../../router/router-context'

const noop = () => {}

/** The page as it first renders at /scent-finder<search>, before any effect runs. */
function open(search, lang = 'en') {
  const locale = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  const router = { path: '/scent-finder', search, hash: '', key: 0, navigate: noop, replaceSearch: noop }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>
        <CartContext.Provider value={{ addItem: noop }}>
          <ScentFinderPage onOpenProduct={noop} onSeeAll={noop} />
        </CartContext.Provider>
      </RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

const text = (html) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
const h1 = (html) => text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '')
const progress = (html) => Number(html.match(/role="progressbar"[^>]*aria-valuenow="(\d+)"/)?.[1])

describe('ScentFinderPage — opened from an address', () => {
  it('opens on question 2 when the homepage sends ?occasion=<id>', () => {
    for (const occasion of ['diwaniya', 'office', 'wedding', 'everyday']) {
      const html = open(`?occasion=${occasion}`)
      expect(h1(html)).toBe('Which character draws you in?')
      expect(text(html)).toContain('Step 2 of 5')
      expect(progress(html)).toBe(2)
    }
  })

  it('says so in Arabic, in Arabic-Indic digits', () => {
    const html = open('?occasion=office', 'ar')
    expect(h1(html)).toBe('أيّ طابع يشدّك أكثر؟')
    expect(text(html)).toContain('الخطوة ٢ من ٥')
  })

  it('opens on the first question still unanswered, whatever was given', () => {
    expect(h1(open('?occasion=office&vibe=floral'))).toBe('When will you wear it?')
    expect(progress(open('?occasion=office&vibe=floral'))).toBe(3)
    // An answer to a later question alone: the first is still to be asked.
    expect(progress(open('?vibe=floral'))).toBe(1)
    expect(h1(open('?vibe=floral'))).toBe('Where will you wear it most?')
  })

  it('keeps the answers it was given: a full set opens on results that name them', () => {
    const html = open('?occasion=office&vibe=fresh-blue&season=summer&projection=soft&wearer=anyone')
    expect(html).not.toContain('role="progressbar"')
    expect(html).toContain('aria-label="Change Occasion: Office"')
    expect(html).toContain('aria-label="Change Character: Fresh &amp; blue"')
  })

  it('ignores what it does not know, and starts on the intro without answers', () => {
    for (const search of ['', '?occasion=', '?occasion=picnic', '?colour=blue', '?utm_source=home']) {
      const html = open(search)
      expect(html).not.toContain('role="progressbar"')
      expect(html).not.toContain('role="radiogroup"')
      expect(h1(html)).toBe('Five questions to your signature')
    }
  })
})
