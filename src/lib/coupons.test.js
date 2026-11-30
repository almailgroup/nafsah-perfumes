import { describe, expect, it, vi } from 'vitest'
import { checkCoupon, couponDiscount, normalizeCode } from './coupons'
import { timeLeft } from './countdown'
import { cartTotals, detailLines } from '../context/cart-context'
import { PRODUCTS } from '../data/products'

const percent = { code: 'WELCOME10', type: 'percent', value: 10, expiresAt: Date.parse('2027-01-31T23:59:59+03:00'), minOrderFils: 50000, oncePerVisitor: true }
const fixed = { code: 'FIVE', type: 'fixed', value: 5, expiresAt: null, minOrderFils: 0, oncePerVisitor: false }
const coupons = [percent, fixed]
const before = Date.parse('2026-12-01T12:00:00+03:00')

describe('coupons', () => {
  it('reads a code however it was typed', () => {
    expect(normalizeCode('  welcome 10 ')).toBe('WELCOME10')
  })

  it('takes a percentage or a fixed amount off the merchandise, never below zero', () => {
    expect(couponDiscount(percent, 75000)).toBe(7500)
    expect(couponDiscount(percent, 75555)).toBe(7556)
    expect(couponDiscount(fixed, 75000)).toBe(5000)
    expect(couponDiscount(fixed, 3000)).toBe(3000)
    expect(couponDiscount(null, 75000)).toBe(0)
  })

  it('says why a code does not take: empty, unknown, expired, used, or below its minimum', () => {
    const at = (code, merchandiseFils, extra = {}) => checkCoupon(code, { merchandiseFils, now: before, coupons, ...extra }).status
    expect(at('', 75000)).toBe('empty')
    expect(at('NOPE', 75000)).toBe('unknown')
    expect(at('welcome10', 75000)).toBe('ok')
    expect(checkCoupon('WELCOME10', { merchandiseFils: 75000, now: before, coupons }).discountFils).toBe(7500)
    expect(at('WELCOME10', 75000, { now: Date.parse('2027-02-01T00:00:00+03:00') })).toBe('expired')
    expect(at('WELCOME10', 75000, { used: ['WELCOME10'] })).toBe('used')
    expect(at('FIVE', 75000, { used: ['FIVE'] })).toBe('ok')
    const short = checkCoupon('WELCOME10', { merchandiseFils: 40000, now: before, coupons })
    expect(short).toMatchObject({ status: 'minimum', shortFils: 10000 })
  })

  it('shows the saving in the bag’s total, or how far the order is from the minimum', () => {
    const product = PRODUCTS.find((p) => p.formats[0].priceFils >= 50000)
    const lines = detailLines([{ id: 'x', productId: product.id, formatId: product.formats[0].id, qty: 1 }])
    const without = cartTotals(lines)
    const withCoupon = cartTotals(lines, undefined, null, percent)
    expect(withCoupon.couponDiscountFils).toBe(couponDiscount(percent, without.merchandiseFils))
    expect(withCoupon.totalFils).toBe(without.totalFils - withCoupon.couponDiscountFils)
    const small = PRODUCTS.find((p) => p.formats[0].priceFils < 50000)
    const smallLines = detailLines([{ id: 'y', productId: small.id, formatId: small.formats[0].id, qty: 1 }])
    const waiting = cartTotals(smallLines, undefined, null, percent)
    expect(waiting.couponDiscountFils).toBe(0)
    expect(waiting.couponShortFils).toBe(50000 - waiting.merchandiseFils)
    expect(cartTotals([], undefined, null, percent).coupon).toBeNull()
  })
})

describe('countdown', () => {
  it('splits the time left into days, hours, minutes and seconds, never below zero', () => {
    const now = 0
    const ends = ((2 * 24 + 14) * 3600 + 5 * 60 + 31) * 1000
    expect(timeLeft(ends, now)).toEqual({ total: ends, days: 2, hours: 14, minutes: 5, seconds: 31 })
    expect(timeLeft(0, 1000).total).toBe(0)
  })
})

describe('deal end dates', () => {
  it('reads a Kuwait date and time, or a date as the end of that day', async () => {
    const { kuwaitMoment } = await vi.importActual('../data/deals')
    expect(kuwaitMoment('2026-12-31T23:59')).toBe(Date.parse('2026-12-31T20:59:00Z'))
    expect(kuwaitMoment('2027-01-31')).toBe(Date.parse('2027-01-31T20:59:59Z'))
    expect(kuwaitMoment('')).toBeNull()
    expect(kuwaitMoment('not a date')).toBeNull()
  })
})
