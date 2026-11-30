import { useId, useState } from 'react'
import { BellRing } from 'lucide-react'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import { EMAIL, NOTIFY_FORM_URL, whatsappHref } from '../../data/contact'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * A sold-out size: "Notify me when it's back". The shopper leaves an email,
 * sent to the house through the form service set in the admin
 * (NOTIFY_FORM_URL), or, until one is set, written as an email from their
 * own mail app to the house; or asks on WhatsApp with the message ready.
 *
 * product  the fragrance; sizeLabel  the size on show ("50 ml")
 */
export default function NotifyMe({ product, sizeLabel, className }) {
  const { lang, t, tr } = useLocale()
  const uid = useId()
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [invalid, setInvalid] = useState(false)
  const name = tr(product.name)
  const request = t('product.notify.request', { name, size: sizeLabel })

  const submit = async (event) => {
    event.preventDefault()
    const address = email.trim()
    if (!EMAIL_RULE.test(address)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    if (!NOTIFY_FORM_URL) {
      const subject = encodeURIComponent(t('product.notify.subject', { name, size: sizeLabel }))
      const body = encodeURIComponent(`${request}\n${address}`)
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
      setState('sent')
      return
    }
    setState('sending')
    try {
      const response = await fetch(NOTIFY_FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: address, product: product.id, name: product.name.en, size: sizeLabel, lang, message: request }),
      })
      setState(response.ok ? 'sent' : 'error')
    } catch {
      setState('error')
    }
  }

  return (
    <section aria-labelledby={`${uid}-title`} className={classNames('border border-ink-950 p-5', className)}>
      <p id={`${uid}-title`} className="t-eyebrow flex items-center gap-2 text-ink-950">
        <BellRing aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
        {t('product.soldOut')}
      </p>
      {state === 'sent' ? (
        <p role="status" className="t-body mt-3 text-ink-950">
          {t(NOTIFY_FORM_URL ? 'product.notify.thanks' : 'product.notify.thanksMail', { name })}
        </p>
      ) : (
        <>
          <p className="t-body mt-2 text-snow-600">{t('product.notify.lede', { name, size: sizeLabel })}</p>
          <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor={`${uid}-email`} className="sr-only">
              {t('product.notify.email')}
            </label>
            <input
              id={`${uid}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setInvalid(false)
              }}
              placeholder={t('product.notify.email')}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid || state === 'error' ? `${uid}-error` : undefined}
              className="h-12 min-w-0 flex-1 border border-snow-400 bg-snow-50 px-3.5 font-sans text-[16px] text-ink-950 placeholder:text-snow-600 focus:border-ink-950 focus:outline-none rtl:text-right"
            />
            <button type="submit" disabled={state === 'sending'} className="btn-ink h-12 shrink-0 px-6 py-0">
              {t('product.notify.submit')}
            </button>
          </form>
          {(invalid || state === 'error') && (
            <p id={`${uid}-error`} role="alert" className="mt-2 font-sans text-[13px] text-ink-950 rtl:font-sans-ar">
              {t(invalid ? 'product.notify.invalid' : 'product.notify.failed')}
            </p>
          )}
        </>
      )}
      <a
        href={whatsappHref(request)}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-4 inline-flex items-center gap-2.5 font-sans text-[14px] text-ink-950 rtl:font-sans-ar"
      >
        <WhatsAppIcon className="h-[18px] w-[18px]" />
        <span className="underline decoration-snow-400 underline-offset-4 group-hover:decoration-ink-950">
          {t('product.notify.whatsapp')}
        </span>
      </a>
    </section>
  )
}
