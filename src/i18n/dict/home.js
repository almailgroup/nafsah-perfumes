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
    'home.sections.new': 'New Arrivals',
    'home.sections.deals': 'Deals',
    'home.sections.best': 'Best Sellers',
    'home.sections.bundles': 'Bundles',
    'home.sections.newLede': 'The newest compositions from the atelier.',
    'home.sections.dealsLede': 'A lower price on selected 50 ml sprays.',
    'home.sections.bestLede': 'The perfumes the house is asked for most.',
    'home.sections.bundlesLede': 'Perfumes chosen to be worn together, for less than apart.',
    'home.sections.viewAll': 'View all',
    'home.sections.filter': 'Filter {section}',
    'home.sections.wearer': 'Wearer',
    'home.sections.back': 'Scroll {section} back',
    'home.sections.forward': 'Scroll {section} forward',
    'home.sections.cat.all': 'All',
    'home.sections.cat.perfume': 'Perfumes',
    'home.sections.cat.all-over-spray': 'All Over Spray',
    'home.sections.cat.home-spray': 'Home Spray',
    'home.sections.wearer.women': 'Women’s',
    'home.sections.wearer.men': 'Men’s',
    'home.sections.wearer.unisex': 'Unisex',
    'home.sections.soon': '{category} is coming soon.',
    'home.info.title': 'Good to know',
    'home.info.aboutTitle': 'About NAFSAH',
    'home.info.aboutBody':
      'A Kuwaiti maison de parfum, founded {year}: sprays composed in Grasse and perfume oils in the Gulf tradition, made for Kuwaiti days and nights.',
    'home.info.returnsTitle': 'Returns',
    'home.info.returnsBody':
      'Return any sealed bottle within {returnPeriod} of delivery for a full refund. An opened bottle comes back only if it is faulty.',
    'home.info.shippingTitle': 'Shipping & delivery',
    'home.info.shippingBody':
      'Complimentary delivery across Kuwait on orders of {threshold} or more, otherwise {shipping}. Order before {cutoff} for same-day delivery; outlying areas take {remoteDelay}.',
    'home.info.careTitle': 'Ordering & care',
    'home.info.careBody':
      'Check out as a guest, no account needed. Pay by KNET, card, Apple Pay or cash on delivery, and track your order with its number.',
    'home.info.more': 'Shipping & Returns',
    'home.info.track': 'Track your order',
    'home.info.faq': 'FAQ',
    'home.info.contact': 'Contact us',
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
    'home.sections.new': 'وصل حديثاً',
    'home.sections.deals': 'العروض',
    'home.sections.best': 'الأكثر مبيعاً',
    'home.sections.bundles': 'المجموعات',
    'home.sections.newLede': 'أحدث تركيبات المشغل.',
    'home.sections.dealsLede': 'سعر أقل على بخاخات مختارة بحجم ٥٠ مل.',
    'home.sections.bestLede': 'العطور التي تُطلب من الدار أكثر من غيرها.',
    'home.sections.bundlesLede': 'عطور اختيرت لتُلبس معاً، بسعر أقل من شرائها منفردة.',
    'home.sections.viewAll': 'عرض الكل',
    'home.sections.filter': 'تصفية {section}',
    'home.sections.wearer': 'لمن',
    'home.sections.back': 'تمرير {section} للخلف',
    'home.sections.forward': 'تمرير {section} للأمام',
    'home.sections.cat.all': 'الكل',
    'home.sections.cat.perfume': 'العطور',
    'home.sections.cat.all-over-spray': 'بخاخ الجسم',
    'home.sections.cat.home-spray': 'معطّر المنزل',
    'home.sections.wearer.women': 'نسائي',
    'home.sections.wearer.men': 'رجالي',
    'home.sections.wearer.unisex': 'للجنسين',
    'home.sections.soon': '{category} قريباً.',
    'home.info.title': 'معلومات تهمّك',
    'home.info.aboutTitle': 'عن نَفْسَة',
    'home.info.aboutBody':
      'دار عطور كويتية تأسست عام {year}: بخاخات تُركَّب في غراس ودهون عطرية على تقاليد الخليج، صُنعت لأيام الكويت ولياليها.',
    'home.info.returnsTitle': 'الإرجاع',
    'home.info.returnsBody':
      'أعِد أي زجاجة مختومة خلال {returnPeriod} من التسليم واسترد المبلغ كاملاً. ولا تُقبل الزجاجة المفتوحة إلا إذا كانت معيبة.',
    'home.info.shippingTitle': 'الشحن والتوصيل',
    'home.info.shippingBody':
      'توصيل مجاني في أنحاء الكويت للطلبات بقيمة {threshold} أو أكثر، وإلا فرسوم التوصيل {shipping}. اطلب قبل {cutoff} ليصلك في اليوم نفسه؛ وتحتاج المناطق البعيدة إلى {remoteDelay}.',
    'home.info.careTitle': 'الطلب والخدمة',
    'home.info.careBody':
      'اشترِ كزائر دون الحاجة إلى حساب. ادفع عبر كي نت أو البطاقة أو Apple Pay أو نقداً عند الاستلام، وتتبّع طلبك برقمه.',
    'home.info.more': 'الشحن والإرجاع',
    'home.info.track': 'تتبّع طلبك',
    'home.info.faq': 'الأسئلة الشائعة',
    'home.info.contact': 'تواصل معنا',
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
