import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import {
  CART_KEY,
  CartContext,
  cartReducer,
  cartTotals,
  detailLines,
  GIFT_KEY,
  giftForCart,
  isLineFull,
  MAX_QTY,
  parseStoredGift,
  parseStoredLines,
  productById,
  readStoredCart,
  readStoredGift,
  sanitizeGift,
  toQty,
  writeStored,
} from './cart-context'
import { formatOf, isSoldOut } from '../data/products'
import { checkCoupon, findCoupon, readUsedCoupons } from '../lib/coupons'
import { lineId } from '../lib/format'

const DEV = Boolean(import.meta.env?.DEV)

const COUPON_KEY = 'nafsah.coupon.v1'
const readStoredCoupon = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(COUPON_KEY) || null
  } catch {
    return null
  }
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, readStoredCart)
  // A gift saved beside an empty cart was left behind by an abandoned order.
  const [gift, setGiftState] = useState(() => giftForCart(readStoredGift(), lines.length))
  /** The checkout's delivery area; a remote one adds the surcharge to the totals. */
  const [deliveryAreaId, setAreaState] = useState(null)
  const [isCartOpen, setCartOpen] = useState(false)
  /** Which part of the drawer to bring forward when it opens ('gift', or null). */
  const [cartSection, setCartSection] = useState(null)
  const [isCheckoutOpen, setCheckoutOpen] = useState(false)
  /** Bumped on every add so the header badge can pulse. */
  const [lastAddedAt, setLastAddedAt] = useState(0)

  useEffect(() => writeStored(CART_KEY, lines), [lines])
  useEffect(() => writeStored(GIFT_KEY, gift), [gift])

  // An emptied cart takes its gift with it, just as clearCart does.
  useEffect(() => {
    if (lines.length === 0) setGiftState((current) => giftForCart(current, 0))
  }, [lines.length])

  // addItem reads the lines as they are now, without being rebuilt on every change.
  const linesRef = useRef(lines)
  linesRef.current = lines

  // Keep every open tab on the same cart. Without this, a cart emptied by a
  // finished checkout in one tab is written back by the next change in another.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.storageArea && event.storageArea !== window.localStorage) return
      // key === null: the whole store was cleared.
      if (event.key === CART_KEY || event.key === null) {
        dispatch({ type: 'replace', lines: parseStoredLines(event.key === null ? null : event.newValue) })
      }
      if (event.key === GIFT_KEY || event.key === null) {
        const next = parseStoredGift(event.key === null ? null : event.newValue)
        setGiftState((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  /**
   * addItem(product, formatId, { qty = 1, gift = false, open = true }). `gift:
   * true` also switches gift mode on and opens the drawer on its gift panel;
   * `open: false` adds without opening the drawer (a suggestion added from the
   * product page or from inside the open bag). Returns true
   * when a bottle was added, false when its line already holds MAX_QTY (the
   * drawer still opens, on a cart that has not changed) or the product or
   * format is unknown.
   */
  const addItem = useCallback((product, formatId, { qty = 1, gift: asGift = false, open = true } = {}) => {
    const known = productById(product?.id)
    // A size marked sold out in the admin cannot go in the bag.
    if (!known || !formatOf(known, formatId) || isSoldOut(formatOf(known, formatId))) {
      if (DEV) console.warn(`[cart] ${product?.id} has no format "${formatId}"`)
      return false
    }
    const full = isLineFull(linesRef.current, lineId(known.id, formatId))
    if (!full) {
      dispatch({ type: 'add', productId: known.id, formatId, qty: toQty(qty) || 1 })
      setLastAddedAt(Date.now())
    }
    if (asGift) setGiftState((current) => sanitizeGift({ ...current, enabled: true }))
    if (open || asGift) {
      setCartSection(asGift ? 'gift' : null)
      setCartOpen(true)
    }
    return !full
  }, [])

  const setQty = useCallback((id, qty) => dispatch({ type: 'setQty', id, qty }), [])
  const removeItem = useCallback((id) => dispatch({ type: 'remove', id }), [])

  /** Empties the order: its lines and its gift details, which belong to that order. */
  const clearCart = useCallback(() => {
    dispatch({ type: 'clear' })
    setGiftState(sanitizeGift(null))
    setCouponCode(null)
  }, [])

  /** setGift(patch) merges; a function patch receives the current gift. */
  const setGift = useCallback(
    (patch) =>
      setGiftState((current) =>
        sanitizeGift({ ...current, ...(typeof patch === 'function' ? patch(current) : patch) }),
      ),
    [],
  )

  const setDeliveryAreaId = useCallback(
    (areaId) => setAreaState(typeof areaId === 'string' && areaId !== '' ? areaId : null),
    [],
  )

  // Also used directly as an onClick handler, so the argument may be an event.
  const openCart = useCallback((options) => {
    setCartSection(typeof options?.section === 'string' ? options.section : null)
    setCartOpen(true)
  }, [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  const openCheckout = useCallback(() => {
    setCartOpen(false)
    setCheckoutOpen(true)
  }, [])
  const closeCheckout = useCallback(() => setCheckoutOpen(false), [])

  const detailed = useMemo(() => detailLines(lines), [lines])
  // The coupon code applied to the order, kept with the bag. One that has
  // since expired or been used drops out of the totals.
  const [couponCode, setCouponCode] = useState(readStoredCoupon)
  useEffect(() => {
    try {
      if (couponCode) window.localStorage.setItem(COUPON_KEY, couponCode)
      else window.localStorage.removeItem(COUPON_KEY)
    } catch {
      // Storage blocked: the code holds for this visit.
    }
  }, [couponCode])
  const coupon = useMemo(() => {
    const found = findCoupon(couponCode)
    if (!found) return null
    const check = checkCoupon(found.code, { merchandiseFils: Number.MAX_SAFE_INTEGER, used: readUsedCoupons() })
    return check.status === 'ok' ? found : null
  }, [couponCode])

  const totals = useMemo(() => cartTotals(detailed, gift, deliveryAreaId, coupon), [detailed, gift, deliveryAreaId, coupon])
  const totalsRef = useRef(totals)
  totalsRef.current = totals

  /** Apply a code: → checkCoupon's result; applied when its status is 'ok'. */
  const applyCoupon = useCallback((code) => {
    const { subtotalFils, bundleDiscountFils } = totalsRef.current
    const result = checkCoupon(code, { merchandiseFils: subtotalFils - bundleDiscountFils, used: readUsedCoupons() })
    if (result.status === 'ok') setCouponCode(result.coupon.code)
    return result
  }, [])
  const removeCoupon = useCallback(() => setCouponCode(null), [])

  const value = useMemo(
    () => ({
      lines: detailed,
      totals,
      maxQty: MAX_QTY,
      addItem,
      setQty,
      removeItem,
      clearCart,
      gift,
      setGift,
      deliveryAreaId,
      setDeliveryAreaId,
      isCartOpen,
      openCart,
      closeCart,
      cartSection,
      isCheckoutOpen,
      openCheckout,
      closeCheckout,
      lastAddedAt,
      applyCoupon,
      removeCoupon,
    }),
    [
      detailed,
      totals,
      addItem,
      setQty,
      removeItem,
      clearCart,
      gift,
      setGift,
      deliveryAreaId,
      setDeliveryAreaId,
      isCartOpen,
      openCart,
      closeCart,
      cartSection,
      isCheckoutOpen,
      openCheckout,
      closeCheckout,
      lastAddedAt,
      applyCoupon,
      removeCoupon,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

