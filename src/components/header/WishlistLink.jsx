import { Heart } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { useWishlist } from '../../lib/wishlist'
import { Link } from '../../router/RouterProvider'
import { WISHLIST, useRouter } from '../../router/router-context'

/** The header's heart: the wishlist, with how many are saved. */
export default function WishlistLink({ className }) {
  const { lang, t, tc } = useLocale()
  const { path } = useRouter()
  const { ids } = useWishlist()
  const count = ids.length
  return (
    <Link
      to={WISHLIST}
      aria-current={path === WISHLIST ? 'page' : undefined}
      aria-label={count ? `${t('account.wishlist.link')}, ${tc('catalogue.count', count)}` : t('account.wishlist.link')}
      className={classNames('relative', className)}
    >
      <Heart aria-hidden="true" className={classNames('h-[19px] w-[19px]', count > 0 && 'fill-current')} strokeWidth={1.25} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute end-[3px] top-[7px] grid h-[17px] min-w-[17px] place-items-center rounded-full bg-ink-950 px-[5px] font-sans text-[10px] font-medium leading-none text-snow-50"
        >
          {formatNumber(count, lang)}
        </span>
      )}
    </Link>
  )
}
