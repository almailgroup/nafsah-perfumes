import { useId, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { OPTION_ICONS } from './finder-utils'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'

/**
 * One question: where we are, the question, and its answers as large option
 * cards.
 *
 * The cards are an ARIA radiogroup with a roving tab stop. Arrow keys move
 * through them and select as they go (left and right follow the reading
 * direction), Home and End jump to the ends. Activating a card — a click, a
 * tap, Enter or Space — chooses it and moves on after a beat; browsing with
 * the arrows never does, so the keyboard can look before it leaps. Back and
 * Next are always there.
 */
export default function FinderQuestion({
  question,
  index,
  total,
  value,
  onChoose,
  onBack,
  onNext,
  nextLabel,
  headingRef,
}) {
  const { lang, t, tr, isRtl } = useLocale()
  const uid = useId()
  const titleId = `${uid}-title`
  const hintId = `${uid}-hint`
  const stepId = `${uid}-step`
  const refs = useRef([])
  const Back = isRtl ? ArrowRight : ArrowLeft
  const Forward = isRtl ? ArrowLeft : ArrowRight

  const options = question.options
  const selectedIndex = options.findIndex((option) => option.id === value)
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0
  const stepText = t('finder.step', { step: formatNumber(index + 1, lang), total: formatNumber(total, lang) })

  const onKeyDown = (event, at) => {
    const last = options.length - 1
    const forward = isRtl ? 'ArrowLeft' : 'ArrowRight'
    const backward = isRtl ? 'ArrowRight' : 'ArrowLeft'
    let next = null
    if (event.key === 'ArrowDown' || event.key === forward) next = at === last ? 0 : at + 1
    else if (event.key === 'ArrowUp' || event.key === backward) next = at === 0 ? last : at - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    refs.current[next]?.focus()
    onChoose(options[next].id, { advance: false })
  }

  return (
    <section aria-labelledby={titleId} className="animate-fade-in">
      <div className="flex items-baseline justify-between gap-6">
        {/* Not a live region: the screen is remounted per question, so the
            step is read as the description of the heading that takes focus. */}
        <p id={stepId} className="t-eyebrow text-ink-950">
          {stepText}
        </p>
        <p className="t-eyebrow text-end text-snow-600">{tr(question.label)}</p>
      </div>
      {/* Progress as steps, the homepage's hairlines: black where answered,
          a fog hairline ahead, each parted from the next by a 2px gap of white. */}
      <div
        role="progressbar"
        aria-label={t('finder.progress')}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-valuetext={stepText}
        className="mt-4 grid gap-[2px]"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, step) => (
          <span key={step} className={classNames(step <= index ? 'h-[2px] bg-ink-950' : 'mt-px h-px bg-snow-400/40')} />
        ))}
      </div>

      <h1
        id={titleId}
        ref={headingRef}
        tabIndex={-1}
        aria-describedby={stepId}
        className="t-h2x mt-10 max-w-[20ch] text-balance text-ink-950 outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-14"
      >
        {tr(question.title)}
      </h1>
      <p id={hintId} className="t-lede mt-5 max-w-[52ch] text-snow-600">
        {tr(question.hint)}
      </p>

      <div
        role="radiogroup"
        aria-labelledby={titleId}
        aria-describedby={hintId}
        className={classNames(
          'mt-8 grid gap-3 sm:mt-12 sm:gap-4 lg:gap-5',
          options.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3',
        )}
      >
        {options.map((option, at) => {
          const selected = at === selectedIndex
          const Icon = OPTION_ICONS[option.icon]
          return (
            <button
              key={option.id}
              ref={(node) => {
                refs.current[at] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={at === tabStop ? 0 : -1}
              onClick={() => onChoose(option.id, { advance: true })}
              onKeyDown={(event) => onKeyDown(event, at)}
              className={classNames(
                'group relative flex h-full w-full items-start gap-4 border p-4 text-start transition-[border-color,background-color,box-shadow,transform] duration-600 ease-house sm:flex-col sm:gap-0 sm:p-6',
                selected
                  ? 'border-ink-950 bg-snow-100 shadow-[inset_0_0_0_1px_theme(colors.ink.950)]'
                  : 'border-snow-200 bg-snow-50 hover:-translate-y-0.5 hover:border-ink-950/50 hover:shadow-[0_18px_40px_-30px_rgba(11,11,11,0.55)]',
              )}
            >
              {/* The answer's mark in a small arch, as on the homepage's first question. */}
              <span
                aria-hidden="true"
                className={classNames(
                  'arch relative grid h-12 w-9 shrink-0 place-items-end justify-center border pb-2 transition-colors duration-600 ease-house sm:h-14 sm:w-10 sm:pb-2.5',
                  selected
                    ? 'border-ink-950 bg-ink-950 text-snow-50'
                    : 'border-snow-400/60 text-ink-950 group-hover:border-ink-950',
                )}
              >
                {Icon && <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.25} />}
              </span>
              <span className="min-w-0 pe-6 sm:mt-8 sm:pe-0">
                <span className="t-h3 block text-[1.1875rem] leading-snug text-ink-950 sm:text-[1.375rem] [[dir=rtl]_&]:text-[1.1875rem] sm:[[dir=rtl]_&]:text-[1.4rem]">
                  {tr(option)}
                </span>
                <span className="t-small mt-1.5 block text-snow-600 sm:mt-2">{tr(option.hint)}</span>
              </span>
              {selected && (
                <Check
                  aria-hidden="true"
                  className="absolute end-4 top-4 h-4 w-4 text-ink-950 sm:end-5 sm:top-5"
                  strokeWidth={1.75}
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-snow-400/45 pt-6 sm:mt-14">
        <button
          type="button"
          onClick={onBack}
          className="t-eyebrow group inline-flex min-h-11 items-center gap-2 text-snow-600 transition-colors duration-400 ease-house hover:text-ink-950"
        >
          <Back
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:-translate-x-1 rtl:group-hover:translate-x-1"
            strokeWidth={1.5}
          />
          {t('finder.back')}
        </button>
        <div className="flex items-center gap-5">
          {!value && <p className="t-small hidden text-snow-600 sm:block">{t('finder.chooseOne')}</p>}
          <button type="button" onClick={onNext} disabled={!value} className="btn-ink group">
            {nextLabel}
            <Forward
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 group-disabled:translate-x-0 rtl:group-hover:-translate-x-1"
              strokeWidth={1.5}
            />
          </button>
        </div>
      </div>
    </section>
  )
}
