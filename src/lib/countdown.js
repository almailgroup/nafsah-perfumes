/* The time left before a limited offer ends (components/promo/Countdown.jsx). */
const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** The time left until `endsAt` as { days, hours, minutes, seconds }, never below zero. */
export function timeLeft(endsAt, now) {
  const left = Math.max(0, endsAt - now)
  return {
    total: left,
    days: Math.floor(left / DAY),
    hours: Math.floor((left % DAY) / HOUR),
    minutes: Math.floor((left % HOUR) / MINUTE),
    seconds: Math.floor((left % MINUTE) / SECOND),
  }
}

