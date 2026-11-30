import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleAlert } from 'lucide-react'
import { Eyebrow, Sep } from '../ui/Ornament'
import Wordmark from '../ui/Wordmark'
import { HOUSE_FOUNDED } from '../../data/policy'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatMl, formatNumber } from '../../lib/format'
import { Link } from '../../router/RouterProvider'
import { PRIVACY, TERMS } from '../../router/router-context'
import { COLUMNS, EMAIL, PAYMENTS, PHONE } from './links'
import SignOff from './SignOff'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import { WHATSAPP_DISPLAY, whatsappHref } from '../../data/contact'

/*
 * The footer (docs/redesign.md §6): black (ink-950), with a clean edge. The
 * private list, the house (wordmark, boutique, hours, email, telephone),
 * three columns of links, the small print, and the wordmark again, full
 * width at 12%, as the page's sign-off.
 *
 * Every link goes somewhere real: a /shop address, a page, a section of the
 * homepage (#house, #ritual) or the contact form with its subject chosen.
 */

// How long the button reads "Subscribed" before it offers to join again.
const SUBSCRIBED_MS = 3500

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

// From this width the three columns stand open side by side; below it each
// is an accordion. Matches Tailwind's md.
const WIDE_QUERY = '(min-width: 768px)'

function subscribeWide(onChange) {
  const list = typeof window !== 'undefined' ? window.matchMedia?.(WIDE_QUERY) : null
  list?.addEventListener?.('change', onChange)
  return () => list?.removeEventListener?.('change', onChange)
}
const readWide = () => (typeof window === 'undefined' ? true : (window.matchMedia?.(WIDE_QUERY).matches ?? true))
// Rendered without a window (tests, a future pre-render): every column open,
// no accordion controls — the links are there for whoever reads the markup.
const readWideOnServer = () => true

// Links on black: fog and white text, the owner's thick close rule (.nav-link) in
// currentColor on hover and focus. The rule offset is measured per script.
const LINK =
  'nav-link font-sans text-[15px] leading-[1.45] text-snow-200 transition-colors duration-300 hover:text-snow-50 focus-visible:text-snow-50 [--nav-rule-bottom:-5px] rtl:font-sans-ar rtl:text-[14.5px] rtl:[--nav-rule-bottom:-3px]'

// The email and phone, one above the other: real padding rather than .tap,
// so the two touch targets do not overlap. The rule drops by the padding.
const STACKED = 'py-2.5 [--nav-rule-bottom:7px] rtl:[--nav-rule-bottom:8px]'

const SMALL_LINK =
  'nav-link t-small text-snow-300 transition-colors duration-300 hover:text-snow-50 focus-visible:text-snow-50 [--nav-rule-bottom:-3px] rtl:[--nav-rule-bottom:-2px]'

// The address and the number are Latin in either language: set in Open Sans, not in
// the Arabic face's fallback for Latin letters.
const LATIN = '[[dir=rtl]_&]:font-sans'

const CHIP =
  'inline-flex h-8 items-center border border-snow-50/20 px-3 font-sans text-[11px] font-medium uppercase tracking-wide2 text-snow-200'

/** A plain left click: the only one an in-page jump should take over. */
const plainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** + that loses its upright to become −: a transform, so it moves with the house. */
function PlusMinus({ open }) {
  return (
    <span aria-hidden="true" className="relative block h-3 w-3 shrink-0">
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-current" />
      <span
        className={classNames(
          'absolute inset-y-0 start-1/2 w-px -translate-x-1/2 bg-current transition-transform duration-600 ease-house rtl:translate-x-1/2',
          open ? 'scale-y-0' : 'scale-y-100',
        )}
      />
    </span>
  )
}

/**
 * One column of links. Wide: a heading over an open list. Narrow: the
 * heading holds a disclosure button (aria-expanded, aria-controls), and the
 * list is hidden until it is opened.
 */
export function Column({ column, wide, open, onToggle, onGoToSection, vial }) {
  const { t } = useLocale()
  const uid = useId()
  const headingId = `${uid}-heading`
  const listId = `${uid}-list`
  const shown = wide || open

  return (
    <nav aria-labelledby={headingId} className="border-b border-snow-50/15 md:border-0">
      <h2 className="t-eyebrow text-snow-300">
        {wide ? (
          <span id={headingId}>{t(column.title)}</span>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={onToggle}
            className="t-eyebrow flex w-full items-center justify-between gap-4 py-5 text-start"
          >
            <span id={headingId}>{t(column.title)}</span>
            <PlusMinus open={open} />
          </button>
        )}
      </h2>
      <ul
        id={listId}
        hidden={!shown}
        className={classNames('space-y-3.5', wide ? 'mt-6' : 'animate-fade-in pb-7 pt-1')}
      >
        {column.links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.to}
              className={LINK}
              onClick={
                link.section && onGoToSection
                  ? (event) => {
                      if (!plainClick(event)) return
                      event.preventDefault()
                      onGoToSection(link.section)
                    }
                  : undefined
              }
            >
              {t(link.label, link.label === 'nav.samples' ? { vial } : undefined)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The private list: an email on a single fog line, and an honest answer. */
function PrivateList() {
  const { t, isRtl } = useLocale()
  const uid = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [subscribed, setSubscribed] = useState(false)
  const timer = useRef(null)
  const inputRef = useRef(null)
  const Forward = isRtl ? ArrowLeft : ArrowRight
  const inputId = `${uid}-email`
  const errorId = `${uid}-error`
  const titleId = `${uid}-title`

  useEffect(() => () => clearTimeout(timer.current), [])

  // The house's own messages, in the page's language, not the browser's bubble.
  const handleSubmit = (event) => {
    event.preventDefault()
    const value = email.trim()
    const problem = !value ? 'required' : !EMAIL_PATTERN.test(value) ? 'invalidEmail' : null
    setError(problem)
    if (problem) {
      inputRef.current?.focus()
      return
    }
    setSubscribed(true)
    setEmail('')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSubscribed(false), SUBSCRIBED_MS)
  }

  return (
    <div className="grid gap-x-10 gap-y-7 py-12 sm:gap-y-10 sm:py-20 lg:grid-cols-12 lg:pb-20 lg:pt-24">
      <div className="lg:col-span-6">
        <Eyebrow tone="dark">{t('privateList')}</Eyebrow>
        <h2 id={titleId} className="t-h2x mt-5 max-w-[15ch] text-balance text-snow-50 rtl:max-w-[19ch]">
          {t('newsletterTitle')}
        </h2>
      </div>

      <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
        <p className="t-copy max-w-[44ch] text-snow-300">{t('newsletterBody')}</p>

        <form onSubmit={handleSubmit} noValidate aria-labelledby={titleId} className="mt-7 sm:mt-10">
          <label htmlFor={inputId} className="t-eyebrow block text-snow-300">
            {t('emailAddress')}
          </label>
          {/* The field is one line: fog at 60% (4.6:1 on black), white and doubled on focus,
              so the focus is seen without a box drawn round the line. */}
          <div
            className={classNames(
              'mt-2 flex items-center gap-5 border-b transition-[border-color,box-shadow] duration-400 ease-house focus-within:border-snow-50 focus-within:shadow-[0_1px_0_0_theme(colors.snow.50)]',
              error ? 'border-snow-300' : 'border-snow-300/60',
            )}
          >
            <input
              ref={inputRef}
              id={inputId}
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              dir="ltr"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(null)
              }}
              placeholder={t('finder.footer.emailPlaceholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className="min-w-0 flex-1 bg-transparent py-3.5 font-sans text-[17px] text-snow-50 placeholder:text-snow-300/90 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 rtl:text-end rtl:placeholder:font-sans-ar"
            />
            <button
              type="submit"
              className="tap group -me-1 inline-flex shrink-0 items-center gap-3 px-1 py-3 t-eyebrow text-snow-50 transition-colors duration-300 hover:text-snow-300"
            >
              {subscribed ? (
                <>
                  <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {t('subscribed')}
                </>
              ) : (
                <>
                  {t('join')}
                  <Forward
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 group-focus-visible:translate-x-1 rtl:group-hover:-translate-x-1 rtl:group-focus-visible:-translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
          {/* An error on black is fog text behind the alert icon, as it is
              black behind the icon on white: never colour alone. */}
          {error && (
            <p id={errorId} role="alert" className="t-small mt-3 flex items-center gap-2 text-snow-300">
              <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              {t(error)}
            </p>
          )}
          {/* Said as well as shown: nothing stores an address yet, so the form
              must not claim one was saved. */}
          <p role="status" className="t-small mt-3 text-snow-300 empty:mt-0">
            {subscribed ? t('finder.footer.subscribedNote') : ''}
          </p>
        </form>
      </div>
    </div>
  )
}

/** The house: reversed wordmark, its line, the boutique and how to reach it. */
function House() {
  const { lang, t } = useLocale()
  const founded = formatNumber(HOUSE_FOUNDED, lang, { useGrouping: false })
  return (
    <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-1">
      <div>
        {/* The wordmark on black: a lighter bronze. */}
        <Wordmark size="footer" tone="dark" align="start" />
        <p className="t-small mt-4 max-w-[38ch] text-snow-300 sm:mt-6">{t('finder.footer.tagline', { year: founded })}</p>
      </div>
      {/* One address in both languages: the Kuwait boutique. */}
      <address className="not-italic">
        <p className="t-eyebrow text-snow-300">{t('boutiqueTitle')}</p>
        <p className="t-small mt-3 text-snow-200">{t('finder.site.boutiqueAddress')}</p>
        <p className="t-small text-snow-300">
          <span className="sr-only">{t('hoursLabel')}: </span>
          {t('boutiqueHours')}
        </p>
        <p className="mt-2.5 flex flex-col items-start sm:mt-3.5">
          <a href={`mailto:${EMAIL}`} className={classNames(SMALL_LINK, STACKED, LATIN)} dir="ltr">
            <span className="sr-only">{t('emailLabel')}: </span>
            {EMAIL}
          </a>
          <a href={`tel:${PHONE.replace(/\s/g, '')}`} className={classNames(SMALL_LINK, STACKED, LATIN)} dir="ltr">
            <span className="sr-only">{t('phoneLabel')}: </span>
            {PHONE}
          </a>
          <a
            href={whatsappHref(t('trust.whatsapp.general'))}
            target="_blank"
            rel="noopener noreferrer"
            className={classNames(SMALL_LINK, STACKED, 'inline-flex items-center gap-2')}
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>
              {t('whatsappLabel')} <span dir="ltr">{WHATSAPP_DISPLAY}</span>
            </span>
          </a>
        </p>
      </address>
    </div>
  )
}

/**
 * The site footer.
 *
 * onGoToSection(id)  optional. Given, "Our story" and "Wear it the Gulf way"
 *                    hand their homepage section (house, ritual) to it on a
 *                    plain click, for a smooth scroll the shell controls;
 *                    without it they are ordinary links to /#house and
 *                    /#ritual, which the router scrolls to.
 */
export default function Footer({ onGoToSection }) {
  const { lang, t } = useLocale()
  const wide = useSyncExternalStore(subscribeWide, readWide, readWideOnServer)
  const [open, setOpen] = useState({})
  const vial = formatMl(FORMAT_BY_ID.sample?.ml, lang)
  const year = formatNumber(new Date().getFullYear(), lang, { useGrouping: false })

  return (
    <footer className="on-dark relative bg-ink-950 text-snow-50">
      <div className="wrap">
        <PrivateList />

        <Sep tone="dark" />

        <div className="grid gap-x-10 gap-y-10 pb-4 pt-10 sm:gap-y-12 sm:pt-16 md:pb-16 lg:grid-cols-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-4">
            <House />
          </div>
          <div className="grid border-t border-snow-50/15 md:grid-cols-3 md:gap-x-10 md:border-0 lg:col-span-7 lg:col-start-6">
            {COLUMNS.map((column) => (
              <Column
                key={column.id}
                column={column}
                wide={wide}
                open={Boolean(open[column.id])}
                onToggle={() => setOpen((state) => ({ ...state, [column.id]: !state[column.id] }))}
                onGoToSection={onGoToSection}
                vial={vial}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 pb-6 pt-7 sm:gap-7 sm:py-8 md:border-t md:border-snow-50/15 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="t-eyebrow me-3 text-snow-300">{t('weAccept')}</span>
            <ul className="contents">
              {PAYMENTS.map((method) => (
                <li key={method} lang="en" dir="ltr" className={CHIP}>
                  {method}
                </li>
              ))}
              <li className={classNames(CHIP, 'rtl:font-sans-ar rtl:text-[12px] rtl:normal-case rtl:tracking-normal')}>
                {t('finder.footer.cod')}
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <p className="t-small basis-full text-snow-300 sm:basis-auto">{t('rights', { year })}</p>
            <Link to={PRIVACY} className={classNames(SMALL_LINK, 'tap')}>
              {t('privacy')}
            </Link>
            <Link to={TERMS} className={classNames(SMALL_LINK, 'tap')}>
              {t('terms')}
            </Link>
          </div>
        </div>

        {/* The sign-off: the name again, the width of the page, at 12%. */}
        <div className="pb-6 pt-4 text-snow-50/[0.12] sm:pb-10 lg:pb-12">
          <SignOff />
        </div>
      </div>
    </footer>
  )
}
