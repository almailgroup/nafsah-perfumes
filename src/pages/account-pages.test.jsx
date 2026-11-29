import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AccountPage from './AccountPage'
import TrackOrderPage from './TrackOrderPage'
import { LocaleContext, translate, translateCount, translateValue } from '../i18n/locale-context'
import { RouterContext } from '../router/router-context'

const noop = () => {}

/** A page as it first renders, before any effect runs (no DOM in this run). */
function render(Page, lang = 'en', path = '/') {
  const locale = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (value) => translateValue(lang, value),
  }
  const router = { path, search: '', hash: '', key: 0, navigate: noop, replaceSearch: noop }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>
        <Page />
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
const all = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(([, inner]) => text(inner))
/** Every <label for> and the id of a control it names. */
const labelled = (html) =>
  [...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/label>/g)].map(([, id, inner]) => ({ id, label: text(inner) }))
const ids = (html) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id))
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => href.replace(/&amp;/g, '&'))
const t = (lang, key, vars) => translate(lang, key, vars)

describe.each(['en', 'ar'])('AccountPage (%s)', (lang) => {
  const html = render(AccountPage, lang, '/account')

  it('has one h1, the two panels and the guest note as h2s', () => {
    expect(all(html, 'h1')).toEqual([t(lang, 'account.title')])
    expect(all(html, 'h2')).toEqual([
      t(lang, 'account.signin.title'),
      t(lang, 'account.create.title'),
      t(lang, 'account.guest.title'),
    ])
  })

  it('labels every field, each label naming a control on the page', () => {
    const fields = labelled(html)
    const present = ids(html)
    for (const { id } of fields) expect(present.has(id), id).toBe(true)
    const labels = fields.map(({ label }) => label)
    for (const key of ['email', 'password']) expect(labels.filter((l) => l.startsWith(t(lang, `account.field.${key}`)))).toHaveLength(2)
    expect(labels.some((l) => l.startsWith(t(lang, 'account.field.name')))).toBe(true)
    expect(labels.some((l) => l.startsWith(t(lang, 'account.field.phone')))).toBe(true)
    expect(html).toMatch(/autocomplete="current-password"/i)
    expect(html).toMatch(/autocomplete="new-password"/i)
    expect(new Set(fields.map(({ id }) => id)).size).toBe(fields.length)
  })

  it('marks the phone optional and fills its figures in the page’s digits', () => {
    expect(text(html)).toContain(t(lang, 'checkout.optional'))
    expect(text(html)).not.toMatch(/\{(min|digits|prefixes|example)\}/)
    if (lang === 'ar') expect(text(html)).toContain('٨ أحرف على الأقل')
    else expect(text(html)).toContain('At least 8 characters')
  })

  it('points to guest checkout and order tracking, and claims no account', () => {
    expect(hrefs(html)).toEqual(expect.arrayContaining(['/shop', '/track-order']))
    expect(text(html)).not.toContain(t(lang, 'account.notice.title'))
  })
})

describe.each(['en', 'ar'])('TrackOrderPage (%s)', (lang) => {
  const html = render(TrackOrderPage, lang, '/track-order')

  it('has one h1 and says why both details are asked for', () => {
    expect(all(html, 'h1')).toEqual([t(lang, 'account.track.title')])
    expect(text(html)).toContain(t(lang, 'account.track.why'))
  })

  it('asks for the order number and, by default, the checkout email, both labelled', () => {
    const fields = labelled(html)
    const present = ids(html)
    for (const { id } of fields) expect(present.has(id), id).toBe(true)
    const labels = fields.map(({ label }) => label)
    expect(labels).toContain(t(lang, 'account.track.orderNumber'))
    expect(labels).toContain(t(lang, 'account.track.email'))
    expect(text(html)).toContain('NFS-7K3Q9M')
  })

  it('offers email or phone as one radio group under a legend', () => {
    expect(all(html, 'legend')).toEqual([t(lang, 'account.track.method')])
    const radios = [...html.matchAll(/<input\b[^>]*type="radio"[^>]*>/g)].map(([tag]) => tag)
    expect(radios).toHaveLength(2)
    expect(radios.every((tag) => tag.includes('name="track-method"'))).toBe(true)
    expect(radios.filter((tag) => /\bchecked=""/.test(tag))).toHaveLength(1)
    expect(text(html)).toContain(t(lang, 'account.track.byPhone'))
  })

  it('shows no order data and links the boutique on the order subject', () => {
    expect(hrefs(html)).toContain('/contact?subject=order')
    expect(text(html)).not.toContain(t(lang, 'account.track.notice.title'))
  })
})
