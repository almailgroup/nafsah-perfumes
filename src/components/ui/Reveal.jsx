import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { classNames } from '../../lib/format'

// Before paint in the browser; a plain effect (never run) when rendered to a string.
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Fades its content up into place the first time it scrolls into view —
 * opacity and transform only, on the house easing (index.css .reveal).
 *
 * Nothing is ever left hidden: the first render is fully visible, and the
 * element is only set back to its start state (before the first paint, so
 * nothing flickers) when an IntersectionObserver exists to bring it back and
 * the visitor has not asked for reduced motion. Something already scrolled
 * past — a restored scroll position — stays as it is.
 *
 *   <Reveal as="li" delay={120}>…</Reveal>
 *
 * as     the element to render ('div')
 * delay  ms before it moves, for a stagger (0)
 * y      how far below its place it starts, any CSS length ('22px')
 * Other props go to the element.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, y, className, style, children, ...rest }) {
  const ref = useRef(null)
  const [state, setState] = useState('shown')

  useBeforePaint(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    if (node.getBoundingClientRect().bottom < 0) return undefined

    setState('hidden')
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setState('shown')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -24px 0px' },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      setState('shown')
    }
  }, [])

  const vars = {}
  if (delay) vars['--reveal-delay'] = `${delay}ms`
  if (y !== undefined) vars['--reveal-y'] = typeof y === 'number' ? `${y}px` : y

  return (
    <Tag
      ref={ref}
      data-reveal={state}
      className={classNames('reveal', className)}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
