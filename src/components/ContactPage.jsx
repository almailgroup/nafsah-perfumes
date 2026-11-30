import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, CircleAlert, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useLocale } from '../i18n/locale-context'
import { classNames } from '../lib/format'
import { useRouter } from '../router/router-context'
import { PageFrame, PageHead } from './DocumentPage'
import { Eyebrow } from './ui/Ornament'
import WhatsAppIcon from './ui/WhatsAppIcon'
import { WHATSAPP_DISPLAY, whatsappHref } from '../data/contact'

const EMAIL = 'atelier@nafsah.example'
const PHONE = '+965 2200 0000'

const CHANNELS = [
  { key: 'emailLabel', icon: Mail, value: EMAIL, href: `mailto:${EMAIL}`, ltr: false },
  { key: 'phoneLabel', icon: Phone, value: PHONE, href: `tel:${PHONE.replace(/\s/g, '')}`, ltr: true },
  { key: 'whatsappLabel', icon: WhatsAppIcon, value: WHATSAPP_DISPLAY, href: null, ltr: true },
]

const PLACES = [
  { key: 'boutiqueTitle', hours: 'boutiqueHours', address: 'finder.site.boutiqueAddress' },
  { key: 'atelierTitle', hours: 'atelierHours', address: 'finder.site.atelierAddress' },
]

// ?subject=order (the footer's "Track an Order") opens the form on that subject.
const SUBJECTS = [
  { id: 'general', label: 'subjectGeneral' },
  { id: 'order', label: 'subjectOrder' },
  { id: 'consultation', label: 'subjectConsultation' },
  { id: 'international', label: 'finder.contact.subjectInternational' },
  { id: 'wholesale', label: 'subjectWholesale' },
]
const EMPTY = { name: '', email: '', subject: 'general', message: '' }
const REQUIRED = ['name', 'email', 'message']

function subjectFrom(search) {
  const wanted = new URLSearchParams(search).get('subject')
  return SUBJECTS.some((subject) => subject.id === wanted) ? wanted : EMPTY.subject
}

/**
 * The contact page, at /contact rather than at an anchor in the footer.
 *
 * Nothing here posts anywhere — this is a demonstration storefront — but the
 * form validates for real, so the failure states are the ones a shopper would
 * actually meet.
 */
export default function ContactPage() {
  const { t } = useLocale()
  const { search } = useRouter()
  const uid = useId()
  const [form, setForm] = useState(() => ({ ...EMPTY, subject: subjectFrom(search) }))
  const [errors, setErrors] = useState({})
  const [sentTo, setSentTo] = useState(null)
  const fields = useRef({})
  const fieldId = (key) => `${uid}-${key}`
  const errorId = (key) => `${uid}-${key}-error`

  // A link to /contact?subject=… followed from this page changes only the
  // query: take the new subject and keep whatever is already typed.
  useEffect(() => {
    if (!new URLSearchParams(search).has('subject')) return
    setForm((current) => ({ ...current, subject: subjectFrom(search) }))
  }, [search])

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = {}
    // Message keys, not messages, so a language switch re-translates them.
    if (!form.name.trim()) next.name = 'required'
    if (!form.email.trim()) next.email = 'required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'invalidEmail'
    if (!form.message.trim()) next.message = 'required'
    setErrors(next)
    const first = REQUIRED.find((key) => next[key])
    if (first) {
      fields.current[first]?.focus()
      return
    }
    setSentTo(form.email)
    setForm({ ...EMPTY, subject: form.subject })
  }

  // Each required field: wired to its error, which is announced when it appears.
  const control = (key) => ({
    id: fieldId(key),
    ref: (node) => {
      fields.current[key] = node
    },
    value: form[key],
    onChange: update(key),
    'aria-required': true,
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? errorId(key) : undefined,
  })

  const label = (key) => <span className="t-eyebrow block text-snow-600">{t(key)}</span>

  const error = (key) =>
    errors[key] ? (
      <p id={errorId(key)} role="alert" className="t-small mt-2 flex items-start gap-2 text-ink-950">
        <CircleAlert aria-hidden="true" strokeWidth={1.5} className="mt-[3px] h-3.5 w-3.5 shrink-0" />
        <span>{t(errors[key])}</span>
      </p>
    ) : null

  return (
    <main id="main">
      <PageFrame>
        <PageHead eyebrow={t('contactEyebrow')} title={t('contactHeading')} lede={t('contactLede')} />

        <div className="mt-12 grid gap-14 sm:mt-16 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
          {/* ---- the form ---- */}
          <div className="min-w-0 lg:col-span-7 xl:col-span-6">
            <h2 className="t-h3 text-ink-950">{t('contactFormTitle')}</h2>

            {sentTo ? (
              <div className="panel mt-8 border-t border-snow-400/45 px-6 py-9 sm:px-10">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-snow-400/60">
                  <Check aria-hidden="true" className="h-5 w-5 text-ink-950" strokeWidth={1.25} />
                </span>
                <p className="t-h3 mt-6 text-ink-950">{t('messageSent')}</p>
                <p className="t-copy mt-3 max-w-[44ch] text-snow-600">{t('messageSentBody', { email: sentTo })}</p>
                <button
                  type="button"
                  onClick={() => setSentTo(null)}
                  className="t-eyebrow mt-7 border-b border-snow-400/70 pb-1.5 text-ink-950 transition-colors duration-400 ease-house hover:border-ink-950"
                >
                  {t('sendAnother')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
                <label htmlFor={fieldId('name')} className="sm:col-span-1">
                  {label('fieldName')}
                  <input
                    {...control('name')}
                    autoComplete="name"
                    className={classNames('field mt-2', errors.name && 'border-ink-950')}
                  />
                  {error('name')}
                </label>

                <label htmlFor={fieldId('email')} className="sm:col-span-1">
                  {label('fieldEmail')}
                  <input
                    {...control('email')}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    className={classNames('field mt-2', errors.email && 'border-ink-950')}
                  />
                  {error('email')}
                </label>

                <label htmlFor={fieldId('subject')} className="relative sm:col-span-2">
                  {label('fieldSubject')}
                  <select
                    id={fieldId('subject')}
                    value={form.subject}
                    onChange={update('subject')}
                    className="field mt-2 cursor-pointer appearance-none pe-11"
                  >
                    {SUBJECTS.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {t(subject.label)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 end-4 h-4 w-4 text-snow-600"
                    strokeWidth={1.5}
                  />
                </label>

                <label htmlFor={fieldId('message')} className="sm:col-span-2">
                  {label('fieldMessage')}
                  <textarea
                    {...control('message')}
                    rows={6}
                    dir="auto"
                    className={classNames('field mt-2 resize-y', errors.message && 'border-ink-950')}
                  />
                  {error('message')}
                </label>

                <button type="submit" className="btn-ink mt-1 sm:col-span-2 sm:justify-self-start">
                  {t('sendMessage')}
                </button>
              </form>
            )}
          </div>

          {/* ---- direct channels and the two addresses ---- */}
          <aside className="panel min-w-0 px-6 py-9 sm:px-10 sm:py-11 lg:col-span-5 lg:self-start xl:col-span-5 xl:col-start-8">
            <h2 className="t-h3 text-ink-950">{t('contactDirect')}</h2>
            <p className="t-copy mt-4 max-w-[40ch] text-ink-950">{t('contactResponse')}</p>
            <p className="t-small mt-3 max-w-[44ch] text-snow-600">{t('finder.contact.international')}</p>

            <ul className="mt-8 border-t border-snow-400/45">
              {CHANNELS.map(({ key, icon: Icon, value, href, ltr }) => (
                <li key={key} className="border-b border-snow-200 last:border-b-0">
                  {/* On a phone the label sits over the value, so an address is
                      never broken mid-word; from sm they share the line. */}
                  <a
                    // WhatsApp opens a chat with a message already written, in its own tab.
                    {...(href
                      ? { href }
                      : { href: whatsappHref(t('trust.whatsapp.general')), target: '_blank', rel: 'noopener noreferrer' })}
                    className="group flex items-start gap-4 py-4 sm:items-center"
                  >
                    <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ink-950 sm:mt-0" strokeWidth={1.25} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                      <span className="t-eyebrow shrink-0 text-snow-600 sm:w-24">{t(key)}</span>
                      <span
                        className="t-copy min-w-0 self-start break-words text-ink-950 transition-colors duration-400 ease-house group-hover:text-snow-600 sm:self-auto"
                        dir={ltr ? 'ltr' : undefined}
                      >
                        {value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
              {PLACES.map((place) => (
                <div key={place.key} className="border-t border-snow-300/70 pt-6">
                  <Eyebrow as="h3">{t(place.key)}</Eyebrow>
                  <p className="t-copy mt-3 flex items-start gap-3 text-ink-950">
                    <MapPin aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-snow-600" strokeWidth={1.25} />
                    {t(place.address)}
                  </p>
                  <p className="t-small mt-2 flex items-start gap-3 text-snow-600">
                    <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.25} />
                    <span>
                      <span className="sr-only">{t('hoursLabel')}: </span>
                      {t(place.hours)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </PageFrame>
    </main>
  )
}
