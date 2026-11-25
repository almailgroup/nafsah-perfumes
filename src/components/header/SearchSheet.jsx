import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { fromPriceFils } from '../../data/products'
import { FAMILY_BY_ID } from '../../data/taxonomy'
import { useOverlay } from '../../hooks/useOverlay'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber, formatPrice } from '../../lib/format'
import { shopHref } from '../../lib/shop-url'
import { ArchVial } from '../ui/Arch'
import { LinkCta, Swatch, Wrap } from '../ui/Ornament'
import { NOTE_CHIPS, STOCKED_FAMILIES, searchCatalogue } from './counts'
import { isPlainClick, useCloseThenNavigate } from './disclosure'
import { OverlayLink } from './parts'

// Measuring needs the layout; on a server render there is none to wait for.
const useMeasureEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const CHIP =
  'inline-flex items-center gap-2.5 border border-snow-300 bg-snow-50 px-4 py-2.5 font-sans text-[14px] leading-none text-ink-950 transition-colors duration-300 hover:border-green-600 hover:text-green-600 rtl:font-sans-ar rtl:text-[14.5px] rtl:leading-tight'

/** The arrow keys walk the results; up from the first goes back to the field. */
function moveFocus(event, list, input) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const items = [...(list?.querySelectorAll('[data-result]') ?? [])]
  if (!items.length) return
  const at = items.indexOf(document.activeElement)
  event.preventDefault()
  if (event.key === 'ArrowDown') items[Math.min(items.length - 1, at + 1)]?.focus()
  else if (at <= 0) input?.focus()
  else items[at - 1]?.focus()
}

function Suggestions({ go }) {
  const { t, tr } = useLocale()
  const uid = useId()
  return (
    <div className="mt-9 grid gap-9 lg:mt-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div>
        <p id={`${uid}-families`} className="t-eyebrow text-snow-600">
          {t('nav.search.families')}
        </p>
        <ul aria-labelledby={`${uid}-families`} className="mt-4 flex flex-wrap gap-2">
          {STOCKED_FAMILIES.map((family) => (
            <li key={family.id}>
              <OverlayLink to={shopHref({ families: [family.id] })} go={go} className={CHIP}>
                <Swatch family={family.id} size={10} />
                {tr(family.short)}
              </OverlayLink>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p id={`${uid}-notes`} className="t-eyebrow text-snow-600">
          {t('nav.search.notes')}
        </p>
        <ul aria-labelledby={`${uid}-notes`} className="mt-4 flex flex-wrap gap-2">
          {NOTE_CHIPS.map((note) => (
            <li key={note.id}>
              <OverlayLink to={shopHref({ notes: [note.id] })} go={go} className={CHIP}>
                {tr(note)}
              </OverlayLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * The search sheet (docs/redesign.md §2): a full-width sheet under the bar
 * with one large line to type on. Before anything is typed it offers the
 * families and the notes most fragrances carry; as you type, up to six live
 * results — a small vial, the name, the family and the from-price — and a
 * way to every result on /shop. Enter goes to /shop?q=; a result opens the
 * fragrance's page (`onOpenProduct`). It is a dialog: focus stays inside
 * while it is open and goes back to the button that opened it (useOverlay).
 *
 * It stays mounted when shut (invisible and inert), so what was typed is
 * still there when it opens again.
 */
export default function SearchSheet({ open, onClose, onOpenProduct }) {
  const { lang, t, tc, tr } = useLocale()
  const uid = useId()
  const [query, setQuery] = useState('')
  const rootRef = useRef(null)
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const [top, setTop] = useState(0)
  const go = useCloseThenNavigate(onClose)

  useOverlay(open, onClose, panelRef)

  // The sheet hangs from the bar wherever the bar is (under the announcement
  // strip at the top of the page, at the very top once scrolled), and is never
  // taller than what is left of the screen below it.
  useMeasureEffect(() => {
    if (!open) return undefined
    const measure = () => setTop(Math.max(0, rootRef.current?.getBoundingClientRect().top ?? 0))
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [open])

  // Opened again: the field is selected, so typing replaces the old search.
  useEffect(() => {
    if (!open) return undefined
    const timer = setTimeout(() => inputRef.current?.select(), 80)
    return () => clearTimeout(timer)
  }, [open])

  const text = query.trim()
  const { results, total } = searchCatalogue(text)
  const everything = shopHref({ query: text })

  const submit = (event) => {
    event.preventDefault()
    inputRef.current?.blur()
    go(text ? everything : shopHref())
  }

  const choose = (product) => {
    // The fragrance's page takes over from the sheet, as a page would: the
    // sheet shuts (what was typed is kept) and closing the page brings the
    // shopper back to the search button.
    onClose()
    onOpenProduct?.(product)
  }

  return (
    <div
      ref={rootRef}
      {...(open ? {} : { inert: '', 'aria-hidden': true })}
      className={classNames(
        'absolute inset-x-0 top-full z-30 duration-400 ease-house',
        open ? 'visible opacity-100 transition-opacity' : 'invisible opacity-0 transition-[opacity,visibility]',
      )}
    >
      {/* A click anywhere off the sheet — the bar included — closes it; the
          page under it is dimmed, the bar is not. */}
      {open && (
        <>
          <div aria-hidden="true" onClick={onClose} className="fixed inset-0" />
          <div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-x-0 top-0 h-[100dvh] animate-fade-in bg-ink-950/30 backdrop-blur-sm"
          />
        </>
      )}

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('search')}
        tabIndex={-1}
        style={{ maxHeight: `calc(100dvh - ${top}px)` }}
        className={classNames(
          'relative overflow-y-auto overscroll-contain border-b border-gold-500/40 bg-snow-50 focus:outline-none',
          'shadow-[0_44px_70px_-52px_rgba(8,20,15,0.55)] transition-transform duration-600 ease-house',
          open ? 'translate-y-0' : '-translate-y-2',
        )}
      >
        <Wrap className="pb-10 pt-6 sm:pt-8 lg:pb-16 lg:pt-11">
          <form role="search" onSubmit={submit} className="mx-auto max-w-[68rem]">
            <div className="flex items-center gap-3 border-b border-ink-950/70 pb-2.5 transition-[border-color,box-shadow] duration-300 focus-within:border-green-600 focus-within:shadow-[0_1px_0_0_theme(colors.green.600)] sm:gap-5 lg:pb-4">
              <Search aria-hidden="true" strokeWidth={1.1} className="h-5 w-5 shrink-0 text-snow-600 lg:h-7 lg:w-7" />
              <label htmlFor={`${uid}-q`} className="sr-only">
                {t('search')}
              </label>
              <input
                ref={inputRef}
                id={`${uid}-q`}
                data-autofocus
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => moveFocus(event, listRef.current, inputRef.current)}
                placeholder={t('nav.search.hint')}
                className="min-w-0 flex-1 bg-transparent py-1 font-display text-[1.5rem] font-light leading-tight tracking-[-0.02em] text-ink-950 placeholder:text-snow-600/75 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-[1.875rem] lg:text-[2.625rem] rtl:font-sans-ar rtl:text-[1.375rem] rtl:font-light rtl:tracking-normal sm:rtl:text-[1.75rem] lg:rtl:text-[2.375rem]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={t('nav.search.close')}
                className="-me-2 grid h-11 w-11 shrink-0 place-items-center text-ink-950 transition-colors duration-300 hover:text-green-600"
              >
                <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>
            <p role="status" className="sr-only">
              {text ? (total ? tc('catalogue.count', total) : t('noMatch')) : ''}
            </p>

            {!text && <Suggestions go={go} />}

            {text && total === 0 && (
              <>
                <p className="t-h3 mt-10 text-ink-950">{t('noMatch')}</p>
                <Suggestions go={go} />
              </>
            )}

            {text && total > 0 && (
              <div className="mt-8 lg:mt-11">
                <p className="t-eyebrow text-snow-600">{tc('catalogue.count', total)}</p>
                <ul ref={listRef} className="mt-3 grid gap-x-10 md:grid-cols-2 lg:mt-4">
                  {results.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        data-result
                        onClick={() => choose(product)}
                        onKeyDown={(event) => moveFocus(event, listRef.current, inputRef.current)}
                        className="group flex w-full items-center gap-4 border-b border-snow-200 py-3 text-start sm:gap-5"
                      >
                        <ArchVial
                          as="span"
                          product={product}
                          ratio="3 / 4"
                          vial={0.76}
                          floor={0.84}
                          catalogue={false}
                          label={null}
                          frameInset={3}
                          caustic={false}
                          className="w-[46px] shrink-0 transition-transform duration-600 ease-house group-hover:-translate-y-0.5 lg:w-[52px]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[17px] font-normal leading-snug text-ink-950 transition-colors duration-300 group-hover:text-green-600 rtl:font-display-ar rtl:text-[17px]">
                            {tr(product.name)}
                          </span>
                          <span className="t-small mt-0.5 block text-snow-600">
                            {tr(FAMILY_BY_ID[product.family]?.short)}
                          </span>
                        </span>
                        <span className="shrink-0 text-end font-sans text-[13px] leading-snug text-ink-950 [font-feature-settings:'tnum'] rtl:font-sans-ar">
                          <span className="block text-snow-600">{t('from')}</span>
                          <span className="block">{formatPrice(fromPriceFils(product), lang)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <LinkCta
                    href={everything}
                    onClick={(event) => {
                      if (!isPlainClick(event)) return
                      event.preventDefault()
                      go(everything)
                    }}
                  >
                    {t('nav.search.showAll', { count: formatNumber(total, lang) })}
                  </LinkCta>
                </div>
              </div>
            )}
          </form>
        </Wrap>
      </div>
    </div>
  )
}
