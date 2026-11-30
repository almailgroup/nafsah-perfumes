import CONTENT from '../content/deals.json'

/**
 * Deals: a lower price on one size of a fragrance, shown on its card and
 * product page beside the usual price (struck through) and charged in the
 * bag. Managed in the admin (nafsah.com/admin → Deals, saved to
 * src/content/deals.json, prices in KWD); src/data/products.js applies them,
 * so every price the shopper sees and pays already includes the deal.
 *
 * `endsAt` (optional, Kuwait time, "2026-12-31T23:59"): when the deals end.
 * The homepage's Deals banner counts down to it, and from that moment the
 * deals no longer apply (read when the page loads).
 *
 * → [{ productId, formatId, priceFils }] — a deal that is not below the usual
 * price is ignored.
 */

/** A Kuwait date and time ("2026-12-31T23:59" or "2026-12-31") as a moment, or null. */
export function kuwaitMoment(value) {
  const text = String(value ?? '').trim()
  if (!text) return null
  const withTime = /T\d{2}:\d{2}/.test(text) ? text : `${text}T23:59:59`
  const ms = Date.parse(`${withTime.length === 16 ? `${withTime}:00` : withTime}+03:00`)
  return Number.isFinite(ms) ? ms : null
}

/** When the deals end (ms since 1970), or null for no end. */
export const DEALS_ENDS_AT = kuwaitMoment(CONTENT.endsAt)

/** Whether the deals still apply at `now`. */
export const dealsLive = (now = Date.now()) => DEALS_ENDS_AT === null || now < DEALS_ENDS_AT

export const DEALS = dealsLive()
  ? CONTENT.deals.map((deal) => ({
      productId: deal.product,
      formatId: deal.size,
      priceFils: Math.round(Number(deal.price) * 1000),
    }))
  : []
