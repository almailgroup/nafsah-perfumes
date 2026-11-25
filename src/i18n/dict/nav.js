// The header: the bar, the Perfumes panel, the search sheet and the phone
// menu (docs/redesign.md §2). Keys: 'nav.*'
//
// Filled in by the components, never typed here: {vial} is
// formatMl(FORMAT_BY_ID.sample.ml) — the same figure policyVars() in
// src/data/help.js gives — and {count} in nav.search.showAll is the number of
// results through formatNumber, so Arabic shows Arabic-Indic digits. {items}
// in nav.bag is tc('gifting.cart.items', count) — "2 pieces" / "قطعتان".
export default {
  en: {
    'nav.perfumes': 'Perfumes',
    'nav.oils': 'Perfume oils',
    'nav.gifting': 'Gifting',
    'nav.finder': 'Scent Finder',
    'nav.samples': '{vial} samples',
    'nav.menu': 'Menu',
    'nav.main': 'Main',
    'nav.bag': 'Cart, {items}',

    'nav.panel.shop': 'Shop',
    'nav.panel.byFamily': 'By family',
    'nav.panel.byStrength': 'By strength',
    'nav.panel.all': 'All perfumes',
    'nav.panel.new': 'New arrivals',
    'nav.panel.oils': 'Perfume oils by the tola',

    'nav.search.close': 'Close search',
    'nav.search.hint': 'Try a note — oud, saffron, rose, vetiver',
    'nav.search.families': 'Begin with a family',
    'nav.search.notes': 'Or a note',
    'nav.search.showAll': 'Show every result ({count})',
  },
  ar: {
    'nav.perfumes': 'العطور',
    'nav.oils': 'الدهون العطرية',
    'nav.gifting': 'الهدايا',
    'nav.finder': 'اكتشف عطرك',
    'nav.samples': 'عيّنات {vial}',
    'nav.menu': 'القائمة',
    'nav.main': 'الرئيسية',
    'nav.bag': 'السلة، {items}',

    'nav.panel.shop': 'تسوّق',
    'nav.panel.byFamily': 'حسب العائلة',
    'nav.panel.byStrength': 'حسب التركيز',
    'nav.panel.all': 'جميع العطور',
    'nav.panel.new': 'وصل حديثاً',
    'nav.panel.oils': 'دهون عطرية بالتولة',

    'nav.search.close': 'إغلاق البحث',
    'nav.search.hint': 'جرّب نوتة: عود، زعفران، ورد، نجيل',
    'nav.search.families': 'ابدأ بعائلة عطرية',
    'nav.search.notes': 'أو بنوتة',
    'nav.search.showAll': 'عرض كل النتائج ({count})',
  },
}
