import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DeliveryLine from './DeliveryLine'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'

// Kuwait is UTC+3, so these are Kuwait wall-clock times whatever the machine's zone.
const kuwait = (day, time) => new Date(`2026-10-${day}T${time}:00+03:00`)
const SUNDAY = '11'
const WEDNESDAY = '14'
const THURSDAY = '15'
const FRIDAY = '16'

function render(lang, props = {}) {
  const value = {
    lang,
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={value}>
      <DeliveryLine {...props} />
    </LocaleContext.Provider>,
  )
}

// The paragraphs' text, in order.
const lines = (html) =>
  [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(([, inner]) =>
    inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  )
const kind = (html) => html.match(/data-delivery="([^"]+)"/)?.[1]

const at = (date) => vi.setSystemTime(date)

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('DeliveryLine', () => {
  it('counts down to the same-day cut-off', () => {
    at(kuwait(SUNDAY, '10:48'))
    const html = render('en')
    expect(kind(html)).toBe('same-day')
    expect(lines(html)[0]).toBe('Order in the next 3 h 12 min for delivery today')
    expect(lines(render('ar'))[0]).toBe('اطلب خلال ٣ ساعات و١٢ دقيقة ليصلك اليوم')
  })

  it('agrees the Arabic countdown with its number, and drops an empty part', () => {
    at(kuwait(SUNDAY, '12:00'))
    expect(lines(render('en'))[0]).toBe('Order in the next 2 h for delivery today')
    expect(lines(render('ar'))[0]).toBe('اطلب خلال ساعتين ليصلك اليوم')
    at(kuwait(SUNDAY, '13:59'))
    expect(lines(render('en'))[0]).toBe('Order in the next 1 min for delivery today')
    expect(lines(render('ar'))[0]).toBe('اطلب خلال دقيقة ليصلك اليوم')
  })

  it('promises tomorrow once the cut-off has passed', () => {
    at(kuwait(SUNDAY, '14:00'))
    const html = render('en')
    expect(kind(html)).toBe('next-day')
    expect(lines(html)[0]).toBe('Order now for delivery tomorrow')
    expect(lines(render('ar'))[0]).toBe('اطلب الآن ليصلك طلبك غداً')
    at(kuwait(WEDNESDAY, '18:30'))
    expect(lines(render('en'))[0]).toBe('Order now for delivery tomorrow')
  })

  it('skips the Friday rest: Thursday 15:00 delivers on Saturday', () => {
    at(kuwait(THURSDAY, '15:00'))
    const html = render('en')
    expect(kind(html)).toBe('later')
    expect(lines(html)[0]).toBe('Order now for delivery on Saturday')
    expect(lines(render('ar'))[0]).toBe('اطلب الآن ليصلك طلبك يوم السبت')
    // No same-day on the rest day itself; Saturday is then tomorrow.
    at(kuwait(FRIDAY, '09:00'))
    expect(kind(render('en'))).toBe('next-day')
    expect(lines(render('en'))[0]).toBe('Order now for delivery tomorrow')
  })

  it('adds the outlying-area caveat with its real delay and fee, unless asked not to', () => {
    at(kuwait(SUNDAY, '10:48'))
    expect(lines(render('en'))[1]).toBe(
      'Al Khiran, Al Wafra, Sabah Al-Ahmad and other outlying areas: delivery in 2 days, +KWD 2.000',
    )
    expect(lines(render('ar'))[1]).toMatch(/التوصيل خلال يومين برسوم إضافية د\.ك\. ٢٫٠٠٠$/)
    expect(lines(render('en', { caveat: false }))).toHaveLength(1)
  })

  it('takes a fixed clock, and prints no Latin digit in Arabic', () => {
    const html = render('ar', { now: kuwait(SUNDAY, '09:05') })
    expect(lines(html)[0]).toBe('اطلب خلال ٤ ساعات و٥٥ دقيقة ليصلك اليوم')
    expect(lines(html).join(' ')).not.toMatch(/[0-9]/)
  })

  it('is not a live region: a line that ticks each minute is not read aloud', () => {
    at(kuwait(SUNDAY, '10:48'))
    expect(render('en')).not.toContain('aria-live')
  })
})
