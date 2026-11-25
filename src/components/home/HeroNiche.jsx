import { useAmbient } from '../../hooks/useAmbient'
import { useLocale } from '../../i18n/locale-context'
import { CATALOGUE_NUMBERS, PRODUCTS_BY_ID, fromPriceFils } from '../../data/products'
import { CONCENTRATION_BY_ID } from '../../data/taxonomy'
import { classNames, formatOrdinal, formatPrice } from '../../lib/format'
import { TOKENS, alpha } from '../../lib/palette'
import { ArchVial } from '../ui/Arch'

/** The house signature, No. 04 (docs/redesign.md §3.1). */
export const HERO_PRODUCT_ID = 'ambre-royale'

/*
 * Light through a mashrabiya. The window is off the niche, high on the
 * reading-start side; its khatim stars fall in a slanted shaft across the
 * back wall, onto the vial and the shelf, and the shaft breathes (opacity
 * only, 12s). Drawn left-to-right and mirrored whole for Arabic, so the
 * light always comes from where reading begins and the vial's shadow
 * (ArchVial) falls the other way.
 */

// The khatim, drawn in light: two squares, one turned, on a 44px tile. Lines,
// not filled stars: the shaft shows the lattice it passed through.
const STAR_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g fill='none' stroke='${TOKENS.paper}' stroke-width='0.9'><path d='M12.5 12.5h19v19h-19z'/><path d='M22 8.6 35.4 22 22 35.4 8.6 22z'/></g></svg>`,
)}")`

// The shaft: a band across the niche, its edges soft but definite. The
// gradient runs at right angles to the light (73deg), so the band slants
// about 17deg off the vertical, from high on the start side to the vial.
const SHAFT = 'linear-gradient(73deg, transparent 28.5%, #000 35%, #000 46.5%, transparent 53.5%)'
// Along the light: strongest under the head, thinning as it falls, gone below the shelf.
const FALL = 'linear-gradient(180deg, transparent 3%, #000 18%, rgb(0 0 0 / 0.6) 66%, transparent 92%)'

function LatticeLight() {
  // Paused off screen, with the tab hidden, and under reduced motion.
  const ambient = useAmbient()
  return (
    <span
      ref={ambient}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] block rtl:-scale-x-100"
    >
      <span className="absolute inset-0 block animate-breathe">
        {/* The shaft of light, and the lattice drawn in it. */}
        <span className="absolute inset-0 block" style={{ WebkitMaskImage: SHAFT, maskImage: SHAFT }}>
          <span
            className="absolute inset-0 block"
            style={{
              backgroundImage: `linear-gradient(180deg, ${alpha(TOKENS.paper, 0.12)}, ${alpha(TOKENS.paper, 0.075)} 72%, ${alpha(TOKENS.paper, 0.03)})`,
            }}
          />
          <span
            className="absolute inset-0 block"
            style={{
              backgroundImage: STAR_TILE,
              backgroundSize: '44px 44px',
              backgroundPosition: '50% 0',
              opacity: 0.2,
              WebkitMaskImage: FALL,
              maskImage: FALL,
            }}
          />
        </span>
        {/* Where it lands: light on the shelf at the vial's foot. */}
        <span
          className="absolute block"
          style={{
            left: '24%',
            width: '44%',
            top: '77.5%',
            height: '9%',
            backgroundImage: `radial-gradient(closest-side, ${alpha(TOKENS.paper, 0.14)}, ${alpha(TOKENS.paper, 0.04)} 60%, ${alpha(TOKENS.paper, 0)})`,
          }}
        />
      </span>
    </span>
  )
}

/**
 * The hero's niche: a tall green-700 arch with a gold inner frame, a plaster
 * shelf, lattice light breathing over it, and the signature vial casting its
 * shadow toward the reading end. Under it, the caption: "No. 04 — Extrait"
 * and the name on the start side, "From KWD 34.000" on the end side.
 *
 * product        defaults to Ambre Royale (No. 04)
 * onOpenProduct  makes the name a button that opens the product page
 * className      on the <figure> (size it; the arch fills its width)
 * archClassName  on the arch (its aspect ratio comes from --niche-ratio, 3 / 4.2)
 */
export default function HeroNiche({ product = PRODUCTS_BY_ID[HERO_PRODUCT_ID], onOpenProduct, className, archClassName }) {
  const { lang, t, tr } = useLocale()
  if (!product) return null
  const name = tr(product.name)
  const concentration = CONCENTRATION_BY_ID[product.concentration]

  return (
    <figure className={classNames('m-0', className)}>
      <ArchVial
        product={product}
        tone="green"
        ratio="3 / 4.2"
        style={{ aspectRatio: 'var(--niche-ratio, 3 / 4.2)' }}
        vial={0.5}
        floor={0.8}
        lattice
        frameInset={14}
        fillLevel={0.9}
        // Above the lattice light, below the gold frame.
        vialClassName="z-[2]"
        className={classNames('w-full', archClassName)}
      >
        <LatticeLight />
        {/* The plaster shelf's front edge: a lighter lip where wall meets ledge. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 block"
          style={{
            top: '80%',
            height: '2.2%',
            backgroundImage: `linear-gradient(180deg, ${alpha(TOKENS.paper, 0.1)}, ${alpha(TOKENS.paper, 0.03)})`,
          }}
        />
      </ArchVial>

      <figcaption className="mt-3 flex items-end justify-between gap-6 border-t border-gold-500/45 pt-3 sm:mt-5 sm:pt-4">
        <div className="min-w-0">
          <p className="t-eyebrow flex items-center gap-2.5 text-snow-600">
            <span>{t('trust.card.number', { number: formatOrdinal(CATALOGUE_NUMBERS[product.id], lang) })}</span>
            <span aria-hidden="true" className="h-px w-3 bg-current opacity-50" />
            <span>{tr(concentration?.short)}</span>
          </p>
          {onOpenProduct ? (
            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              aria-haspopup="dialog"
              className="t-h3 mt-1 text-start text-ink-950 underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-400 ease-house hover:decoration-gold-500"
            >
              {name}
            </button>
          ) : (
            <p className="t-h3 mt-1 text-ink-950">{name}</p>
          )}
        </div>
        <p className="shrink-0 text-end">
          <span className="t-eyebrow block text-snow-600">{t('from')}</span>
          <span className="t-figure mt-1 block text-ink-950">{formatPrice(fromPriceFils(product), lang)}</span>
        </p>
      </figcaption>
    </figure>
  )
}
