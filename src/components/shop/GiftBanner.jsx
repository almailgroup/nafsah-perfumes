import BoxSwatch from '../gifting/BoxSwatch'
import { useCart } from '../../context/cart-context'
import { GIFT_BOXES } from '../../data/gifting'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { FAQ } from '../../router/router-context'
import { LinkCta } from '../ui/Ornament'

/**
 * The gift landing (/shop?gift=1, docs/redesign.md §5.5): one quiet strip
 * under the page head saying how a gift is made here — choose a fragrance,
 * then turn on the bag's gift switch, named exactly as the bag names it —
 * beside the three boxes a gift can leave in. Quick-add on this page adds
 * as a gift (the bag opens on its gift panel); "Gift options in your bag"
 * appears only once the bag holds something. "Shop without gifting" leaves
 * the landing (onLeave) and keeps the grid as it is.
 */
export default function GiftBanner({ onLeave, className }) {
  const { t, tr } = useLocale()
  const { lines, openCart } = useCart()
  const hasItems = (lines?.length ?? 0) > 0

  return (
    <aside
      aria-label={t('nav.gifting')}
      className={classNames(
        'panel grid gap-x-10 gap-y-3 border-t border-snow-400/60 px-5 py-5 sm:gap-y-5 sm:px-8 sm:py-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:py-7',
        className,
      )}
    >
      {/* The three boxes a gift can leave in, as the bag offers them. */}
      <ul className="hidden gap-2 sm:flex">
        {GIFT_BOXES.map((box) => (
          <li key={box.id}>
            <BoxSwatch boxId={box.id} className="h-10 w-10 border-snow-300 sm:h-11 sm:w-11" />
            <span className="sr-only">{tr(box)}</span>
          </li>
        ))}
      </ul>
      <p className="t-copy max-w-[52ch] text-ink-950">{t('shop.gift.how', { switch: t('gifting.switch') })}</p>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
        {hasItems && (
          <button type="button" onClick={() => openCart({ section: 'gift' })} className="btn-ink">
            {t('shop.gift.openBag')}
          </button>
        )}
        <LinkCta to={`${FAQ}#gifting`}>{t('home.gift.faq')}</LinkCta>
        <button
          type="button"
          onClick={onLeave}
          className="t-eyebrow min-h-11 text-snow-600 underline decoration-snow-300 underline-offset-[6px] transition-colors duration-400 ease-house hover:text-ink-950 hover:decoration-ink-950"
        >
          {t('shop.gift.leave')}
        </button>
      </div>
    </aside>
  )
}
