/**
 * Order lookup for /track-order (src/pages/TrackOrderPage.jsx).
 *
 * There is no order database yet: the checkout is a demonstration that
 * transmits nothing, so no order can be found. `lookupOrder` is the single
 * place to connect a backend later; the page already validates, normalises
 * and awaits it, and never shows order data of its own.
 *
 * Security: a lookup always takes the order number PLUS the email or the
 * mobile number used at checkout, so an order number alone (read off a
 * packing slip, guessed, or shared) never reveals someone else's order.
 *
 * Validation returns message keys, not messages; they live in the account
 * dictionary (src/i18n/dict/account.js).
 */
import { formatNumber, toLatinDigits } from './format'
import { isValidKuwaitMobile, normalizeMobile } from './address'
import { ALL_PRODUCTS, PRODUCTS_BY_ID } from '../data/products'
import { SAMPLE_ORDERS } from '../data/sample-orders'

/** An order reference as the checkout issues it (orderReference() in checkout-logic.js). */
export const ORDER_PREFIX = 'NFS'
export const ORDER_EXAMPLE = 'NFS-4K7M2Q'

// Crockford's base 32, the checkout's alphabet: no I, L, O or U. A reference
// read over the phone or copied by hand often has them anyway, so I and L are
// read as 1 and O as 0, as Crockford intends.
const ORDER_BODY = /^[0-9A-HJKMNP-TV-Z]{6}$/
const MISREAD = { I: '1', L: '1', O: '0' }
const NOISE = /[\s\-_.#/‎‏‪-‮⁦-⁩]/g

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The checkout's email test: something@something.something, spaces trimmed. */
export const isValidEmail = (input) => EMAIL.test(String(input ?? '').trim())

/** The rule isValidKuwaitMobile applies, for the messages that explain it. */
export const MOBILE_RULE = Object.freeze({ digits: 8, prefixes: Object.freeze([4, 5, 6, 9]) })

/**
 * { digits, prefixes } for 'account.err.phone', in the page's script:
 * en "8" and "4, 5, 6 or 9", ar "٨" and "٤ أو ٥ أو ٦ أو ٩".
 */
export function mobileRuleVars(lang = 'en') {
  const list = new Intl.ListFormat(lang === 'ar' ? 'ar' : 'en-GB', { type: 'disjunction' })
  return {
    digits: formatNumber(MOBILE_RULE.digits, lang),
    prefixes: list.format(MOBILE_RULE.prefixes.map((digit) => formatNumber(digit, lang))),
  }
}

/** Track-order message keys. */
export const ORDER_ERRORS = Object.freeze({
  required: 'account.err.required',
  orderNumber: 'account.err.orderNumber',
  email: 'account.err.email',
  phone: 'account.err.phone',
})

/**
 * "nfs-7k3q9m", "NFS 7K3Q9M", "7K3Q9M", "#NFS-7K3Q9M" → "NFS-7K3Q9M";
 * '' when it is not an order reference. Arabic-Indic digits are accepted.
 */
export function normalizeOrderNumber(input) {
  let code = toLatinDigits(String(input ?? ''))
    .toUpperCase()
    .replace(NOISE, '')
  if (code.startsWith(ORDER_PREFIX)) code = code.slice(ORDER_PREFIX.length)
  code = code.replace(/[ILO]/g, (letter) => MISREAD[letter])
  return ORDER_BODY.test(code) ? `${ORDER_PREFIX}-${code}` : ''
}

export const normalizeEmail = (input) => String(input ?? '').trim()

/** The ways to look an order up: one detail is enough. */
export const LOOKUP_METHODS = Object.freeze(['order', 'email', 'phone'])

/**
 * → { value: messageKey } for the lookup form; empty means it can be sent.
 * `method` is 'order', 'email' or 'phone'; `value` is what was typed.
 */
export function validateLookup({ method, value }) {
  const text = String(value ?? '').trim()
  if (!text) return { value: ORDER_ERRORS.required }
  if (method === 'order' && !normalizeOrderNumber(text)) return { value: ORDER_ERRORS.orderNumber }
  if (method === 'email' && !isValidEmail(text)) return { value: ORDER_ERRORS.email }
  if (method === 'phone' && !isValidKuwaitMobile(text)) return { value: ORDER_ERRORS.phone }
  return {}
}

/** The query lookupOrder takes, from a valid form: exactly one detail. */
export function lookupQuery({ method, value }) {
  return {
    orderNumber: method === 'order' ? normalizeOrderNumber(value) : null,
    email: method === 'email' ? normalizeEmail(value).toLowerCase() : null,
    phone: method === 'phone' ? normalizeMobile(value) : null,
  }
}

/** An order with its items joined to the live catalogue and its total. */
function present(order) {
  const items = order.items
    .map((item) => {
      const product = PRODUCTS_BY_ID[item.productId] ?? ALL_PRODUCTS.find((p) => p.id === item.productId)
      const format = product?.formats.find((f) => f.id === item.formatId) ?? product?.formats[0]
      return product && format ? { ...item, product, format, subtotalFils: format.priceFils * item.qty } : null
    })
    .filter(Boolean)
  const totalFils = items.reduce((sum, item) => sum + item.subtotalFils, 0)
  return { number: order.number, placed: order.placed, status: order.status, area: order.area, items, totalFils, sample: true }
}

/**
 * Look orders up by ONE detail: the order number, or the email, or the
 * mobile used at checkout. THE single place to connect an order service.
 *
 *   lookupOrder({ orderNumber: 'NFS-4K7M2Q', email: null, phone: null })
 *     → Promise<{ status: 'found', orders: [...] } | { status: 'not-found' }>
 *
 * Today it searches SAMPLE_ORDERS (src/data/sample-orders.js) in the
 * browser, so the page can be tried. When real orders arrive, answer from
 * the server instead with the same shapes ('unavailable' when it cannot be
 * reached), and protect it there: anyone can type an email or a phone
 * number, so for real orders send a one-time code to that email or phone
 * before showing anything, rate-limit the lookups, and never show the
 * address or payment details.
 */
export async function lookupOrder({ orderNumber, email, phone }) {
  const matches = SAMPLE_ORDERS.filter(
    (order) =>
      (orderNumber && order.number === orderNumber) ||
      (email && order.email.toLowerCase() === email) ||
      (phone && normalizeMobile(order.phone) === phone),
  )
  return matches.length ? { status: 'found', orders: matches.map(present) } : { status: 'not-found' }
}
