import { useEffect, useRef, useState } from 'react'
import { Info } from 'lucide-react'
import { HelpPanel, PageFrame, PageHead } from '../components/DocumentPage'
import { Field, TextInput } from '../components/checkout/fields'
import { fieldId } from '../components/checkout/checkout-logic'
import { useLocale } from '../i18n/locale-context'
import { isValidKuwaitMobile } from '../lib/address'
import { formatNumber } from '../lib/format'
import { isValidEmail, mobileRuleVars } from '../lib/orders'
import { shopHref } from '../lib/shop-url'
import { Link } from '../router/RouterProvider'
import { TRACK_ORDER } from '../router/router-context'

/** The shortest password the create form accepts. */
const PASSWORD_MIN = 8

const blank = (value) => String(value ?? '').trim() === ''

/*
 * The two forms. Each validates for real, so the failure states are the ones
 * a shopper would meet, but there is no account service behind them: a valid
 * submit only ever shows the notice that accounts are not open yet. `fields`
 * is the order on screen, which is also the order errors are focused in.
 */
const FORMS = {
  signin: {
    title: 'account.signin.title',
    lede: 'account.signin.lede',
    submit: 'account.signin.submit',
    notice: 'account.notice.signinBody',
    fields: ['email', 'password'],
    validate(form) {
      const errors = {}
      if (blank(form.email)) errors.email = 'account.err.required'
      else if (!isValidEmail(form.email)) errors.email = 'account.err.email'
      if (form.password === '') errors.password = 'account.err.required'
      return errors
    },
  },
  create: {
    title: 'account.create.title',
    lede: 'account.create.lede',
    submit: 'account.create.submit',
    notice: 'account.notice.createBody',
    fields: ['name', 'email', 'phone', 'password'],
    validate(form) {
      const errors = {}
      if (blank(form.name)) errors.name = 'account.err.required'
      if (blank(form.email)) errors.email = 'account.err.required'
      else if (!isValidEmail(form.email)) errors.email = 'account.err.email'
      // Optional, but a number given has to be one we could use.
      if (!blank(form.phone) && !isValidKuwaitMobile(form.phone)) errors.phone = 'account.err.phone'
      if (form.password === '') errors.password = 'account.err.required'
      else if (form.password.length < PASSWORD_MIN) errors.password = 'account.err.password'
      return errors
    },
  },
}

const emptyFor = (kind) => Object.fromEntries(FORMS[kind].fields.map((key) => [key, '']))

// Typed left to right in both languages, aligned with the Arabic labels.
const LTR = { dir: 'ltr', className: 'rtl:text-right' }

/** The honest answer to a valid submit: nothing was created, signed in, sent or kept. */
function NotOpenNotice({ body, onBack }) {
  const { t } = useLocale()
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div role="status" className="panel mt-8 px-6 py-9 sm:px-10">
      <span className="grid h-12 w-12 place-items-center rounded-full border border-snow-400/60">
        <Info aria-hidden="true" className="h-5 w-5 text-ink-950" strokeWidth={1.25} />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="t-h3 mt-6 text-ink-950 outline-none">
        {t('account.notice.title')}
      </h3>
      <p className="t-copy mt-3 max-w-[48ch] text-snow-600">{t(body)}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
        <Link to={TRACK_ORDER} className="btn-ink">
          {t('account.notice.track')}
        </Link>
        <button
          type="button"
          onClick={onBack}
          className="t-eyebrow border-b border-snow-400/70 pb-1.5 text-ink-950 transition-colors duration-400 ease-house hover:border-ink-950"
        >
          {t('account.notice.back')}
        </button>
      </div>
    </div>
  )
}

/** One panel: its heading, a short line, and the form or, once sent, the notice. */
function AccountForm({ kind }) {
  const { lang, t } = useLocale()
  const spec = FORMS[kind]
  const [form, setForm] = useState(() => emptyFor(kind))
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const headingId = `account-${kind}-title`
  // Field ids are checkout-<name>: prefixed, so the two forms never share one.
  const name = (key) => `${kind}-${key}`

  const update = (key) => (event) => {
    const { value } = event.target
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = spec.validate(form)
    setErrors(next)
    const first = spec.fields.find((key) => next[key])
    if (first) {
      document.getElementById(fieldId(name(first)))?.focus()
      return
    }
    // Nothing is sent and nothing is kept, the password least of all.
    setForm(emptyFor(kind))
    setSent(true)
  }

  const input = (key, props, fieldProps = {}) => (
    <Field name={name(key)} label={t(`account.field.${key}`)} error={errors[key]} {...fieldProps}>
      {(aria, invalid) => <TextInput {...aria} {...props} invalid={invalid} value={form[key]} onChange={update(key)} />}
    </Field>
  )

  return (
    // id: the header's profile panel links to /account#signin and /account#create.
    <section id={kind} aria-labelledby={headingId} className="min-w-0 scroll-mt-28 border-t border-snow-400/45 pt-8 sm:pt-10">
      <h2 id={headingId} className="t-h3 text-ink-950">
        {t(spec.title)}
      </h2>
      <p className="t-copy mt-3 max-w-[44ch] text-snow-600">{t(spec.lede)}</p>

      {sent ? (
        <NotOpenNotice
          body={spec.notice}
          onBack={() => {
            setSent(false)
            setErrors({})
          }}
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-y-6">
          {kind === 'create' && input('name', { autoComplete: 'name' })}
          {input('email', {
            ...LTR,
            type: 'email',
            inputMode: 'email',
            autoComplete: kind === 'signin' ? 'username' : 'email',
            spellCheck: false,
          })}
          {kind === 'create' &&
            input(
              'phone',
              { ...LTR, type: 'tel', inputMode: 'tel', autoComplete: 'tel' },
              { optional: true, help: t('account.field.phoneHelp', mobileRuleVars(lang)) },
            )}
          {input(
            'password',
            { ...LTR, type: 'password', autoComplete: kind === 'signin' ? 'current-password' : 'new-password' },
            kind === 'create' ? { help: t('account.field.newPasswordHelp', { min: formatNumber(PASSWORD_MIN, lang) }) } : {},
          )}
          <button type="submit" className="btn-ink mt-1 justify-self-start">
            {t(spec.submit)}
          </button>
        </form>
      )}
    </section>
  )
}

/**
 * My account, at /account: sign in and create an account, side by side from
 * lg, and the way to order without either. There is no account service yet,
 * so neither form ever claims to have signed anyone in or opened an account.
 */
export default function AccountPage() {
  const { t } = useLocale()

  return (
    <main id="main">
      <PageFrame>
        <PageHead eyebrow={t('account.eyebrow')} title={t('account.title')} lede={t('account.lede')} />

        <div className="mt-12 grid gap-14 sm:mt-16 lg:mt-20 lg:grid-cols-2 lg:gap-x-16">
          <AccountForm kind="signin" />
          <AccountForm kind="create" />
        </div>

        <HelpPanel title={t('account.guest.title')} body={t('account.guest.body')} className="mt-16 sm:mt-20">
          <Link to={shopHref()} className="btn-ink">
            {t('account.guest.shop')}
          </Link>
          <Link to={TRACK_ORDER} className="btn-outline">
            {t('account.notice.track')}
          </Link>
        </HelpPanel>
      </PageFrame>
    </main>
  )
}
