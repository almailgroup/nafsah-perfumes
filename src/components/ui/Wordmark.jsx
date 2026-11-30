import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'

const SIZES = {
  // The header: centred, and small enough on a phone to leave the icons room.
  // On a narrow phone the header also holds five icons: the English tagline
  // (the widest part) gives way under 390px, the Arabic one under 360px, and
  // under 340px the name steps down a size.
  header: {
    name: 'text-[21px] max-[339px]:text-[18px] sm:text-[24px] lg:text-[27px]',
    tagline: 'mt-[3px] text-[9.5px] max-[359px]:hidden ltr:max-[389px]:hidden sm:text-[10px] lg:text-[11px]',
  },
  menu: { name: 'text-[21px]', tagline: 'mt-[3px] text-[9.5px]' },
  footer: { name: 'text-[30px]', tagline: 'mt-1 text-[12px]' },
}

/**
 * The house's name as set type: NAFSAH in bronze, with "Luxury • Elegant •
 * Premium" under it (in Arabic on an Arabic page). The name is always Latin
 * capitals, the brand as it is written on the bottle.
 *
 * size   'header' (centred) | 'menu' | 'footer'
 * tone   'paper' (on white) | 'dark' (on black: a lighter bronze and grey)
 */
export default function Wordmark({ size = 'header', tone = 'paper', align = 'center', className }) {
  const { t } = useLocale()
  const scale = SIZES[size] ?? SIZES.header
  const dark = tone === 'dark'
  return (
    <span
      className={classNames('flex flex-col leading-none', align === 'center' ? 'items-center' : 'items-start', className)}
    >
      <span
        dir="ltr"
        className={classNames(
          'font-sans font-normal uppercase tracking-[0.05em] rtl:font-sans',
          scale.name,
          dark ? 'text-bronze-light' : 'text-bronze',
        )}
      >
        NAFSAH
      </span>
      <span
        className={classNames(
          'whitespace-nowrap font-sans tracking-[0.02em] rtl:font-sans-ar rtl:tracking-normal',
          scale.tagline,
          dark ? 'text-snow-300' : 'text-snow-600',
        )}
      >
        {t('nav.tagline')}
      </span>
    </span>
  )
}
