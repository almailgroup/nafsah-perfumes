import SETTINGS from '../content/settings.json'

/*
 * How to reach the house: email, telephone and WhatsApp, read by the footer,
 * the contact page, order tracking and the search engines' data
 * (src/seo/seo.js). The WhatsApp line: the floating button on every page, the product
 * page, the footer and the contact page all open a chat here, with a message
 * already written (trust.whatsapp.* in src/i18n/dict/trust.js).
 */
export const EMAIL = 'info@nafsah.com'
export const PHONE = '+965 1808606'
/** The telephone as a tel: link dials it: digits and the leading +. */
export const PHONE_HREF = `tel:${PHONE.replace(/[^\d+]/g, '')}`

export const WHATSAPP_NUMBER = '96550808606'
export const WHATSAPP_DISPLAY = '+965 5080 8606'

/** A wa.me link to the house's WhatsApp, with `text` written into the chat. */
export const whatsappHref = (text = '') =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/**
 * Where "Notify me" sends a shopper's email when a sold-out size is back:
 * a form service's address (e.g. Formspree, set in the admin → Shop
 * settings). Empty: the request is written as an email to the house instead.
 */
export const NOTIFY_FORM_URL = /^https:\/\/[^\s]+$/.test(String(SETTINGS.notifyFormUrl ?? '').trim())
  ? String(SETTINGS.notifyFormUrl).trim()
  : ''
