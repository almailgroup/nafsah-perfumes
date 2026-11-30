import { useId, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import CardMedia from '../product-card/CardMedia'
import { Eyebrow } from '../ui/Ornament'
import { useCart } from '../../context/cart-context'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber, formatPrice } from '../../lib/format'
import { bundlesWith, suggestFor, suggestForCart, suggestedFormat, togetherFils } from '../../lib/suggestions'

const ROW = 'flex items-center gap-3.5 py-3'
const ADD =
  'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 border px-3.5 font-sans text-[12px] font-medium uppercase tracking-[0.1em] transition-colors duration-300 rtl:font-sans-ar rtl:text-[13px] rtl:normal-case rtl:tracking-normal'

/** A small picture of the fragrance: its photograph, or its drawn bottle. */
function Thumb({ product }) {
  return (
    <span aria-hidden="true" className="block w-14 shrink-0 sm:w-16">
      <CardMedia product={product} formatId={suggestedFormat(product).id} />
    </span>
  )
}

/** One suggestion: picture, name, kind and price, and its own Add. */
function SuggestionRow({ product, added, onAdd, onOpenProduct }) {
  const { lang, t, tr } = useLocale()
  const name = tr(product.name)
  const format = suggestedFormat(product)
  const price = formatPrice(format.priceFils, lang)
  return (
    <li className={ROW}>
      <Thumb product={product} />
      <span className="min-w-0 flex-1">
        <span className="t-eyebrow block truncate text-snow-600">{t(`shop.card.kind.${product.category ?? 'perfume'}`)}</span>
        {onOpenProduct ? (
          <button
            type="button"
            onClick={() => onOpenProduct(product, format.id)}
            className="tap mt-1 block max-w-full truncate text-start font-sans text-[15px] text-ink-950 hover:underline rtl:font-sans-ar"
          >
            {name}
          </button>
        ) : (
          <span className="mt-1 block truncate font-sans text-[15px] text-ink-950 rtl:font-sans-ar">{name}</span>
        )}
        <span className="t-figure mt-0.5 block text-[14px] text-ink-950">
          {price}
          {format.compareAtFils && (
            <s className="ms-2 text-[12.5px] text-snow-600">{formatPrice(format.compareAtFils, lang)}</s>
          )}
        </span>
      </span>
      <button
        type="button"
        onClick={() => onAdd(product)}
        aria-label={t('product.complete.addLabel', { name, price })}
        className={classNames(ADD, added ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-300 text-ink-950 hover:border-ink-950')}
      >
        {added ? <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} /> : <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />}
        {t(added ? 'product.complete.added' : 'product.complete.add')}
      </button>
    </li>
  )
}

/**
 * "Complete your order" on the product page: up to three fragrances to wear
 * with this one (lib/suggestions), each with its own Add, then "Buy
 * together": this fragrance and all of them at their combined price, in one
 * press. A gift set holding this fragrance is offered under them with its
 * saving. Adding here leaves the page open; the bag's badge counts it.
 */
export function CompleteOrderProduct({ product, onOpenProduct, className }) {
  const { lang, t, tr } = useLocale()
  const { addItem } = useCart()
  const headingId = useId()
  const [added, setAdded] = useState(() => new Set())
  const [status, setStatus] = useState('')
  const suggestions = suggestFor(product, { max: 3 })
  const sets = bundlesWith(product.id).slice(0, 1)
  if (!suggestions.length && !sets.length) return null

  const mark = (ids, message) => {
    setAdded((current) => new Set([...current, ...ids]))
    setStatus(message)
  }
  const addOne = (candidate) => {
    addItem(candidate, suggestedFormat(candidate).id, { open: false })
    mark([candidate.id], t('product.complete.addedOne', { name: tr(candidate.name) }))
  }
  const together = [product, ...suggestions]
  const addAll = () => {
    for (const candidate of together) addItem(candidate, suggestedFormat(candidate).id, { open: false })
    mark(together.map((candidate) => candidate.id), t('product.complete.addedAll'))
  }
  const addSet = (bundle) => {
    for (const item of bundle.items) addItem(item.product, item.format.id, { open: false })
    mark([`set:${bundle.id}`], t('product.complete.addedOne', { name: tr(bundle.name) }))
  }

  return (
    <section aria-labelledby={headingId} className={classNames('border-t border-snow-200 pt-8', className)}>
      <Eyebrow as="h3" id={headingId}>
        {t('product.complete.title')}
      </Eyebrow>
      <p className="t-small mt-2 text-snow-600">{t('product.complete.ledeProduct', { name: tr(product.name) })}</p>

      {suggestions.length > 0 && (
        <>
          <ul className="mt-3 divide-y divide-snow-200">
            {suggestions.map((candidate) => (
              <SuggestionRow
                key={candidate.id}
                product={candidate}
                added={added.has(candidate.id)}
                onAdd={addOne}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 bg-snow-100 px-4 py-3.5">
            <p className="font-sans text-[14px] text-ink-950 rtl:font-sans-ar">
              {t('product.complete.together', { count: formatNumber(together.length, lang) })}{' '}
              <span className="t-figure text-[15px]">{formatPrice(togetherFils(together), lang)}</span>
            </p>
            <button type="button" onClick={addAll} className="btn-ink px-5">
              <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
              {t('product.complete.addAll')}
            </button>
          </div>
        </>
      )}

      {sets.map((bundle) => (
        <div key={bundle.id} className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border border-snow-300 px-4 py-3.5">
          <p className="min-w-0 font-sans text-[14px] leading-snug text-ink-950 rtl:font-sans-ar">
            <span className="t-eyebrow block text-snow-600">{t('product.complete.set')}</span>
            <span className="mt-1 block">
              {tr(bundle.name)}
              {t('product.sep')}
              <span className="t-figure">{formatPrice(bundle.priceFils, lang)}</span>
            </span>
            {bundle.savingFils > 0 && (
              <span className="mt-0.5 block text-[13px] text-snow-600">
                {t('product.complete.setSave', { price: formatPrice(bundle.savingFils, lang) })}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => addSet(bundle)}
            className={classNames(
              ADD,
              added.has(`set:${bundle.id}`) ? 'border-ink-950 bg-ink-950 text-snow-50' : 'border-snow-300 text-ink-950 hover:border-ink-950',
            )}
          >
            {added.has(`set:${bundle.id}`) ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            {t(added.has(`set:${bundle.id}`) ? 'product.complete.added' : 'product.complete.addSet')}
          </button>
        </div>
      ))}
      <p role="status" className="sr-only">
        {status}
      </p>
    </section>
  )
}

/**
 * "Complete your order" in the bag: a gift set the bag holds part of, with
 * what it still needs and the saving that completes it, then up to three
 * fragrances suggested by what is in the bag, each with its own Add.
 */
export function CompleteOrderCart({ className }) {
  const { lang, t, tr } = useLocale()
  const { lines, addItem } = useCart()
  const headingId = useId()
  const { finish, products } = suggestForCart(lines, { max: 3 })
  if (!lines.length || (!finish && !products.length)) return null

  const addOne = (candidate) => addItem(candidate, suggestedFormat(candidate).id, { open: false })
  const finishSet = () => {
    for (const item of finish.missing) addItem(item.product, item.format.id, { open: false })
  }

  return (
    <section aria-labelledby={headingId} className={classNames('px-6 py-5', className)}>
      <h3 id={headingId} className="t-eyebrow text-ink-950">
        {t('product.complete.title')}
      </h3>
      {finish && (
        <div className="mt-3 flex items-center justify-between gap-4 bg-snow-100 px-4 py-3.5">
          <p className="min-w-0 font-sans text-[13.5px] leading-snug text-ink-950 rtl:font-sans-ar">
            {t('product.complete.finishSet', {
              names: finish.missing.map((item) => tr(item.product.name)).join(t('product.sep')),
              set: tr(finish.bundle.name),
              price: formatPrice(finish.bundle.savingFils, lang),
            })}
          </p>
          <button type="button" onClick={finishSet} className={classNames(ADD, 'border-ink-950 bg-ink-950 text-snow-50 hover:bg-ink-800')}>
            <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
            {t('product.complete.add')}
          </button>
        </div>
      )}
      {products.length > 0 && (
        <ul className="mt-2 divide-y divide-snow-200">
          {products.map((candidate) => (
            <SuggestionRow key={candidate.id} product={candidate} added={false} onAdd={addOne} />
          ))}
        </ul>
      )}
    </section>
  )
}
