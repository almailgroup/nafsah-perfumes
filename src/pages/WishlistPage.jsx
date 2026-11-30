import { Heart, Plus } from 'lucide-react'
import ProductCard from '../components/product-card/ProductCard'
import { PageFrame, PageHead } from '../components/DocumentPage'
import { useCart } from '../context/cart-context'
import { PRODUCTS_BY_ID } from '../data/products'
import { useLocale } from '../i18n/locale-context'
import { formatNumber } from '../lib/format'
import { useWishlist } from '../lib/wishlist'
import { Link } from '../router/RouterProvider'
import { collectionPath } from '../router/router-context'

/**
 * The wishlist, at /wishlist: the fragrances saved with the heart on this
 * device, newest first, as the shop's own cards (each heart takes one off),
 * with "Add all to bag". A saved fragrance the shop no longer sells is left
 * out. Empty, it says how to save one and leads to the shop.
 */
export default function WishlistPage({ onOpenProduct }) {
  const { lang, t } = useLocale()
  const { ids } = useWishlist()
  const { addItem } = useCart()
  const products = ids.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean)

  const addAll = () => {
    products.forEach((product, index) =>
      addItem(product, product.formats[0].id, { open: index === products.length - 1 }),
    )
  }

  return (
    <main id="main">
      <PageFrame>
        <PageHead
          eyebrow={t('account.wishlist.eyebrow')}
          title={t('account.wishlist.title')}
          lede={t('account.wishlist.lede')}
        >
          {products.length > 1 && (
            <button type="button" onClick={addAll} className="btn-ink mt-6">
              <Plus aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
              {t('account.wishlist.addAll', { count: formatNumber(products.length, lang) })}
            </button>
          )}
        </PageHead>

        {products.length ? (
          <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:mt-14 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {products.map((product) => (
              <li key={product.id} className="min-w-0">
                <ProductCard product={product} onOpen={onOpenProduct} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-14 flex flex-col items-center border-y border-snow-300 px-6 py-16 text-center">
            <Heart aria-hidden="true" className="h-7 w-7 text-ink-950" strokeWidth={1.25} />
            <p className="t-copy mt-5 max-w-[40ch] text-snow-600">{t('account.wishlist.empty')}</p>
            <Link to={collectionPath('shop-all')} className="btn-ink mt-7">
              {t('account.wishlist.browse')}
            </Link>
          </div>
        )}
      </PageFrame>
    </main>
  )
}
