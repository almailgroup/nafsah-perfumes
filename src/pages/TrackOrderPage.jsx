import { useEffect, useRef, useState } from 'react'
import { Check, Info, LockKeyhole, MessageCircle, Phone } from 'lucide-react'
import { HelpPanel, PageFrame, PageHead } from '../components/DocumentPage'
import { ChoiceGroup, Field, MobileField, TextInput } from '../components/checkout/fields'
import { fieldId } from '../components/checkout/checkout-logic'
import { PHONE } from '../components/footer/links'
import { useLocale } from '../i18n/locale-context'
import { SAMPLE_ORDERS } from '../data/sample-orders'
import { classNames, formatMl, formatNumber, formatPrice } from '../lib/format'
import { ORDER_EXAMPLE, lookupOrder, lookupQuery, mobileRuleVars, validateLookup } from '../lib/orders'
import { Link } from '../router/RouterProvider'
import { CONTACT } from '../router/router-context'

// ContactPage opens its form on the "An order I placed" subject from this.
const CONTACT_ORDER = `${CONTACT}?subject=order`
const TEL = `tel:${PHONE.replace(/\s/g, '')}`
const WHATSAPP = `https://wa.me/${PHONE.replace(/[^\d]/g, '')}`

// Isolated, so the Latin reference keeps its shape inside an Arabic sentence.
const EXAMPLE = `\u2066${ORDER_EXAMPLE}\u2069`

const EMPTY = { method: 'order', value: '' }

const STEPS = ['placed', 'processing', 'shipped', 'delivered']

/** Nothing found (or the lookup failed): say so, and how to reach someone who can help. */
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
        {t(outcome === 'not-found' ? 'account.track.notFound.title' : 'account.track.notice.title')}
      </h3>
      <p className="t-copy mt-3 max-w-[48ch] text-snow-600">
        {t(
          outcome === 'error'
            ? 'account.track.notice.error'
            : outcome === 'not-found'
              ? 'account.track.notFound.body'
              : 'account.track.notice.body',
        )}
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

/** The orders found: number, date, a four-step status, the items and the total. */
function Results({ orders, onAgain }) {
  const { lang, t, tr } = useLocale()
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])
  const date = (iso) =>
    new Intl.DateTimeFormat(lang === 'ar' ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(`${iso}T12:00:00`),
    )

  return (
    <div className="mt-8">
      <p ref={headingRef} tabIndex={-1} role="status" className="t-eyebrow text-snow-600 outline-none">
        {t(orders.length === 1 ? 'account.track.found' : 'account.track.foundMany', { count: formatNumber(orders.length, lang) })}
      </p>
      <ul className="mt-4 grid gap-5">
        {orders.map((order) => {
          const reached = STEPS.indexOf(order.status)
          return (
            <li key={order.number} className="border border-snow-300 bg-snow-50">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-snow-200 px-5 py-4 sm:px-6">
                <h3 className="t-h3 text-ink-950" dir="ltr">
                  {order.number}
                </h3>
                {order.sample && (
                  <span className="t-eyebrow border border-snow-400 px-2 py-1 text-[10px] text-snow-600 rtl:text-[12px]">
                    {t('account.track.sample')}
                  </span>
                )}
                <p className="t-small w-full text-snow-600">
                  {t('account.track.placed', { date: date(order.placed) })}
                  {t('product.sep')}
                  {t('account.track.deliverTo', { area: tr(order.area) })}
                </p>
              </div>

              <ol className="grid grid-cols-4 gap-2 px-5 pt-5 sm:px-6" aria-label={t('account.track.status.' + order.status)}>
                {STEPS.map((step, index) => (
                  <li key={step} aria-current={index === reached ? 'step' : undefined} className="min-w-0">
                    <span className={classNames('block h-1', index <= reached ? 'bg-ink-950' : 'bg-snow-200')} />
                    <span
                      className={classNames(
                        't-small mt-2 block leading-snug',
                        index === reached ? 'font-medium text-ink-950' : index < reached ? 'text-ink-950' : 'text-snow-600',
                      )}
                    >
                      {index <= reached && <Check aria-hidden="true" className="me-1 inline h-3 w-3 align-[-1px]" strokeWidth={2} />}
                      {t(`account.track.status.${step}`)}
                    </span>
                  </li>
                ))}
              </ol>

              <ul className="mt-5 divide-y divide-snow-200 border-t border-snow-200 px-5 sm:px-6">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="min-w-0">
                      <span className="block text-ink-950">{tr(item.product.name)}</span>
                      <span className="t-small text-snow-600">
                        {formatMl(item.format.ml, lang)}
                        {t('product.sep')}
                        {t('account.track.qty', { qty: formatNumber(item.qty, lang) })}
                      </span>
                    </span>
                    <span className="t-figure shrink-0 text-ink-950">{formatPrice(item.subtotalFils, lang)}</span>
                  </li>
                ))}
              </ul>
              <p className="flex items-baseline justify-between gap-4 border-t border-snow-300 px-5 py-4 sm:px-6">
                <span className="t-eyebrow text-snow-600">{t('account.track.total')}</span>
                <span className="t-figure text-[17px] text-ink-950">{formatPrice(order.totalFils, lang)}</span>
              </p>
            </li>
          )
        })}
      </ul>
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
 * Track your order, at /track-order: by the order number, or the email, or
 * the mobile used at checkout — one is enough. Every lookup goes through
 * lookupOrder() in src/lib/orders.js, which today searches the sample orders
 * (marked as such); it shows the status and the contents, never an address
 * or payment details.
 */
export default function TrackOrderPage() {
  const { lang, t } = useLocale()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const [orders, setOrders] = useState([])

  const chooseMethod = (method) => {
    setForm({ method, value: '' })
    setErrors({})
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (pending) return
    const next = validateLookup(form)
    setErrors(next)
    if (next.value) {
      document.getElementById(fieldId('track-value'))?.focus()
      return
    }
    setPending(true)
    try {
      const result = await lookupOrder(lookupQuery(form))
      setOrders(result?.orders ?? [])
      setOutcome(result?.status === 'found' ? 'found' : result?.status === 'not-found' ? 'not-found' : 'unavailable')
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
    setOrders([])
  }

  const [sample] = SAMPLE_ORDERS
  const fieldLabel = {
    order: t('account.track.orderNumber'),
    email: t('account.track.email'),
    phone: t('account.track.phone'),
  }[form.method]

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

            {outcome === 'found' ? (
              <Results orders={orders} onAgain={again} />
            ) : outcome ? (
              <Outcome outcome={outcome} onAgain={again} />
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-busy={pending || undefined} className="mt-8 grid gap-y-6">
                <ChoiceGroup
                  name="track-method"
                  variant="segmented"
                  legend={t('account.track.method')}
                  value={form.method}
                  onChange={chooseMethod}
                  options={[
                    { value: 'order', label: t('account.track.byOrder') },
                    { value: 'email', label: t('account.track.byEmail') },
                    { value: 'phone', label: t('account.track.byPhone') },
                  ]}
                />

                {form.method === 'phone' ? (
                  <MobileField
                    name="track-value"
                    label={fieldLabel}
                    help={t('account.field.phoneHelp', mobileRuleVars(lang))}
                    error={errors.value}
                    value={form.value}
                    onChange={(value) => {
                      setForm((current) => ({ ...current, value }))
                      setErrors({})
                    }}
                  />
                ) : (
                  <Field
                    name="track-value"
                    label={fieldLabel}
                    help={form.method === 'order' ? t('account.track.orderNumberHelp', { example: EXAMPLE }) : undefined}
                    error={errors.value}
                  >
                    {(aria, invalid) => (
                      <TextInput
                        {...aria}
                        invalid={invalid}
                        type={form.method === 'email' ? 'email' : 'text'}
                        dir="ltr"
                        inputMode={form.method === 'email' ? 'email' : undefined}
                        autoComplete={form.method === 'email' ? 'email' : 'off'}
                        autoCapitalize={form.method === 'order' ? 'characters' : undefined}
                        spellCheck={false}
                        value={form.value}
                        onChange={(event) => {
                          setForm((current) => ({ ...current, value: event.target.value }))
                          setErrors({})
                        }}
                        className={classNames('rtl:text-right', form.method === 'order' && 'uppercase tracking-[0.04em]')}
                      />
                    )}
                  </Field>
                )}

                <button type="submit" disabled={pending} className="btn-ink mt-1 justify-self-start">
                  {t(pending ? 'account.track.checking' : 'account.track.submit')}
                </button>

                <p className="t-small max-w-[52ch] text-snow-600">
                  {t('account.track.try', {
                    order: `\u2066${sample.number}\u2069`,
                    email: `\u2066${sample.email}\u2069`,
                    phone: `\u2066${sample.phone}\u2069`,
                  })}
                </p>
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
