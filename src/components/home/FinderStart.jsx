import { useId } from 'react'
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react'
import { OPTION_ICONS } from '../finder/finder-utils'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { QUESTIONS } from '../../lib/scent-finder'
import { Link } from '../../router/RouterProvider'
import { SCENT_FINDER } from '../../router/router-context'
import { Eyebrow, Lozenge, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

const [FIRST, ...LATER] = QUESTIONS

/** The finder opened on its second question, with the first one answered. */
const finderHref = (optionId) =>
  `${SCENT_FINDER}?${new URLSearchParams({ [FIRST.id]: optionId }).toString()}`

/**
 * The Scent Finder, started on the homepage (docs/redesign.md §3.4), on the
 * snow-100 panel. The teaser's promise on the start side; on the end side
 * the finder's real first question with its four answers as large cards.
 * Each card is a link to /scent-finder?occasion=<id>, which opens on
 * question 2 with that answer kept. Under them, a quiet line naming the
 * four questions still to come.
 */
export default function FinderStart() {
  const { lang, t, tr, isRtl } = useLocale()
  const titleId = useId()
  const questionId = useId()
  const Forward = isRtl ? ArrowLeft : ArrowRight
  const total = QUESTIONS.length

  return (
    <section id="finder" aria-labelledby={titleId} className="panel py-12 sm:py-24">
      <Wrap className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-10 xl:gap-x-16">
        <div className="lg:col-span-5 lg:flex lg:flex-col">
          <Eyebrow>{t('finder.teaser.eyebrow')}</Eyebrow>
          <h2 id={titleId} className="t-h2x mt-5 max-w-[13ch] text-balance text-ink-950">
            {t('finder.teaser.title')}
          </h2>
          <p className="t-copy mt-5 max-w-[44ch] text-snow-600 sm:mt-6">{t('finder.teaser.body')}</p>
          {/* On a wide screen the duration rests on the same line as the questions still to come. */}
          <p className="t-eyebrow mt-6 flex items-center gap-2.5 text-snow-600 lg:mt-auto lg:max-w-[44ch] lg:border-t lg:border-gold-500/40 lg:pt-5">
            <Clock aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t('finder.teaser.duration')}
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
          <div className="flex items-baseline justify-between gap-6">
            <p className="t-eyebrow text-green-600">
              {t('home.finder.question', { n: formatNumber(1, lang), total: formatNumber(total, lang) })}
            </p>
            <p className="t-eyebrow text-snow-600">{tr(FIRST.label)}</p>
          </div>
          {/* Where the five questions stand: the first, about to be answered. */}
          <div
            aria-hidden="true"
            className="mt-4 grid gap-[2px]"
            style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
          >
            {QUESTIONS.map((question, index) => (
              <span key={question.id} className={classNames('h-px', index === 0 ? 'bg-green-600' : 'bg-gold-500/40')} />
            ))}
          </div>

          <h3 id={questionId} className="t-h3 mt-7 text-ink-950 sm:mt-10">
            {tr(FIRST.title)}
          </h3>

          <ul aria-labelledby={questionId} className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4">
            {FIRST.options.map((option, index) => {
              const Icon = OPTION_ICONS[option.icon]
              return (
                <Reveal as="li" key={option.id} delay={index * 80} className="min-w-0">
                  <Link
                    to={finderHref(option.id)}
                    className={classNames(
                      'group flex h-full flex-col border border-snow-200 bg-snow-50 p-4 transition-[border-color,box-shadow,transform] duration-600 ease-house sm:p-6',
                      'hover:-translate-y-0.5 hover:border-green-600/50 hover:shadow-[0_18px_40px_-30px_rgba(8,20,15,0.55)]',
                    )}
                  >
                    <span className="flex items-start justify-between gap-3">
                      {/* The answer's mark, in a small arch. */}
                      <span
                        aria-hidden="true"
                        className="arch relative grid h-10 w-8 shrink-0 place-items-end justify-center border border-gold-500/60 pb-1.5 text-green-600 sm:h-14 sm:w-10 sm:pb-2.5 transition-colors duration-600 ease-house group-hover:border-green-600 group-hover:bg-green-600 group-hover:text-snow-50"
                      >
                        {Icon && <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.25} />}
                      </span>
                      <Forward
                        aria-hidden="true"
                        strokeWidth={1.25}
                        className="mt-1 h-4 w-4 text-snow-600 transition-[transform,color] duration-600 ease-house group-hover:translate-x-1 group-hover:text-green-600 rtl:group-hover:-translate-x-1"
                      />
                    </span>
                    <span className="t-h3 mt-4 block text-[1.125rem] leading-snug text-ink-950 sm:mt-8 sm:text-[1.375rem] [[dir=rtl]_&]:text-[1.1875rem] sm:[[dir=rtl]_&]:text-[1.4rem]">
                      {tr(option)}
                    </span>
                    <span className="t-small mt-2 hidden text-snow-600 sm:block">{tr(option.hint)}</span>
                  </Link>
                </Reveal>
              )
            })}
          </ul>

          <p className="t-small mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-snow-600 sm:mt-8">
            <span className="text-ink-950">{t('home.finder.then')}</span>
            {LATER.map((question) => (
              <span key={question.id} className="inline-flex items-center gap-3">
                <Lozenge tone="outline" size={5} />
                {tr(question.label)}
              </span>
            ))}
          </p>
        </div>
      </Wrap>
    </section>
  )
}
