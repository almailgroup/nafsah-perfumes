import { useLocale } from '../../i18n/locale-context'
import { QUESTIONS } from '../../lib/scent-finder'
import { classNames, formatOrdinal } from '../../lib/format'

/**
 * The house meter for a match score: a green measure on a pale green track,
 * square at zero and rounded at the data end only. The score is always
 * written beside it; the bar illustrates the number, never replaces it.
 */
export function MatchMeter({ score, text, label, className }) {
  const share = Math.min(100, Math.max(0, score))
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={share}
      aria-valuetext={text}
      className={classNames('relative h-1 bg-green-600/10', className)}
    >
      <div
        className={classNames('absolute inset-y-0 start-0 bg-green-600', share < 100 && 'rounded-e-[4px]')}
        style={{ width: `${share}%` }}
      />
    </div>
  )
}

/**
 * The five questions as a numbered list, so the intro shows what is about to
 * be asked: the number, the question, and its answers joined by the house
 * separator (an Arabic comma in Arabic). `tone` is the ground it sits on.
 */
export function QuestionList({ tone = 'paper', className }) {
  const { lang, t, tr } = useLocale()
  const onGreen = tone === 'green'
  return (
    <ol className={classNames('border-t', onGreen ? 'border-gold-300/45' : 'border-gold-500/45', className)}>
      {QUESTIONS.map((question, index) => (
        <li
          key={question.id}
          className={classNames(
            'grid grid-cols-[2.5rem_1fr] gap-4 border-b py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:py-6',
            onGreen ? 'border-snow-50/15' : 'border-snow-200',
          )}
        >
          <span className={classNames('t-eyebrow pt-2', onGreen ? 'text-gold-300' : 'text-green-600')}>
            {formatOrdinal(index + 1, lang)}
          </span>
          <div className="min-w-0">
            <p className={classNames('t-h3', onGreen ? 'text-snow-50' : 'text-ink-950')}>{tr(question.title)}</p>
            <p className={classNames('t-small mt-1.5', onGreen ? 'text-snow-200' : 'text-snow-600')}>
              {question.options.map((option) => tr(option)).join(t('product.sep'))}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
