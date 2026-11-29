import CONTENT from '../content/deals.json'

/**
 * Deals: a lower price on one size of a fragrance, shown on its card and
 * product page beside the usual price (struck through) and charged in the
 * bag. Managed in the admin (nafsah.com/admin → Deals, saved to
 * src/content/deals.json, prices in KWD); src/data/products.js applies them,
 * so every price the shopper sees and pays already includes the deal.
 *
 * → [{ productId, formatId, priceFils }] — a deal that is not below the usual
 * price is ignored.
 */
export const DEALS = CONTENT.deals.map((deal) => ({
  productId: deal.product,
  formatId: deal.size,
  priceFils: Math.round(Number(deal.price) * 1000),
}))
