/**
 * Bundles: fragrances sold together for less than apart. Adding a bundle puts
 * each of its items in the bag; the bag then takes the bundle saving off for
 * every complete set it holds (src/context/cart-context.js, cartTotals).
 *
 * PLACEHOLDERS: the pairings come from the house's own layering notes, but
 * the bundle prices were set to build the Bundles section and must be
 * confirmed by the house before publishing.
 *
 * { id, name, blurb, items: [{ productId, formatId }], priceFils }
 */
export const BUNDLES = [
  {
    id: 'oud-evening',
    name: { en: 'The Oud Evening', ar: 'أمسية العود' },
    blurb: {
      en: 'Musc Blanc on the neck, Oud Noir over it: musk under oud carries the smoke into the night.',
      ar: '«المسك الأبيض» على الرقبة و«العود الأسود» فوقه: المسك تحت العود يمدّ الدخان إلى آخر الليل.',
    },
    items: [
      { productId: 'oud-noir', formatId: 'spray50' },
      { productId: 'musc-blanc', formatId: 'spray50' },
    ],
    priceFils: 119000,
  },
  {
    id: 'his-and-hers',
    name: { en: 'His & Hers', ar: 'له ولها' },
    blurb: {
      en: 'Vétiver Noir for him, Rose Impériale for her: two signatures for one evening out.',
      ar: '«النجيل الأسود» له و«الوردة الإمبراطورية» لها: توقيعان لأمسية واحدة.',
    },
    items: [
      { productId: 'vetiver-noir', formatId: 'spray50' },
      { productId: 'rose-imperiale', formatId: 'spray50' },
    ],
    priceFils: 118000,
  },
  {
    id: 'fresh-pair',
    name: { en: 'The Fresh Pair', ar: 'الثنائي المنعش' },
    blurb: {
      en: 'Citron de Mer and Bergamote d’Or: two bright sprays for the long Kuwaiti summer.',
      ar: '«ليمون البحر» و«البرغموت الذهبي»، عطران مشرقان لصيف الكويت الطويل.',
    },
    items: [
      { productId: 'citron-de-mer', formatId: 'spray50' },
      { productId: 'bergamote-dor', formatId: 'spray50' },
    ],
    priceFils: 92000,
  },
]
