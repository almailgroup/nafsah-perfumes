import { useEffect, useRef, useState } from 'react'
import { Check, Gift, Plus } from 'lucide-react'
import { useCart } from '../../context/cart-context'
import { formatOf } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { cardOffer } from '../../lib/catalogue'
import { classNames, formatMl, formatNumber, formatPrice } from '../../lib/format'

// How long the button reads "Added" before it offers the bottle again.
const ADDED_MS = 1400

/**
 * How a format is named to a screen reader: "Full Bottle, 100 ml" (the way
 * the bag and the product page name a line), and "2 ml sample" for the vial.
 */
function spokenFormat(entry, lang, t, tr) {
  if (FORMAT_BY_ID[entry.id]?.kind === 'sample') return t('shop.card.sample', { vial: formatMl(entry.ml, lang) })
  return t('product.selection', { format: tr(FORMAT_BY_ID[entry.id]), volume: formatMl(entry.ml, lang) })
}

/**
 * Quick-add (docs/redesign.md §4): an ink outline button that adds one
 * format of a fragrance — "+ Add | 100 ml   KWD 119.000" — and opens the bag.
 *
 * product    the fragrance
 * formatId   the format it adds; by default the one the catalogue's default
 *            view offers first (lib/catalogue cardOffer: the full bottle, a
 *            tola for an attar). The card passes the one its view selects.
 * gift       add as a gift: the bag opens on its gift panel with gift mode on
 * tone       'paper' (default) or 'green' — the paper outline for a green band
 * shelf      true: slimmer (36px) where a mouse is the pointer, to rest on a
 *            plate's shelf under the vial; touch screens keep the 44px target
 * className  on the wrapper (size it; the button fills it)
 *
 * The button fits itself to its own width (a container query on the
 * wrapper), not the screen's, so the same card reads right in a two-column
 * phone grid, a four-column desktop grid or a feature plate: under 250px the
 * word "Add" gives way to the + alone, and under 170px the figures step down.
 *
 * Its accessible name says what it adds, the format and the price ("Add Oud
 * Noir, Full Bottle, 100 ml, KWD 119.000, to your bag"); the add is
 * announced in a status line, and a line already at the bag's maximum says
 * so instead. It never claims stock.
 */
export default function QuickAdd({ product, formatId, gift = false, tone = 'paper', shelf = false, className }) {
  const { addItem, maxQty } = useCart()
  const { lang, t, tr } = useLocale()
  const [added, setAdded] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const entry = (formatId && formatOf(product, formatId)) || cardOffer(product).format
  if (!entry) return null

  const name = tr(product.name)
  const format = spokenFormat(entry, lang, t, tr)
  const price = formatPrice(entry.priceFils, lang)
  const label = t(gift ? 'shop.card.addGiftLabel' : 'shop.card.addLabel', { name, format, price })
  const Icon = added ? Check : gift ? Gift : Plus

  const add = () => {
    // False when the line already holds the most a bag takes: nothing changed.
    const done = addItem(product, entry.id, { gift }) !== false
    setAdded(done)
    setAnnouncement(
      t(done ? 'trust.card.added' : 'trust.card.atMax', { name, format, max: formatNumber(maxQty ?? 10, lang) }),
    )
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setAdded(false)
      setAnnouncement('')
    }, ADDED_MS)
  }

  const onGreen = tone === 'green'
  // Container steps (the wrapper's width): figures 11.5px below 170px, the
  // word "Add" and its rule from 250px.
  const size = 'text-[11.5px] rtl:text-[12px] [@container(min-width:170px)]:text-[12.5px] [@container(min-width:170px)]:rtl:text-[13px]'

  return (
    <div className={classNames('[container-type:inline-size]', className)}>
      <button
        type="button"
        onClick={add}
        aria-label={label}
        className={classNames(
          'group/add flex min-h-11 w-full items-center justify-between border py-2.5 transition-colors duration-400 ease-house',
          shelf && '[@media(hover:hover)_and_(pointer:fine)]:min-h-9 [@media(hover:hover)_and_(pointer:fine)]:py-2',
          'gap-2 px-2.5 [@container(min-width:170px)]:px-3 [@container(min-width:250px)]:gap-3 [@container(min-width:250px)]:px-4',
          onGreen
            ? 'border-snow-50/80 text-snow-50 hover:bg-snow-50 hover:text-ink-950'
            : 'border-ink-950 bg-snow-50 text-ink-950 hover:bg-ink-950 hover:text-snow-50',
        )}
      >
        <span className="flex items-center gap-2 [@container(min-width:250px)]:gap-2.5">
          <Icon aria-hidden="true" strokeWidth={1.5} className="h-3.5 w-3.5 shrink-0" />
          <span
            className="t-eyebrow sr-only whitespace-nowrap !tracking-[0.14em] rtl:!tracking-normal [@container(min-width:250px)]:not-sr-only"
          >
            {added ? t('added') : t('shop.card.add')}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px shrink-0 bg-current opacity-30 [@container(min-width:250px)]:block"
          />
          <span className={classNames('whitespace-nowrap font-sans leading-none rtl:font-sans-ar', size)}>
            {formatMl(entry.ml, lang)}
          </span>
        </span>
        <span className={classNames('t-figure whitespace-nowrap font-normal leading-none', size)}>{price}</span>
      </button>
      {/* The button's own text changes too, but a screen reader does not
          re-read a button it has left for the bag. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
