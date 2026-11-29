/**
 * The policy figures every piece of house copy may quote — fees, the
 * same-day cut-off, rest days, the return window, Try First, the gift boxes,
 * the founding year — formatted for a language, and the one function that
 * fills them into a sentence.
 *
 * Kept apart from the help prose (./help.js, which re-exports all of this)
 * so the announcement bar, the bag, the homepage and the footer can quote a
 * figure without carrying the whole Shipping & Returns page and FAQ in the
 * first download; the prose loads with the pages that print it.
 */
import { deliveryVars } from '../lib/delivery'
import { SELLING_FORMATS } from './launch'
import { formatMl, formatNumber, formatPrice, formatWeekday, pluralCategory } from '../lib/format'
import {
  FREE_SHIPPING_FILS,
  NO_DELIVERY_WEEKDAYS,
  REMOTE_EXTRA_DAYS,
  REMOTE_SURCHARGE_FILS,
  RETURN_WINDOW_DAYS,
  SHIPPING_FILS,
} from './delivery'
import { GIFT_BOX_BY_ID, GIFT_MESSAGE_MAX } from './gifting'
import { GOVERNORATES } from './kuwait'
import { CONCENTRATION_BY_ID, FORMAT_BY_ID, FORMATS } from './taxonomy'

/** The year the house was founded. Story, the terms and the README quote it. */
export const HOUSE_FOUNDED = 1974

const listFormats = new Map()
const joinList = (items, lang) => {
  const locale = lang === 'ar' ? 'ar' : 'en-GB'
  if (!listFormats.has(locale)) listFormats.set(locale, new Intl.ListFormat(locale, { type: 'conjunction' }))
  return listFormats.get(locale).format(items)
}

const label = (entry, lang) => entry?.[lang] ?? entry?.en ?? ''

/** "30 days" / "٣٠ يوماً" — Arabic agrees the noun with the number. */
const dayCount = (count, lang) => {
  const n = formatNumber(count, lang)
  if (lang !== 'ar') return count === 1 ? 'one day' : `${n} days`
  return {
    one: 'يوم واحد',
    two: 'يومين',
    few: `${n} أيام`,
    many: `${n} يوماً`,
  }[pluralCategory(count, 'ar')] ?? `${n} يوم`
}

/** How much longer an outlying area waits: "one extra delivery day" / "يوم توصيل إضافي". */
const extraDeliveryDays = (count, lang) => {
  const n = formatNumber(count, lang)
  if (lang !== 'ar') return count === 1 ? 'one extra delivery day' : `${n} extra delivery days`
  return {
    one: 'يوم توصيل إضافي',
    two: 'يومَي توصيل إضافيَّين',
    few: `${n} أيام توصيل إضافية`,
    many: `${n} يوماً إضافياً للتوصيل`,
  }[pluralCategory(count, 'ar')] ?? `${n} يوم توصيل إضافي`
}

// 4 January 2026 was a Sunday, so weekday d falls on the (4 + d)th.
const weekdayName = (weekday, lang) => formatWeekday(`2026-01-${String(4 + weekday).padStart(2, '0')}`, lang)

/** An oil range as a percentage: "20–30%" / "٢٠–٣٠٪". */
const oilRange = (id, lang) => {
  const [min, max] = CONCENTRATION_BY_ID[id].oilRange
  const top = formatNumber(max / 100, lang, { style: 'percent' })
  return min === max ? top : `${formatNumber(min, lang)}–${top}`
}

// A price never breaks across a line: "KWD" and its figure travel together.
const price = (fils, lang) => formatPrice(fils, lang).replace(' ', '\u00a0')

const policyCache = new Map()

/**
 * Every figure the help, legal and announcement copy may quote, formatted
 * for `lang`:
 *
 *   {threshold} {shipping} {remoteFee} {cutoff}   delivery fees and the same-day cut-off
 *   {restDays}          the weekdays without delivery ("Fridays" / "الجمعة")
 *   {remoteDelay}       how much longer outlying areas wait ("one extra delivery day")
 *   {returnPeriod}      the return window, with its noun ("30 days" / "٣٠ يوماً")
 *   {returnDays}        the same window as a bare number
 *   {governorates}      the six governorates as a list
 *   {vial} {tolaMl} {quarterTolaMl}               volumes ("2 ml" / "٢ مل")
 *   {tryFirstFormats}   the formats that ship with a test vial, as a list
 *   {formatFull} {formatSpray50}                  format names
 *   {extraitOil} {edpOil} {edtOil}                perfume-oil ranges
 *   {boxSignature} {boxSadu} {boxMajlis} {boxSaduPrice} {boxMajlisPrice}
 *   {giftMessageMax}    the longest message card, in characters
 *   {founded}           the house's founding year
 */
export function policyVars(lang = 'en') {
  if (policyCache.has(lang)) return policyCache.get(lang)
  const delivery = deliveryVars(lang)
  const rest = NO_DELIVERY_WEEKDAYS.map((day) => weekdayName(day, lang))
  const vars = {
    ...delivery,
    threshold: price(FREE_SHIPPING_FILS, lang),
    shipping: price(SHIPPING_FILS, lang),
    surcharge: price(REMOTE_SURCHARGE_FILS, lang),
    remoteFee: price(REMOTE_SURCHARGE_FILS, lang),
    // English says "except Fridays"; Arabic says "ما عدا الجمعة".
    restDays: joinList(lang === 'ar' ? rest : rest.map((name) => `${name}s`), lang),
    remoteDelay: extraDeliveryDays(REMOTE_EXTRA_DAYS, lang),
    returnPeriod: dayCount(RETURN_WINDOW_DAYS, lang),
    governorates: joinList(
      GOVERNORATES.map((g) => label(g.short, lang) || label(g, lang)),
      lang,
    ),
    vial: formatMl(FORMAT_BY_ID.sample.ml, lang),
    tolaMl: formatMl(FORMAT_BY_ID.tola.ml, lang),
    quarterTolaMl: formatMl(FORMAT_BY_ID['quarter-tola'].ml, lang),
    tryFirstFormats: joinList(
      FORMATS.filter((format) => format.tryFirst && (!SELLING_FORMATS || SELLING_FORMATS.includes(format.id))).map((format) =>
        label(format, lang),
      ),
      lang,
    ),
    formatFull: label(FORMAT_BY_ID.full, lang),
    formatSpray50: label(FORMAT_BY_ID.spray50, lang),
    extraitOil: oilRange('extrait', lang),
    edpOil: oilRange('edp', lang),
    edtOil: oilRange('edt', lang),
    boxSignature: label(GIFT_BOX_BY_ID.signature, lang),
    boxSadu: label(GIFT_BOX_BY_ID.sadu, lang),
    boxMajlis: label(GIFT_BOX_BY_ID.majlis, lang),
    boxSaduPrice: price(GIFT_BOX_BY_ID.sadu.priceFils, lang),
    boxMajlisPrice: price(GIFT_BOX_BY_ID.majlis.priceFils, lang),
    giftMessageMax: formatNumber(GIFT_MESSAGE_MAX, lang),
    founded: formatNumber(HOUSE_FOUNDED, lang, { useGrouping: false }),
  }
  policyCache.set(lang, vars)
  return vars
}

/** Fill every {placeholder} in a policy sentence. An unknown one stays visible. */
export const fillPolicy = (text, lang = 'en') => {
  const vars = policyVars(lang)
  return String(text ?? '').replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(vars, name) ? vars[name] : match,
  )
}
