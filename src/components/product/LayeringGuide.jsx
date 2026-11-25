import { Droplet, Flame, SprayCan } from 'lucide-react'
import { layeringPairs } from './derive'
import { ArchVial } from '../ui/Arch'
import { LinkCta } from '../ui/Ornament'
import { LAYERING_KIND_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'

const KIND_ICON = { bukhoor: Flame, attar: Droplet, spray: SprayCan }

/**
 * Gulf layering, one card per pairing, in the order the layers go on:
 * bukhoor smoke, then oil, then the spray. A pairing with a fragrance from
 * the catalogue links to it; `onOpenProduct` swaps the overlay over to that
 * fragrance.
 */
export default function LayeringGuide({ product, onOpenProduct }) {
  const { t, tr } = useLocale()
  const pairs = layeringPairs(product)
  if (pairs.length === 0) return null

  return (
    <div>
      <p className="t-body max-w-[36rem] text-snow-600">{t('product.layering.intro')}</p>

      <ul className="mt-6 grid gap-3">
        {pairs.map(({ kind, partner, name, how, index }) => {
          const Icon = KIND_ICON[kind] ?? Droplet
          const title = partner ? tr(partner.name) : tr(name)
          return (
            <li key={index} className="flex gap-4 border border-snow-200 bg-snow-50 p-5 sm:gap-5 sm:p-6">
              {/* On a phone the icon joins the kind's line, so the copy keeps the card's width. */}
              <span
                aria-hidden="true"
                className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-snow-200 text-green-600 sm:grid"
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="ticket flex items-center gap-2.5 text-snow-600">
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-green-600 sm:hidden" strokeWidth={1.5} />
                  {tr(LAYERING_KIND_BY_ID[kind])}
                </p>
                <h4 className="t-title mt-1.5 text-[1.25rem]">{title}</h4>
                <p className="t-body mt-2 text-[15px]">{tr(how)}</p>
                {partner && onOpenProduct && (
                  <LinkCta
                    onClick={() => onOpenProduct(partner)}
                    aria-label={t('product.layering.viewAria', { name: title })}
                    className="mt-5"
                  >
                    {t('product.layering.view')}
                  </LinkCta>
                )}
              </div>

              {/* The partner's vial, in the house arch the page's plate uses. */}
              {partner && (
                <ArchVial
                  aria-hidden="true"
                  product={partner}
                  tone="tint"
                  catalogue={false}
                  label={null}
                  vial={0.62}
                  floor={0.82}
                  frameInset={5}
                  shadow={false}
                  ratio="2 / 3"
                  className="hidden w-16 shrink-0 self-start sm:block"
                />
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
