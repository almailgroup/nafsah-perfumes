import { useEffect, useId, useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { editFeature, editGrid } from './picks'
import ProductCard from '../product-card/ProductCard'
import QuickAdd from '../product-card/QuickAdd'
import { CATALOGUE_NUMBERS, PRODUCTS, fromPriceFils } from '../../data/products'
import { CONCENTRATION_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames, formatNumber, formatOrdinal, formatPrice } from '../../lib/format'
import { Link } from '../../router/RouterProvider'
import { SHOP } from '../../router/router-context'
import { ArchVial } from '../ui/Arch'
import { SectionHead, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

// Where the pinned plate rests: under the 76px header, with air.
const PIN_TOP = 116
// The least room left under it when it is taller than the screen.
const PIN_FOOT = 24

/**
 * A pinned column that may be taller than the screen: it rests PIN_TOP under
 * the top while it fits, and otherwise pins by its foot (top goes negative),
 * so its buttons are never held out of view. Sets --pin-top on the element.
 */
function usePinTop() {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const update = () => {
      const room = window.innerHeight - node.offsetHeight - PIN_FOOT
      node.style.setProperty('--pin-top', `${Math.min(PIN_TOP, room)}px`)
    }
    update()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(node)
    window.addEventListener('resize', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])
  return ref
}

/** A hair of rule between parts of a line ("No. 01 — Extrait"), the same in either script. */
function Dash() {
  return <span aria-hidden="true" className="inline-block h-px w-3 bg-current opacity-50" />
}

/** The feature plate: Oud Noir on a 4 : 5 arch, its description, from-price, View and quick-add. */
function FeaturePlate({ product, onOpen, className }) {
  const { lang, t, tr, isRtl } = useLocale()
  const nameId = useId()
  const Forward = isRtl ? ArrowLeft : ArrowRight
  const concentration = CONCENTRATION_BY_ID[product.concentration]
  const open = () => onOpen?.(product)

  return (
    <article
      aria-labelledby={nameId}
      className={classNames('group grid gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-1 lg:gap-y-0', className)}
    >
      {/* A larger mouse target for View; the keyboard has View itself. */}
      <div onClick={open} className="block w-full cursor-pointer">
        <ArchVial
          as="span"
          product={product}
          ratio="4 / 5"
          vial={0.56}
          lattice
          frameInset={12}
          className="w-full"
          vialClassName="transition-transform duration-800 ease-house group-hover:-translate-y-1.5"
        />
      </div>

      <div className="flex flex-col md:justify-end lg:mt-7">
        <div className="flex items-end justify-between gap-6 border-b border-snow-400/45 pb-4">
          <div className="min-w-0">
            <p className="t-eyebrow flex items-center gap-2.5 text-snow-600">
              <span>{t('trust.card.number', { number: formatOrdinal(CATALOGUE_NUMBERS[product.id], lang) })}</span>
              <Dash />
              <span>{tr(concentration?.short)}</span>
            </p>
            <h3 id={nameId} className="t-h3 mt-2 text-[1.75rem] text-ink-950 sm:text-[2rem] [[dir=rtl]_&]:text-[1.85rem] sm:[[dir=rtl]_&]:text-[2.1rem]">
              {tr(product.name)}
            </h3>
          </div>
          <p className="shrink-0 pb-1 text-end">
            <span className="t-eyebrow block text-snow-600">{t('from')}</span>
            <span className="t-figure mt-1 block text-ink-950">{formatPrice(fromPriceFils(product), lang)}</span>
          </p>
        </div>
        <p className="t-copy mt-5 max-w-[48ch] text-snow-600">{tr(product.description)}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="button" onClick={open} aria-haspopup="dialog" className="btn-ink group/view">
            {t('viewDetails')}
            <span className="sr-only">: {tr(product.name)}</span>
            <Forward
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover/view:translate-x-1 rtl:group-hover/view:-translate-x-1"
            />
          </button>
          <QuickAdd product={product} className="min-w-[15.5rem] flex-1 sm:max-w-[20rem]" />
        </div>
      </div>
    </article>
  )
}

/**
 * The fifth tile: every perfume. md and up, a black tile with the count
 * standing in an arch of fog hairline, lifting to ink-800 under the pointer;
 * on a phone, a full-width row. Its focus ring is the white ground's (not
 * .on-dark): the ring is drawn outside the tile, on white, where a white
 * ring would not show.
 */
function AllTile() {
  const { lang, t, isRtl } = useLocale()
  const Forward = isRtl ? ArrowLeft : ArrowRight
  const count = formatNumber(PRODUCTS.length, lang)
  return (
    <Link
      to={SHOP}
      aria-label={t('home.allCount', { count })}
      className={classNames(
        'group relative flex items-center gap-5 overflow-hidden bg-ink-950 px-5 py-4 text-snow-50 sm:gap-8 sm:px-8 sm:py-6 lg:px-10',
        'transition-colors duration-600 ease-house hover:bg-ink-800',
      )}
    >
      {/* The count in a slim arch. */}
      <span
        aria-hidden="true"
        className="arch relative grid h-16 w-11 shrink-0 place-items-center border border-snow-300/60 pt-3 sm:h-28 sm:w-[4.5rem]"
      >
        <span className="font-display text-[1.5rem] font-light leading-none text-snow-300 rtl:font-display-ar sm:text-[2.25rem]">
          {count}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="t-h3 block text-snow-50">{t('shop.title.all')}</span>
      </span>
      <span className="t-eyebrow hidden items-center gap-3 border-b border-snow-300/60 pb-2 text-snow-50 sm:inline-flex">
        {t('viewAll')}
        <Forward
          aria-hidden="true"
          strokeWidth={1.25}
          className="h-3.5 w-3.5 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
        />
      </span>
      <Forward
        aria-hidden="true"
        strokeWidth={1.25}
        className="h-4 w-4 shrink-0 text-snow-300 transition-transform duration-600 ease-house group-hover:translate-x-1 rtl:group-hover:-translate-x-1 sm:hidden"
      />
    </Link>
  )
}

/**
 * The house edit — "Where to begin" (docs/redesign.md §3.5).
 *
 * lg and up: the feature plate (Oud Noir) pinned on the start side while the
 * four cards and the all-perfumes tile pass beside it. md: the plate lies
 * across the top, plate beside its words, above the 2 × 2 grid. Phone: no
 * feature plate — the 2 × 2 grid, then the all-perfumes row.
 *
 * onOpenProduct  (product, formatId?) => void — opens the product page
 */
export default function Edit({ onOpenProduct }) {
  const { t } = useLocale()
  const titleId = useId()
  const feature = editFeature()
  const cards = editGrid()
  const pin = usePinTop()

  return (
    <section id="edit" aria-labelledby={titleId} className="bg-snow-50 py-12 sm:py-24">
      {/* lg and up the head sits over the cards, beside the top of the plate. */}
      <Wrap className="grid gap-y-8 sm:gap-y-14 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12 xl:gap-x-16">
        <SectionHead
          id={titleId}
          eyebrow={t('home.edit.eyebrow')}
          title={t('home.edit.title')}
          className="lg:col-span-7 lg:col-start-6 lg:row-start-1 xl:col-span-6 xl:col-start-7"
        />

        <div className="hidden md:block lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div ref={pin} className="lg:sticky lg:top-[var(--pin-top,116px)]">
            <Reveal>
              <FeaturePlate product={feature} onOpen={onOpenProduct} />
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 lg:row-start-2 xl:col-span-6 xl:col-start-7">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-14 xl:gap-x-8">
            {cards.map((product, index) => (
              <Reveal as="li" key={product.id} delay={(index % 2) * 90} className="min-w-0">
                <ProductCard product={product} onOpen={onOpenProduct} />
              </Reveal>
            ))}
          </ul>
          <div className="mt-7 sm:mt-14 lg:mt-12">
            <AllTile />
          </div>
        </div>
      </Wrap>
    </section>
  )
}
