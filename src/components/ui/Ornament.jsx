import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'
import { familyPalette, liquidGradient, tint } from '../../lib/palette'
import { Link } from '../../router/RouterProvider'

/*
 * The house ornament: the small set of marks every section shares, so the
 * homepage, /shop, the header and the product page speak with one hand.
 * Every one of them is decorative or plain text; none invents a claim.
 */

const LOZENGE_TONES = {
  green: 'bg-green-600', // on paper: the section mark
  gold: 'bg-gold-500', // on paper: ornament only, never beside text as a bullet
  light: 'bg-gold-300', // on green-700
  paper: 'bg-snow-50', // on green, a quiet alternative
  outline: 'border border-gold-500 bg-transparent', // the Sep's centre
}

/**
 * ◆ drawn in CSS: a square turned 45°, so it is the same in either
 * direction. `size` is the square's side in px (its diagonal is ×1.41).
 */
export function Lozenge({ tone = 'green', size = 7, className }) {
  return (
    <span
      aria-hidden="true"
      className={classNames('inline-block shrink-0 rotate-45', LOZENGE_TONES[tone] ?? LOZENGE_TONES.green, className)}
      style={{ width: size, height: size }}
    />
  )
}

/**
 * A section's eyebrow: the lozenge and a ticket line. On paper both are
 * green-600 (7.4:1); on green-700 (tone="green") both are gold-300.
 */
export function Eyebrow({ children, tone = 'paper', lozenge = true, as: Tag = 'p', className, ...rest }) {
  const onGreen = tone === 'green'
  return (
    <Tag
      className={classNames(
        't-eyebrow flex items-center gap-3',
        onGreen ? 'text-gold-300' : 'text-green-600',
        className,
      )}
      {...rest}
    >
      {lozenge && <Lozenge tone={onGreen ? 'light' : 'green'} size={6} className="-mt-px" />}
      <span>{children}</span>
    </Tag>
  )
}

/**
 * A text link on a gold hairline, with an arrow that points the way of
 * reading and steps toward it on hover and focus. `to` renders a router
 * Link (an in-site address), `href` a plain anchor, neither a button
 * (give it `onClick`). tone="green" for the green bands.
 */
export function LinkCta({ to, href, onClick, children, tone = 'paper', arrow = true, className, ...rest }) {
  const { isRtl } = useLocale()
  const Arrow = isRtl ? ArrowLeft : ArrowRight
  const onGreen = tone === 'green'
  const classes = classNames(
    'group relative inline-flex items-center gap-3 pb-2 t-eyebrow transition-colors duration-400 ease-house',
    'border-b',
    onGreen
      ? 'border-gold-300/60 text-snow-50 hover:text-gold-300'
      : 'border-gold-500/70 text-ink-950 hover:text-green-600',
    className,
  )
  const body = (
    <>
      <span>{children}</span>
      {arrow && (
        <Arrow
          aria-hidden="true"
          strokeWidth={1.25}
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-600 ease-house group-hover:translate-x-1 group-focus-visible:translate-x-1 rtl:group-hover:-translate-x-1 rtl:group-focus-visible:-translate-x-1"
        />
      )}
      {/* The hairline turns green (or paper, on green) from the reading start. */}
      <span
        aria-hidden="true"
        className={classNames(
          'pointer-events-none absolute -bottom-px start-0 h-px w-full origin-left scale-x-0 transition-transform duration-600 ease-house group-hover:scale-x-100 group-focus-visible:scale-x-100 rtl:origin-right',
          onGreen ? 'bg-snow-50' : 'bg-green-600',
        )}
      />
    </>
  )
  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes} {...rest}>
        {body}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} {...rest}>
        {body}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={classes} {...rest}>
      {body}
    </button>
  )
}

/**
 * A section head: eyebrow, a large title, an optional lede, and on the end
 * side an action — usually a LinkCta ("All 15 perfumes →"), which drops
 * under the title on narrow screens. `id` goes on the title, for the
 * section's aria-labelledby. `size`: 'h2' (t-h2x, the default) or 'h3'.
 */
export function SectionHead({
  eyebrow,
  title,
  id,
  as: Title = 'h2',
  size = 'h2',
  lede,
  action,
  tone = 'paper',
  className,
  titleClassName,
}) {
  const onGreen = tone === 'green'
  return (
    <div
      className={classNames(
        'grid gap-x-12 gap-y-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-end',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
        <Title
          id={id}
          className={classNames(
            size === 'h3' ? 't-h3' : 't-h2x',
            'max-w-[20ch] text-balance',
            eyebrow && (size === 'h3' ? 'mt-3' : 'mt-5'),
            onGreen ? 'text-snow-50' : 'text-ink-950',
            titleClassName,
          )}
        >
          {title}
        </Title>
        {lede && (
          <p className={classNames('t-lede mt-5 max-w-[56ch]', onGreen ? 'text-snow-300' : 'text-snow-600')}>
            {lede}
          </p>
        )}
      </div>
      {action && <div className="md:pb-2">{action}</div>}
    </div>
  )
}

/**
 * A gold hairline with a lozenge at its centre, between movements of a
 * page. Decorative. tone="green" draws it in gold-300.
 */
export function Sep({ tone = 'paper', lozenge = true, className }) {
  const line = tone === 'green' ? 'bg-gold-300/45' : 'bg-gold-500/50'
  return (
    <div aria-hidden="true" className={classNames('flex items-center gap-4', className)}>
      <span className={classNames('h-px flex-1', line)} />
      {lozenge && (
        <span
          className={classNames(
            'h-[7px] w-[7px] shrink-0 rotate-45 border',
            tone === 'green' ? 'border-gold-300' : 'border-gold-500',
          )}
        />
      )}
      <span className={classNames('h-px flex-1', line)} />
    </div>
  )
}

/**
 * A family's liquid, from its lead fragrance's palette (or any `palette`):
 *   shape="dot"   a round drop — the header panel, the menu, chips
 *   shape="arch"  a slim arch filled to two thirds — the family index rows
 * `size` is the dot's diameter or the arch's width in px; the arch stands
 * at 1.9× its width. Decorative: the family's name is always beside it.
 */
export function Swatch({ family, palette, shape = 'dot', size, className }) {
  const colours = palette ?? familyPalette(family)
  if (!colours) return null
  if (shape === 'arch') {
    const width = size ?? 16
    return (
      <span
        aria-hidden="true"
        className={classNames('arch relative inline-block shrink-0 border border-gold-500/45 bg-snow-50', className)}
        style={{ width, height: Math.round(width * 1.9) }}
      >
        <span
          className="absolute inset-x-0 bottom-0 block h-[64%]"
          style={{ backgroundImage: liquidGradient(colours, { tint: 0.12 }) }}
        />
        <span className="absolute inset-x-0 bottom-[64%] block h-px bg-snow-50/70" />
      </span>
    )
  }
  const diameter = size ?? 12
  // The highlight sits toward the reading start, where the house's light comes from.
  return (
    <span
      aria-hidden="true"
      className={classNames('relative inline-block shrink-0 rounded-full rtl:-scale-x-100', className)}
      style={{
        width: diameter,
        height: diameter,
        backgroundImage: `radial-gradient(circle at 34% 28%, ${tint(colours.to, 0.35)} 0%, ${colours.via} 46%, ${colours.from} 100%)`,
        boxShadow: `inset 0 0 0 1px ${tint(colours.from, 0.15)}`,
      }}
    />
  )
}

/** The page container: max 1560px, 20 / 36 / 56px gutters (index.css .wrap). */
export function Wrap({ as: Tag = 'div', className, children, ...rest }) {
  return (
    <Tag className={classNames('wrap', className)} {...rest}>
      {children}
    </Tag>
  )
}
