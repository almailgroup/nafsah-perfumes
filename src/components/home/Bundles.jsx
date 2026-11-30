import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { useCart } from '../../context/cart-context'
import { useLocale } from '../../i18n/locale-context'
import { BUNDLES_ON_SALE } from '../../lib/bundles'
import { classNames, formatPrice } from '../../lib/format'
import CardMedia from '../product-card/CardMedia'
import { SectionHead, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'
import ScrollRow from './ScrollRow'

/** One bundle: its fragrances side by side, its name and line, the price, the saving and one add. */
function BundleCard({ bundle, onOpenProduct }) {
  const { lang, t, tr } = useLocale()
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const uid = useId()
  const name = tr(bundle.name)
  const price = formatPrice(bundle.priceFils, lang)

  const add = () => {
    for (const item of bundle.items) addItem(item.product, item.format.id)
    setAdded(true)
  }

  return (
    <article aria-labelledby={`${uid}-name`} className="flex h-full flex-col border border-snow-300 bg-snow-50">
      <div className="grid grid-cols-2 gap-px bg-snow-200">
        {bundle.items.map(({ product, format }) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onOpenProduct?.(product, format.id)}
            aria-haspopup="dialog"
            className="group overflow-hidden bg-snow-50 pb-3 text-center"
          >
            <CardMedia product={product} formatId={format.id} zoom="transition-transform duration-600 ease-house group-hover:scale-[1.03] motion-reduce:transition-none" />
            <span className="t-small mt-3 block text-ink-950 transition-colors group-hover:text-snow-600">
              {tr(product.name)}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 id={`${uid}-name`} className="t-h3 text-ink-950">
          {name}
        </h3>
        <p className="t-small mt-2 text-snow-600">{tr(bundle.blurb)}</p>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-5">
          <span className="t-figure text-[17px] text-ink-950">{price}</span>
          <s className="t-figure text-[13px] text-snow-600">
            <span className="sr-only">{t('shop.bundle.instead', { price: '' })}</span>
            {formatPrice(bundle.regularFils, lang)}
          </s>
          <span className="t-eyebrow text-[10px] text-ink-950 rtl:text-[12px]">
            {t('shop.bundle.save', { amount: formatPrice(bundle.savingFils, lang) })}
          </span>
        </p>
        <button
          type="button"
          onClick={add}
          aria-label={t('shop.bundle.addLabel', { name, price })}
          className="btn-ink mt-5 w-full gap-2"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
          {t('shop.bundle.add')}
        </button>
        <p role="status" className="sr-only">
          {added ? t('shop.bundle.added') : ''}
        </p>
      </div>
    </article>
  )
}

/**
 * Every bundle on sale, as cards: one column on a phone, three from lg (the
 * bundles collection page).
 */
export function BundleGrid({ onOpenProduct, className }) {
  return (
    <ul className={classNames('grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6', className)}>
      {BUNDLES_ON_SALE.map((bundle, index) => (
        <Reveal as="li" key={bundle.id} delay={index * 80} className="min-w-0">
          <BundleCard bundle={bundle} onOpenProduct={onOpenProduct} />
        </Reveal>
      ))}
    </ul>
  )
}

/**
 * Every bundle on sale in one row to scroll through (the homepage): most of
 * a card on a phone, two on a tablet, three from lg.
 */
function BundleRow({ label, onOpenProduct, className }) {
  return (
    <ScrollRow label={label} className={classNames('gap-4 sm:gap-5 lg:gap-6', className)}>
      {BUNDLES_ON_SALE.map((bundle, index) => (
        <Reveal
          as="li"
          key={bundle.id}
          delay={index * 80}
          className="w-[84%] min-w-0 shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]"
        >
          <BundleCard bundle={bundle} onOpenProduct={onOpenProduct} />
        </Reveal>
      ))}
    </ScrollRow>
  )
}

/**
 * Bundles: fragrances sold together for less (src/data/bundles.js), each
 * adding its bottles to the bag, where the saving is taken off. Renders
 * nothing while no bundle is on sale.
 */
export default function Bundles({ onOpenProduct }) {
  const { t } = useLocale()
  const titleId = useId()
  if (!BUNDLES_ON_SALE.length) return null

  return (
    <section id="bundles" aria-labelledby={titleId} className="scroll-mt-24 bg-snow-100 py-12 sm:py-16 lg:py-20">
      <Wrap>
        <SectionHead id={titleId} title={t('home.sections.bundles')} lede={t('home.sections.bundlesLede')} />
        <BundleRow label={t('home.sections.bundles')} onOpenProduct={onOpenProduct} className="mt-8 sm:mt-10" />
      </Wrap>
    </section>
  )
}
