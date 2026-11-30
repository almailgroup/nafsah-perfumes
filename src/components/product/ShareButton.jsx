import { useId, useState } from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import { useDisclosure } from '../header/disclosure'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { productPath } from '../../router/routes'

const ORIGIN = 'https://www.nafsah.com'

/** The address a fragrance is shared by: its own page. */
const shareUrl = (product) => `${ORIGIN}${productPath(product.id)}/`

const canShareNatively = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'

const ITEM =
  'flex h-11 w-full items-center gap-3 px-4 text-start font-sans text-[14px] text-ink-950 transition-colors duration-300 hover:bg-snow-100 rtl:font-sans-ar'

/**
 * Share a fragrance: the phone's own share sheet where there is one;
 * elsewhere a small menu to copy the link or send it on WhatsApp.
 */
export default function ShareButton({ product, className }) {
  const { t, tr } = useLocale()
  const panelId = useId()
  const { open, toggle, close, rootRef, buttonRef, rootProps } = useDisclosure()
  const [copied, setCopied] = useState(false)
  const name = tr(product.name)
  const url = shareUrl(product)
  const text = t('product.share.text', { name })

  const onClick = async () => {
    if (canShareNatively()) {
      try {
        await navigator.share({ title: name, text, url })
        return
      } catch (error) {
        // Dismissed by the shopper: nothing to do. Otherwise offer the menu.
        if (error?.name === 'AbortError') return
      }
    }
    setCopied(false)
    toggle()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt(t('product.share.copy'), url)
    }
  }

  return (
    <div ref={rootRef} onBlur={rootProps.onBlur} className={classNames('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex h-11 items-center gap-2 border border-snow-300 px-4 font-sans text-[12px] font-medium uppercase tracking-[0.1em] text-ink-950 transition-colors duration-300 hover:border-ink-950 rtl:font-sans-ar rtl:text-[13px] rtl:normal-case rtl:tracking-normal"
      >
        <Share2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
        {t('product.share.label')}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute start-0 top-full z-20 mt-2 w-60 border border-snow-200 bg-snow-50 py-1.5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]"
      >
        <button type="button" onClick={copy} className={ITEM}>
          {copied ? <Check aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} /> : <Link2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />}
          {t(copied ? 'product.share.copied' : 'product.share.copy')}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          className={ITEM}
        >
          <WhatsAppIcon className="h-4 w-4" />
          {t('product.share.whatsapp')}
        </a>
        <p role="status" className="sr-only">
          {copied ? t('product.share.copied') : ''}
        </p>
      </div>
    </div>
  )
}
