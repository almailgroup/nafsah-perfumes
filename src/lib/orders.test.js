import { describe, expect, it } from 'vitest'
import {
  ORDER_EXAMPLE,
  isValidEmail,
  lookupOrder,
  lookupQuery,
  mobileRuleVars,
  normalizeOrderNumber,
  validateLookup,
} from './orders'
import { orderReference } from '../components/checkout/checkout-logic'

describe('lookupOrder', () => {
  it('is not connected: it resolves to unavailable, whatever it is asked', async () => {
    await expect(lookupOrder({ orderNumber: ORDER_EXAMPLE, email: 'name@example.com', phone: null })).resolves.toEqual({
      status: 'unavailable',
    })
    await expect(lookupOrder({ orderNumber: ORDER_EXAMPLE, email: null, phone: '55123456' })).resolves.toEqual({
      status: 'unavailable',
    })
  })
})

describe('normalizeOrderNumber', () => {
  it('reads a reference however it was typed', () => {
    expect(normalizeOrderNumber('NFS-7K3Q9M')).toBe('NFS-7K3Q9M')
    expect(normalizeOrderNumber(' nfs 7k3q9m ')).toBe('NFS-7K3Q9M')
    expect(normalizeOrderNumber('#7K3Q9M')).toBe('NFS-7K3Q9M')
    expect(normalizeOrderNumber('NFS-٧K٣Q٩M')).toBe('NFS-7K3Q9M')
    // Crockford: I and L are 1, O is 0.
    expect(normalizeOrderNumber('NFS-IL0O00')).toBe('NFS-110000')
  })

  it('accepts every reference the checkout issues', () => {
    for (let i = 0; i < 50; i += 1) {
      const reference = orderReference()
      expect(normalizeOrderNumber(reference)).toBe(reference)
    }
  })

  it('rejects anything else', () => {
    for (const bad of ['', 'NFS-', 'NFS-7K3Q9', 'NFS-7K3Q9MM', 'NFS-7K3U9M', 'ABC-7K3Q9M', null]) {
      expect(normalizeOrderNumber(bad), String(bad)).toBe('')
    }
  })
})

describe('validateLookup', () => {
  it('needs the order number and the chosen contact detail', () => {
    expect(validateLookup({ orderNumber: '', method: 'email', email: '' })).toEqual({
      orderNumber: 'account.err.required',
      email: 'account.err.required',
    })
    expect(validateLookup({ orderNumber: '', method: 'phone', phone: '' })).toEqual({
      orderNumber: 'account.err.required',
      phone: 'account.err.required',
    })
  })

  it('checks their form', () => {
    expect(validateLookup({ orderNumber: 'X1', method: 'email', email: 'nope' })).toEqual({
      orderNumber: 'account.err.orderNumber',
      email: 'account.err.email',
    })
    expect(validateLookup({ orderNumber: ORDER_EXAMPLE, method: 'phone', phone: '12345678' })).toEqual({
      phone: 'account.err.phone',
    })
    expect(validateLookup({ orderNumber: ORDER_EXAMPLE, method: 'email', email: 'name@example.com' })).toEqual({})
    expect(validateLookup({ orderNumber: ORDER_EXAMPLE, method: 'phone', phone: '+965 5512 3456' })).toEqual({})
  })

  it('sends exactly one contact detail, normalised', () => {
    expect(lookupQuery({ orderNumber: 'nfs 7k3q9m', method: 'email', email: ' Name@Example.com ', phone: '55123456' })).toEqual({
      orderNumber: ORDER_EXAMPLE,
      email: 'name@example.com',
      phone: null,
    })
    expect(lookupQuery({ orderNumber: ORDER_EXAMPLE, method: 'phone', email: 'x@y.z', phone: '٥٥١٢ ٣٤٥٦' })).toEqual({
      orderNumber: ORDER_EXAMPLE,
      email: null,
      phone: '55123456',
    })
  })
})

describe('helpers', () => {
  it('isValidEmail matches the checkout', () => {
    expect(isValidEmail(' name@example.com ')).toBe(true)
    expect(isValidEmail('name@example')).toBe(false)
  })

  it('mobileRuleVars writes the rule in the page’s digits', () => {
    expect(mobileRuleVars('en')).toEqual({ digits: '8', prefixes: '4, 5, 6 or 9' })
    expect(mobileRuleVars('ar')).toEqual({ digits: '٨', prefixes: '٤ أو ٥ أو ٦ أو ٩' })
  })
})
