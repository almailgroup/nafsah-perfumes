import { Check, Gift, ShoppingBag } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { useAddToCart } from './useAddToCart'

/**
 * The product card's Add to cart button: a full-width black bar with a bag
 * and "Add to cart", always visible — on a phone and under a mouse alike —
 * so the card's one action never hides behind a hover.
 *
 * product    the fragrance
 * formatId   the format it adds (the card passes the one its view selects)
 * gift       add as a gift: a gift in place of the bag, and the bag opens on
 *            its gift panel
 * className  on the wrapper
 *
 * On a click it adds through useCart().addItem (useAddToCart), reads "Added"
 * with a check for a moment (ADDED_MS), and says so in a status line, which
 * a screen reader announces even after focus has moved into the bag. Its
 * accessible name begins with the words it shows and goes on to the
 * product, the format and the price ("Add to cart: Oud Noir, 50ml Spray,
 * 50 ml, KWD 75.000"). The change of words fades in; under reduced motion it
 * simply changes.
 */
export default function AddToCart({ product, formatId, gift = false, className }) {
  const { t } = useLocale()
  const { entry, label, added, announcement, add, soldOut } = useAddToCart(product, formatId, { gift })
  if (!entry) return null

  const Icon = added ? Check : gift ? Gift : ShoppingBag

  return (
    <div className={className}>
      <button
        type="button"
        onClick={add}
        aria-label={label}
        disabled={soldOut}
        className={classNames(
          'flex h-11 w-full items-center justify-center px-3 transition-colors duration-300 ease-house motion-reduce:transition-none sm:h-12',
          soldOut
            ? 'cursor-not-allowed border border-snow-400 bg-snow-50 text-snow-600'
            : 'bg-ink-950 text-snow-50 hover:bg-ink-800 active:bg-ink-800',
        )}
      >
        {/* Keyed on the state, so the new words fade in rather than jump. */}
        <span
          key={added ? 'added' : 'add'}
          className={classNames(
            'flex min-w-0 items-center gap-2.5',
            added && 'animate-fade-in motion-reduce:animate-none',
          )}
        >
          {!soldOut && <Icon aria-hidden="true" strokeWidth={1.5} className="h-[15px] w-[15px] shrink-0 sm:h-4 sm:w-4" />}
          <span className="truncate font-sans text-[11px] font-medium uppercase leading-none tracking-[0.16em] rtl:font-sans-ar rtl:text-[13px] rtl:normal-case rtl:tracking-normal sm:text-[11.5px] sm:rtl:text-[13.5px]">
            {soldOut ? t('shop.card.soldOut') : added ? t('added') : t('addToCart')}
          </span>
        </span>
      </button>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
