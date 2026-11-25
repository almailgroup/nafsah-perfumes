import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useRouter } from '../../router/router-context'

/*
 * The header's behaviour, kept apart from its markup so the rules can be
 * read (and tested) on their own: the Perfumes panel is a disclosure — a
 * button and the panel it shows, not a dialog — and the search sheet and the
 * phone menu are dialogs (useOverlay) whose links must let the dialog hand
 * focus back before the next page takes it.
 */

/**
 * Whether a modal dialog — the cart, a fragrance, the search sheet, the
 * menu — is open. It is the top layer and takes Escape, not a disclosure
 * under it. Closed dialogs are inert (or unmounted), so they do not count.
 */
export function modalIsOpen(root = globalThis.document) {
  if (!root?.querySelectorAll) return false
  return [...root.querySelectorAll('[aria-modal="true"]')].some((node) => !node.closest('[inert]'))
}

/**
 * Escape on an open disclosure: close it and give focus back to the button
 * that opened it, so the keyboard carries on from where it was. Leaves the
 * key alone when the panel is shut, when something inside already used it
 * (a listbox calls preventDefault), mid-composition (an IME), or when a
 * dialog above is the one Escape belongs to. Returns whether it acted.
 */
export function dismissOnEscape(event, { open, close, opener, blocked = false }) {
  if (!open || event?.key !== 'Escape') return false
  if (event.defaultPrevented || event.isComposing || blocked) return false
  close()
  opener?.focus?.({ preventScroll: true })
  return true
}

/** Whether a pointer landed outside every one of `nodes` (missing nodes are ignored). */
export function isOutside(target, nodes) {
  if (!target) return false
  return nodes.every((node) => !node || !node.contains?.(target))
}

const HOVER_OPEN_MS = 140
const HOVER_CLOSE_MS = 220

/**
 * The Perfumes panel: opens on click (and, with a mouse on a wide screen,
 * after a short hover), closes on Escape with focus back on the button, on a
 * click outside it, when focus moves on past it, and on any navigation.
 *
 * Returns { open, toggle, close, rootRef, buttonRef, rootProps, buttonProps,
 * holdProps, scrimProps }. Put rootProps and rootRef on the element that
 * holds both the button and the panel, buttonRef and buttonProps on the
 * button, holdProps on the panel's body and scrimProps on the dimmed page
 * under it.
 */
export function useDisclosure() {
  const { key } = useRouter()
  const [open, setOpen] = useState(false)
  // 'hover' while the mouse alone is holding it open; 'click' once it has
  // been asked for, when only Escape, a click outside or a link shuts it.
  const how = useRef(null)
  const timer = useRef(null)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  const clearTimer = () => {
    clearTimeout(timer.current)
    timer.current = null
  }

  const close = useCallback(() => {
    clearTimeout(timer.current)
    how.current = null
    setOpen(false)
  }, [])

  const toggle = useCallback(() => {
    clearTimeout(timer.current)
    // A click on a panel the hover has just opened keeps it open: the
    // shopper was asking for what they can already see.
    if (open && how.current === 'hover') {
      how.current = 'click'
      return
    }
    how.current = open ? null : 'click'
    setOpen(!open)
  }, [open])

  // Any navigation — a link in the panel, back, forward — puts it away.
  const seenKey = useRef(key)
  useEffect(() => {
    if (seenKey.current === key) return
    seenKey.current = key
    close()
  }, [key, close])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      dismissOnEscape(event, { open, close, opener: buttonRef.current, blocked: modalIsOpen() })
    }
    const onPointerDown = (event) => {
      if (isOutside(event.target, [rootRef.current])) close()
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open, close])

  useEffect(() => clearTimer, [])

  const fromMouse = (event) => event.pointerType === 'mouse'

  const buttonProps = {
    onClick: toggle,
    onPointerEnter: (event) => {
      if (!fromMouse(event) || open) return
      clearTimer()
      timer.current = setTimeout(() => {
        how.current = 'hover'
        setOpen(true)
      }, HOVER_OPEN_MS)
    },
  }

  // The panel's own ground holds a hover-opened panel open; the dimmed page
  // under it lets it go (and a click there only closes it).
  const holdProps = {
    onPointerEnter: (event) => {
      if (fromMouse(event)) clearTimer()
    },
  }
  const scrimProps = {
    onPointerEnter: (event) => {
      if (!fromMouse(event) || how.current !== 'hover') return
      clearTimer()
      timer.current = setTimeout(close, HOVER_CLOSE_MS)
    },
    onClick: close,
  }

  const rootProps = {
    onPointerEnter: (event) => {
      // Back over the panel before it shut: keep it.
      if (fromMouse(event) && open) clearTimer()
    },
    onPointerLeave: (event) => {
      if (!fromMouse(event)) return
      clearTimer()
      if (open && how.current === 'hover') timer.current = setTimeout(close, HOVER_CLOSE_MS)
    },
    // Tabbing on past the last link of the panel folds it away; a click on
    // the panel's own ground (no related target) does not.
    onBlur: (event) => {
      if (open && event.relatedTarget && isOutside(event.relatedTarget, [event.currentTarget])) close()
    },
  }

  return { open, toggle, close, rootRef, buttonRef, rootProps, buttonProps, holdProps, scrimProps }
}

/**
 * Follow a link out of a dialog: shut the dialog first and let it hand
 * focus back to its opener (useOverlay does that as it closes), then go, so
 * the router's move of focus to the new page's <main> is the last word.
 * Done in the other order the dialog would pull focus back to the header
 * after the page had taken it.
 */
export function useCloseThenNavigate(close) {
  const { navigate } = useRouter()
  return useCallback(
    (to) => {
      // flushSync commits the close and runs its effects before navigate().
      flushSync(close)
      navigate(to)
    },
    [close, navigate],
  )
}

/** A plain left click, the only one a link takes over: every other click is the browser's. */
export const isPlainClick = (event) =>
  !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
