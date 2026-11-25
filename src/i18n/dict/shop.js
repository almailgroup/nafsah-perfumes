// The /shop page: all perfumes (docs/redesign.md §5) and the v3 product
// card's quick-add (§4). Keys: 'shop.*'
//
// Filled in by the components, never typed here:
//   {vial}    formatMl(FORMAT_BY_ID.sample.ml)
//   {price}   a price through formatPrice — the cheapest sample in shop.lede.sample,
//             the line's price in shop.card.addLabel / addGiftLabel
//   {label}   the HEAT_SCALE label the heat view starts at, tr(HEAT_SCALE[…]),
//             i.e. heat resistance ≥ HEAT_MIN in src/lib/shop-url.js
//   {switch}  the bag's own name for the gift switch, t('gifting.switch'),
//             quoted exactly as the shopper will see it in the drawer
//   {name}    tr(product.name); {format} tr(FORMAT_BY_ID[id]) or shop.card.sample
//   {ml}      formatMl(FORMAT_BY_ID.spray50.ml), the smaller spray
export default {
  en: {
    // The page head: the h1 when no single family or view names the page.
    'shop.title.all': 'All perfumes',
    'shop.title.new': 'New arrivals',

    'shop.view.label': 'Format',
    'shop.view.all': 'All formats',
    'shop.view.spray': 'Sprays',
    'shop.view.oil': 'Perfume oils',
    'shop.view.sample': '{vial} samples',
    'shop.flag.heat': 'For the heat',

    'shop.families': 'Families',
    'shop.allFamilies': 'All',

    'shop.lede.all': 'Sprays and pure oils by the tola, across seven Gulf families — and every fragrance in a {vial} sample.',
    'shop.lede.spray': 'Extraits, eaux de parfum and eaux de toilette, in the full bottle and the {ml} spray.',
    'shop.lede.oil': 'Pure oils by the tola and the quarter tola.',
    'shop.lede.sample': 'Every fragrance in {vial}, from {price}.',
    'shop.lede.heat': 'Fragrances the house rates “{label}” or higher.',
    'shop.lede.new': 'The newest compositions, newest first.',

    'shop.gift.how': 'Choose a fragrance, then turn on “{switch}” in your bag.',
    'shop.gift.openBag': 'Gift options in your bag',
    'shop.gift.leave': 'Shop without gifting',

    // Headings a screen reader lands on: the controls and the grid.
    'shop.refine': 'Refine the selection',
    'shop.results': 'The fragrances',

    // The Scent Finder tile in the grid.
    'shop.finder.title': 'Not sure? Five questions',

    'shop.card.add': 'Add',
    'shop.card.addLabel': 'Add {name}, {format}, {price}, to your bag',
    'shop.card.addGiftLabel': 'Add {name}, {format}, {price}, as a gift',
    'shop.card.sample': '{vial} sample',
  },
  ar: {
    'shop.title.all': 'جميع العطور',
    'shop.title.new': 'وصل حديثاً',

    'shop.view.label': 'الشكل',
    'shop.view.all': 'كل الأشكال',
    'shop.view.spray': 'البخاخات',
    'shop.view.oil': 'الدهون العطرية',
    'shop.view.sample': 'عيّنات {vial}',
    'shop.flag.heat': 'للحرّ',

    'shop.families': 'العائلات',
    'shop.allFamilies': 'الكل',

    'shop.lede.all': 'بخاخات ودهون صافية بالتولة في سبع عائلات خليجية، وكلّ عطر منها في عيّنة {vial}.',
    'shop.lede.spray': 'خلاصات عطرية وماء عطر وماء تواليت، في الزجاجة الكاملة وبخاخ {ml}.',
    'shop.lede.oil': 'دهون صافية بالتولة وربع التولة.',
    'shop.lede.sample': 'كلّ عطر بحجم {vial}، ابتداءً من {price}.',
    'shop.lede.heat': 'عطور تقيّمها الدار «{label}» أو أعلى.',
    'shop.lede.new': 'أحدث التركيبات، الأحدث أولاً.',

    'shop.gift.how': 'اختر عطراً، ثم فعّل «{switch}» من سلّتك.',
    'shop.gift.openBag': 'خيارات الهدية في سلّتك',
    'shop.gift.leave': 'تسوّق دون إهداء',

    'shop.refine': 'تنقيح الاختيار',
    'shop.results': 'العطور',

    'shop.finder.title': 'لست متأكداً؟ خمسة أسئلة',

    'shop.card.add': 'أضف',
    'shop.card.addLabel': 'أضف {name}، {format}، {price}، إلى السلة',
    'shop.card.addGiftLabel': 'أضف {name}، {format}، {price}، هديةً',
    'shop.card.sample': 'عيّنة {vial}',
  },
}
