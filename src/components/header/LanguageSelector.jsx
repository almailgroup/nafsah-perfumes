import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { LANGUAGES } from '../../i18n/languages'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'

/**
 * The header's language selector: a compact button with the current
 * language's mark, opening a short list of the languages in LANGUAGES
 * (src/i18n/languages.js), each in its own script. Choosing one switches
 * the site through useLocale().toggle (with its blur veil). Closes on
 * Escape (focus back to the button), on a press outside and after a choice.
 */
export default function LanguageSelector({ className }) {
  const { lang, t, toggle } = useLocale()
  const [open, setOpen] = useState(false)
  const listId = useId()
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const current = LANGUAGES.find((entry) => entry.code === lang) ?? LANGUAGES[0]

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const choose = (code) => {
    setOpen(false)
    if (code !== lang) toggle()
  }

  return (
    <div
      ref={rootRef}
      className={classNames('relative', className)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          buttonRef.current?.focus()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        data-header="language"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t('nav.language', { current: current.label })}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-1 px-1.5 text-ink-950 transition-colors duration-300 hover:text-snow-600"
      >
        <Globe aria-hidden="true" className="hidden h-[17px] w-[17px] sm:block" strokeWidth={1.25} />
        <span
          lang={current.code}
          className={classNames(
            'min-w-[1.25rem] text-center leading-none',
            current.dir === 'rtl' ? 'font-sans-ar text-[16px]' : 'font-sans text-[12px] font-medium tracking-[0.08em]',
          )}
        >
          {current.short}
        </span>
        <ChevronDown aria-hidden="true" className={classNames('h-3 w-3 transition-transform', open && 'rotate-180')} strokeWidth={1.5} />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute end-0 top-full z-30 mt-2 min-w-[10rem] border border-snow-300 bg-snow-50 py-1.5 shadow-[0_24px_50px_-30px_rgba(11,11,11,0.55)]"
      >
        {LANGUAGES.map((entry) => {
          const on = entry.code === lang
          return (
            <li key={entry.code}>
              <button
                type="button"
                lang={entry.code}
                aria-current={on ? 'true' : undefined}
                onClick={() => choose(entry.code)}
                className={classNames(
                  'flex w-full items-center justify-between gap-4 px-4 py-2.5 text-start text-ink-950 transition-colors hover:bg-snow-100',
                  entry.dir === 'rtl' ? 'font-sans-ar text-[15px]' : 'font-sans text-[14px]',
                )}
              >
                {entry.label}
                {on && <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
