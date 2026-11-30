import { useId } from 'react'
import { Heart, Package, UserRound } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { useWishlist } from '../../lib/wishlist'
import { Link } from '../../router/RouterProvider'
import { ACCOUNT, TRACK_ORDER, WISHLIST } from '../../router/router-context'
import { useDisclosure } from './disclosure'

/**
 * The profile control at the header's end: the person icon opens a small
 * panel under it with the account — sign in, create an account — and order
 * tracking, kept out of the site menu, which is for shopping.
 *
 * A disclosure, not a dialog: Escape closes it (focus back on the icon), as
 * do a click outside, tabbing past its last link and any navigation.
 *
 * buttonClassName  the icon button's look, shared with the header's other icons
 */
export default function ProfileMenu({ buttonClassName }) {
  const { lang, t } = useLocale()
  const { ids } = useWishlist()
  const panelId = useId()
  const { open, toggle, close, rootRef, buttonRef, rootProps } = useDisclosure()

  return (
    <div ref={rootRef} onBlur={rootProps.onBlur} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t('nav.account')}
        data-header="profile"
        className={buttonClassName}
      >
        <UserRound aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={1.25} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute end-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] border border-snow-200 bg-snow-50 p-5 text-start shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]"
      >
        <p className="t-eyebrow text-ink-950">{t('nav.account')}</p>
        <p className="t-small mt-2 text-snow-600">{t('nav.profile.lede')}</p>
        <div className="mt-4 grid gap-2.5">
          <Link to={`${ACCOUNT}#signin`} onClick={close} className="btn-ink w-full">
            {t('account.signin.title')}
          </Link>
          <Link to={`${ACCOUNT}#create`} onClick={close} className="btn-outline w-full">
            {t('account.create.title')}
          </Link>
        </div>
        <Link
          to={TRACK_ORDER}
          onClick={close}
          className={classNames(
            'mt-4 flex h-11 items-center gap-3 border-t border-snow-200 pt-4 font-sans text-[15px] text-ink-950',
            'transition-colors duration-300 hover:text-snow-600 rtl:font-sans-ar',
          )}
        >
          <Package aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={1.25} />
          {t('nav.trackOrder')}
        </Link>
        <Link
          to={WISHLIST}
          onClick={close}
          className="flex h-11 items-center gap-3 font-sans text-[15px] text-ink-950 transition-colors duration-300 hover:text-snow-600 rtl:font-sans-ar"
        >
          <Heart aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={1.25} />
          <span className="flex-1">{t('account.wishlist.link')}</span>
          {ids.length > 0 && <span className="t-figure text-[13px] text-snow-600">{formatNumber(ids.length, lang)}</span>}
        </Link>
      </div>
    </div>
  )
}
