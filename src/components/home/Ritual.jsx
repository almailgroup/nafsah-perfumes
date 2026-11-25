import { useId } from 'react'
import Mabkhara from './art/Mabkhara'
import { ritualQuote, ritualSteps } from './picks'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatOrdinal, formatPrice } from '../../lib/format'
import { ArchSlot, ArchVial } from '../ui/Arch'
import { Eyebrow, LinkCta, Lozenge, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

// The vial's box is 2 : 3 and its glass stands on y 268 of 300 (BottleVisual,
// ArchVial); the mabkhara is drawn on the same box, so all three stand on
// one shelf line, just in front of the wall.
const FLOOR = 0.86
const STAND = 0.035
const FOOT = 268 / 300

// How tall each piece stands in its arch: the burner with its smoke, the
// tola (12 ml, a small vial) and the spray.
const SIZES = { bukhoor: 0.68, attar: 0.44, spray: 0.56 }

function StepArt({ step }) {
  const art = { ratio: '3 / 4', tone: 'green', frameInset: 9, className: 'w-full max-md:!aspect-[1/1.1] lg:!aspect-[4/4.6]' }
  if (step.kind === 'bukhoor') {
    const height = SIZES.bukhoor
    return (
      <ArchSlot {...art} floor={FLOOR} light="start">
        <span
          className="pointer-events-none absolute inset-x-0 flex justify-center"
          style={{ top: `${(FLOOR + STAND - height * FOOT) * 100}%`, height: `${height * 100}%` }}
        >
          <Mabkhara />
        </span>
      </ArchSlot>
    )
  }
  return (
    <ArchVial
      {...art}
      product={step.product}
      formatId={step.formatId}
      catalogue={false}
      vial={SIZES[step.kind]}
      floor={FLOOR}
    />
  )
}

/** A hair of rule between parts of a line, the same in either script. */
function Dash({ className }) {
  return <span aria-hidden="true" className={classNames('inline-block h-px w-3 shrink-0 bg-current opacity-60', className)} />
}

/**
 * Ritual — "Wear it the Gulf way" (docs/redesign.md §3.6), the page's one
 * green band. The existing layering copy; three green arches with gold
 * hairline frames, joined under their feet by a gold hairline with a
 * lozenge between each: the mabkhara with its smoke, Ward Taifi by the
 * tola, Musc Blanc. Each step pairs with a fragrance and opens it on the
 * format shown. It closes on one layering note quoted from the product data,
 * and on the band's foot the one Al Sadu weave on the page. Phone: the three
 * steps are a rail.
 *
 * onOpenProduct  (product, formatId?) => void — opens the product page
 */
export default function Ritual({ onOpenProduct }) {
  const { lang, t, tr } = useLocale()
  const titleId = useId()
  const steps = ritualSteps()
  const quote = ritualQuote()

  return (
    <section id="ritual" aria-labelledby={titleId} className="band-green scroll-mt-6 lg:scroll-mt-1">
      <Wrap className="py-12 sm:py-24">
        <div className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-10 xl:gap-x-16">
          <div className="lg:col-span-6">
            <Eyebrow tone="green">{t('layeringEyebrow')}</Eyebrow>
            <h2 id={titleId} className="t-h2x mt-5 max-w-[16ch] text-balance text-snow-50">
              {t('layeringTitle')}
            </h2>
          </div>
          <p className="t-lede max-w-[50ch] text-snow-300 lg:col-span-5 lg:col-start-8 lg:pb-1.5">{t('layeringBody')}</p>
        </div>

        {/* Below md, one rail: the three steps, then the house's note as a fourth
            panel (the steps' list is a subgrid of the rail, so each step snaps).
            From md, the three side by side and the note centred under them. */}
        <div className="rail rail-bleed -mb-1.5 mt-8 pb-1.5 [--rail-gap:16px] [--rail-item:76%] sm:mt-16 sm:[--rail-item:44%] md:mx-0 md:mb-0 md:block md:overflow-visible md:px-0 md:pb-0">
          <ol
            className={classNames(
              'col-span-3 grid grid-cols-subgrid',
              'md:grid-cols-3 md:gap-x-[var(--rail-gap)] md:[--rail-gap:2rem] lg:[--rail-gap:3rem] xl:[--rail-gap:4.5rem]',
            )}
          >
            {steps.map((step, index) => {
              const last = index === steps.length - 1
              const name = tr(step.product.name)
              return (
                <Reveal as="li" key={step.key} delay={index * 110} className="relative flex min-w-0 snap-start flex-col">
                  <StepArt step={step} />

                  {/* Step number on the hairline that joins the three. */}
                  <div className="mt-6 flex items-center gap-4 sm:mt-8">
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute start-[calc(var(--rail-gap)_/_-2_+_6px)] hidden h-px w-[calc(var(--rail-gap)_/_2_-_14px)] bg-gold-300/45 md:block"
                      />
                    )}
                    <p className="t-eyebrow shrink-0 text-gold-300">
                      {t('home.ritual.step', { n: formatOrdinal(index + 1, lang) })}
                    </p>
                    <span
                      aria-hidden="true"
                      className={classNames('h-px flex-1 bg-gold-300/45', !last && 'md:-me-[calc(var(--rail-gap)_/_2_-_6px)]')}
                    />
                    {!last && (
                      <span
                        aria-hidden="true"
                        className="absolute end-[calc(var(--rail-gap)_/_-2)] hidden translate-x-1/2 md:block rtl:-translate-x-1/2"
                      >
                        <Lozenge tone="light" size={6} />
                      </span>
                    )}
                  </div>

                  <h3 className="t-h3 mt-4 text-snow-50">{t(`${step.key}Title`)}</h3>
                  <p className="t-copy mt-3 max-w-[38ch] text-snow-300">{t(`${step.key}Body`)}</p>
                  <div className="mt-auto pt-7">
                    <LinkCta tone="green" onClick={() => onOpenProduct?.(step.product, step.formatId)} aria-haspopup="dialog">
                      {/* Name and price on one line where there is room, two where there is not. */}
                      <span className="flex flex-col items-start gap-1.5 text-start xl:flex-row xl:items-center xl:gap-2.5">
                        <span>
                          {t('home.ritual.pair')} <span className="text-gold-300">{name}</span>
                        </span>
                        <Dash className="hidden xl:inline-block" />{' '}
                        <span className="tabular-nums">{formatPrice(step.format.priceFils, lang)}</span>
                      </span>
                    </LinkCta>
                  </div>
                </Reveal>
              )
            })}
          </ol>

          {quote && (
            <Reveal
              as="figure"
              className={classNames(
                // Below md: a panel of the rail, framed as the fourth arch.
                'arch flex min-w-0 snap-start flex-col justify-center border border-gold-300/35 px-6 pb-8 pt-20 text-center',
                'md:mx-auto md:mt-16 md:block md:max-w-[58rem] md:overflow-visible md:rounded-none md:border-0 md:p-0',
              )}
            >
              <span aria-hidden="true" className="mx-auto flex w-full max-w-[12rem] items-center gap-4">
                <span className="h-px flex-1 bg-gold-300/45" />
                <Lozenge tone="light" size={6} />
                <span className="h-px flex-1 bg-gold-300/45" />
              </span>
              <blockquote className="t-quote mt-7 text-balance text-snow-50 max-md:text-[1.3125rem] max-md:leading-[1.35] max-md:[[dir=rtl]_&]:text-[1.3125rem] max-md:[[dir=rtl]_&]:leading-[1.7] md:mt-8">
                {t('home.ritual.quote', { text: tr(quote.entry.how) })}
              </blockquote>
              <figcaption className="t-eyebrow mt-5 text-gold-300 md:mt-8">
                {t('home.ritual.quoteSource', { name: tr(quote.product.name) })}
              </figcaption>
            </Reveal>
          )}
        </div>
      </Wrap>
      <div className="sadu" aria-hidden="true" />
    </section>
  )
}
