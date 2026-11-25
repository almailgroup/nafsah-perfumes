import { shopHref } from '../../lib/shop-url'
import { CONTACT, FAQ, HOME, SCENT_FINDER, SHIPPING } from '../../router/router-context'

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
      { label: 'finder.footer.link.allPerfumes', to: shopHref() },
      { label: 'finder.footer.link.newArrivals', to: shopHref({ sort: 'newest' }) },
      { label: 'nav.oils', to: shopHref({ format: 'oil' }) },
      { label: 'nav.samples', to: shopHref({ format: 'sample' }) },
      { label: 'nav.gifting', to: shopHref({ gift: true }) },
      { label: 'nav.finder', to: SCENT_FINDER },
    ],
  },
  {
    id: 'house',
    title: 'finder.footer.col.house',
    links: [
      { label: 'finder.footer.link.story', to: `${HOME}#house`, section: 'house' },
      { label: 'layeringTitle', to: `${HOME}#ritual`, section: 'ritual' },
      { label: 'contact', to: CONTACT },
    ],
  },
  {
    id: 'care',
    title: 'finder.footer.col.care',
    links: [
      { label: 'finder.footer.link.shipping', to: SHIPPING },
      { label: 'finder.footer.link.faq', to: FAQ },
      { label: 'finder.footer.link.track', to: `${CONTACT}?subject=order` },
      { label: 'finder.footer.link.consultation', to: `${CONTACT}?subject=consultation` },
      { label: 'finder.footer.link.international', to: `${CONTACT}?subject=international` },
    ],
  },
]

// The methods the checkout offers. Brand names stay in their own script;
// cash on delivery is said in the page's language.
export const PAYMENTS = ['KNET', 'Visa', 'Mastercard', 'Apple Pay']
