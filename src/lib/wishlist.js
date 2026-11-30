/*
 * The wishlist: the fragrances a visitor has saved with the heart, kept in
 * this browser (localStorage), shared by every tab, and read by components
 * through useWishlist(). No account needed; it holds product ids only.
 */
import { useCallback, useSyncExternalStore } from 'react'

export const WISHLIST_KEY = 'nafsah.wishlist.v1'
const EMPTY = Object.freeze([])

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/** A stored value as a list of distinct ids, whatever was there. */
export function parseWishlist(raw) {
  try {
    const value = JSON.parse(raw)
    if (!Array.isArray(value)) return EMPTY
    return [...new Set(value.filter((id) => typeof id === 'string' && /^[a-z0-9-]{1,80}$/.test(id)))]
  } catch {
    return EMPTY
  }
}

let cache = null
const listeners = new Set()

function read() {
  if (cache) return cache
  const raw = storage()?.getItem(WISHLIST_KEY) ?? null
  cache = raw == null ? EMPTY : parseWishlist(raw)
  return cache
}

function write(ids) {
  cache = ids.length ? Object.freeze([...ids]) : EMPTY
  try {
    storage()?.setItem(WISHLIST_KEY, JSON.stringify(cache))
  } catch {
    // Storage full or blocked: the list still holds for this visit.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  const onStorage = (event) => {
    if (event.key !== WISHLIST_KEY && event.key !== null) return
    cache = null
    listener()
  }
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage)
  }
}

/** Add `id` if it is not saved, remove it if it is. Returns whether it is now saved. */
export function toggleWishlist(id) {
  const ids = read()
  const saved = !ids.includes(id)
  write(saved ? [id, ...ids] : ids.filter((entry) => entry !== id))
  return saved
}

/** Remove every saved id. */
export const clearWishlist = () => write([])

/**
 * { ids, has(id), toggle(id) }: the saved ids, newest first, kept in step
 * with every tab. Renders as empty where there is no browser (the build).
 */
export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY)
  const has = useCallback((id) => ids.includes(id), [ids])
  return { ids, has, toggle: toggleWishlist }
}
