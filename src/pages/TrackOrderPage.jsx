import { useEffect, useRef, useState } from 'react'
import { Info, LockKeyhole, MessageCircle, Phone } from 'lucide-react'
import { HelpPanel, PageFrame, PageHead } from '../components/DocumentPage'
import { ChoiceGroup, Field, MobileField, TextInput } from '../components/checkout/fields'
import { fieldId } from '../components/checkout/checkout-logic'
import { PHONE } from '../components/footer/links'
import { useLocale } from '../i18n/locale-context'
import { ORDER_EXAMPLE, lookupOrder, lookupQuery, mobileRuleVars, validateLookup } from '../lib/orders'
import { Link } from '../router/RouterProvider'
import { CONTACT } from '../router/router-context'

// ContactPage opens its form on the "An order I placed" subject from this.
const CONTACT_ORDER = `${CONTACT}?subject=order`
const TEL = `tel:${PHONE.replace(/\s/g, '')}`
const WHATSAPP = `https://wa.me/${PHONE.replace(/[^\d]/g, '')}`

// Isolated, so the Latin reference keeps its shape inside an Arabic sentence.
const EXAMPLE = `\u2066${ORDER_EXAMPLE}\u2069`

const EMPTY = { orderNumber: '', method: 'email', email: '', phone: '' }
const FIELD_ORDER = ['orderNumber', 'email', 'phone']

// What the page shows for each answer lookupOrder can give today. Nothing
// here ever shows order data: 'found' and 'not-found' need their own views
// once an order service is connected (see src/lib/orders.js).
const OUTCOME = { unavailable: 'unavailable' }

/** The honest answer: lookup is not connected, and how to reach someone who can help. */
function Outcome({ outcome, onAgain }) {
  const { t } = useLocale()
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div role="status" className="panel mt-8 px-6 py-9 sm:px-10">
      <span className="grid h-12 w-12 place-items-center rounded-full border border-snow-400/60">
        <Info aria-hidden="true" className="h-5 w-5 text-ink-950" strokeWidth={1.25} />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="t-h3 mt-6 text-ink-950 outline-none">
        {t('account.track.notice.title')}
      </h3>
      <p className="t-copy mt-3 max-w-[48ch] text-snow-600">
        {t(outcome === 'error' ? 'account.track.notice.error' : 'account.track.notice.body')}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to={CONTACT_ORDER} className="btn-ink">
          {t('account.track.notice.contact')}
        </Link>
        <a href={WHATSAPP} className="btn-outline">
          <MessageCircle aria-hidden="true" className="h-4 w-4" strokeWidth={1.25} />
          {t('whatsappLabel')}
        </a>
        <a href={TEL} className="btn-outline">
          <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.25} />
          {t('phoneLabel')}
        </a>
      </div>
      <button
        type="button"
        onClick={onAgain}
        className="t-eyebrow mt-8 border-b border-snow-400/70 pb-1.5 text-ink-950 transition-colors duration-400 ease-house hover:border-ink-950"
      >
        {t('account.track.notice.again')}
      </button>
    </div>
  )
}

/**
 * Track your order, at /track-order. The order number alone is never enough:
 * the email or the mobile used at checkout has to come with it, so no one can
 * read another customer's order. Every lookup goes through lookupOrder() in
 * src/lib/orders.js, which has no order service behind it yet; the page says
 * so and points to the boutique.
 */
export default function TrackOrderPage() {
  const { lang, t } = useLocale()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState(null)

  const change = (patch) => {
    setForm((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key]
      return next
    })
  }

  // One contact detail at a time: switching drops the other one, and its error.
  const chooseMethod = (method) => {
    setForm((current) => ({ ...current, method, email: '', phone: '' }))
    setErrors(({ orderNumber }) => (orderNumber ? { orderNumber } : {}))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (pending) return
    const next = validateLookup(form)
    setErrors(next)
    const first = FIELD_ORDER.find((key) => next[key])
    if (first) {
      document.getElementById(fieldId(`track-${first}`))?.focus()
      return
    }
    setPending(true)
    try {
      const result = await lookupOrder(lookupQuery(form))
      setOutcome(OUTCOME[result?.status] ?? 'unavailable')
    } catch {
      setOutcome('error')
    } finally {
      setPending(false)
    }
  }

  const again = () => {
    setForm(EMPTY)
    setErrors({})
    setOutcome(null)
  }

  return (
    <main id="main">
      <PageFrame>
        <PageHead eyebrow={t('account.track.eyebrow')} title={t('account.track.title')} lede={t('account.track.lede')} />

        <div className="mt-12 grid gap-14 sm:mt-16 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
          <section aria-labelledby="track-form-title" className="min-w-0 lg:col-span-7 xl:col-span-6">
            <h2 id="track-form-title" className="t-h3 text-ink-950">
              {t('account.track.formTitle')}
            </h2>
            <p className="t-small mt-3 flex max-w-[52ch] items-start gap-2.5 text-snow-600">
              <LockKeyhole aria-hidden="true" strokeWidth={1.25} className="mt-[3px] h-4 w-4 shrink-0 text-ink-950" />
              <span>{t('account.track.why')}</span>
            </p>

            {outcome ? (
              <Outcome outcome={outcome} onAgain={again} />
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-busy={pending || undefined} className="mt-8 grid gap-y-6">
                <Field
                  name="track-orderNumber"
                  label={t('account.track.orderNumber')}
                  help={t('account.track.orderNumberHelp', { example: EXAMPLE })}
                  error={errors.orderNumber}
                >
                  {(aria, invalid) => (
                    <TextInput
                      {...aria}
                      invalid={invalid}
                      dir="ltr"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={form.orderNumber}
                      onChange={(event) => change({ orderNumber: event.target.value })}
                      className="uppercase tracking-[0.04em] rtl:text-right"
                    />
                  )}
                </Field>

                <ChoiceGroup
                  name="track-method"
                  variant="segmented"
                  legend={t('account.track.method')}
                  value={form.method}
                  onChange={chooseMethod}
                  options={[
                    { value: 'email', label: t('account.track.byEmail') },
                    { value: 'phone', label: t('account.track.byPhone') },
                  ]}
                />

                {form.method === 'phone' ? (
                  <MobileField
                    name="track-phone"
                    label={t('account.track.phone')}
                    help={t('account.field.phoneHelp', mobileRuleVars(lang))}
                    error={errors.phone}
                    value={form.phone}
                    onChange={(phone) => change({ phone })}
                  />
                ) : (
                  <Field name="track-email" label={t('account.track.email')} error={errors.email}>
                    {(aria, invalid) => (
                      <TextInput
                        {...aria}
                        invalid={invalid}
                        type="email"
                        dir="ltr"
                        inputMode="email"
                        autoComplete="email"
                        spellCheck={false}
                        value={form.email}
                        onChange={(event) => change({ email: event.target.value })}
                        className="rtl:text-right"
                      />
                    )}
                  </Field>
                )}

                <button type="submit" disabled={pending} className="btn-ink mt-1 justify-self-start">
                  {t(pending ? 'account.track.checking' : 'account.track.submit')}
                </button>
              </form>
            )}
          </section>

          <HelpPanel
            title={t('account.track.help.title')}
            body={t('account.track.help.body')}
            className="min-w-0 lg:col-span-5 lg:self-start xl:col-span-5 xl:col-start-8"
          >
            <Link to={CONTACT_ORDER} className="btn-ink">
              {t('contact')}
            </Link>
          </HelpPanel>
        </div>
      </PageFrame>
    </main>
  )
}
