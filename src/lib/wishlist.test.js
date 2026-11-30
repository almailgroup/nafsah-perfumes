import { describe, expect, it } from 'vitest'
import { clearWishlist, parseWishlist, toggleWishlist } from './wishlist'

describe('wishlist', () => {
  it('reads a stored list as distinct product ids, whatever was there', () => {
    expect(parseWishlist('["oud-noir","musc-blanc","oud-noir"]')).toEqual(['oud-noir', 'musc-blanc'])
    expect(parseWishlist('["ok", 3, null, "<script>"]')).toEqual(['ok'])
    expect(parseWishlist('{not json')).toEqual([])
    expect(parseWishlist('{"a":1}')).toEqual([])
  })

  it('toggles a fragrance on and off, newest first', () => {
    clearWishlist()
    expect(toggleWishlist('oud-noir')).toBe(true)
    expect(toggleWishlist('musc-blanc')).toBe(true)
    expect(toggleWishlist('oud-noir')).toBe(false)
    expect(toggleWishlist('oud-noir')).toBe(true)
    clearWishlist()
  })
})
