// My account (/account) and Track your order (/track-order). Keys: 'account.*'
//
// There is no backend: no account can be opened and no order can be looked
// up yet, and every notice here says so plainly. Nothing may claim that an
// account was created, a shopper signed in or an order was found.
//
// Filled in by the pages, never typed here:
//   {min}       formatNumber(PASSWORD_MIN), the shortest password accepted
//   {digits}    formatNumber(MOBILE_RULE.digits), a Kuwaiti mobile's length
//   {prefixes}  MOBILE_RULE.prefixes through formatNumber, joined as "4, 5, 6 or 9"
//               (both from mobileRuleVars() in src/lib/orders.js)
//   {example}   ORDER_EXAMPLE from src/lib/orders.js, an order reference
//
// The error messages carry no figures: the checkout's Field prints an error
// key as it stands, so the figures are in the help line under each field,
// which stays on screen and is read with the error.
export default {
  en: {
    // ---- /account ----
    'account.eyebrow': 'Your account',
    'account.title': 'My account',
    'account.lede': 'Sign in, or create an account to keep your details and your orders in one place.',

    'account.wishlist.pageTitle': 'Your Wishlist — Nafsah',
    'account.wishlist.eyebrow': 'Saved',
    'account.wishlist.title': 'Your wishlist',
    'account.wishlist.lede': 'The fragrances you have saved with the heart, kept on this device.',
    'account.wishlist.empty': 'Nothing saved yet. Tap the heart on any fragrance to keep it here.',
    'account.wishlist.browse': 'Browse the shop',
    'account.wishlist.addAll': 'Add all {count} to bag',
    'account.wishlist.link': 'Wishlist',
    'account.signin.title': 'Sign in',
    'account.signin.lede': 'Welcome back.',
    'account.signin.submit': 'Sign in',

    'account.create.title': 'Create an account',
    'account.create.lede': 'For a quicker checkout and every order in one place.',
    'account.create.submit': 'Create account',

    'account.field.name': 'Full name',
    'account.field.email': 'Email',
    'account.field.phone': 'Mobile',
    'account.field.phoneHelp': 'A Kuwaiti mobile: {digits} digits, starting with {prefixes}.',
    'account.field.password': 'Password',
    'account.field.newPasswordHelp': 'At least {min} characters.',

    'account.err.required': 'This is required.',
    'account.err.email': 'Enter an email address like name@example.com.',
    'account.err.phone': 'Enter a valid Kuwaiti mobile number.',
    'account.err.password': 'Choose a longer password.',
    'account.err.orderNumber': 'Enter the order number exactly as it appears on your confirmation.',

    'account.notice.title': 'Accounts are not open yet',
    'account.notice.signinBody':
      'You have not been signed in, and nothing you typed was sent or kept. Nafsah accounts are not open yet. You can check out as a guest, with no account needed, and follow an order from the Track order page.',
    'account.notice.createBody':
      'No account was created, and nothing you typed was sent or kept. Nafsah accounts are not open yet. You can check out as a guest, with no account needed, and follow an order from the Track order page.',
    'account.notice.track': 'Track an order',
    'account.notice.back': 'Back to the form',

    'account.guest.title': 'Guest checkout',
    'account.guest.body':
      'No account is needed to order. Check out as a guest with your email and mobile; your order number is on your confirmation.',
    'account.guest.shop': 'Shop all perfumes',

    // ---- /track-order ----
    'account.track.eyebrow': 'Client care',
    'account.track.title': 'Track your order',
    'account.track.lede': 'Enter your order number, the email or the mobile number you used at checkout.',
    'account.track.why': 'We show the status and the contents of an order, never its address or payment details.',
    'account.track.formTitle': 'Find your order',
    'account.track.orderNumber': 'Order number',
    'account.track.orderNumberHelp': 'On your order confirmation, for example {example}.',
    'account.track.method': 'Find it by',
    'account.track.byEmail': 'Email',
    'account.track.byPhone': 'Mobile number',
    'account.track.email': 'Email used at checkout',
    'account.track.phone': 'Mobile used at checkout',
    'account.track.byOrder': 'Order number',
    'account.track.try': 'To try it, look up a sample order: {order}, {email} or {phone}.',
    'account.track.found': '{count} order found',
    'account.track.foundMany': '{count} orders found',
    'account.track.notFound.title': 'No order found',
    'account.track.notFound.body': 'Check the details and try again, or ask us: we answer every message.',
    'account.track.sample': 'Sample order',
    'account.track.placed': 'Placed {date}',
    'account.track.deliverTo': 'Delivery to {area}',
    'account.track.total': 'Total',
    'account.track.qty': 'Qty {qty}',
    'account.track.status.placed': 'Order placed',
    'account.track.status.processing': 'Preparing',
    'account.track.status.shipped': 'On its way',
    'account.track.status.delivered': 'Delivered',
    'account.track.submit': 'Track order',
    'account.track.checking': 'Checking…',

    'account.track.notice.title': 'Online tracking is not connected yet',
    'account.track.notice.body':
      'Order lookup is not available on the website yet, so no order details can be shown here. The boutique can tell you where your order is: write to us with your order number, or call or message us on WhatsApp.',
    'account.track.notice.error': 'Something went wrong, and no order details can be shown. Please try again in a moment.',
    'account.track.notice.contact': 'Ask about an order',
    'account.track.notice.again': 'Look up another order',

    'account.track.help.title': 'Lost your order number?',
    'account.track.help.body':
      'Or ordered a gift for someone else? Write to the boutique with the name and mobile on the order, and we will find it with you.',
  },

  ar: {
    // ---- /account ----
    'account.eyebrow': 'حسابك',
    'account.title': 'حسابي',
    'account.lede': 'سجّل الدخول، أو أنشئ حساباً تحفظ فيه بياناتك وطلباتك في مكان واحد.',

    'account.wishlist.pageTitle': 'قائمة أمنياتك — نَفْسَة',
    'account.wishlist.eyebrow': 'المحفوظات',
    'account.wishlist.title': 'قائمة أمنياتك',
    'account.wishlist.lede': 'العطور التي حفظتها بالقلب، محفوظة على هذا الجهاز.',
    'account.wishlist.empty': 'لم تحفظ شيئاً بعد. اضغط على القلب في أي عطر ليبقى هنا.',
    'account.wishlist.browse': 'تصفّح المتجر',
    'account.wishlist.addAll': 'أضف الـ{count} إلى السلة',
    'account.wishlist.link': 'قائمة الأمنيات',
    'account.signin.title': 'تسجيل الدخول',
    'account.signin.lede': 'أهلاً بعودتك.',
    'account.signin.submit': 'تسجيل الدخول',

    'account.create.title': 'إنشاء حساب',
    'account.create.lede': 'لإتمام الشراء بسرعة أكبر، ولتجد طلباتك كلها في مكان واحد.',
    'account.create.submit': 'إنشاء الحساب',

    'account.field.name': 'الاسم الكامل',
    'account.field.email': 'البريد الإلكتروني',
    'account.field.phone': 'رقم الهاتف',
    'account.field.phoneHelp': 'رقم هاتف كويتي من {digits} أرقام يبدأ بـ {prefixes}.',
    'account.field.password': 'كلمة المرور',
    'account.field.newPasswordHelp': '{min} أحرف على الأقل.',

    'account.err.required': 'هذا الحقل مطلوب.',
    'account.err.email': 'أدخل بريداً إلكترونياً صحيحاً، مثل name@example.com.',
    'account.err.phone': 'أدخل رقم هاتف كويتياً صحيحاً.',
    'account.err.password': 'اختر كلمة مرور أطول.',
    'account.err.orderNumber': 'أدخل رقم الطلب كما يظهر في تأكيد الطلب تماماً.',

    'account.notice.title': 'الحسابات غير متاحة بعد',
    'account.notice.signinBody':
      'لم يتم تسجيل دخولك، ولم يُرسَل أو يُحفَظ شيء مما كتبته. حسابات نَفْسَة غير متاحة بعد. يمكنك إتمام الشراء كضيف دون حاجة إلى حساب، ومتابعة طلبك من صفحة تتبّع الطلب.',
    'account.notice.createBody':
      'لم يُنشأ أي حساب، ولم يُرسَل أو يُحفَظ شيء مما كتبته. حسابات نَفْسَة غير متاحة بعد. يمكنك إتمام الشراء كضيف دون حاجة إلى حساب، ومتابعة طلبك من صفحة تتبّع الطلب.',
    'account.notice.track': 'تتبّع طلباً',
    'account.notice.back': 'العودة إلى النموذج',

    'account.guest.title': 'الشراء كضيف',
    'account.guest.body':
      'لا تحتاج إلى حساب لتطلب. أتمم الشراء كضيف ببريدك الإلكتروني ورقم هاتفك، وستجد رقم طلبك في تأكيد الطلب.',
    'account.guest.shop': 'تسوّق جميع العطور',

    // ---- /track-order ----
    'account.track.eyebrow': 'خدمة العملاء',
    'account.track.title': 'تتبّع طلبك',
    'account.track.lede': 'أدخل رقم طلبك أو البريد الإلكتروني أو رقم الهاتف الذي استخدمته عند إتمام الشراء.',
    'account.track.why': 'نعرض حالة الطلب ومحتوياته فقط، ولا نعرض العنوان أو بيانات الدفع أبداً.',
    'account.track.formTitle': 'ابحث عن طلبك',
    'account.track.orderNumber': 'رقم الطلب',
    'account.track.orderNumberHelp': 'تجده في تأكيد الطلب، مثل {example}.',
    'account.track.method': 'ابحث عنه بـ',
    'account.track.byEmail': 'البريد الإلكتروني',
    'account.track.byPhone': 'رقم الهاتف',
    'account.track.email': 'البريد الإلكتروني المستخدم عند الشراء',
    'account.track.phone': 'رقم الهاتف المستخدم عند الشراء',
    'account.track.byOrder': 'رقم الطلب',
    'account.track.try': 'للتجربة، ابحث عن طلب تجريبي: {order} أو {email} أو {phone}.',
    'account.track.found': 'عُثر على {count} طلب',
    'account.track.foundMany': 'عُثر على {count} طلبات',
    'account.track.notFound.title': 'لم نعثر على طلب',
    'account.track.notFound.body': 'تحقّق من البيانات وحاول مجدداً، أو راسلنا: نردّ على كل رسالة.',
    'account.track.sample': 'طلب تجريبي',
    'account.track.placed': 'تاريخ الطلب {date}',
    'account.track.deliverTo': 'التوصيل إلى {area}',
    'account.track.total': 'المجموع',
    'account.track.qty': 'الكمية {qty}',
    'account.track.status.placed': 'تم الطلب',
    'account.track.status.processing': 'قيد التجهيز',
    'account.track.status.shipped': 'في الطريق إليك',
    'account.track.status.delivered': 'تم التسليم',
    'account.track.submit': 'تتبّع الطلب',
    'account.track.checking': 'جارٍ التحقق…',

    'account.track.notice.title': 'التتبّع الإلكتروني غير متاح بعد',
    'account.track.notice.body':
      'البحث عن الطلبات غير متاح على الموقع بعد، لذا لا يمكن عرض أي تفاصيل لطلبك هنا. يستطيع البوتيك إخبارك بمكان طلبك: راسلنا برقم طلبك، أو اتصل بنا أو تواصل معنا عبر واتساب.',
    'account.track.notice.error': 'حدث خطأ ما، ولا يمكن عرض أي تفاصيل للطلب. حاول مرة أخرى بعد قليل.',
    'account.track.notice.contact': 'استفسر عن طلب',
    'account.track.notice.again': 'ابحث عن طلب آخر',

    'account.track.help.title': 'أضعت رقم طلبك؟',
    'account.track.help.body':
      'أو طلبت هدية لشخص آخر؟ راسل البوتيك بالاسم ورقم الهاتف المسجّلين في الطلب، وسنجده معك.',
  },
}
