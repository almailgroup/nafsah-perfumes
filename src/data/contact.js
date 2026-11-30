/*
 * The house's WhatsApp line: the floating button on every page, the product
 * page, the footer and the contact page all open a chat here, with a message
 * already written (trust.whatsapp.* in src/i18n/dict/trust.js).
 */
export const WHATSAPP_NUMBER = '96550808606'
export const WHATSAPP_DISPLAY = '+965 5080 8606'

/** A wa.me link to the house's WhatsApp, with `text` written into the chat. */
export const whatsappHref = (text = '') =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
