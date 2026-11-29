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

/** An order reference as the checkout issues it (orderReference() in checkout-logic.js). */
export const ORDER_PREFIX = 'NFS'
export const ORDER_EXAMPLE = 'NFS-7K3Q9M'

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

/**
 * → { [field]: messageKey } for a lookup form; empty means it can be sent.
 * `method` is 'email' or 'phone': only the chosen contact detail is checked.
 */
export function validateLookup({ orderNumber, method, email, phone }) {
  const errors = {}
  if (!String(orderNumber ?? '').trim()) errors.orderNumber = ORDER_ERRORS.required
  else if (!normalizeOrderNumber(orderNumber)) errors.orderNumber = ORDER_ERRORS.orderNumber

  if (method === 'phone') {
    if (!String(phone ?? '').trim()) errors.phone = ORDER_ERRORS.required
    else if (!isValidKuwaitMobile(phone)) errors.phone = ORDER_ERRORS.phone
  } else {
    if (!normalizeEmail(email)) errors.email = ORDER_ERRORS.required
    else if (!isValidEmail(email)) errors.email = ORDER_ERRORS.email
  }
  return errors
}

/** The query lookupOrder takes, from a valid form: exactly one contact detail. */
export function lookupQuery({ orderNumber, method, email, phone }) {
  return {
    orderNumber: normalizeOrderNumber(orderNumber),
    email: method === 'phone' ? null : normalizeEmail(email).toLowerCase(),
    phone: method === 'phone' ? normalizeMobile(phone) : null,
  }
}

/**
 * Look an order up. THE single place to connect an order service.
 *
 *   lookupOrder({ orderNumber: 'NFS-7K3Q9M', email: 'name@example.com', phone: null })
 *     → Promise<{ status: 'unavailable' }>
 *
 * Today it sends nothing anywhere and always resolves to
 * `{ status: 'unavailable' }`: online lookup is not connected.
 *
 * When a backend arrives, keep this signature and resolve to one of
 *   { status: 'found', order }   the order number AND the contact detail match
 *   { status: 'not-found' }      anything else — never say which part failed,
 *                                so the form cannot be used to test whether an
 *                                order number or an email exists
 *   { status: 'unavailable' }    the service cannot be reached
 * The check that the contact detail belongs to the order must happen on the
 * server; rate-limit it there too. The page then needs a view for 'found'
 * and 'not-found' (it currently treats every result as 'unavailable').
 */
/** @param {{ orderNumber: string, email: string | null, phone: string | null }} _query */
export async function lookupOrder(_query) {
  // Connect the order service here: send _query, map its answer to a status.
  return { status: 'unavailable' }
}
