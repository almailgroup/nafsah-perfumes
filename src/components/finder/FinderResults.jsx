import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Link2, Plus, RotateCcw } from 'lucide-react'
import { PageHead } from '../DocumentPage'
import { TryFirstBanner } from '../trust/TryFirst'
import { ArchVial } from '../ui/Arch'
import { MatchMeter } from './parts'
import { useMatchText, useReasonText } from './finder-utils'
import { useCart } from '../../context/cart-context'
import { PRODUCTS, fromPriceFils } from '../../data/products'
import { FAMILY_BY_ID, FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { QUESTIONS, optionOf, recommend, seeAllFamilies } from '../../lib/scent-finder'
import { classNames, formatMl, formatOrdinal, formatPrice } from '../../lib/format'

// How long a button says "Added" or "Link copied" before it resets.
const CONFIRM_MS = 1800

const LINK_BUTTON =
  't-eyebrow group inline-flex min-h-11 items-center gap-2 text-green-600 transition-colors duration-400 ease-house hover:text-ink-950'

const listFormats = new Map()
const joinList = (items, lang) => {
  if (!listFormats.has(lang)) listFormats.set(lang, new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }))
  return listFormats.get(lang).format(items)
}

/** A short-lived flag for "Added" / "Copied", with its timer cleared on unmount. */
function useConfirm() {
  const [on, setOn] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = () => {
    setOn(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOn(false), CONFIRM_MS)
  }
  return [on, flash]
}

/** A status message that clears itself, so adding the same thing twice is announced twice. */
function useAnnouncement() {
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const announce = (text) => {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), CONFIRM_MS)
  }
  return [message, announce]
}

/**
 * The vial in its arch: a larger mouse target for "view details", never a
 * second tab stop. The arch lifts with the card's hover, as the shop's do.
 */
function Vial({ product, formatId, onOpen, catalogue = true, className, ...arch }) {
  return (
    <div onClick={onOpen} className={classNames('cursor-pointer', className)}>
      <ArchVial
        product={product}
        formatId={formatId}
        catalogue={catalogue}
        className="w-full transition-transform duration-600 ease-house motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1"
        {...arch}
      />
    </div>
  )
}

/** One of the three closest: the match, why, the default format's price, and the two ways forward. */
function MatchCard({ result, rank, onOpenProduct }) {
  const { product, score, reasons } = result
  const { addItem } = useCart()
  const { lang, t, tr } = useLocale()
  const reasonText = useReasonText()
  const matchText = useMatchText()
  const uid = useId()
  const [added, flashAdded] = useConfirm()
  const [announcement, announce] = useAnnouncement()

  const name = tr(product.name)
  const format = product.formats[0]
  const formatName = tr(FORMAT_BY_ID[format.id])
  const sample = product.formats.find((entry) => FORMAT_BY_ID[entry.id]?.kind === 'sample' && entry !== format)
  const sampleName = sample ? tr(FORMAT_BY_ID[sample.id]) : ''
  // The product page opens on the format this card is pricing.
  const open = () => onOpenProduct(product, format.id)

  const add = (entry, entryName) => {
    addItem(product, entry.id)
    if (entry === format) flashAdded()
    announce(t('finder.results.added', { name, format: entryName }))
  }

  return (
    <li className="h-full">
      <article
        aria-labelledby={`${uid}-name`}
        className="group flex h-full animate-fade-up flex-col"
        style={{ animationDelay: `${rank * 80}ms` }}
      >
        {/* A niche in a wall: the paper arch stands on the panel's floor. */}
        <div className="panel relative flex justify-center px-6 pt-9 sm:pt-11">
          <span className="t-eyebrow absolute start-4 top-4 text-green-600 sm:start-5 sm:top-5">
            {formatOrdinal(rank, lang)}
          </span>
          <span className="t-eyebrow absolute end-4 top-4 max-w-[40%] truncate text-end text-snow-600 sm:end-5 sm:top-5">
            {tr(FAMILY_BY_ID[product.family]?.short)}
          </span>
          <Vial
            product={product}
            formatId={format.id}
            onOpen={open}
            tone="paper"
            ratio="3 / 4"
            lattice
            vial={0.58}
            floor={0.82}
            frameInset={7}
            className="w-[8.5rem] sm:w-[10.5rem]"
          />
        </div>

        <div className="flex flex-1 flex-col border-t border-gold-500/45 pt-6">
          <p aria-hidden="true" className="font-sans text-[15px] font-medium text-green-600 rtl:font-sans-ar">
            {matchText(score)}
          </p>
          <MatchMeter
            score={score}
            text={matchText(score)}
            label={t('finder.results.matchLabel')}
            className="mt-2.5"
          />

          <h3 id={`${uid}-name`} className="t-h3 mt-6 text-ink-950">
            {name}
          </h3>
          <p className="t-copy mt-1.5 text-snow-600">{tr(product.tagline)}</p>

          {reasons.length > 0 && (
            <div className="mt-5 border-t border-snow-200 pt-4">
              <h4 className="t-eyebrow text-snow-600">{t('finder.results.why')}</h4>
              <ul className="mt-3 space-y-2">
                {reasons.map((reason) => (
                  <li key={reason.key} className="t-small flex items-start gap-2.5 text-ink-950">
                    <Check aria-hidden="true" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-green-600" strokeWidth={1.75} />
                    <span>{reasonText(reason)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-auto pt-6">
            <p className="flex items-baseline justify-between gap-4 border-t border-snow-200 pt-4">
              <span className="t-eyebrow text-snow-600">
                {t('product.selection', { format: formatName, volume: formatMl(format.ml, lang) })}
              </span>
              <span className="t-figure whitespace-nowrap text-[1.2rem] text-ink-950">
                {formatPrice(format.priceFils, lang)}
              </span>
            </p>
            <div className="mt-4 grid gap-2 min-[480px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <button type="button" onClick={() => add(format, formatName)} className="btn-ink px-4">
                {added ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                {added ? t('added') : t('addToCart')}
                <span className="sr-only">
                  {' — '}
                  {name}, {formatName}
                </span>
              </button>
              <button type="button" onClick={open} aria-haspopup="dialog" className="btn-outline px-4">
                {t('viewDetails')}
                <span className="sr-only"> — {name}</span>
              </button>
            </div>
            {sample && (
              <button
                type="button"
                onClick={() => add(sample, sampleName)}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-start font-sans text-[14px] text-green-600 underline decoration-green-600/40 underline-offset-4 transition-colors duration-300 hover:text-ink-950 hover:decoration-ink-950 rtl:font-sans-ar"
              >
                <span>
                  {t('finder.results.sample', { format: sampleName })}
                  <span aria-hidden="true">{t('finder.results.priceSeparator')}</span>
                  <span className="whitespace-nowrap tabular-nums">{formatPrice(sample.priceFils, lang)}</span>
                  <span className="sr-only"> — {name}</span>
                </span>
              </button>
            )}
            <p role="status" className="sr-only">
              {announcement}
            </p>
          </div>
        </div>
      </article>
    </li>
  )
}

/** One of the next three: smaller, with the match and a way to the product page. */
function MoreCard({ result, rank, onOpenProduct }) {
  const { product, score } = result
  const { lang, t, tr } = useLocale()
  const matchText = useMatchText()
  const uid = useId()
  const open = () => onOpenProduct(product)

  return (
    <li className="h-full">
      <article
        aria-labelledby={`${uid}-name`}
        className="group flex h-full gap-4 border-t border-gold-500/45 pt-5 sm:gap-5"
      >
        <Vial
          product={product}
          formatId={product.formats[0].id}
          onOpen={open}
          catalogue={false}
          ratio="3 / 4"
          vial={0.62}
          floor={0.84}
          frameInset={5}
          className="w-20 shrink-0 self-start sm:w-24"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex items-baseline justify-between gap-3">
            <span className="t-eyebrow text-green-600">{formatOrdinal(rank, lang)}</span>
            <span className="t-eyebrow truncate text-snow-600">{tr(FAMILY_BY_ID[product.family]?.short)}</span>
          </p>
          <h3
            id={`${uid}-name`}
            className="mt-2 font-display text-[1.1875rem] font-normal leading-snug tracking-[-0.005em] text-ink-950 rtl:font-display-ar rtl:leading-[1.5] rtl:tracking-normal rtl:[word-spacing:.14em]"
          >
            {tr(product.name)}
          </h3>
          <p aria-hidden="true" className="mt-1 font-sans text-[14px] text-ink-950 rtl:font-sans-ar">
            {matchText(score)}
          </p>
          <MatchMeter score={score} text={matchText(score)} label={t('finder.results.matchLabel')} className="mt-2" />
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-4">
            <span className="t-eyebrow text-snow-600">
              {t('from')}{' '}
              <span className="t-figure whitespace-nowrap text-[15px] text-ink-950">
                {formatPrice(fromPriceFils(product), lang)}
              </span>
            </span>
            <button
              type="button"
              onClick={open}
              aria-haspopup="dialog"
              className="t-eyebrow border-b border-gold-500/70 pb-1 text-ink-950 transition-colors duration-400 ease-house hover:border-green-600 hover:text-green-600"
            >
              {t('viewDetails')}
              <span className="sr-only"> — {tr(product.name)}</span>
            </button>
          </div>
        </div>
      </article>
    </li>
  )
}

/**
 * The results: three closest with their reasons, three more, and the ways
 * on — the filtered catalogue, a fresh start, or the link to come back to.
 * Any answer can be changed from here; the list follows.
 */
export default function FinderResults({ answers, onEdit, onRestart, onSeeAll, onOpenProduct, headingRef }) {
  const { lang, t, tr, isRtl } = useLocale()
  const uid = useId()
  const [copied, flashCopied] = useConfirm()
  const results = useMemo(() => recommend(answers, PRODUCTS), [answers])
  const top = results.slice(0, 3)
  const more = results.slice(3, 6)
  const families = seeAllFamilies(answers, results)
  const Forward = isRtl ? ArrowLeft : ArrowRight
  const canCopy = typeof navigator !== 'undefined' && Boolean(navigator.clipboard?.writeText)

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(flashCopied, () => {})
  }

  return (
    <div className="animate-fade-in">
      <PageHead
        eyebrow={t('finder.results.eyebrow')}
        title={t('finder.results.title')}
        lede={t('finder.results.body')}
        titleRef={headingRef}
      />

      <section aria-labelledby={`${uid}-answers`} className="mt-8 sm:mt-10">
        <h2 id={`${uid}-answers`} className="t-eyebrow text-snow-600">
          {t('finder.results.answers')}
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {QUESTIONS.map((question, index) => {
            const option = optionOf(question.id, answers[question.id])
            if (!option) return null
            return (
              <li key={question.id}>
                <button
                  type="button"
                  onClick={() => onEdit(index)}
                  aria-label={t('finder.results.change', { question: tr(question.label), answer: tr(option) })}
                  className="inline-flex min-h-11 items-center gap-2.5 border border-gold-500/45 bg-snow-50 px-3.5 py-2 transition-colors duration-400 ease-house hover:border-green-600"
                >
                  <span className="t-eyebrow text-snow-600">{tr(question.label)}</span>
                  <span className="font-sans text-[14px] text-ink-950 rtl:font-sans-ar">{tr(option)}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="mt-3 flex flex-col items-start gap-x-6 gap-y-1 sm:flex-row sm:items-center">
          <p className="t-small max-w-xl text-snow-600">{t('finder.results.shareNote')}</p>
          {canCopy && (
            <button type="button" onClick={copyLink} className={classNames(LINK_BUTTON, 'shrink-0')}>
              {copied ? (
                <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Link2 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              {copied ? t('finder.results.copied') : t('finder.results.copyLink')}
            </button>
          )}
          <p role="status" className="sr-only">
            {copied ? t('finder.results.copied') : ''}
          </p>
        </div>
      </section>

      <ol className="mt-10 grid gap-x-6 gap-y-14 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
        {top.map((result, index) => (
          <MatchCard key={result.product.id} result={result} rank={index + 1} onOpenProduct={onOpenProduct} />
        ))}
      </ol>

      <div className="mt-12 sm:mt-14">
        <TryFirstBanner variant="inline" />
      </div>

      {more.length > 0 && (
        <section aria-labelledby={`${uid}-more`} className="mt-20 sm:mt-24">
          <h2 id={`${uid}-more`} className="t-h2x max-w-[20ch] text-balance text-ink-950">
            {t('finder.results.more')}
          </h2>
          <ol className="mt-8 grid gap-x-6 gap-y-8 sm:mt-10 md:grid-cols-3 xl:gap-x-8">
            {more.map((result, index) => (
              <MoreCard key={result.product.id} result={result} rank={index + 4} onOpenProduct={onOpenProduct} />
            ))}
          </ol>
        </section>
      )}

      <div className="mt-16 flex flex-col items-start gap-6 border-t border-gold-500/45 pt-9 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
        {families.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => onSeeAll(families)}
              aria-describedby={`${uid}-see-all`}
              className="btn-outline group"
            >
              {t('finder.results.seeAll')}
              <Forward
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                strokeWidth={1.5}
              />
            </button>
            <p id={`${uid}-see-all`} className="t-small mt-3 max-w-[60ch] text-snow-600">
              {t('finder.results.seeAllHint', {
                families: joinList(families.map((id) => tr(FAMILY_BY_ID[id])), lang),
              })}
            </p>
          </div>
        )}
        <button type="button" onClick={onRestart} className={LINK_BUTTON}>
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
          {t('finder.results.startAgain')}
        </button>
      </div>
    </div>
  )
}
