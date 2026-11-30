import Bundles from './Bundles'
import Information from './Information'
import Shelf from './Shelf'
import PromoBanners from '../promo/PromoBanners'
import { DEAL_PRODUCTS, PRODUCTS } from '../../data/products'
import { useLocale } from '../../i18n/locale-context'
import { collectionPath } from '../../router/router-context'
import { Wrap } from '../ui/Ornament'

// Newest first; the sort is stable, so a year's releases keep catalogue order.
const NEW_ARRIVALS = PRODUCTS.filter((p) => p.isNew).sort((a, b) => b.year - a.year)
const BEST_SELLERS = PRODUCTS.filter((p) => p.bestseller)

/**
 * The homepage, in the client's order: two or three promotional banners,
 * then Deals, Bundles, New Arrivals and Best Sellers — each product section
 * with its own Perfumes / All Over Spray / Home Spray and wearer filters —
 * and the Information block (the house, returns, shipping, ordering).
 *
 * It is the page's <main id="main">, the skip link's target. Section ids:
 * #deals, #bundles, #new-arrivals, #best-sellers (the banners and the menu
 * link to them) and #info, with #house inside it (the footer's "Our story").
 *
 * onOpenProduct  (product, formatId?) => void — opens the product page
 */
export default function Home({ onOpenProduct }) {
  const { t } = useLocale()
  return (
    <main id="main">
      <h1 className="sr-only">{t('titleHome')}</h1>
      <Wrap className="pt-5 sm:pt-8">
        <PromoBanners />
      </Wrap>
      <Shelf
        id="deals"
        title={t('home.sections.deals')}
        lede={t('home.sections.dealsLede')}
        products={DEAL_PRODUCTS}
        to={collectionPath('deals')}
        layout="row"
        onOpenProduct={onOpenProduct}
      />
      <Bundles onOpenProduct={onOpenProduct} />
      <Shelf
        id="new-arrivals"
        title={t('home.sections.new')}
        lede={t('home.sections.newLede')}
        products={NEW_ARRIVALS}
        to={collectionPath('new-arrivals')}
        layout="row"
        onOpenProduct={onOpenProduct}
      />
      <Shelf
        id="best-sellers"
        tone="fog"
        title={t('home.sections.best')}
        lede={t('home.sections.bestLede')}
        products={BEST_SELLERS}
        to={collectionPath('best-sellers')}
        onOpenProduct={onOpenProduct}
      />
      <Information />
    </main>
  )
}
