import { useEffect, useRef } from 'react'

/**
 * Keeps an ambient loop (the lattice light breathing, bukhoor smoke) running
 * only while someone can see it: the returned ref goes on the loop's
 * container, and the hook sets `data-paused` on that element whenever it is
 * off screen, the tab is hidden, or the visitor prefers reduced motion. The
 * CSS in index.css holds every animation inside a [data-paused] element on
 * its current frame; under reduced motion the loops are not run at all and
 * show their still frame.
 *
 * The attribute is written straight to the element, so a pause or resume
 * costs no render. Leave `data-paused` itself out of the JSX. Where there is
 * no IntersectionObserver the loop is treated as on screen.
 *
 *   const ref = useAmbient()
 *   <div ref={ref}><span className="animate-breathe" /></div>
 *
 * `onChange(running)` is called whenever the state flips, for a loop driven
 * from script rather than CSS.
 */
export function useAmbient({ rootMargin = '0px', onChange } = {}) {
  const ref = useRef(null)
  const callback = useRef(onChange)
  useEffect(() => {
    callback.current = onChange
  })

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
    const observable = typeof IntersectionObserver !== 'undefined'
    let onScreen = !observable
    let running = null

    const apply = () => {
      const next = onScreen && !document.hidden && !motion?.matches
      if (next === running) return
      running = next
      if (next) node.removeAttribute('data-paused')
      else node.setAttribute('data-paused', '')
      callback.current?.(next)
    }

    apply()
    const observer = observable
      ? new IntersectionObserver(
          (entries) => {
            onScreen = entries.some((entry) => entry.isIntersecting)
            apply()
          },
          { rootMargin },
        )
      : null
    observer?.observe(node)
    document.addEventListener('visibilitychange', apply)
    motion?.addEventListener?.('change', apply)

    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', apply)
      motion?.removeEventListener?.('change', apply)
    }
  }, [rootMargin])

  return ref
}
