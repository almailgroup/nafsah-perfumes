/*
 * How the site moves the shopper itself — the router to a new page or an
 * in-page target, the shell to a homepage section, the skip link to <main>
 * — kept in one place so every jump focuses and scrolls by the same rules.
 * Plain functions, no React, so the router, App.jsx and the tests share them.
 */

/**
 * The behaviour for a scroll the site starts in script: 'smooth', or 'auto'
 * (a jump) when the shopper has asked for less motion. The stylesheet's
 * reduced-motion `scroll-behavior: auto` does not reach a behaviour passed
 * to scrollTo or scrollIntoView, so every glide asks here first.
 */
export function scrollBehavior() {
  return globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/**
 * Focus an element without moving the view. One that cannot take focus — a
 * <main>, a section — is made focusable only for as long as it holds focus.
 * Left focusable, a region pulls focus onto itself from every press on its
 * plain text, so a click on a filter's label inside <main> would blur the
 * popover holding it and close it before the click lands. A tabindex the
 * element already had is its own, and stays.
 */
export function focusQuietly(element) {
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1')
    const release = () => {
      // Leaving the window blurs the element but keeps it the active one:
      // it is still where the shopper is when they come back.
      if (element.ownerDocument?.activeElement === element) return
      element.removeEventListener('blur', release)
      element.removeAttribute('tabindex')
    }
    element.addEventListener('blur', release)
  }
  element.focus({ preventScroll: true })
}
