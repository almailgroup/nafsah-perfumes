import BottleVisual from '../BottleVisual'
import { CATALOGUE_NUMBERS, concentrationFor } from '../../data/products'
import { CONCENTRATION_BY_ID } from '../../data/taxonomy'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { TOKENS, alpha } from '../../lib/palette'

// The studio light on the fog: a soft lift behind the bottle. Opacity only,
// no hue.
const BACKDROP = `radial-gradient(64% 50% at 50% 46%, ${alpha(TOKENS.paper, 0.7)}, ${alpha(TOKENS.paper, 0)} 100%)`

// The floor shadow under the glass: wide and soft, darkest at the foot.
const FLOOR = `radial-gradient(closest-side, ${alpha(TOKENS.ink, 0.26)}, ${alpha(TOKENS.ink, 0.1)} 45%, ${alpha(TOKENS.ink, 0)} 100%)`

// The drawn bottle's box (BottleVisual's 200 × 300 viewBox) as a share of the
// tile's height, and where its foot — y 268 of 300 — stands.
const BOTTLE_HEIGHT = 0.68
const FOOT = 0.85
const GLASS_FOOT = 268 / 300

/**
 * The card's image: a 4:5 tile on the fog ground, the same size on every
 * card. A product photograph (`product.images[0]`, a URL) is shown whole
 * (object-contain) in the tile; until one exists the drawn bottle stands in
 * its place, large, centred, on a soft floor shadow, its liquid in grey
 * through displayPalette (BottleVisual) and its concentration on the label.
 *
 * product    the fragrance
 * formatId   the format the card sells (an oil prints ATTAR on the label)
 * zoom       class names for the layer that scales on hover (the card's)
 * children   laid over the tile, unscaled (the badge)
 */
export default function CardMedia({ product, formatId, zoom, children }) {
  const { tr } = useLocale()
  const photo = typeof product.images?.[0] === 'string' && product.images[0] ? product.images[0] : null
  const concentration = CONCENTRATION_BY_ID[concentrationFor(product, formatId)]

  return (
    // A fog tile; on a fog section it turns white, so the tile still reads as
    // one (the homepage's Deals shelf sits on fog).
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-snow-100 [.bg-snow-100_&]:bg-snow-50">
      <div className={classNames('absolute inset-0', zoom)}>
        {photo ? (
          <img
            src={photo}
            alt={tr(product.name)}
            loading="lazy"
            decoding="async"
            // A packshot on white sits on the fog as if shot there.
            className="absolute inset-0 h-full w-full object-contain p-[7%] mix-blend-multiply"
          />
        ) : (
          <>
            <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: BACKDROP }} />
            <span
              aria-hidden="true"
              className="absolute left-1/2 -translate-x-1/2"
              style={{ top: `${(FOOT - 0.022) * 100}%`, width: '50%', height: '4.4%', backgroundImage: FLOOR }}
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 block -translate-x-1/2"
              style={{
                top: `${(FOOT - BOTTLE_HEIGHT * GLASS_FOOT) * 100}%`,
                height: `${BOTTLE_HEIGHT * 100}%`,
                aspectRatio: '2 / 3',
              }}
            >
              <BottleVisual
                palette={product.palette}
                label={concentration?.abbr}
                catalogue={CATALOGUE_NUMBERS[product.id]}
              />
            </span>
          </>
        )}
      </div>
      {children}
    </div>
  )
}
