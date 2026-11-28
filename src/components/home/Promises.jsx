import { useId, useState } from 'react'
import DeliveryLine from './DeliveryLine'
import { TryFirstModal, useTryFirstVars } from '../trust/TryFirst'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { shopHref } from '../../lib/shop-url'
import { SHIPPING } from '../../router/router-context'
import { LinkCta, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

// "Delivery terms" lands on the table of when an order arrives and what it costs.
const DELIVERY_TERMS = `${SHIPPING}#what-delivery-costs`

/**
 * The house's three promises, on a fog band under the cover (docs/redesign.md
 * §3.2), with no icons: same-day delivery (its live line, on Kuwait time),
 * Try First (its "How it works" opens the full terms) and the heat grading
 * ("Shop for the heat" → /shop?heat=1). Each title has a short ornament rule
 * above it. The band is the first fog ground the page meets: with no hue to
 * carry the rhythm, white and fog alternate from here down (the cover, this
 * band, the families, the Scent Finder…). On a phone the three are a
 * snapping rail with the next one peeking in (two and a peek on a tablet);
 * from lg up, three columns.
 */
export default function Promises() {
  const { t } = useLocale()
  const titleId = useId()
  const tryFirstVars = useTryFirstVars()
  const [tryFirstOpen, setTryFirstOpen] = useState(false)

  const promises = [
    {
      id: 'same-day',
      title: t('trust.badges.sameDay'),
      body: <DeliveryLine />,
      action: <LinkCta to={DELIVERY_TERMS}>{t('home.promises.deliveryLink')}</LinkCta>,
    },
    {
      id: 'try-first',
      title: t('trust.tryFirst'),
      body: <p className="t-small text-snow-600">{t('trust.badges.tryFirstBody', tryFirstVars)}</p>,
      action: (
        <LinkCta onClick={() => setTryFirstOpen(true)} aria-haspopup="dialog">
          {t('trust.howItWorks')}
          <span className="sr-only"> — {t('trust.tryFirst')}</span>
        </LinkCta>
      ),
    },
    {
      id: 'heat',
      title: t('home.promises.heatTitle'),
      body: <p className="t-small text-snow-600">{t('home.promises.heatBody')}</p>,
      action: <LinkCta to={shopHref({ heat: true })}>{t('home.promises.heatLink')}</LinkCta>,
    },
  ]

  return (
    <section id="promises" aria-labelledby={titleId} className="panel">
      <h2 id={titleId} className="sr-only">
        {t('trust.badges.heading')}
      </h2>
      <Wrap>
        <ul
          className={classNames(
            'rail rail-bleed [--rail-gap:0px] [--rail-item:84%] sm:[--rail-item:46%]',
            'lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:px-0',
          )}
        >
          {promises.map(({ id, title, body, action }, index) => (
            <Reveal
              as="li"
              key={id}
              delay={index * 90}
              className={classNames(
                'flex min-w-0 flex-col py-8 pe-7 sm:pe-9 lg:py-12 lg:pe-10 xl:pe-16',
                index > 0 && 'border-s border-snow-300 ps-7 sm:ps-9 lg:ps-10 xl:ps-16',
              )}
            >
              <span aria-hidden="true" className="block h-px w-8 bg-snow-400" />
              <h3 className="t-h3 mt-5 text-ink-950">{title}</h3>
              <div className="mt-3 max-w-[40ch]">{body}</div>
              <div className="mt-auto pt-7">{action}</div>
            </Reveal>
          ))}
        </ul>
      </Wrap>
      <TryFirstModal open={tryFirstOpen} onClose={() => setTryFirstOpen(false)} />
    </section>
  )
}
