import BottleVisual from '../BottleVisual'
import { PRODUCTS_BY_ID, concentrationFor } from '../../data/products'
import { CONCENTRATION_BY_ID } from '../../data/taxonomy'

/**
 * The collection banner's picture: five of the house's own vials in a row
 * under the arch, on a lit shelf with their reflection below — drawn, in the
 * house's black, white and greys, so it sits with the rest of the site and
 * stays sharp at any size. The darkest liquid stands tallest in the middle;
 * the others step down and lighten toward the edges.
 *
 * Decorative: the banner names the picture with `label` (role="img").
 */
const LINEUP = [
  { id: 'musc-blanc', height: 0.4 },
  { id: 'rose-imperiale', height: 0.5 },
  { id: 'oud-noir', height: 0.64 },
  { id: 'ambre-royale', height: 0.5 },
  { id: 'citron-de-mer', height: 0.4 },
]

// Where the shelf meets the wall, from the top.
const FLOOR = 0.8
// The shelf fades out before the picture's sides.
const SIDES = 'linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)'
// The glass stands on y 268 of BottleVisual's 300-unit box.
const FOOT = 268 / 300

export default function CollectionLineup({ label, className }) {
  const vials = LINEUP.map((entry) => ({ ...entry, product: PRODUCTS_BY_ID[entry.id] })).filter((entry) => entry.product)

  return (
    <div role="img" aria-label={label} className={className}>
      <div className="relative h-full w-full overflow-hidden bg-ink-950">
        {/* The light from above, falling on the arch and the shelf. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 48% at 50% 42%, rgba(255,255,255,0.13), rgba(255,255,255,0.04) 55%, transparent 100%)',
          }}
        />
        {/* The house arch behind the row. */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 w-[64%] -translate-x-1/2 rounded-t-full border border-b-0 border-snow-50/15"
          style={{ top: '7%', bottom: `${(1 - FLOOR) * 100}%` }}
        >
          <div className="absolute inset-x-[3%] top-[4%] bottom-0 rounded-t-full border border-b-0 border-snow-50/[0.07]" />
        </div>
        {/* The shelf: a faint lit band from the floor line down. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0"
          style={{
            top: `${FLOOR * 100}%`,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.015) 60%, transparent)',
            WebkitMaskImage: SIDES,
            maskImage: SIDES,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 h-px bg-snow-50/25"
          style={{ top: `${FLOOR * 100}%`, WebkitMaskImage: SIDES, maskImage: SIDES }}
        />

        {/* The row, each glass standing on the floor line, its reflection under it. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 flex items-end justify-center gap-[1.5%]"
          style={{ bottom: `${(1 - FLOOR) * 100}%` }}
        >
          {vials.map(({ id, height, product }) => {
            const label = CONCENTRATION_BY_ID[concentrationFor(product, product.formats[0]?.id)]?.abbr
            const bottle = (
              <BottleVisual palette={product.palette} label={label} ground="dark" className="h-full w-full" />
            )
            return (
              <div
                key={id}
                className="relative"
                style={{
                  // `height` is of the whole picture; the row stops at the floor.
                  height: `${(height / FLOOR) * 100}%`,
                  aspectRatio: '2 / 3',
                  // Drop the box so the glass's foot, not the box's edge, meets the floor.
                  transform: `translateY(${(1 - FOOT) * 100}%)`,
                }}
              >
                {bottle}
                <div
                  className="absolute inset-x-0 opacity-[0.16]"
                  style={{
                    top: `${FOOT * 100 * 2 - 100}%`,
                    height: '100%',
                    transform: 'scaleY(-1)',
                    WebkitMaskImage: 'linear-gradient(0deg, #000 10%, transparent 48%)',
                    maskImage: 'linear-gradient(0deg, #000 10%, transparent 48%)',
                  }}
                >
                  {bottle}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
