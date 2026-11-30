/*
 * Coupon codes, managed in the admin (nafsah.com/admin → Offers & settings →
 * Coupons, saved to src/content/coupons.json).
 *
 * Each code takes a percentage or a fixed amount in KWD off the merchandise
 * (after any bundle saving; never below zero, never off delivery or the gift
 * box), from a minimum order, until the end of its expiry date in Kuwait.
 *
 * Until the shop has a server, codes are checked in the browser: they suit
 * public promotions, and "once per visitor" is kept by this browser. With a
 * backend and payment gateway, the same rules move to the server, which can
 * keep real usage limits.
 */
import CONTENT from '../content/coupons.json'
import { kuwaitMoment } from '../data/deals'

const fils = (kwd) => Math.round(Number(kwd || 0) * 1000)

/** A code as typed, made comparable: trimmed, upper case, no spaces. */
export const normalizeCode = (value) => String(value ?? '').trim().toUpperCase().replace(/\s+/g, '')

/** The active coupons, from the admin's file. */
export const COUPONS = (CONTENT.coupons ?? [])
  .filter((entry) => entry.active !== false && normalizeCode(entry.code) && Number(entry.value) > 0)
  .map((entry) => ({
    code: normalizeCode(entry.code),
    type: entry.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(entry.value),
    expiresAt: kuwaitMoment(entry.expires),
    minOrderFils: fils(entry.minOrder),
    oncePerVisitor: entry.oncePerVisitor !== false,
  }))

export const findCoupon = (code, coupons = COUPONS) => coupons.find((entry) => entry.code === normalizeCode(code)) ?? null

/** What a coupon takes off `merchandiseFils`, in whole fils. */
export function couponDiscount(coupon, merchandiseFils) {
  if (!coupon || merchandiseFils <= 0) return 0
  const off = coupon.type === 'fixed' ? fils(coupon.value) : Math.round((merchandiseFils * Math.min(coupon.value, 100)) / 100)
  return Math.max(0, Math.min(off, merchandiseFils))
}

/**
 * Whether `code` can be used on an order of `merchandiseFils` now.
 * → { status: 'ok', coupon, discountFils }
 *   { status: 'minimum', coupon, shortFils }   — below the minimum order
 *   { status: 'empty' | 'unknown' | 'expired' | 'used' }
 */
export function checkCoupon(code, { merchandiseFils, now = Date.now(), used = [], coupons = COUPONS } = {}) {
  if (!normalizeCode(code)) return { status: 'empty' }
  const coupon = findCoupon(code, coupons)
  if (!coupon) return { status: 'unknown' }
  if (coupon.expiresAt !== null && now > coupon.expiresAt) return { status: 'expired' }
  if (coupon.oncePerVisitor && used.includes(coupon.code)) return { status: 'used' }
  if (merchandiseFils < coupon.minOrderFils) return { status: 'minimum', coupon, shortFils: coupon.minOrderFils - merchandiseFils }
  return { status: 'ok', coupon, discountFils: couponDiscount(coupon, merchandiseFils) }
}

/* The codes this visitor has used on a placed order, kept in this browser. */
const USED_KEY = 'nafsah.coupons.used.v1'

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function readUsedCoupons() {
  try {
    const value = JSON.parse(storage()?.getItem(USED_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((code) => typeof code === 'string') : []
  } catch {
    return []
  }
}

export function markCouponUsed(code) {
  const normal = normalizeCode(code)
  if (!normal) return
  const used = readUsedCoupons()
  if (used.includes(normal)) return
  try {
    storage()?.setItem(USED_KEY, JSON.stringify([...used, normal]))
  } catch {
    // Storage blocked: nothing to keep.
  }
}
