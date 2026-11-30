import { useId, useRef, useState } from 'react'
import StarInput from './StarInput'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import { whatsappHref } from '../../data/contact'
import { CATALOGUE_NUMBERS } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber, formatOrdinal } from '../../lib/format'
import { BODY_MIN, NAME_MAX, RATING_MAX } from '../../lib/reviews'

const SCALE = [1, 2, 3, 4, 5]
const FIELD =
  'w-full border border-snow-400 bg-snow-50 px-3.5 py-3 font-sans text-[16px] text-ink-950 placeholder:text-snow-600 focus:border-ink-950 focus:outline-none rtl:font-sans-ar'

/**
 * "Write a review": stars, a name and the review, sent to the house on
 * WhatsApp (src/data/contact.js) with every detail already written. The
 * house reads it and adds the reviews to show in the admin (Products →
 * Reviews), so what appears on the page has been checked.
 */
export default function WriteReview({ product, className }) {
  const { lang, t, tr } = useLocale()
  const uid = useId()
  const starsRef = useRef(null)
  const [stars, setStars] = useState(0)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const id = (part) => `${uid}-${part}`

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    if (stars < 1) found.stars = t('reviews.err.rating', { min: formatNumber(1, lang), max: formatNumber(RATING_MAX, lang) })
    if (!name.trim()) found.name = t('reviews.err.name')
    if ([...text.trim()].length < BODY_MIN) found.text = t('reviews.err.bodyShort', { min: formatNumber(BODY_MIN, lang) })
    setErrors(found)
    if (Object.keys(found).length) {
      if (found.stars) starsRef.current?.focus()
      return
    }
    const message = t('reviews.whatsapp.message', {
      product: tr(product.name),
      code: t('product.catalogueNo', { no: formatOrdinal(CATALOGUE_NUMBERS[product.id], lang) }),
      stars: '★'.repeat(stars) + '☆'.repeat(RATING_MAX - stars),
      rating: formatNumber(stars, lang),
      max: formatNumber(RATING_MAX, lang),
      text: text.trim(),
      name: name.trim(),
    })
    window.open(whatsappHref(message), '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  if (sent) {
    return (
      <p role="status" className={classNames('t-body border border-snow-300 px-5 py-4 text-ink-950', className)}>
        {t('reviews.whatsapp.thanks')}
      </p>
    )
  }

  const error = (key) =>
    errors[key] ? (
      <p id={id(`${key}-error`)} className="mt-2 font-sans text-[13px] text-ink-950 rtl:font-sans-ar">
        {errors[key]}
      </p>
    ) : null

  return (
    <form onSubmit={submit} noValidate className={classNames('grid gap-5 border border-snow-300 p-5', className)}>
      <div>
        <p id={id('stars-label')} className="t-eyebrow text-ink-950">
          {t('reviews.dim.overall')}
        </p>
        <div className="mt-2.5">
          <StarInput
            ref={starsRef}
            value={stars}
            onChange={setStars}
            labels={SCALE.map((n) => t(`reviews.scale.overall.${n}`))}
            labelledBy={id('stars-label')}
            describedBy={errors.stars ? id('stars-error') : undefined}
            invalid={Boolean(errors.stars)}
          />
        </div>
        {error('stars')}
      </div>
      <div>
        <label htmlFor={id('name')} className="t-eyebrow block text-ink-950">
          {t('reviews.whatsapp.name')}
        </label>
        <input
          id={id('name')}
          value={name}
          maxLength={NAME_MAX}
          autoComplete="given-name"
          onChange={(event) => setName(event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? id('name-error') : undefined}
          className={classNames(FIELD, 'mt-2')}
        />
        {error('name')}
      </div>
      <div>
        <label htmlFor={id('text')} className="t-eyebrow block text-ink-950">
          {t('reviews.whatsapp.text')}
        </label>
        <textarea
          id={id('text')}
          value={text}
          rows={4}
          dir="auto"
          onChange={(event) => setText(event.target.value)}
          aria-invalid={errors.text ? true : undefined}
          aria-describedby={errors.text ? id('text-error') : id('text-help')}
          className={classNames(FIELD, 'mt-2 resize-y')}
        />
        {error('text') ?? (
          <p id={id('text-help')} className="mt-2 font-sans text-[13px] text-snow-600 rtl:font-sans-ar">
            {t('reviews.whatsapp.help')}
          </p>
        )}
      </div>
      <button type="submit" className="btn-ink justify-self-start px-6">
        <WhatsAppIcon className="h-4 w-4" />
        {t('reviews.whatsapp.send')}
      </button>
    </form>
  )
}
