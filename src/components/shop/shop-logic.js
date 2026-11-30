/*
 * The rules /shop's components share, kept apart from them so they stay
 * plain functions and constants the tests can reach (docs/redesign.md §5).
 */
import { CHECKBOX_FACETS } from '../catalogue/facets'
import { PRODUCTS } from '../../data/products'
import { FAMILY_BY_ID, FORMAT_BY_ID, GENDER_BY_ID, HEAT_SCALE } from '../../data/taxonomy'
import { HEAT_MIN } from '../../lib/catalogue'
import { formatMl, formatPrice } from '../../lib/format'

/** The cheapest 2 ml vial in the house: the sample view's "from" price. */
export const SAMPLE_FROM_FILS = Math.min(
  ...PRODUCTS.flatMap((product) =>
    product.formats.filter((entry) => FORMAT_BY_ID[entry.id]?.kind === 'sample').map((entry) => entry.priceFils),
  ),
)

const HEAT_LABEL = HEAT_SCALE.find((step) => step.value === HEAT_MIN)

/**
 * What the page is called and the line under it, for the filters on show:
 * one family alone names the page and gives its blurb; otherwise a view
 * other than "All formats" names it, then "For the heat", then the newest
 * first; otherwise "All perfumes". Pure strings, for the header and tests.
 */
export function shopHeading(
  { families = [], genders = [], format = 'all', heat = false, sort = 'featured', category = 'all', collection = 'all' },
  { lang, t, tr },
) {
  const vial = formatMl(FORMAT_BY_ID.sample.ml, lang)
  if (collection !== 'all') return { title: t(`shop.collection.${collection}`), lede: '' }
  const family = families.length === 1 ? FAMILY_BY_ID[families[0]] : null
  if (family) return { family, title: tr(family), lede: tr(family.blurb) }
  // The wearer by the menu's own words: Women’s, Men’s, Unisex.
  if (genders.length === 1 && GENDER_BY_ID[genders[0]]) return { title: t(`nav.item.${genders[0]}`), lede: '' }
  if (category !== 'all') return { title: t(`shop.category.${category}`), lede: '' }
  if (format === 'sample') {
    return {
      title: t('shop.view.sample', { vial }),
      lede: t('shop.lede.sample', { vial, price: formatPrice(SAMPLE_FROM_FILS, lang) }),
    }
  }
  if (format === 'oil') return { title: t('shop.view.oil'), lede: t('shop.lede.oil') }
  if (format === 'spray') {
    return { title: t('shop.view.spray'), lede: t('shop.lede.spray', { ml: formatMl(FORMAT_BY_ID.spray50.ml, lang) }) }
  }
  if (heat) return { title: t('shop.flag.heat'), lede: t('shop.lede.heat', { label: tr(HEAT_LABEL) }) }
  if (sort === 'newest') return { title: t('shop.title.new'), lede: t('shop.lede.new') }
  return { title: t('shop.category.all'), lede: t('shop.lede.all', { vial }) }
}

/** The facets the toolbar offers: never the wearers — the tabs above are those. */
export const TOOLBAR_FACETS = CHECKBOX_FACETS.filter((config) => config.facet !== 'genders')

/** What "Clear all" in the toolbar leaves alone: the tabs, the collection, the gift landing and the order. */
export const TOOLBAR_KEEPS = ['genders', 'category', 'collection', 'gift', 'sort']

/** The Scent Finder tile follows this many cards (docs/redesign.md §5.6). */
export const INTERLUDE_AFTER = 6

/** What "Clear all" in the empty state leaves alone: the gift landing and the order. */
export const EMPTY_KEEPS = ['category', 'collection', 'gift', 'sort']

/**
 * Where the Scent Finder tile goes among `count` cards: after the sixth, or
 * after the last when there are fewer; nowhere when nothing is found.
 */
export const interludeIndex = (count) => (count <= 0 ? -1 : Math.min(count, INTERLUDE_AFTER) - 1)
