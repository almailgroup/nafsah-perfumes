import { useId } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import HeroNiche from './HeroNiche'
import { useLocale } from '../../i18n/locale-context'
import { Link } from '../../router/RouterProvider'
import { SCENT_FINDER, SHOP } from '../../router/router-context'
import { Eyebrow, LinkCta, Wrap } from '../ui/Ornament'

/**
 * The cover — "the niche" (docs/redesign.md §3.1). The house signature's
 * existing copy (heroSignature*) on the start side, set large; on the end
 * side a green-700 arch niche holding Ambre Royale, No. 04.
 *
 * Desktop: a 7 / 5 split, the headline resting on the same line as the
 * niche's caption. Phone: a poster — eyebrow, headline, the niche, its
 * caption and "Shop all perfumes" all inside the first screen (the niche is
 * sized from the viewport height, so a short phone gets a narrower niche
 * rather than a button below the fold), and the lede after.
 *
 * onOpenProduct  (product) => void: the caption's name opens the product page
 */
export default function Hero({ onOpenProduct }) {
  const { t, isRtl } = useLocale()
  const titleId = useId()
  const [first, turn, last] = t('heroSignatureHeadline')
  const Forward = isRtl ? ArrowLeft : ArrowRight

  return (
    <section id="top" aria-labelledby={titleId} className="relative bg-snow-50">
      <Wrap
        className={[
          'grid pb-11 pt-5 sm:pb-20 sm:pt-10',
          'lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto] lg:gap-x-10 lg:pb-24 lg:pt-10 xl:gap-x-16',
        ].join(' ')}
      >
        <div className="order-1 lg:col-span-7 lg:row-start-1 lg:self-end">
          <Eyebrow>{t('heroSignatureEyebrow')}</Eyebrow>
          {/* Arabic sizes need [dir=rtl] specificity: the rtl: variant is a
              zero-specificity :where() and loses to [dir=rtl] .t-hero. */}
          <h1
            id={titleId}
            className={[
              't-hero mt-4 text-ink-950 sm:mt-7',
              'max-sm:text-[14vw] max-sm:[[dir=rtl]_&]:text-[12.8vw] sm:max-lg:text-[12vw] sm:max-lg:[[dir=rtl]_&]:text-[10.4vw]',
              'lg:[[dir=rtl]_&]:text-[clamp(3.3rem,7.2vw,6.6rem)]',
            ].join(' ')}
          >
            <span className="block">{first}</span>
            {/* The spaces keep the words apart for search snippets and copy-paste. */}{' '}
            <span className="t-em block ps-[0.9em]">{turn}</span>{' '}
            <span className="block">{last}</span>
          </h1>
        </div>

        <HeroNiche
          onOpenProduct={onOpenProduct}
          className={[
            'order-2 mt-6 sm:mt-10',
            // Phone and tablet: 86% (64%) of the column, unless the screen is
            // too short for the poster — then as wide as its height allows.
            // --hero-rest is everything else above the button's foot: the
            // bars, eyebrow, headline (in vw), caption and button.
            // A phone narrows only the arch (the caption keeps the column);
            // a tablet narrows the whole figure and centres it, so the
            // caption sits under the arch, never gutter to gutter (the
            // min-width keeps the caption on one line at 640).
            '[--niche-ratio:3/3.3] [--hero-rest:calc(343px_+_39.5vw)] [[dir=rtl]_&]:[--hero-rest:calc(345px_+_44.5vw)]',
            '[--niche-w:clamp(58%,calc((100svh_-_var(--hero-rest))_*_3_/_3.3),86%)]',
            'sm:[--hero-rest:calc(400px_+_34vw)] sm:[[dir=rtl]_&]:[--hero-rest:calc(440px_+_36vw)]',
            'sm:[--niche-w:clamp(44%,calc((100svh_-_var(--hero-rest))_*_3_/_3.3),64%)]',
            'sm:max-lg:mx-auto sm:max-lg:w-[var(--niche-w)] sm:max-lg:min-w-[18rem]',
            // Desktop: the end column, no taller than the screen leaves room for.
            'lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-end lg:justify-self-end',
            'lg:w-[var(--niche-w)] lg:[--niche-ratio:3/4.2] lg:[--niche-w:min(100%,calc((100svh_-_300px)_*_3_/_4.2))]',
          ].join(' ')}
          archClassName="mx-auto !w-[var(--niche-w)] sm:!w-full"
        />

        <p className="t-lede order-4 mt-8 max-w-[36ch] text-snow-600 lg:order-none lg:col-span-6 lg:row-start-2 lg:mt-9 lg:max-w-[46ch]">
          {t('heroSignatureBody')}
        </p>

        <div className="order-3 mt-5 flex flex-wrap items-center gap-x-8 gap-y-5 sm:mt-8 lg:order-none lg:col-span-7 lg:row-start-3 lg:mt-10">
          <Link to={SHOP} className="btn-ink group">
            {t('home.hero.shopAll')}
            <Forward
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            />
          </Link>
          <LinkCta to={SCENT_FINDER}>{t('heroFinder')}</LinkCta>
        </div>
      </Wrap>
    </section>
  )
}
