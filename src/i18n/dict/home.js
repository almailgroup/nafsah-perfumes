// The editorial homepage (docs/redesign.md §3). Keys: 'home.*'
//
// Most of the homepage's copy already lives in CORE (src/i18n/strings.js:
// the hero, the house story, layering) and in the feature dictionaries
// (trust, finder, gifting); these are only the lines the new sections add.
//
// Filled in by the components, never typed here — every figure goes through
// src/lib/format.js so Arabic shows Arabic-Indic digits:
//   {count}  the number of perfumes, formatNumber(PRODUCTS.length)
//   {time}   the time left before the same-day cut-off, from deliveryPromise
//   {n}      a question or step number, formatNumber; {total} likewise
//   {name}   a fragrance's name, tr(product.name)
//   {vial}   formatMl(FORMAT_BY_ID.sample.ml)
//   {price}  the cheapest sample, formatPrice(fils)
export default {
  en: {
    'home.hero.shopAll': 'Shop all perfumes',
    'home.allCount': 'All {count} perfumes',

    'home.promises.heatTitle': 'Made for the heat',
    'home.promises.heatBody':
      'Every fragrance is graded for Kuwaiti heat — what holds at noon, and what belongs to winter nights.',
    'home.promises.deliveryLink': 'Delivery terms',
    'home.promises.heatLink': 'Shop for the heat',
    'home.promises.orderWithin': 'Order in the next {time} for delivery today',

    'home.families.eyebrow': 'The families',
    'home.families.title': 'Seven families, as the Gulf shelves them',

    'home.finder.question': 'Question {n} of {total}',
    'home.finder.then': 'Then',

    'home.edit.eyebrow': 'The house edit',
    'home.edit.title': 'Where to begin',

    'home.ritual.step': 'Step {n}',
    'home.ritual.pair': 'Pair it with',
    'home.ritual.quoteSource': 'As the house layers {name}',
    // A layering note from the product data, in this language's quotation marks.
    'home.ritual.quote': '“{text}”',

    'home.gift.title': 'Three ways to give',
    'home.gift.body':
      'Every gift leaves the atelier in one of three boxes, with a message card and a packing slip that never shows a price.',
    'home.gift.included': 'Included',
    'home.gift.extra': '+ {price}',
    'home.gift.cta': 'Choose a gift',
    'home.gift.faq': 'Gifting questions',

    'home.samples.title': 'Every fragrance, in {vial}',
    'home.samples.body': 'Sample vials from {price}. Wear one through a day before you choose a bottle.',
    'home.samples.cta': 'Shop samples',

    'home.house.more': 'Talk to the atelier',
  },
  ar: {
    'home.hero.shopAll': 'تسوّق جميع العطور',
    'home.allCount': 'جميع العطور ({count})',

    'home.promises.heatTitle': 'صُنع للحرّ',
    'home.promises.heatBody': 'لكلّ عطر تقدير لصموده في حرّ الكويت: ما يثبت في الظهيرة، وما يليق بليالي الشتاء.',
    'home.promises.deliveryLink': 'شروط التوصيل',
    'home.promises.heatLink': 'عطور للحرّ',
    'home.promises.orderWithin': 'اطلب خلال {time} ليصلك اليوم',

    'home.families.eyebrow': 'العائلات العطرية',
    'home.families.title': 'سبع عائلات، كما تُصنَّف في الخليج',

    'home.finder.question': 'السؤال {n} من {total}',
    'home.finder.then': 'ثم',

    'home.edit.eyebrow': 'مختارات الدار',
    'home.edit.title': 'من أين تبدأ',

    'home.ritual.step': 'الخطوة {n}',
    'home.ritual.pair': 'يرافقه',
    'home.ritual.quoteSource': 'كما تقترح الدار ارتداء «{name}»',
    'home.ritual.quote': '{text}',

    'home.gift.title': 'ثلاث طرق للإهداء',
    'home.gift.body':
      'تغادر كلّ هدية المعمل في واحدة من ثلاث علب، مع بطاقة إهداء وقسيمة شحن لا يظهر فيها أيّ سعر.',
    'home.gift.included': 'مع كل هدية',
    'home.gift.extra': '+ {price}',
    'home.gift.cta': 'اختر هدية',
    'home.gift.faq': 'أسئلة الإهداء',

    'home.samples.title': 'كلّ عطر بحجم {vial}',
    'home.samples.body': 'عيّنات ابتداءً من {price}. ضعها يوماً كاملاً قبل أن تختار الزجاجة.',
    'home.samples.cta': 'تسوّق العيّنات',

    'home.house.more': 'تحدّث إلى المعمل',
  },
}
