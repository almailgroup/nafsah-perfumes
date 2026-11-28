import { Check } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'

/**
 * Where the shopper is: numbered seals joined by hairlines — ornament grey
 * ahead, black once walked; the current seal is ink, like the button that moves
 * on. The current step carries aria-current="step"; a finished one is a
 * button back to it. Below
 * sm the names leave the row but stay in it for screen readers, and the
 * current one is spelled out underneath.
 *
 * `steps` = [{ id, label }]
 */
export default function StepRail({ steps, current, onSelect, disabled = false }) {
  const { lang, t } = useLocale()
  const n = (value) => formatNumber(value, lang)

  return (
    <nav aria-label={t('checkout.progress')}>
      <ol className="flex items-center gap-3">
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          const seal = (
            <>
              <span
                aria-hidden="true"
                className={classNames(
                  'grid h-7 w-7 shrink-0 place-items-center rounded-full border font-sans text-[12px] font-medium tabular-nums transition-colors duration-400 ease-house rtl:font-sans-ar',
                  done && 'border-ink-950 bg-snow-50 text-ink-950',
                  active && 'border-ink-950 bg-ink-950 text-snow-50',
                  !done && !active && 'border-snow-400/60 text-snow-600',
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={1.75} /> : n(index + 1)}
              </span>
              <span
                className={classNames(
                  't-eyebrow sr-only sm:not-sr-only',
                  active ? 'text-ink-950' : 'text-snow-600',
                  done && 'transition-colors duration-400 ease-house group-hover:text-snow-600',
                )}
              >
                {step.label}
              </span>
              {done && <span className="sr-only"> ({t('checkout.stepDone')})</span>}
            </>
          )

          return (
            <li
              key={step.id}
              aria-current={active ? 'step' : undefined}
              className={classNames('flex items-center gap-3', index < steps.length - 1 && 'flex-1')}
            >
              {done ? (
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  disabled={disabled}
                  aria-label={t('checkout.backTo', { step: step.label })}
                  className="group flex shrink-0 items-center gap-2.5 disabled:cursor-not-allowed"
                >
                  {seal}
                </button>
              ) : (
                <span className="flex shrink-0 items-center gap-2.5">{seal}</span>
              )}
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={classNames(
                    'h-px min-w-4 flex-1 transition-colors duration-600 ease-house',
                    done ? 'bg-ink-950' : 'bg-snow-400/40',
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
      <p aria-hidden="true" className="t-eyebrow mt-3 text-snow-600 sm:hidden">
        {t('checkout.stepOf', { current: n(current + 1), total: n(steps.length) })}
        {/* The Arabic comma is punctuation, not ornament: it keeps the line's own colour. */}
        <span className="text-snow-600">{t('product.sep')}</span>
        <span className="text-ink-950">{steps[current]?.label}</span>
      </p>
    </nav>
  )
}
