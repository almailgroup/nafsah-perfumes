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
import { SAMPLE_ORDERS } from '../data/sample-orders'

describe('lookupOrder', () => {
  it('finds a sample order by its number, its email or its phone — any one', async () => {
    const [sample] = SAMPLE_ORDERS
    for (const query of [
      { orderNumber: sample.number, email: null, phone: null },
      { orderNumber: null, email: sample.email, phone: null },
      { orderNumber: null, email: null, phone: sample.phone },
    ]) {
      const result = await lookupOrder(query)
      expect(result.status).toBe('found')
      expect(result.orders.map((order) => order.number)).toEqual([sample.number])
      expect(result.orders[0].sample).toBe(true)
      expect(result.orders[0].totalFils).toBeGreaterThan(0)
      // Status and contents only: never an address line, email or phone.
      expect(JSON.stringify(result.orders[0])).not.toContain(sample.email)
      expect(JSON.stringify(result.orders[0])).not.toContain(sample.phone)
    }
  })

  it('finds nothing for details it does not hold', async () => {
    await expect(lookupOrder({ orderNumber: 'NFS-ZZZZZZ', email: null, phone: null })).resolves.toEqual({ status: 'not-found' })
    await expect(lookupOrder({ orderNumber: null, email: 'nobody@example.com', phone: null })).resolves.toEqual({ status: 'not-found' })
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
  it('needs the one detail chosen, in the right form', () => {
    expect(validateLookup({ method: 'order', value: '' })).toEqual({ value: 'account.err.required' })
    expect(validateLookup({ method: 'order', value: 'X1' })).toEqual({ value: 'account.err.orderNumber' })
    expect(validateLookup({ method: 'email', value: 'nope' })).toEqual({ value: 'account.err.email' })
    expect(validateLookup({ method: 'phone', value: '12345678' })).toEqual({ value: 'account.err.phone' })
    expect(validateLookup({ method: 'order', value: ORDER_EXAMPLE })).toEqual({})
    expect(validateLookup({ method: 'email', value: 'name@example.com' })).toEqual({})
    expect(validateLookup({ method: 'phone', value: '+965 5512 3456' })).toEqual({})
  })

  it('sends exactly that one detail, normalised', () => {
    expect(lookupQuery({ method: 'order', value: 'nfs 4k7m2q' })).toEqual({ orderNumber: 'NFS-4K7M2Q', email: null, phone: null })
    expect(lookupQuery({ method: 'email', value: ' Name@Example.com ' })).toEqual({ orderNumber: null, email: 'name@example.com', phone: null })
    expect(lookupQuery({ method: 'phone', value: '٥٥١٢ ٣٤٥٦' })).toEqual({ orderNumber: null, email: null, phone: '55123456' })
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
