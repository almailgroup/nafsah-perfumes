import { useId } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { PageHead } from '../DocumentPage'
import { ArchVial } from '../ui/Arch'
import { Eyebrow } from '../ui/Ornament'
import { QuestionList } from './parts'
import { PRODUCTS_BY_ID } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { QUESTION_BY_ID } from '../../lib/scent-finder'

// One vial for each character the second question offers, so the arcade
// previews the choice rather than decorating the page.
const CHARACTER_FACES = {
  'heavy-oud': 'oud-noir',
  'fresh-blue': 'citron-de-mer',
  floral: 'rose-imperiale',
  'sweet-gourmand': 'qahwa',
}

/**
 * The opening screen: what the finder does and one way in (the page head),
 * then the four characters it will offer as a small arcade of arches beside
 * the five questions it will ask.
 */
export default function FinderIntro({ onStart, headingRef }) {
  const { t, tr, isRtl } = useLocale()
  const questionsId = useId()
  const Forward = isRtl ? ArrowLeft : ArrowRight

  return (
    <div className="animate-fade-in">
      <PageHead
        eyebrow={t('finder.name')}
        title={t('finder.intro.title')}
        lede={t('finder.intro.body')}
        titleRef={headingRef}
      >
        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 lg:mt-9">
          <button type="button" onClick={onStart} className="btn-ink group w-full sm:w-auto">
            {t('finder.intro.start')}
            <Forward
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              strokeWidth={1.5}
            />
          </button>
          <p className="t-small max-w-[34ch] text-snow-600">{t('finder.intro.note')}</p>
        </div>
      </PageHead>

      <div className="mt-12 grid gap-12 sm:mt-16 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
        {/* The four characters, each in its arch: decorative, the second question names them. */}
        <ul
          aria-hidden="true"
          className="grid grid-cols-4 gap-2.5 self-start sm:gap-5 lg:sticky lg:top-32 lg:col-span-5 lg:gap-4 xl:gap-6"
        >
          {Object.entries(CHARACTER_FACES).map(([character, productId]) => {
            const product = PRODUCTS_BY_ID[productId]
            return (
              <li key={character} className="flex min-w-0 flex-col items-center text-center">
                <ArchVial
                  product={product}
                  ratio="1 / 1.9"
                  vial={0.54}
                  floor={0.85}
                  lattice
                  frameInset={5}
                  catalogue={false}
                  className="w-full"
                />
                <span className="t-eyebrow mt-4 block text-snow-600 [[dir=rtl]_&]:text-[0.75rem] sm:[[dir=rtl]_&]:text-[0.8125rem]">
                  {tr(QUESTION_BY_ID.vibe.options.find((option) => option.id === character))}
                </span>
              </li>
            )
          })}
        </ul>

        <section aria-labelledby={questionsId} className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
          <Eyebrow as="h2" id={questionsId}>
            {t('finder.intro.questions')}
          </Eyebrow>
          <QuestionList className="mt-6" />
        </section>
      </div>
    </div>
  )
}
