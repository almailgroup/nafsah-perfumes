import { useLocale } from '../i18n/locale-context'
import { formatNumber, formatPrice } from '../lib/format'

/**
 * The bag's bundle saving, under the subtotal: one row per bundle the bag
 * holds a complete set of (cartTotals().bundles), its saving taken off.
 * Renders nothing when there is none.
 */
export default function BundleSavings({ totals }) {
  const { lang, t, tr } = useLocale()
  if (!totals.bundleDiscountFils) return null
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 text-snow-600">
      <dt>{t('shop.bundle.saving')}</dt>
      <dd className="tabular-nums text-ink-950">−{formatPrice(totals.bundleDiscountFils, lang)}</dd>
      {totals.bundles.map((entry) => (
        <dd key={entry.bundle.id} className="col-span-2 mt-0.5 text-[12px]">
          {t('shop.bundle.savingLine', { name: tr(entry.bundle.name), sets: formatNumber(entry.sets, lang) })}
        </dd>
      ))}
    </div>
  )
}
