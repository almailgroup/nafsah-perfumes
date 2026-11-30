import { useEffect, useRef, useState } from 'react'
import { useCart } from '../../context/cart-context'
import { formatOf, isSoldOut } from '../../data/products'
import { FORMAT_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { cardOffer } from '../../lib/catalogue'
import { formatMl, formatNumber, formatPrice } from '../../lib/format'

// How long a button reads "Added" before it offers the bottle again.
export const ADDED_MS = 1500

/**
 * How a format is named to a screen reader: "Full Bottle, 100 ml" (the way
 * the bag and the product page name a line), and "2 ml sample" for the vial.
 */
export function spokenFormat(entry, lang, t, tr) {
  if (FORMAT_BY_ID[entry.id]?.kind === 'sample') return t('shop.card.sample', { vial: formatMl(entry.ml, lang) })
  return t('product.selection', { format: tr(FORMAT_BY_ID[entry.id]), volume: formatMl(entry.ml, lang) })
}

/**
 * What the card's Add to cart button and QuickAdd share: the format they
 * add, the accessible name (shop.card.addLabel / addGiftLabel: the product,
 * the format and the price), the add itself, the brief "Added" state and the
 * status line that announces it.
 *
 * product    the fragrance
 * formatId   the format to add; by default the one the catalogue's default
 *            view offers first (lib/catalogue cardOffer)
 * gift       add as a gift: the bag opens on its gift panel with gift mode on
 *
 * Returns { entry, label, price, added, announcement, add, soldOut }; a
 * sold-out size (set in the admin) adds nothing and is named as sold out. `entry` is null
 * when the fragrance has no format to sell (the caller renders nothing).
 * The add goes through useCart().addItem(product, formatId, { gift }), which
 * also opens the bag; a line already at the bag's maximum is announced as
 * such and does not flip to "Added". It never claims stock.
 */
export function useAddToCart(product, formatId, { gift = false } = {}) {
  const { addItem, maxQty } = useCart()
  const { lang, t, tr } = useLocale()
  const [added, setAdded] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const entry = (formatId && formatOf(product, formatId)) || (product.formats?.length ? cardOffer(product).format : null)
  if (!entry) return { entry: null }

  const name = tr(product.name)
  const format = spokenFormat(entry, lang, t, tr)
  const price = formatPrice(entry.priceFils, lang)
  const soldOut = isSoldOut(entry)
  const label = soldOut
    ? t('shop.card.soldOutLabel', { name, format })
    : t(gift ? 'shop.card.addGiftLabel' : 'shop.card.addLabel', { name, format, price })

  const add = () => {
    if (soldOut) return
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

  return { entry, label, price, added, announcement, add, soldOut }
}
