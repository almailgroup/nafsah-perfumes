/**
 * Deals: a lower price on one size of a fragrance, shown on its card and
 * product page beside the usual price (struck through) and charged in the
 * bag. src/data/products.js applies them, so every price the shopper sees
 * and pays already includes the deal.
 *
 * PLACEHOLDERS: the products and prices below were set to build the Deals
 * section and must be confirmed by the house before publishing.
 *
 * { productId, formatId, priceFils } — priceFils is the deal price, in fils;
 * a deal that is not below the usual price is ignored.
 */
export const DEALS = [
  { productId: 'santal-blanc', formatId: 'spray50', priceFils: 50000 },
  { productId: 'fleur-de-neroli', formatId: 'spray50', priceFils: 41000 },
  { productId: 'safran-imperial', formatId: 'spray50', priceFils: 70500 },
]
