import { useEffect, useState } from 'react'
import { REMOTE_SURCHARGE_FILS } from '../../data/delivery'
import { AREAS } from '../../data/kuwait'
import { useLocale } from '../../i18n/locale-context'
import { deliveryPromise } from '../../lib/delivery'
import { classNames, formatPrice, formatWeekday } from '../../lib/format'

const MINUTE = 60 * 1000

// Any outlying area stands in for all of them in the caveat (as on DeliveryBadge).
const A_REMOTE_AREA = AREAS.find((area) => area.remote)?.id ?? null

/**
 * The current time, refreshed on each minute boundary and when the tab comes
 * back. A fixed `now` (tests, a frozen screenshot) switches the clock off.
 */
function useMinuteClock(fixed) {
  const [now, setNow] = useState(() => fixed ?? new Date())

  useEffect(() => {
    if (fixed) return undefined
    const tick = () => setNow(new Date())
    let interval = null
    // Kuwait is a whole number of hours from UTC, so its minutes turn when UTC's do.
    const align = setTimeout(() => {
      tick()
      interval = setInterval(tick, MINUTE)
    }, MINUTE - (Date.now() % MINUTE))
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(align)
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [fixed])

  return fixed ?? now
}

/**
 * The live delivery promise as one sentence, worked out on Kuwait time by
 * deliveryPromise():
 *
 *   before the cut-off   "Order in the next 3 h 12 min for delivery today"
 *   after it             "Order now for delivery tomorrow"
 *   before a rest day    "Order now for delivery on Saturday"
 *
 * and, under it, the outlying-area caveat with its real delay and fee
 * (caveat={false} leaves it out). Not a live region: it ticks every minute,
 * which would be noise read aloud.
 *
 * now        a fixed Date instead of the ticking clock (tests)
 * tone       'paper' (ink and snow-600) or 'green' (paper and snow-300)
 * className  on the wrapper
 */
export default function DeliveryLine({ now: fixed, caveat = true, tone = 'paper', className }) {
  const { lang, t, tc } = useLocale()
  const now = useMinuteClock(fixed)
  const promise = deliveryPromise({ now })

  let headline
  if (promise.type === 'same-day') {
    const h = Math.floor(promise.minutesToCutoff / 60)
    const m = promise.minutesToCutoff % 60
    const hours = h > 0 ? tc('delivery.hours', h) : ''
    const minutes = m > 0 ? tc('delivery.minutes', m) : ''
    const time = hours && minutes ? t('delivery.hoursMinutes', { hours, minutes }) : hours || minutes
    headline = t('home.promises.orderWithin', { time })
  } else if (promise.type === 'next-day') {
    headline = t('delivery.nextDay')
  } else {
    headline = t('delivery.later', { day: formatWeekday(promise.dateISO, lang) })
  }

  const onGreen = tone === 'green'
  const detail = caveat
    ? tc('delivery.remoteNote', deliveryPromise({ now, areaId: A_REMOTE_AREA }).daysAway, {
        fee: formatPrice(REMOTE_SURCHARGE_FILS, lang),
      })
    : null

  return (
    <div className={className} data-delivery={promise.type}>
      <p className={classNames('t-small flex items-baseline gap-2.5', onGreen ? 'text-snow-50' : 'text-ink-950')}>
        {/* A still mark for "this line is live", never a pulse: the page allows one ambient loop. */}
        <span
          aria-hidden="true"
          className={classNames(
            'inline-block h-1.5 w-1.5 shrink-0 -translate-y-px rounded-full',
            onGreen ? 'bg-gold-300' : 'bg-green-600',
          )}
        />
        <span>{headline}</span>
      </p>
      {detail && (
        <p className={classNames('t-small mt-2 ps-4', onGreen ? 'text-snow-300' : 'text-snow-600')}>{detail}</p>
      )}
    </div>
  )
}
