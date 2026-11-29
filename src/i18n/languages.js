/**
 * The languages the language selector offers, in the order it lists them.
 * `code` must have a dictionary (src/i18n/strings.js and src/i18n/dict/*);
 * `label` is the language's own name, `short` the mark the header shows.
 * To offer another language: add its dictionaries, then a row here.
 */
export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'عربي', dir: 'rtl' },
]
