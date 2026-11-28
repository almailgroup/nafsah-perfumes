import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PRODUCTS_BY_ID } from '../../data/products'
import { MONOCHROME } from '../../lib/palette'
import { LocaleContext, translate, translateCount, translateValue } from '../../i18n/locale-context'
import { RouterContext } from '../../router/router-context'
import { ArchSlot, ArchVial } from './Arch'
import { Eyebrow, LinkCta, Lozenge, SectionHead, Sep, Swatch, Wrap } from './Ornament'
import Reveal from './Reveal'

const router = { path: '/', search: '', hash: '', key: 0, navigate: () => {}, replaceSearch: () => {} }

function render(node, lang = 'en') {
  const locale = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    isRtl: lang === 'ar',
    t: (key, vars) => translate(lang, key, vars),
    tc: (key, count, vars) => translateCount(lang, key, count, vars),
    tr: (v) => translateValue(lang, v),
  }
  return renderToStaticMarkup(
    <LocaleContext.Provider value={locale}>
      <RouterContext.Provider value={router}>{node}</RouterContext.Provider>
    </LocaleContext.Provider>,
  )
}

describe('ArchSlot', () => {
  it('is an arch of the given ratio with the fog frame on black, and shows its art', () => {
    const html = render(
      <ArchSlot ratio="3 / 4.2" tone="dark">
        <b>art</b>
      </ArchSlot>,
    )
    expect(html).toMatch(/^<div class="arch relative block arch-frame bg-ink-950/)
    expect(html).toContain('aspect-ratio:3 / 4.2')
    expect(html).toContain('--arch-line:rgb(198 198 194 / 0.45)')
    expect(html).toContain('<b>art</b>')
    expect(html).not.toContain('role="img"')
  })

  it('takes a number ratio, no frame, and renders as a span inside a button', () => {
    const html = render(<ArchSlot as="span" ratio={0.75} hairline={false} />)
    expect(html).toMatch(/^<span class="arch relative block bg-snow-100"/)
    expect(html).toContain('aspect-ratio:0.75')
    expect(html).not.toContain('arch-frame')
  })

  it('with art and alt is one image, its art hidden from assistive technology', () => {
    const html = render(
      <ArchSlot alt="A still life">
        <b>art</b>
      </ArchSlot>,
    )
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="A still life"')
    expect(html).toMatch(/<span class="absolute inset-0 block" aria-hidden="true"><b>art<\/b>/)
  })

  it('with a photo shows the photograph instead of the art, in the same box', () => {
    const html = render(
      <ArchSlot photo="/photo.jpg" alt="Oud Noir on the shelf" lattice floor={0.8} pool={PRODUCTS_BY_ID['oud-noir'].palette}>
        <b>art</b>
      </ArchSlot>,
    )
    expect(html).toContain('<img src="/photo.jpg" alt="Oud Noir on the shelf" loading="lazy" decoding="async"')
    expect(html).not.toContain('<b>art</b>')
    expect(html).not.toContain('role="img"')
    expect(html).not.toContain('mashrabiya')
  })

  it('draws a pool of the liquid and a floor when asked', () => {
    const html = render(<ArchSlot pool={PRODUCTS_BY_ID['ambre-royale'].palette} poolLevel={0.4} floor={0.84} lattice />)
    expect(html).toContain('height:40%')
    expect(html).toContain('top:84%')
    expect(html).toContain('linear-gradient(180deg, #')
    expect(html).toContain('mashrabiya')
  })

  // In grey a pool cannot be told from the light above it by hue, so while
  // the house is monochrome its level is drawn: a fine black edge, then the
  // bright meniscus under it. The mini arch of the family index does the same.
  it.runIf(MONOCHROME)('draws the level of a grey pool with a dark edge over the meniscus', () => {
    const html = render(<ArchSlot pool={PRODUCTS_BY_ID['ambre-royale'].palette} />)
    const edge = html.indexOf('background:rgb(11 11 11 / 0.2)')
    const meniscus = html.indexOf('background:rgb(255 255 255 / 0.85)')
    expect(edge).toBeGreaterThan(-1)
    expect(edge).toBeLessThan(meniscus)
    expect(render(<Swatch family="rose" shape="arch" />)).toContain('bg-ink-950/20')
  })
})

describe('ArchVial', () => {
  const product = PRODUCTS_BY_ID['ward-taifi']

  it('stands the vial with its concentration and number, shadow and caustic', () => {
    const html = render(<ArchVial product={PRODUCTS_BY_ID['oud-noir']} />)
    expect(html).toContain('>EXTRAIT</text>')
    expect(html).toMatch(/No\. (<!-- -->)?01/)
    expect(html.match(/rtl:-scale-x-100/g)).toHaveLength(3) // light, shadow, caustic
  })

  it('labels an oil format ATTAR, and can leave the label and number off', () => {
    expect(render(<ArchVial product={product} formatId="tola" />)).toContain('>ATTAR</text>')
    const bare = render(<ArchVial product={product} label={null} catalogue={false} shadow={false} caustic={false} />)
    expect(bare).not.toContain('ATTAR')
    expect(bare).not.toMatch(/No\./)
    expect(bare.match(/rtl:-scale-x-100/g)).toHaveLength(1)
  })

  it('prints the number in Arabic in Arabic', () => {
    expect(render(<ArchVial product={product} />, 'ar')).toContain('رقم ١٥')
  })
})

describe('Ornament', () => {
  it('Lozenge and Sep are decorative', () => {
    expect(render(<Lozenge />)).toMatch(/^<span aria-hidden="true" class="inline-block shrink-0 rotate-45 bg-ink-950"/)
    expect(render(<Sep />)).toMatch(/^<div aria-hidden="true"/)
  })

  it('Eyebrow is black on white and snow-300 on black', () => {
    expect(render(<Eyebrow>The families</Eyebrow>)).toMatch(/^<p class="t-eyebrow[^"]*text-ink-950/)
    expect(render(<Eyebrow tone="dark">Layering</Eyebrow>)).toContain('text-snow-300')
  })

  it('SectionHead puts the id on its title and the action at the end', () => {
    const html = render(
      <SectionHead id="families-title" eyebrow="The families" title="Seven families" action={<a href="/shop">All</a>} />,
    )
    expect(html).toMatch(/<h2 id="families-title" class="t-h2x/)
    expect(html).toContain('<a href="/shop">All</a>')
    expect(render(<SectionHead title="T" as="h3" size="h3" />)).toMatch(/<h3 class="t-h3/)
  })

  it('LinkCta is a router link, an anchor or a button, its arrow pointing the way of reading', () => {
    expect(render(<LinkCta to="/shop?gift=1">Gifts</LinkCta>)).toMatch(/^<a href="\/shop\?gift=1"/)
    expect(render(<LinkCta href="https://example.com">Out</LinkCta>)).toMatch(/^<a href="https:\/\/example.com"/)
    expect(render(<LinkCta onClick={() => {}}>Open</LinkCta>)).toMatch(/^<button type="button"/)
    expect(render(<LinkCta to="/shop">All</LinkCta>, 'en')).toContain('lucide-arrow-right')
    expect(render(<LinkCta to="/shop">All</LinkCta>, 'ar')).toContain('lucide-arrow-left')
    expect(render(<LinkCta to="/shop" arrow={false}>All</LinkCta>)).not.toContain('lucide')
  })

  it('Swatch draws a family’s lead liquid, or nothing for an unknown family', () => {
    expect(render(<Swatch family="amber" />)).toContain('radial-gradient(circle at 34% 28%')
    expect(render(<Swatch family="rose" shape="arch" size={20} />)).toContain('height:38px')
    expect(render(<Swatch family="nope" />)).toBe('')
  })

  it('Wrap is the page container', () => {
    expect(render(<Wrap as="section" className="py-10">x</Wrap>)).toBe('<section class="wrap py-10">x</section>')
  })
})

describe('Reveal', () => {
  it('renders visible: only a script that can bring it back hides it', () => {
    const html = render(
      <Reveal as="li" delay={120} y={30}>
        x
      </Reveal>,
    )
    expect(html).toBe('<li data-reveal="shown" class="reveal" style="--reveal-delay:120ms;--reveal-y:30px">x</li>')
  })
})
