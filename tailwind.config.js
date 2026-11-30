/** @type {import('tailwindcss').Config} */
export default {
  // The local design lab (gitignored, never shipped) is not scanned, so its
  // mock-ups cannot put a class into the site's stylesheet.
  content: ['./index.html', './src/**/*.{js,jsx}', '!./src/design-lab/**'],
  theme: {
    // The whole palette, in place of Tailwind's rather than added to it: no
    // green, gold, red or blue exists to be reached for, even by accident.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      /*
       * The house is strictly monochrome: white, fog and black, and nothing
       * else on any page. There is no accent hue and no error red; a
       * fragrance's liquid (its `palette` in src/data/products.js) is drawn
       * in grey through displayPalette (src/lib/palette.js, MONOCHROME),
       * and the drawn gift boxes, chest and mabkhara are mixed from these
       * steps (components/home/art/materials.js). Rhythm comes from white
       * and fog grounds alternating and from a few black masses (the
       * announcement bar, the hero niche, the ritual band, the footer).
       * An error is black text behind an alert icon, never a colour.
       *
       * WHITE and FOG. 50 is the page, pure white. The fog steps are soft
       * neutral greys with the faintest warmth (blue a hair under red and
       * green), so a fog panel reads as stone rather than as a screen grey.
       */
      /*
       * BRONZE: the one hue, and only for the house's name (Wordmark.jsx),
       * as the brand sheet sets it. 4.6:1 on white; the light step is for
       * the name on black (7.4:1 on ink-950). Never text or ornament else.
       */
      bronze: {
        DEFAULT: '#8b7155',
        light: '#b89c7e',
      },
      snow: {
        50: '#ffffff', // the page — white
        100: '#efefed', // fog — panels, plates, alternating grounds, the arches' tint (1.15:1 on white)
        200: '#e2e2df', // hairline
        300: '#c6c6c2', // strong hairline on white; muted text on black — 11.5:1 on ink-950, 8.8:1 on ink-800
        // Ornament: section rules, arch frames, seals, the lozenge outline
        // (what gold drew before). 3.3:1 on white at full strength, so it
        // holds as a rule; usually set at 40–70%. Never text.
        400: '#8e8e8a',
        // Control line: the resting outline of a text field or select, the
        // one thing that identifies it (WCAG 1.4.11) — 4.6:1 on white, 4.0:1
        // on fog. Focus and the invalid state take ink-950. Never text.
        500: '#767672',
        600: '#5a5a58', // muted text — 6.9:1 on white, 6.0:1 on fog, 5.3:1 on snow-200
      },
      /*
       * BLACK. 950 is all type, the primary buttons, every accent and every
       * dark ground — 19.7:1 on white, 17.1:1 on fog. 800 is the lift on
       * black: hover and pressed states of black buttons and tiles, and
       * raised surfaces on a black ground (white text 15.1:1 on it).
       */
      ink: {
        800: '#262626',
        950: '#0b0b0b',
      },
    },
    extend: {
      // Tailwind's own defaults for a bare `border`, `divide` or `ring` (and
      // the placeholder, index.css) are a blue-grey and a blue: the house's
      // hairline and black instead.
      borderColor: ({ theme }) => ({ DEFAULT: theme('colors.snow.200') }),
      ringColor: ({ theme }) => ({ DEFAULT: theme('colors.ink.950') }),
      fontFamily: {
        // Open Sans carries the whole Latin side, display and UI alike: the
        // clean humanist sans of the house's brand sheet (set there in Segoe
        // UI, which cannot be served; Open Sans is its open counterpart, and
        // Segoe UI is the fallback where it is installed).
        display: ['"Open Sans Variable"', '"Open Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        sans: ['"Open Sans Variable"', '"Open Sans"', '"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
        // Open Sans has no Arabic, so the Arabic side keeps its own pair. Reem Kufi
        // is geometric Kufi, which now sits closer to the Latin than the
        // inscriptional serif it replaced.
        // Both are served in their Arabic subset only, so a Latin run inside
        // Arabic text (an email, a name, «», a full stop) needs a face of its
        // own: Open Sans, straight after the Arabic one, rather than the system's
        // sans. What the Arabic face has (letters, digits, the space) stays
        // with it; only what it lacks falls through.
        'display-ar': ['"Reem Kufi"', '"Open Sans Variable"', '"Noto Kufi Arabic"', 'sans-serif'],
        'sans-ar': ['"IBM Plex Sans Arabic"', '"Open Sans Variable"', '"Noto Sans Arabic"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        label: '0.16em',
        wide2: '0.1em',
      },
      transitionDuration: { 400: '400ms', 600: '600ms', 800: '800ms' },
      // The house easing: a long, soft landing. Every reveal, lift and wipe
      // uses it, so the site moves with one hand.
      transitionTimingFunction: { house: 'cubic-bezier(.22,1,.36,1)' },
      // The page measure (Wrap, .wrap): wide enough for a seven-arch arcade,
      // never so wide that a line of copy loses its row.
      maxWidth: { page: '1560px' },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.98) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        // An entrance: up from just below its place, opacity and transform only.
        rise: {
          '0%': { opacity: '0', transform: 'translateY(22px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        // One wisp of bukhoor smoke: it leaves the coal faint, swells and
        // thins out as it climbs, leaning toward the reading end (--smoke-lean,
        // mirrored for Arabic in index.css). The element's own unanimated
        // style is the still frame shown under reduced motion.
        smoke: {
          '0%': { opacity: '0', transform: 'translateY(10%) scale(0.82, 0.9)' },
          '22%': { opacity: '0.7' },
          '62%': { opacity: '0.42' },
          '100%': { opacity: '0', transform: 'translateY(-58%) translateX(var(--smoke-lean, 6%)) scale(1.3, 1.12)' },
        },
        // Light through a lattice: opacity only, slow enough to be felt
        // rather than watched.
        breathe: {
          '0%, 100%': { opacity: '0.62' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 7s ease-in-out infinite',
        rise: 'rise 0.8s cubic-bezier(.22,1,.36,1) both',
        smoke: 'smoke 7s cubic-bezier(.45,.05,.55,.95) infinite',
        breathe: 'breathe 12s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
