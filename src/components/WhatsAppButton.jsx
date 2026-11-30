import WhatsAppIcon from './ui/WhatsAppIcon'
import { whatsappHref } from '../data/contact'
import { useLocale } from '../i18n/locale-context'

/**
 * The floating WhatsApp button, on every page, at the reading end of the
 * screen's foot (bottom-right in English, bottom-left in Arabic), clear of a
 * phone's home bar. It sits under the overlays (the menu, the bag, a product,
 * the checkout), which carry their own ways to ask.
 */
export default function WhatsAppButton() {
  const { t } = useLocale()
  return (
    <a
      href={whatsappHref(t('trust.whatsapp.general'))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('trust.whatsapp.label')}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] end-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-ink-950 text-snow-50 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)] transition-transform duration-300 ease-house hover:scale-105 sm:bottom-6 sm:end-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
