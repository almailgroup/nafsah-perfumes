import { kindOnSale } from '../../data/products'
import { shopHref } from '../../lib/shop-url'
import { CONTACT, FAQ, HOME, SCENT_FINDER, SHIPPING, TRACK_ORDER, collectionPath } from '../../router/router-context'

/*
 * What the footer links to and prints, as data: the tests read the same
 * table the footer renders.
 */

export const EMAIL = 'atelier@nafsah.example'
export const PHONE = '+965 2200 0000'

/** The columns, in reading order. `label` is a dictionary key; `section` a homepage id. */
export const COLUMNS = [
  {
    id: 'shop',
    title: 'nav.panel.shop',
    links: [
      { label: 'nav.item.shopAll', to: collectionPath('shop-all') },
      { label: 'nav.item.perfumes', to: collectionPath('all-perfumes') },
      { label: 'finder.footer.link.newArrivals', to: collectionPath('new-arrivals') },
      { label: 'nav.item.deals', to: collectionPath('deals') },
      { label: 'nav.item.bundles', to: collectionPath('bundles-gifts') },
      // The oils and the samples only while a size of that kind is on sale.
      ...(kindOnSale('oil') ? [{ label: 'nav.oils', to: shopHref({ format: 'oil' }) }] : []),
      ...(kindOnSale('sample') ? [{ label: 'nav.samples', to: shopHref({ format: 'sample' }) }] : []),
      { label: 'nav.finder', to: SCENT_FINDER },
    ],
  },
  {
    id: 'house',
    title: 'finder.footer.col.house',
    links: [
      { label: 'finder.footer.link.story', to: `${HOME}#house`, section: 'house' },
      { label: 'contact', to: CONTACT },
    ],
  },
  {
    id: 'care',
    title: 'finder.footer.col.care',
    links: [
      { label: 'finder.footer.link.shipping', to: SHIPPING },
      { label: 'finder.footer.link.faq', to: FAQ },
      { label: 'finder.footer.link.track', to: TRACK_ORDER },
      { label: 'finder.footer.link.consultation', to: `${CONTACT}?subject=consultation` },
      { label: 'finder.footer.link.international', to: `${CONTACT}?subject=international` },
    ],
  },
]

// The methods the checkout offers. Brand names stay in their own script;
// cash on delivery is said in the page's language.
export const PAYMENTS = ['KNET', 'Visa', 'Mastercard', 'Apple Pay']
