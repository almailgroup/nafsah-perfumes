import { useEffect, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/cart-context'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'

/**
 * The bag: opens the cart drawer. Its count sits in a small green seal at
 * the icon's shoulder, in the active script, and swells once when something
 * is added. The button's name carries the count as words ("Cart, 2 pieces")
 * because the seal is not read on its own.
 */
export default function BagButton({ onOpen, className }) {
  const { totals, openCart, lastAddedAt } = useCart()
  const { lang, t, tc } = useLocale()
  const [pulse, setPulse] = useState(false)
  const count = totals.count

  useEffect(() => {
    if (!lastAddedAt) return undefined
    setPulse(true)
    const timer = setTimeout(() => setPulse(false), 600)
    return () => clearTimeout(timer)
  }, [lastAddedAt])

  return (
    <button
      type="button"
      data-header="bag"
      onClick={() => {
        onOpen?.()
        openCart()
      }}
      aria-label={t('nav.bag', { items: tc('gifting.cart.items', count) })}
      className={classNames(
        'relative grid h-11 w-11 shrink-0 place-items-center text-ink-950 transition-colors duration-300 hover:text-green-600',
        className,
      )}
    >
      <ShoppingBag aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={1.25} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className={classNames(
            'absolute end-[3px] top-[7px] grid h-[17px] min-w-[17px] place-items-center rounded-full bg-green-600 px-[5px] font-sans text-[10px] font-medium leading-none text-snow-50 ring-2 ring-snow-50 transition-transform duration-300 ease-house [font-feature-settings:"tnum"] rtl:font-sans-ar',
            pulse && 'scale-125',
          )}
        >
          {formatNumber(count, lang)}
        </span>
      )}
    </button>
  )
}
