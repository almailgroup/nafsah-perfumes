import { useId, useState } from 'react'
import { ChevronDown, TicketPercent, X } from 'lucide-react'
import { useCart } from '../../context/cart-context'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatPrice } from '../../lib/format'

/**
 * "Have a coupon code?": a fold-out field in the bag and at checkout. Apply
 * checks the code (lib/coupons) and says why one does not take: unknown,
 * expired, already used on this device, or the minimum order still to reach.
 * An applied code shows as a chip with its saving and a way to take it off.
 */
export function CouponField({ className }) {
  const { lang, t } = useLocale()
  const { totals, applyCoupon, removeCoupon } = useCart()
  const uid = useId()
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState(null)
  const price = (fils) => formatPrice(fils, lang)
  const applied = totals.coupon

  const submit = (event) => {
    event.preventDefault()
    const result = applyCoupon(code)
    if (result.status === 'ok') {
      setMessage({ ok: true, text: t('checkout.coupon.applied', { code: result.coupon.code, amount: price(result.discountFils) }) })
      setCode('')
      return
    }
    const vars =
      result.status === 'minimum'
        ? { min: price(result.coupon.minOrderFils), short: price(result.shortFils) }
        : {}
    setMessage({ ok: false, text: t(`checkout.coupon.err.${result.status}`, vars) })
  }

  if (applied) {
    return (
      <div className={classNames('flex items-center justify-between gap-3', className)}>
        <span className="inline-flex min-w-0 items-center gap-2 border border-ink-950 px-3 py-2 font-sans text-[13px] text-ink-950 rtl:font-sans-ar">
          <TicketPercent aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span dir="ltr" className="font-medium tracking-[0.06em]">
            {applied.code}
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            removeCoupon()
            setMessage(null)
          }}
          className="inline-flex h-10 items-center gap-1.5 font-sans text-[13px] text-snow-600 underline underline-offset-4 hover:text-ink-950 rtl:font-sans-ar"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
          {t('checkout.coupon.remove')}
        </button>
        <p role="status" className="sr-only">
          {message?.ok ? message.text : ''}
        </p>
      </div>
    )
  }

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-full items-center justify-between gap-3 font-sans text-[13.5px] text-ink-950 rtl:font-sans-ar"
      >
        <span className="inline-flex items-center gap-2">
          <TicketPercent aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          {t('checkout.coupon.toggle')}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={classNames('h-4 w-4 text-snow-600 transition-transform duration-300', open && 'rotate-180')}
          strokeWidth={1.5}
        />
      </button>
      <div id={`${uid}-panel`} hidden={!open} className="pb-2 pt-1">
        <form onSubmit={submit} noValidate className="flex gap-2">
          <label htmlFor={`${uid}-code`} className="sr-only">
            {t('checkout.coupon.label')}
          </label>
          <input
            id={`${uid}-code`}
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              setMessage(null)
            }}
            dir="ltr"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder={t('checkout.coupon.label')}
            aria-invalid={message && !message.ok ? true : undefined}
            aria-describedby={message ? `${uid}-message` : undefined}
            className="h-11 min-w-0 flex-1 border border-snow-400 bg-snow-50 px-3 font-sans text-[16px] uppercase tracking-[0.06em] text-ink-950 placeholder:normal-case placeholder:tracking-normal placeholder:text-snow-600 focus:border-ink-950 focus:outline-none rtl:text-right"
          />
          <button type="submit" className="btn-ink h-11 shrink-0 px-5 py-0">
            {t('checkout.coupon.apply')}
          </button>
        </form>
        <p id={`${uid}-message`} role={message && !message.ok ? 'alert' : 'status'} className="mt-2 min-h-[1px] font-sans text-[12.5px] leading-snug text-ink-950 rtl:font-sans-ar">
          {message?.text ?? ''}
        </p>
      </div>
    </div>
  )
}

/**
 * The coupon's row in a bag's or an order's totals: its saving, or, below
 * its minimum order, how much more it needs.
 */
export function CouponLine({ totals }) {
  const { lang, t } = useLocale()
  if (!totals.coupon) return null
  const price = (fils) => formatPrice(fils, lang)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 text-snow-600">
      <dt>
        {t('checkout.coupon.line')} <span dir="ltr">{totals.coupon.code}</span>
      </dt>
      <dd className="tabular-nums text-ink-950">{totals.couponDiscountFils > 0 ? `−${price(totals.couponDiscountFils)}` : '—'}</dd>
      {totals.couponShortFils > 0 && (
        <dd className="col-span-2 mt-0.5 text-[12px]">
          {t('checkout.coupon.short', { short: price(totals.couponShortFils), code: totals.coupon.code })}
        </dd>
      )}
    </div>
  )
}
