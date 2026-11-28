import BottleVisual from '../BottleVisual'
import { CATALOGUE_NUMBERS, concentrationFor } from '../../data/products'
import { CONCENTRATION_BY_ID } from '../../data/taxonomy'
import { classNames } from '../../lib/format'
import { MONOCHROME, TOKENS, alpha, displayPalette, liquidGradient, tint } from '../../lib/palette'

/*
 * The round-headed arch of Kuwaiti doors and majlis windows — the one motif
 * that carries the vials, the families and the ritual (docs/redesign.md §4).
 *
 * ArchSlot is the frame: a true semicircular head at any ratio (index.css
 * .arch), a ground, soft light from the head, an optional ornament
 * hairline frame, lattice, floor and liquid pool, and the art as children. It is an
 * image slot: give it `photo` and `alt` and a photograph fills the same box,
 * so real photography can arrive later without moving the layout.
 *
 * ArchVial is an ArchSlot holding a fragrance's vial (BottleVisual) standing
 * on the floor, with its shadow cast toward the reading end and a caustic of
 * its liquid in that shadow. The liquid, the pool and the caustic all draw
 * through displayPalette (lib/palette.js): in grey while the house is
 * monochrome.
 *
 * Everything is gradients, opacity and transform: no images, no filters, no
 * blend modes.
 */

const INK = TOKENS.ink
const PAPER = TOKENS.paper
const RAISED = TOKENS.inkRaised

// Grounds, edges, frame lines and light for each tone.
const TONES = {
  paper: {
    ground: 'bg-snow-50',
    edge: 'border border-snow-300',
    line: alpha(TOKENS.ornament, 0.6),
    light: [
      `radial-gradient(90% 62% at var(--light-x) 14%, ${alpha('#ffffff', 0.95)}, ${alpha('#ffffff', 0)} 72%)`,
      `linear-gradient(180deg, ${alpha(INK, 0)} 58%, ${alpha(INK, 0.03)} 100%)`,
    ],
    depth: `inset 0 22px 34px -26px ${alpha(INK, 0.16)}`,
    lattice: 'mashrabiya',
    latticeOpacity: 0.055,
    shadow: 0.3,
    floorTop: alpha(INK, 0.1),
    floorFill: `linear-gradient(180deg, ${alpha(INK, 0.045)}, ${alpha(INK, 0.012)} 55%, ${alpha(INK, 0)})`,
  },
  tint: {
    ground: 'bg-snow-100',
    edge: '',
    line: alpha(TOKENS.ornament, 0.55),
    light: [
      `radial-gradient(88% 60% at var(--light-x) 16%, ${alpha(PAPER, 1)}, ${alpha(PAPER, 0)} 74%)`,
      `linear-gradient(180deg, ${alpha(INK, 0)} 55%, ${alpha(INK, 0.045)} 100%)`,
    ],
    depth: `inset 0 24px 36px -28px ${alpha(INK, 0.2)}`,
    lattice: 'mashrabiya',
    latticeOpacity: 0.06,
    shadow: 0.32,
    floorTop: alpha(INK, 0.11),
    floorFill: `linear-gradient(180deg, ${alpha(INK, 0.055)}, ${alpha(INK, 0.015)} 55%, ${alpha(INK, 0)})`,
  },
  // Black: the hero niche, the ritual's steps, the shop's Finder interlude.
  // The head's light is ink-800 — black lifted, never grey — so a dark arch
  // still reads as a recess on a black band; the frame and floor are fog lines.
  dark: {
    ground: 'bg-ink-950',
    edge: '',
    line: alpha(TOKENS.hairlineStrong, 0.45),
    light: [
      `radial-gradient(86% 58% at var(--light-x) 14%, ${alpha(RAISED, 1)}, ${alpha(RAISED, 0)} 76%)`,
      `linear-gradient(180deg, ${alpha(INK, 0)} 50%, ${alpha(INK, 0.22)} 100%)`,
    ],
    depth: `inset 0 26px 40px -28px ${alpha(INK, 0.45)}`,
    lattice: 'mashrabiya mashrabiya-on-dark',
    latticeOpacity: 0.07,
    shadow: 0.55,
    floorTop: alpha(TOKENS.hairlineStrong, 0.24),
    floorFill: `linear-gradient(180deg, ${alpha(INK, 0.16)}, ${alpha(INK, 0.06)} 55%, ${alpha(INK, 0)})`,
  },
}

// The pool's softening toward paper. A liquid in colour can be softened a
// long way and still be told by its hue; in grey its shade is all it has,
// so the monochrome house softens it less, keeping oud deep and citrus
// light, and the surface stays close to the body rather than melting into
// the head's light.
const POOL = MONOCHROME
  ? { tint: 0.06, lift: 0.1, edge: alpha(INK, 0.2) }
  : { tint: 0.3, lift: 0.22, edge: null }

const pct = (fraction) => `${Math.round(fraction * 10000) / 100}%`

const aspect = (ratio) => (typeof ratio === 'number' ? String(ratio) : ratio)

/**
 * ratio      CSS aspect ratio of the slot, width / height: '3 / 4' (default), 0.75, '3 / 4.2'
 * tone       'paper' (white) | 'tint' (fog, the default) | 'dark' (black) — the ground
 * hairline   the inner ornament hairline frame (true); frameInset its distance from the edge in px (10)
 * light      'top' (default) | 'start' (from the reading start, for a vial) | false
 * lattice    a faint khatim lattice in the head (false)
 * floor      false, or the floor line as a fraction of the height from the top (e.g. 0.86)
 * pool       a product palette: the liquid pool at the foot (null); poolLevel its height (0.36),
 *            poolTint how far its deep end is softened toward paper (0.06 in monochrome, 0.3 in
 *            colour; the surface more)
 * photo/alt  a photograph to show instead of the art; with art, `alt` makes the slot one
 *            image (role="img") and hides the art from assistive technology
 * as         the element ('div'; 'span' inside a button)
 * className  on the slot (size it, lift it on hover); artClassName on the art layer
 * children   the art, laid over an absolutely positioned layer the size of the slot
 */
export function ArchSlot({
  ratio = '3 / 4',
  tone = 'tint',
  hairline = true,
  frameInset,
  light = 'top',
  lattice = false,
  floor = false,
  pool = null,
  poolLevel = 0.36,
  poolTint = POOL.tint,
  photo,
  alt,
  as: Tag = 'div',
  className,
  artClassName,
  style,
  children,
  ...rest
}) {
  const look = TONES[tone] ?? TONES.tint
  const showArt = !photo
  const asImage = showArt && Boolean(alt)

  const vars = { aspectRatio: aspect(ratio), boxShadow: look.depth }
  if (hairline) vars['--arch-line'] = look.line
  if (hairline && frameInset !== undefined) vars['--arch-inset'] = `${frameInset}px`

  return (
    <Tag
      className={classNames('arch relative block', hairline && 'arch-frame', look.ground, look.edge, className)}
      style={{ ...vars, ...style }}
      {...(asImage ? { role: 'img', 'aria-label': alt } : {})}
      {...rest}
    >
      {showArt && light && (
        <span
          aria-hidden="true"
          className={classNames('pointer-events-none absolute inset-0 block', light === 'start' && 'rtl:-scale-x-100')}
          style={{ '--light-x': light === 'start' ? '32%' : '50%', backgroundImage: look.light.join(', ') }}
        />
      )}
      {showArt && lattice && (
        <span
          aria-hidden="true"
          className={classNames('pointer-events-none absolute inset-x-0 top-0 block h-[62%]', look.lattice)}
          style={{
            opacity: look.latticeOpacity,
            backgroundSize: '44px 44px',
            backgroundPosition: '50% 0',
            WebkitMaskImage: 'linear-gradient(180deg, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%)',
            maskImage: 'linear-gradient(180deg, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%)',
          }}
        />
      )}
      {showArt && pool && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 block"
          style={{ height: pct(poolLevel), backgroundImage: liquidGradient(pool, { tint: poolTint, lift: POOL.lift }) }}
        >
          {/* The surface: in grey, the level is drawn — a fine dark edge where
              the liquid meets the air — then the bright meniscus, the band
              of light just under it, and a slow sheen across the middle
              where the head's light falls. */}
          {POOL.edge && <span className="absolute inset-x-0 top-0 block h-px" style={{ background: POOL.edge }} />}
          <span
            className="absolute inset-x-0 block h-px"
            style={{ top: POOL.edge ? 1 : 0, background: alpha(PAPER, 0.85) }}
          />
          <span
            className="absolute inset-x-0 top-px block h-[22%]"
            style={{ backgroundImage: `linear-gradient(180deg, ${alpha(PAPER, 0.3)}, ${alpha(PAPER, 0)})` }}
          />
          <span
            className="absolute inset-0 block"
            style={{
              backgroundImage: `radial-gradient(60% 90% at 50% 0%, ${alpha(PAPER, 0.2)}, ${alpha(PAPER, 0)} 70%)`,
            }}
          />
        </span>
      )}
      {showArt && floor !== false && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 block"
          style={{
            top: pct(floor),
            backgroundImage: look.floorFill,
            borderTop: `1px solid ${look.floorTop}`,
            boxShadow: `inset 0 1px 0 ${tone === 'dark' ? alpha(INK, 0.12) : alpha('#ffffff', 0.7)}`,
          }}
        />
      )}
      {showArt && (
        <span
          className={classNames('absolute inset-0 block', artClassName)}
          {...(asImage ? { 'aria-hidden': 'true' } : {})}
        >
          {children}
        </span>
      )}
      {photo && (
        <img
          src={photo}
          alt={alt ?? ''}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </Tag>
  )
}

// The glass sits on y 268 of BottleVisual's 300-unit box.
const GLASS_FOOT = 268 / 300
// The floor line is where the back wall meets the shelf; the vial stands a
// little in front of it, on the shelf, so its shadow falls on the shelf too.
const STAND = 0.035
// Shadows fade in from under the glass rather than starting on an edge.
const SOFT_START = 'linear-gradient(90deg, transparent 0%, #000 26%)'

/**
 * product     the fragrance: its palette, its concentration on the label, its
 *             catalogue number (or give `palette` alone)
 * formatId    the format shown, for the label's concentration (oils print ATTAR)
 * label       override the label's concentration line (null leaves it blank)
 * catalogue   print the catalogue number on the label (true)
 * fillLevel   how full the glass is (0.88)
 * vial        the vial's height as a fraction of the slot's (0.6)
 * floor       the floor line — where wall meets shelf — as a fraction of the height from
 *             the top (0.86); the vial stands just in front of it. false for none
 * shadow      the cast shadow toward the reading end (true)
 * caustic     the light through the liquid inside that shadow (true)
 * vialClassName  on the vial's box (e.g. a hover lift)
 * Every ArchSlot prop also applies; the default light comes from the reading
 * start. children are laid over the art (a flag, a badge).
 */
export function ArchVial({
  product,
  palette: ownPalette,
  formatId,
  label,
  catalogue = true,
  fillLevel = 0.88,
  vial = 0.6,
  floor = 0.86,
  shadow = true,
  caustic = true,
  light = 'start',
  vialClassName,
  children,
  ...slot
}) {
  const palette = displayPalette(ownPalette ?? product?.palette)
  const concentration = product ? CONCENTRATION_BY_ID[concentrationFor(product, formatId ?? product.formats?.[0]?.id)] : null
  const glassLabel = label === undefined ? concentration?.abbr : label ?? undefined
  const number = catalogue && product ? CATALOGUE_NUMBERS[product.id] : undefined
  const foot = floor === false ? 0.9 : Math.min(0.97, floor + STAND)
  const dark = (TONES[slot.tone] ?? TONES.tint).shadow

  return (
    <ArchSlot floor={floor} light={light} {...slot}>
      {palette && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 flex justify-center"
          style={{ top: pct(foot - vial * GLASS_FOOT), height: pct(vial) }}
        >
          <span className={classNames('relative inline-block h-full', vialClassName)} style={{ aspectRatio: '2 / 3' }}>
            {shadow && (
              <span
                className="absolute block rtl:-scale-x-100"
                style={{
                  insetInlineStart: '30%',
                  width: '150%',
                  top: '85.2%',
                  height: '8.4%',
                  backgroundImage: `radial-gradient(farthest-side at 12% 50%, ${alpha(INK, dark)}, ${alpha(INK, dark * 0.42)} 40%, ${alpha(INK, 0)} 100%)`,
                  WebkitMaskImage: SOFT_START,
                  maskImage: SOFT_START,
                }}
              />
            )}
            {caustic && (
              <span
                className="absolute block rtl:-scale-x-100"
                style={{
                  insetInlineStart: '56%',
                  width: '58%',
                  top: '86.4%',
                  height: '5.4%',
                  backgroundImage: [
                    `radial-gradient(closest-side at 46% 50%, ${alpha(tint(palette.to, 0.35), 0.75)}, ${alpha(palette.to, 0)} 62%)`,
                    `radial-gradient(closest-side, ${alpha(palette.via, 0.42)}, ${alpha(palette.via, 0.16)} 58%, ${alpha(palette.via, 0)} 100%)`,
                  ].join(', '),
                }}
              />
            )}
            <BottleVisual
              palette={palette}
              fillLevel={fillLevel}
              label={glassLabel}
              catalogue={number}
              ground={slot.tone === 'dark' ? 'dark' : 'light'}
              className="relative !w-auto"
            />
          </span>
        </span>
      )}
      {children}
    </ArchSlot>
  )
}
