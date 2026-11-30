import { useEffect, useState } from 'react'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber } from '../../lib/format'
import { timeLeft } from '../../lib/countdown'

const SECOND = 1000

/**
 * "Ends in 2d 14h 05m 31s": a limited offer's time left, ticking each second
 * (src/data/deals.js DEALS_ENDS_AT). Its boxes show dashes until the page is
 * running in the browser, so a time frozen at build never shows; it hides
 * itself once the offer has ended. Screen readers get the time left as a
 * sentence, not a ticking clock.
 *
 * tone  'dark' (on the black banner) | 'paper'
 */
export default function Countdown({ endsAt, tone = 'dark', className }) {
  const { lang, t } = useLocale()
  const [now, setNow] = useState(null)

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), SECOND)
    return () => clearInterval(timer)
  }, [])

  if (!endsAt) return null
  const left = now === null ? null : timeLeft(endsAt, now)
  if (left && left.total <= 0) return null

  const dark = tone === 'dark'
  const two = (value) => formatNumber(value, lang, { minimumIntegerDigits: 2, useGrouping: false })
  const parts = [
    ['days', left ? formatNumber(left.days, lang) : '–'],
    ['hours', left ? two(left.hours) : '–'],
    ['minutes', left ? two(left.minutes) : '–'],
    ['seconds', left ? two(left.seconds) : '–'],
  ]

  return (
    <div className={classNames('relative flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <span className={classNames('t-eyebrow', dark ? 'text-snow-300' : 'text-snow-600')}>{t('shop.countdown.endsIn')}</span>
      <span aria-hidden="true" className="flex items-center gap-1.5">
        {parts.map(([unit, value]) => (
          <span
            key={unit}
            className={classNames(
              'inline-flex min-w-[2.75rem] flex-col items-center border px-1.5 py-1.5',
              dark ? 'border-snow-50/25 text-snow-50' : 'border-snow-300 text-ink-950',
            )}
          >
            <span className="t-figure text-[17px] leading-none tabular-nums">{value}</span>
            <span className={classNames('mt-1 font-sans text-[9.5px] uppercase tracking-[0.12em] rtl:font-sans-ar rtl:text-[11px] rtl:normal-case rtl:tracking-normal', dark ? 'text-snow-300' : 'text-snow-600')}>
              {t(`shop.countdown.${unit}`)}
            </span>
          </span>
        ))}
      </span>
      <span className="sr-only">
        {left
          ? t('shop.countdown.sr', {
              days: formatNumber(left.days, lang),
              hours: formatNumber(left.hours, lang),
              minutes: formatNumber(left.minutes, lang),
            })
          : ''}
      </span>
    </div>
  )
}
