import { useEffect, useLayoutEffect, useRef } from 'react'
import { SHOP_DEFAULTS, parseShop, sameShop, sanitizeShop, shopHref, shopSearch } from '../../lib/shop-url'
import { COLLECTIONS, useRouter } from '../../router/router-context'

// Before paint in the browser; a plain effect where there is no window (the
// tests render to a string), which runs neither.
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * The address /shop should show for catalogue state: its ShopFilters
 * (useCatalogue().shopFilters) as a canonical query string — known values
 * only, in the fixed parameter order, defaults left out ('' for the whole
 * catalogue). Pure; the hook below and the tests share it.
 */
export const addressFor = (shopFilters) => shopSearch(shopFilters)

/**
 * Keeps /shop and its address in step (docs/redesign.md §5), both ways:
 *
 * - Read: on arrival and on every navigation that lands here — a header or
 *   footer link to another /shop address, back and forward — the address is
 *   parsed (parseShop) and replaces the catalogue's state (applyShop). The
 *   router's `key` marks those navigations; rewriting the query in place
 *   does not change it, so the page never reads back what it just wrote.
 * - Write: every change to the state rewrites the query string in place
 *   (replaceSearch, no history entry, no scroll), canonical, so a shared or
 *   reloaded address shows exactly the same grid and an unknown value in a
 *   pasted link is dropped from the bar.
 *
 * The read runs before paint, so state left over from another page (the
 * catalogue lives above the routes) never shows for a frame; the write
 * waits until the state has taken the address, so it never puts the old
 * state back in the bar.
 *
 * Every filter change replaces the history entry rather than pushing one:
 * a slider or a search field would otherwise leave one entry per step.
 * Back leaves /shop for the page before it, and forward returns to the
 * selection as it was left.
 */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/**
 * `preset`: on a collection page (/collections/<slug>), the collection's own
 * filters. They apply under whatever the address adds, the address keeps
 * only what goes beyond them, and a change that leaves the collection (a
 * different wearer, say) moves to the collection page that holds the new
 * filters (destinationFor), or to /shop with every filter in its address.
 */
export function useShopUrlSync(catalogue, preset = null) {
  const { search, key, replaceSearch, navigate } = useRouter()
  const { applyShop, shopFilters, filters } = catalogue
  const base = preset ? sanitizeShop(preset) : null

  // The latest values, for the read, which runs on navigation only.
  const latest = useRef({ search, shopFilters, filters, base })
  latest.current = { search, shopFilters, filters, base }

  // The filters object an address was applied over, until the state moves on.
  const pending = useRef(null)

  useBeforePaint(() => {
    const { search: address, shopFilters: current, filters: before, base: own } = latest.current
    const wanted = own ? sanitizeShop({ ...parseShop(address), ...presetOf(own) }) : parseShop(address)
    if (sameShop(wanted, current)) return
    pending.current = before
    applyShop(wanted)
  }, [key, applyShop])

  useEffect(() => {
    if (pending.current === filters) return
    pending.current = null
    const own = latest.current.base
    if (!own) {
      replaceSearch(addressFor(shopFilters))
      return
    }
    if (holds(own, shopFilters)) {
      // Still this collection: the address carries only what was added.
      replaceSearch(addressFor(beyond(own, shopFilters)))
    } else {
      navigate(destinationFor(shopFilters), { replace: true, scroll: false })
    }
  }, [filters, shopFilters, replaceSearch, navigate])
}

/** The fields a sanitised preset sets away from the defaults. */
function presetOf(base) {
  return Object.fromEntries(Object.entries(base).filter(([field, value]) => !same(value, SHOP_DEFAULTS[field])))
}

/** Whether the shop filters keep every field the collection sets. */
const holds = (base, shopFilters) =>
  Object.entries(presetOf(base)).every(([field, value]) => same(shopFilters[field], value))

/** The shop filters with the collection's own fields put back to the defaults. */
function beyond(base, shopFilters) {
  const extra = { ...shopFilters }
  for (const field of Object.keys(presetOf(base))) extra[field] = SHOP_DEFAULTS[field]
  return extra
}

/**
 * Where shop filters belong once they leave a collection: the collection
 * page that sets the most of them (the first in menu order on a tie), with
 * the rest in its query, or /shop when no collection sets any.
 */
export function destinationFor(shopFilters) {
  let best = null
  let most = 0
  for (const collection of COLLECTIONS) {
    const base = sanitizeShop(collection.filters)
    const size = Object.keys(presetOf(base)).length
    if (size > most && holds(base, shopFilters)) {
      best = { collection, base }
      most = size
    }
  }
  if (!best) return shopHref(shopFilters)
  const query = addressFor(beyond(best.base, shopFilters))
  return `${best.collection.path}${query ? `?${query.replace(/^\?/, '')}` : ''}`
}
