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

    // The category tabs under the banners, and the state of a category the
    // house has not stocked yet.
    'shop.category.label': 'Category',
    'shop.wearers': 'Shop by',
    'shop.collection.deals': 'Deals',
    'shop.collection.new': 'New Arrivals',
    'shop.collection.best': 'Best Sellers',
    'shop.collection.bundles': 'Bundles & Gifts',
    'shop.collection.clear': 'Back to Shop All',
    'shop.allWearers': 'All',
    'shop.category.all': 'Shop All',
    'shop.category.perfume': 'All Perfumes',
    'shop.category.all-over-spray': 'All Over Spray',
    'shop.category.home-spray': 'Home Spray',
    'shop.soon.title': 'Coming soon',
    'shop.soon.body': 'Our {category} collection is being prepared at the atelier. Until it arrives, every perfume is here.',
    'shop.soon.cta': 'Shop all perfumes',

    // The promotional banners at the top of the page.
    'shop.banners.label': 'House offers',
    'shop.banners.go': 'Offer {n} of {total}',
    'shop.banner.delivery.title': 'Complimentary delivery',
    'shop.banner.delivery.body': 'On every order of {threshold} or more.',
    'shop.banner.delivery.cta': 'Delivery terms',
    'shop.banner.collection.eyebrow': 'New collection',
    'shop.banner.collection.title': 'Discover the World of NAFSAH',
    'shop.banner.collection.body': 'Explore our exclusive collection of elegant fragrances, crafted to leave a lasting impression.',
    'shop.banner.collection.cta': 'Explore collection',
    'shop.banner.collection.alt': 'Five NAFSAH perfume bottles on desert sand at night, with a fire and palm trees under a crescent moon',
    'shop.banner.deals.eyebrow': 'Deals',
    'shop.banner.deals.title': 'Selected perfumes, for less',
    'shop.banner.deals.body': 'A lower price on a few of the house’s 50 ml sprays.',
    'shop.banner.deals.cta': 'See the deals',
    'shop.banner.new.eyebrow': 'New arrivals',
    'shop.banner.new.title': 'New to the house',
    'shop.banner.new.body': '{name}: {tagline}.',
    'shop.banner.new.cta': 'Shop new arrivals',
    'shop.banner.bundles.eyebrow': 'Bundles',
    'shop.banner.bundles.title': 'Two perfumes, one price',
    'shop.banner.bundles.body': 'Pairs chosen to be worn together, for less than apart.',
    'shop.banner.bundles.cta': 'See the bundles',
    'shop.banner.delivery.eyebrow': 'Delivery',

    // The bundle card (homepage) and the bag's bundle line.
    'shop.bundle.save': 'Save {amount}',
    'shop.bundle.instead': 'instead of {price}',
    'shop.bundle.add': 'Add the bundle',
    'shop.bundle.addLabel': 'Add the bundle {name} to the bag, {price}',
    'shop.bundle.added': 'Bundle added',
    'shop.bundle.saving': 'Bundle saving',
    'shop.bundle.savingLine': '{name} × {sets}',
    'shop.deal.was': 'Was {price}',
    'shop.deal.flag': 'Deal',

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
    // The card's button reads "Add to cart"; its accessible name starts with
    // the same words (WCAG 2.5.3) and goes on to say what it adds.
    'shop.card.addLabel': 'Add to cart: {name}, {format}, {price}',
    'shop.card.addGiftLabel': 'Add to cart: {name}, {format}, {price}, as a gift',
    'shop.card.sample': '{vial} sample',
    // The deal badge on the card's image ({percent} through formatNumber),
    // and how a screen reader hears it.
    'shop.card.off': '−{percent}%',
    'shop.wishlist.label': 'Save {name} to your wishlist',
    'shop.wishlist.added': '{name} is saved to your wishlist.',
    'shop.wishlist.removed': '{name} is off your wishlist.',
    'shop.wishlist.save': 'Save',
    'shop.wishlist.saved': 'Saved',
    'shop.card.tag': '{kind} · {wearer}',
    'shop.card.kind.perfume': 'Perfume',
    'shop.card.kind.all-over-spray': 'All Over Spray',
    'shop.card.kind.home-spray': 'Home Spray',
    'shop.card.wearer.women': 'Women’s',
    'shop.card.wearer.men': 'Men’s',
    'shop.card.wearer.unisex': 'Unisex',
    'shop.card.offLabel': '{percent}% off',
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

    'shop.category.label': 'الفئة',
    'shop.wearers': 'تسوّق حسب',
    'shop.collection.deals': 'العروض',
    'shop.collection.new': 'وصل حديثاً',
    'shop.collection.best': 'الأكثر مبيعاً',
    'shop.collection.bundles': 'المجموعات والهدايا',
    'shop.collection.clear': 'العودة إلى تسوّق الكل',
    'shop.allWearers': 'الكل',
    'shop.category.all': 'تسوّق الكل',
    'shop.category.perfume': 'جميع العطور',
    'shop.category.all-over-spray': 'بخاخ الجسم',
    'shop.category.home-spray': 'معطّر المنزل',
    'shop.soon.title': 'قريباً',
    'shop.soon.body': 'مجموعة {category} قيد التحضير في المشغل. إلى أن تصل، تجد هنا كل العطور.',
    'shop.soon.cta': 'تسوّق جميع العطور',

    'shop.banners.label': 'عروض الدار',
    'shop.banners.go': 'العرض {n} من {total}',
    'shop.banner.delivery.title': 'توصيل مجاني',
    'shop.banner.delivery.body': 'لكل طلب بقيمة {threshold} أو أكثر.',
    'shop.banner.delivery.cta': 'شروط التوصيل',
    'shop.banner.collection.eyebrow': 'مجموعة جديدة',
    'shop.banner.collection.title': 'اكتشف عالم نَفْسَة',
    'shop.banner.collection.body': 'استكشف مجموعتنا الحصرية من العطور الأنيقة، صُنعت لتترك أثراً لا يُنسى.',
    'shop.banner.collection.cta': 'استكشف المجموعة',
    'shop.banner.collection.alt': 'خمس زجاجات من عطور نَفْسَة على رمال الصحراء ليلاً، مع نار ونخيل تحت هلال',
    'shop.banner.deals.eyebrow': 'العروض',
    'shop.banner.deals.title': 'عطور مختارة بسعر أقل',
    'shop.banner.deals.body': 'سعر أقل على عدد من بخاخات الدار بحجم ٥٠ مل.',
    'shop.banner.deals.cta': 'شاهد العروض',
    'shop.banner.new.eyebrow': 'وصل حديثاً',
    'shop.banner.new.title': 'جديد الدار',
    'shop.banner.new.body': '{name}: {tagline}.',
    'shop.banner.new.cta': 'تسوّق الجديد',
    'shop.banner.bundles.eyebrow': 'المجموعات',
    'shop.banner.bundles.title': 'عطران بسعر واحد',
    'shop.banner.bundles.body': 'ثنائيات اختيرت لتُلبس معاً، بسعر أقل من شرائها منفردة.',
    'shop.banner.bundles.cta': 'شاهد المجموعات',
    'shop.banner.delivery.eyebrow': 'التوصيل',

    'shop.bundle.save': 'وفّر {amount}',
    'shop.bundle.instead': 'بدلاً من {price}',
    'shop.bundle.add': 'أضف المجموعة',
    'shop.bundle.addLabel': 'أضف مجموعة {name} إلى السلة، {price}',
    'shop.bundle.added': 'أُضيفت المجموعة',
    'shop.bundle.saving': 'توفير المجموعات',
    'shop.bundle.savingLine': '{name} × {sets}',
    'shop.deal.was': 'كان {price}',
    'shop.deal.flag': 'عرض',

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
    'shop.card.addLabel': 'أضف إلى السلة: {name}، {format}، {price}',
    'shop.card.addGiftLabel': 'أضف إلى السلة: {name}، {format}، {price}، هديةً',
    'shop.card.sample': 'عيّنة {vial}',
    'shop.card.off': 'خصم {percent}٪',
    'shop.wishlist.label': 'احفظ {name} في قائمة الأمنيات',
    'shop.wishlist.added': 'حُفظ {name} في قائمة الأمنيات.',
    'shop.wishlist.removed': 'أُزيل {name} من قائمة الأمنيات.',
    'shop.wishlist.save': 'احفظ',
    'shop.wishlist.saved': 'محفوظ',
    'shop.card.tag': '{kind}، {wearer}',
    'shop.card.kind.perfume': 'عطر',
    'shop.card.kind.all-over-spray': 'بخاخ الجسم',
    'shop.card.kind.home-spray': 'معطّر المنزل',
    'shop.card.wearer.women': 'نسائي',
    'shop.card.wearer.men': 'رجالي',
    'shop.card.wearer.unisex': 'للجنسين',
    'shop.card.offLabel': 'خصم {percent}٪',
  },
}
