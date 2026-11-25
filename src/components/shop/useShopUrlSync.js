import { useEffect, useLayoutEffect, useRef } from 'react'
import { parseShop, sameShop, shopSearch } from '../../lib/shop-url'
import { useRouter } from '../../router/router-context'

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
export function useShopUrlSync(catalogue) {
  const { search, key, replaceSearch } = useRouter()
  const { applyShop, shopFilters, filters } = catalogue

  // The latest values, for the read, which runs on navigation only.
  const latest = useRef({ search, shopFilters, filters })
  latest.current = { search, shopFilters, filters }

  // The filters object an address was applied over, until the state moves on.
  const pending = useRef(null)

  useBeforePaint(() => {
    const { search: address, shopFilters: current, filters: before } = latest.current
    const wanted = parseShop(address)
    if (sameShop(wanted, current)) return
    pending.current = before
    applyShop(wanted)
  }, [key, applyShop])

  useEffect(() => {
    if (pending.current === filters) return
    pending.current = null
    replaceSearch(addressFor(shopFilters))
  }, [filters, shopFilters, replaceSearch])
}
