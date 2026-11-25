import { useId } from 'react'
import SampleRack from './art/SampleRack'
import { SAMPLE_FROM_FILS } from './picks'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { formatMl, formatPrice } from '../../lib/format'
import { shopHref } from '../../lib/shop-url'
import { Link } from '../../router/RouterProvider'
import { Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

/**
 * Samples (docs/redesign.md §3.7): under the gifting block, on the same
 * snow-100 panel, a drawn rack holding a 2 ml vial of every fragrance,
 * "Every fragrance, in 2 ml", the cheapest vial's price and "Shop samples"
 * (→ /shop?format=sample). The volume and the price come from the data.
 */
export default function Samples() {
  const { lang, t } = useLocale()
  const titleId = useId()
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)

  return (
    <section id="samples" aria-labelledby={titleId} className="panel pb-12 sm:pb-24 lg:pb-28">
      <Wrap>
        <div className="grid gap-y-8 border-t border-gold-500/45 pt-9 sm:pt-14 md:grid-cols-12 md:items-end md:gap-x-8 lg:gap-x-10 lg:pt-16 xl:gap-x-16">
          <Reveal className="md:col-span-7 md:col-start-1 md:row-start-1">
            <SampleRack className="mx-auto max-w-[44rem] md:mx-0" />
          </Reveal>
          <div className="md:col-span-5 md:col-start-8 md:row-start-1 xl:col-span-4 xl:col-start-9">
            <h2 id={titleId} className="t-h3 text-[1.75rem] text-ink-950 sm:text-[2rem] [[dir=rtl]_&]:text-[1.85rem] sm:[[dir=rtl]_&]:text-[2.1rem]">
              {t('home.samples.title', { vial })}
            </h2>
            <p className="t-copy mt-3 max-w-[42ch] text-snow-600">
              {t('home.samples.body', { price: formatPrice(SAMPLE_FROM_FILS, lang) })}
            </p>
            <Link to={shopHref({ format: 'sample' })} className="btn-outline mt-7">
              {t('home.samples.cta')}
            </Link>
          </div>
        </div>
      </Wrap>
    </section>
  )
}
