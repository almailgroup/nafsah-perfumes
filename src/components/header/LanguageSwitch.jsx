import { useLocale } from '../../i18n/locale-context'
import { classNames } from '../../lib/format'

/**
 * The language switch. It always names the language you are moving TO, so
 * its label is in the script the page is not in, and every type decision
 * follows the label rather than the page: an Arabic word inside the English
 * header is set in Tajawal at 13px with no case or tracking; "English" inside
 * the Arabic header is a Latin label, 11px, uppercase, tracked like its
 * neighbours. `lang` on the button lets a screen reader switch voice.
 *
 * It flips the language through useLocale().toggle, which draws the blur
 * veil over the swap. `onSwitch` runs after (the phone menu closes itself).
 *
 * variant="bar"   the desktop header row, beside Contact
 * variant="menu"  a row of the phone menu
 */
export default function LanguageSwitch({ variant = 'bar', onSwitch, className }) {
  const { lang, t, toggle } = useLocale()
  const toArabic = lang === 'en'

  const script = toArabic
    ? 'font-sans-ar normal-case tracking-normal'
    : 'font-sans font-medium uppercase tracking-label'

  const look =
    variant === 'menu'
      ? classNames(
          'flex w-full items-center py-4 text-start text-ink-950 underline decoration-transparent decoration-1 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-current focus-visible:decoration-current',
          toArabic ? 'text-[15px]' : 'text-[12px]',
        )
      : classNames(
          'nav-link nav-link-swap shrink-0 py-3 text-ink-950',
          toArabic ? 'text-[13px]' : 'text-[11px]',
        )

  return (
    <button
      type="button"
      lang={toArabic ? 'ar' : 'en'}
      data-header="language"
      onClick={() => {
        toggle()
        onSwitch?.()
      }}
      className={classNames(look, script, className)}
    >
      {t('switchTo')}
    </button>
  )
}
