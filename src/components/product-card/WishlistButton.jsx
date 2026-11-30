import { useState } from 'react'
import { Heart } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { useWishlist } from '../../lib/wishlist'

/**
 * The heart: saves a fragrance to the wishlist (lib/wishlist), or takes it
 * off. A toggle button (aria-pressed), named for the fragrance; a filled
 * heart when saved. Its announcement says what just happened.
 *
 * variant  'card' — a round button over the card's picture (top-end corner);
 *          'inline' — an outlined button with the word Save or Saved (the
 *          product page)
 */
export default function WishlistButton({ product, variant = 'card', className }) {
  const { t, tr } = useLocale()
  const { has, toggle } = useWishlist()
  const [said, setSaid] = useState('')
  const saved = has(product.id)
  const name = tr(product.name)

  const onClick = (event) => {
    event.stopPropagation()
    const now = toggle(product.id)
    setSaid(t(now ? 'shop.wishlist.added' : 'shop.wishlist.removed', { name }))
  }

  const heart = (
    <Heart
      aria-hidden="true"
      className={classNames(variant === 'card' ? 'h-[18px] w-[18px]' : 'h-4 w-4', saved && 'fill-current')}
      strokeWidth={1.5}
    />
  )

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={t('shop.wishlist.label', { name })}
        data-wishlist={product.id}
        className={classNames(
          variant === 'card'
            ? 'grid h-10 w-10 place-items-center rounded-full bg-snow-50/90 text-ink-950 shadow-[0_6px_18px_-10px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-transform duration-300 hover:scale-105'
            : 'inline-flex h-11 items-center gap-2 border border-snow-300 px-4 font-sans text-[12px] font-medium uppercase tracking-[0.1em] text-ink-950 transition-colors duration-300 hover:border-ink-950 rtl:font-sans-ar rtl:text-[13px] rtl:normal-case rtl:tracking-normal',
          className,
        )}
      >
        {heart}
        {variant === 'inline' && <span aria-hidden="true">{t(saved ? 'shop.wishlist.saved' : 'shop.wishlist.save')}</span>}
      </button>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  )
}
