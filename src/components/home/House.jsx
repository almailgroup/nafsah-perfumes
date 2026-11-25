import { useId } from 'react'
import HouseSeal from './art/HouseSeal'
import { policyVars } from '../../data/policy'
import { PRODUCTS } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { formatNumber, formatOrdinal } from '../../lib/format'
import { CONTACT } from '../../router/router-context'
import { Eyebrow, LinkCta, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

/** The year the oldest fragrance in the catalogue was introduced: the proof behind "never reformulated". */
const OLDEST_FORMULA = Math.min(...PRODUCTS.map((product) => product.year))

// The four commitments, each a pair of CORE keys: `${key}Title` and `${key}Body`.
const PILLARS = ['houseSources', 'houseGrasse', 'houseStrength', 'houseFormula']

/**
 * The house note (docs/redesign.md §3.8), id="house" for the footer's "Our
 * story". Start: the title and the founder's line as a large pull quote, its
 * opening mark hung outside the measure. End: the house seal, the house text
 * and its four commitments as a numbered 2 × 2 list (from sm up; on a phone
 * the text and the link carry it), then "Talk to the atelier".
 * All copy is the existing house story (CORE), its figures from the data.
 */
export default function House() {
  const { lang, t } = useLocale()
  const titleId = useId()
  const vars = { ...policyVars(lang), year: formatNumber(OLDEST_FORMULA, lang, { useGrouping: false }) }

  return (
    <section id="house" aria-labelledby={titleId} className="scroll-mt-6 bg-snow-50 py-12 sm:py-24 lg:scroll-mt-1">
      <Wrap className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 sm:gap-x-10 lg:grid-cols-12 xl:gap-x-16">
        <div className="col-start-1 row-start-1 lg:col-span-6">
          <Eyebrow>{t('theHouse')}</Eyebrow>
          <h2 id={titleId} className="t-h2x mt-5 max-w-[14ch] text-balance text-ink-950">
            {t('houseTitle')}
          </h2>
        </div>

        {/* The seal: beside the title on a phone, at the head of the house text from lg. */}
        <HouseSeal className="col-start-2 row-start-1 w-[5.5rem] self-start sm:w-36 lg:col-span-4 lg:col-start-7 lg:w-48 lg:self-end xl:w-52" />

        <Reveal
          as="figure"
          className="col-span-2 row-start-2 mt-8 sm:mt-14 lg:sticky lg:top-[calc(76px+3rem)] lg:col-span-6 lg:col-start-1 lg:mt-16 lg:self-start"
        >
          {/* The opening mark hangs into the margin, so the words align with the title. */}
          <blockquote className="t-quote max-w-[17ch] -indent-[0.42em] text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-[1.14] text-ink-950 [[dir=rtl]_&]:-indent-[0.5em] [[dir=rtl]_&]:text-[clamp(1.7rem,1.15rem+2.2vw,3rem)] [[dir=rtl]_&]:leading-[1.55]">
            {t('houseQuote')}
          </blockquote>
          <figcaption className="t-eyebrow mt-5 flex items-center gap-4 text-snow-600 sm:mt-8">
            <span aria-hidden="true" className="h-px w-8 bg-gold-500" />
            {t('founder')}
          </figcaption>
        </Reveal>

        <div className="col-span-2 row-start-3 mt-8 sm:mt-14 lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:mt-16">
          <p className="t-copy max-w-[52ch] text-snow-600">{t('houseLede', vars)}</p>

          <ol className="mt-10 hidden grid-cols-2 gap-x-8 gap-y-9 border-t border-gold-500/45 pt-9 sm:grid lg:gap-x-10">
            {PILLARS.map((key, index) => (
              <Reveal as="li" key={key} delay={(index % 2) * 90} className="min-w-0">
                <span aria-hidden="true" className="t-eyebrow text-green-600">
                  {formatOrdinal(index + 1, lang)}
                </span>
                <h3 className="t-copy mt-2 font-medium text-ink-950">{t(`${key}Title`)}</h3>
                <p className="t-small mt-2 text-snow-600">{t(`${key}Body`, vars)}</p>
              </Reveal>
            ))}
          </ol>

          <div className="mt-7 sm:mt-12">
            <LinkCta to={CONTACT}>{t('home.house.more')}</LinkCta>
          </div>
        </div>
      </Wrap>
    </section>
  )
}
