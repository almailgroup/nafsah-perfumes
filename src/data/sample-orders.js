/**
 * Sample orders, so Track your order can be tried before an order service
 * is connected (src/lib/orders.js, lookupOrder). They are shown with a
 * "Sample order" mark and hold no real customer: the names, emails and
 * numbers are invented. Remove them once real orders are looked up.
 *
 * status: 'placed' | 'processing' | 'shipped' | 'delivered'
 * items:  [{ productId, formatId, qty }] — priced from the live catalogue.
 */
export const SAMPLE_ORDERS = [
  {
    number: 'NFS-4K7M2Q',
    email: 'sara@example.com',
    phone: '55512345',
    placed: '2026-11-26',
    status: 'shipped',
    area: { en: 'Salmiya, Hawalli', ar: 'السالمية، حولي' },
    items: [
      { productId: 'rose-imperiale', formatId: 'spray50', qty: 1 },
      { productId: 'musc-blanc', formatId: 'spray50', qty: 1 },
    ],
  },
  {
    number: 'NFS-9T3R8W',
    email: 'ahmad@example.com',
    phone: '99887766',
    placed: '2026-11-20',
    status: 'delivered',
    area: { en: 'Jabriya, Hawalli', ar: 'الجابرية، حولي' },
    items: [{ productId: 'oud-noir', formatId: 'spray50', qty: 2 }],
  },
  {
    number: 'NFS-2B6X5H',
    email: 'layla@example.com',
    phone: '66554433',
    placed: '2026-11-28',
    status: 'processing',
    area: { en: 'Kuwait City, Capital', ar: 'مدينة الكويت، العاصمة' },
    items: [
      { productId: 'vetiver-noir', formatId: 'spray50', qty: 1 },
      { productId: 'rose-imperiale', formatId: 'spray50', qty: 1 },
    ],
  },
]
