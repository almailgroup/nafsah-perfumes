import Edit from './Edit'
import Families from './Families'
import FinderStart from './FinderStart'
import Gifting from './Gifting'
import Hero from './Hero'
import House from './House'
import Promises from './Promises'
import Ritual from './Ritual'
import Samples from './Samples'

/**
 * The editorial homepage (docs/redesign.md §3), every section in the spec's
 * order: the niche, the promises, the families, the Scent Finder started on
 * the page, the house edit, the ritual band, gifting with samples, and the
 * house note. Each fragrance appears on it at most once (picks.js).
 *
 * It is the page's <main id="main">, the skip link's target. Two sections
 * carry ids the footer links to: #ritual ("Wear it the Gulf way") and #house
 * ("Our story"); the others carry #top, #promises, #families, #finder,
 * #edit, #gifting and #samples.
 *
 * onOpenProduct  (product, formatId?) => void — opens the product page; the
 *                cover's caption, the edit and the ritual's pairings use it
 */
export default function Home({ onOpenProduct }) {
  return (
    <main id="main">
      <Hero onOpenProduct={onOpenProduct} />
      <Promises />
      <Families />
      <FinderStart />
      <Edit onOpenProduct={onOpenProduct} />
      <Ritual onOpenProduct={onOpenProduct} />
      <Gifting />
      <Samples />
      <House />
    </main>
  )
}
