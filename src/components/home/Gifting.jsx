import { useId } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import GiftStill from './art/GiftStill'
import BoxSwatch from '../gifting/BoxSwatch'
import { GIFT_BOXES } from '../../data/gifting'
import { useLocale } from '../../i18n/locale-context'
import { formatPrice } from '../../lib/format'
import { shopHref } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { FAQ } from '../../router/router-context'
import { ArchSlot } from '../ui/Arch'
import { Eyebrow, LinkCta, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

/**
 * Gifting (docs/redesign.md §3.7), on the snow-100 panel. On the start side
 * a large paper arch holding the drawn still life — the three boxes and the
 * message card; on the end side the three boxes of GIFT_BOXES with their real
 * prices ("Included", "+ KWD 4.500", "+ KWD 12.000"), "Choose a gift"
 * (→ /shop?gift=1) and the gifting questions in the FAQ. The samples row
 * (Samples.jsx) follows on the same panel.
 */
export default function Gifting() {
  const { lang, t, tr, isRtl } = useLocale()
  const titleId = useId()
  const Forward = isRtl ? ArrowLeft : ArrowRight

  return (
    <section id="gifting" aria-labelledby={titleId} className="panel pb-10 pt-12 sm:pb-16 sm:pt-24 lg:pb-20">
      <Wrap className="grid gap-y-8 sm:gap-y-14 md:grid-cols-12 md:items-center md:gap-x-8 lg:gap-x-10 xl:gap-x-16">
        <Reveal className="md:col-span-5 lg:col-span-6">
          <ArchSlot
            tone="paper"
            ratio="4 / 5"
            light="start"
            lattice
            frameInset={12}
            className="mx-auto w-full max-w-[19.5rem] max-sm:!aspect-[1/1] sm:max-w-[34rem] md:mx-0 md:max-w-none lg:max-w-[32rem] xl:max-w-[34rem]"
          >
            <GiftStill />
          </ArchSlot>
        </Reveal>

        <div className="md:col-span-7 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
          <Eyebrow>{t('nav.gifting')}</Eyebrow>
          <h2 id={titleId} className="t-h2x mt-5 max-w-[14ch] text-balance text-ink-950">
            {t('home.gift.title')}
          </h2>
          <p className="t-copy mt-5 max-w-[46ch] text-snow-600 sm:mt-6">{t('home.gift.body')}</p>

          <ul className="mt-8 border-t border-gold-500/45 sm:mt-10">
            {GIFT_BOXES.map((box) => (
              <li
                key={box.id}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-x-4 border-b border-snow-300/70 py-3.5 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:py-5"
              >
                <BoxSwatch boxId={box.id} className="h-10 w-10 sm:h-12 sm:w-12" />
                <div className="min-w-0">
                  <h3 className="t-copy font-medium text-ink-950">{tr(box)}</h3>
                  <p className="t-small mt-0.5 hidden text-snow-600 sm:block">{tr(box.blurb)}</p>
                </div>
                <p className="t-figure whitespace-nowrap pt-0.5 text-[0.9375rem] text-ink-950">
                  {box.priceFils === 0 ? (
                    <span className="t-eyebrow text-green-600">{t('home.gift.included')}</span>
                  ) : (
                    t('home.gift.extra', { price: formatPrice(box.priceFils, lang) })
                  )}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 sm:mt-10">
            <Link to={shopHref({ gift: true })} className="btn-ink group">
              {t('home.gift.cta')}
              <Forward
                aria-hidden="true"
                strokeWidth={1.5}
                className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </Link>
            <LinkCta to={`${FAQ}#gifting`}>{t('home.gift.faq')}</LinkCta>
          </div>
        </div>
      </Wrap>
    </section>
  )
}
