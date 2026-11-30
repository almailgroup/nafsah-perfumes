# Nafsah — a perfume house storefront for Kuwait

A bilingual (English / Arabic, right-to-left) storefront for Nafsah, a perfume house that
composes its sprays in Grasse and sells from a boutique in Kuwait. Fifteen fragrances across
seven Gulf families, sold as full bottles, 50ml sprays, tola and quarter-tola oils and 2ml
sample vials; same-day delivery inside Kuwait; Try First test vials; gifting; real customer
reviews; and a Scent Finder.

It is a static site: React 18, Vite 5, Tailwind CSS 3.4 and lucide-react, published to GitHub
Pages. There is no backend yet — prices, the catalogue and every policy figure are data
modules, the checkout is a demonstration that transmits nothing, and `db/` holds the
PostgreSQL schema for the day a server arrives.

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173/
npm run build        # production bundle in dist/, one HTML entry per route
npm run preview      # serve the production bundle
npm run lint         # ESLint over the whole repository
npm test             # Vitest: data, libraries, i18n, cart, components
npm run check:i18n   # English and Arabic dictionaries must match key for key
```

Node 18 or later (the project is developed on Node 22).

## Deployment

Published to **https://nafsah.com** by `.github/workflows/deploy.yml`, which builds and
deploys on every push to `main`. The repository's Pages source is **GitHub Actions**
(Settings → Pages → Source), not "Deploy from a branch" — the repo root holds Vite's source
`index.html`, which a browser cannot execute.

Two things the custom domain depends on:

- **`vite.config.js` sets `base: '/'`.** The site is served from the root of an apex
  domain. While it lived at the Pages project URL this was `'/nafsah-perfumes/'`; leaving
  that prefix on a custom domain makes every asset request `nafsah.com/nafsah-perfumes/…`,
  which 404s, so the bundle never loads and the page renders blank white.
- **`public/CNAME` contains `nafsah.com`.** Actions deploys a static artifact rather than a
  branch, so the domain is declared in the published output and cannot be dropped by a
  deploy.

DNS for the apex domain needs A records pointing at GitHub Pages
(`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`), with `www`
as a CNAME to `almailgroup.github.io`. HTTPS only becomes available once GitHub has
provisioned a certificate for the domain, after which *Enforce HTTPS* can be enabled.

Only `dist/` is published; build output is never committed. A deploy can be re-run by hand
from the Actions tab via `workflow_dispatch`.

## What the site does

- **Homepage** at `/`: an editorial page in which each fragrance appears at most once —
  the cover niche, three promises (same-day delivery, Try First, made for the heat), the
  seven families, the Scent Finder's first question, the house edit, the layering ritual,
  gifting with samples, and the house note (`docs/redesign.md` §3).
- **All perfumes** at `/shop`: the whole catalogue. Seven families — Oud & Musk, Amber,
  Rose & Florals, French-Arabic Hybrids, Bukhoor & Oils, Gourmand 2.0, Fresh & Aquatic Beast
  Mode — as tabs; views by format (all, sprays, perfume oils, 2ml samples, which reprice the
  cards) and "For the heat"; search in English and Arabic (diacritics, tashkeel and letter
  variants folded); filters for notes, concentration, projection, gender and price, with live
  counts; a gift landing. Every choice lives in the address, so a view can be shared.
- **Header.** A Perfumes panel (shop links, families and strengths with counts, a Scent
  Finder card), a search sheet with live results, and on phones a full-height menu; the
  language switch sits directly before Contact.
- **Product page.** The vial, a format toggle (Full Bottle, 50ml Spray, Tola Oil, Quarter Tola
  Oil, 2ml Sample Vial) with its price, the facts strip, a visual olfactory pyramid, the scent
  profile (family shares, heat resistance, longevity, projection — every meter with its value
  in text), Gulf layering suggestions, and reviews.
- **Try First.** Every full bottle, 50ml spray and tola ships with a free 2ml test vial of the
  same fragrance; a sealed bottle can come back within the return window.
- **Delivery promise.** Worked out on Kuwait time: same-day before the cut-off, next delivery
  day after it, no deliveries on Fridays, outlying areas one delivery day later with a fee.
- **Gifting.** Three gift boxes, a printed message card, prices left off the packing slip,
  and delivery straight to the recipient.
- **Checkout.** A Kuwaiti address (governorate, area, block, street, avenue, building, floor,
  apartment), an 8-digit mobile, gift recipient details, and KNET / card / Apple Pay / cash on
  delivery. It is a demonstration: nothing is charged or sent.
- **Reviews.** Real customer reviews only, with four ratings (overall, longevity in the heat,
  projection, compliment factor). Until a review service is connected, a submitted review is
  kept in the visitor's browser and the page says so. Nothing is seeded.
- **Scent Finder** at `/scent-finder`: five questions, ranked matches, answers kept in the
  address so a result can be shared.
- **Help and legal pages**: Shipping & Returns, FAQ, Privacy Policy, Terms of Sale, Contact.

## Architecture

```
index.html, shop/, contact/, faq/, privacy/, shipping/, terms/, scent-finder/
                         # one HTML entry per route (GitHub Pages has no server routing);
                         # each carries its own <title>, description and a pre-paint
                         # script that sets lang/dir before the first frame
src/
├── main.jsx, App.jsx    # providers; the shell (announcement bar, header, footer and
│                        # the three overlays) and the page for each route
├── router/              # routes.js (the route table, shared with vite.config.js, and
│                        # the legacy hashes), a small pushState router with query and
│                        # hash support
├── data/                # the catalogue and every policy figure — see "Data model"
├── lib/                 # pure logic, unit-tested: format, delivery, address,
│                        # catalogue (search, filters, sorts, card offers), reviews,
│                        # scent-finder, shop-url (the /shop address), palette (tints
│                        # for the drawn art, from the products' palettes and the tokens)
├── context/             # the cart: reducer, persistence, totals, gift options
├── hooks/               # useCatalogue (the one catalogue state, lifted into the shell),
│                        # useReviews, useOverlay (dialog stack, focus trap, Escape,
│                        # scroll lock), useAmbient (pauses an ambient loop off screen)
├── i18n/                # strings.js (core copy) + dict/<feature>.js, LocaleProvider
├── pages/               # ShopPage (/shop, lazy), LegalPage, ShippingPage
├── components/          # the overlays and inner pages, plus feature folders:
│   ├── header/          #   Header, PerfumesPanel, SearchSheet, MobileMenu, BagButton,
│   │                    #   LanguageSwitch; counts.js (panel counts and shop links)
│   ├── home/            #   the homepage: Home and its sections (Hero, Promises,
│   │                    #   Families, FinderStart, Edit, Ritual, Gifting, Samples,
│   │                    #   House), picks.js (who appears where), art/ (drawn SVG)
│   ├── shop/            #   ShopHeader, ViewSwitch, FamilyTabs, ShopToolbar,
│   │                    #   GiftBanner, FinderInterlude, useShopUrlSync
│   ├── product-card/    #   ProductCard v3 (arch plate, flag, price) and QuickAdd
│   ├── footer/          #   Footer (private list, house block, link columns that fold
│   │                    #   into accordions on phones, small print), links.js, Wordmark
│   ├── ui/              #   the primitives: Arch (ArchSlot, ArchVial), Ornament
│   │                    #   (Lozenge, Eyebrow, SectionHead, Sep, Swatch, LinkCta, Wrap),
│   │                    #   Reveal (fade-up on enter)
│   ├── product/         #   format toggle, pyramid, scent profile, layering
│   ├── catalogue/       #   search, facet popovers, price range, filter sheet
│   ├── reviews/         #   reviews section, form, star input, rating badge
│   ├── trust/           #   Try First banner and modal, delivery badge
│   ├── gifting/         #   gift panel, box swatches, card preview
│   ├── checkout/        #   steps, Kuwaiti address fields, order summary
│   └── finder/          #   the Scent Finder page
└── index.css            # Tailwind layers, the house type classes, buttons and bands
db/                      # PostgreSQL schema for a future backend (see db/README.md)
scripts/check-i18n.mjs   # the dictionary audit behind npm run check:i18n
```

The homepage ships in the first download; every other page, the product page and the
checkout are fetched when first needed (the product page as soon as the browser is idle, the
checkout as soon as the bag opens).

State is small and local: a cart context (lines, totals, gift options, which overlay is open),
a locale context (language, direction, `t`, `tc`, `tr`) and one catalogue state
(`useCatalogue`) held by the shell, which `/shop` keeps in step with its address. Everything a shopper sets that
must survive a refresh is in `localStorage`: `nafsah.cart.v2` (a v1 cart migrates once),
`nafsah.gift.v1`, `nafsah.lang.v1` and `nafsah.reviews.v1`.

## Pages and addresses

| Path | Page |
| --- | --- |
| `/` | the homepage (`components/home/Home.jsx`) |
| `/shop` | All perfumes (`pages/ShopPage.jsx`) |
| `/scent-finder` | the Scent Finder; `?occasion=<id>` opens on question 2 with the answer kept |
| `/contact`, `/faq`, `/shipping`, `/privacy`, `/terms` | help and legal pages |
| `/collections/<slug>` | a collection: `shop-all`, `all-perfumes`, `all-over-spray`, `home-spray`, `bundles-gifts`, `deals`, `womens`, `mens`, `unisex`, `new-arrivals`, `best-sellers` |
| `/products/<id>` | a product's own page: Shop All with that product open (closing it goes to Shop All) |

Any other path shows the homepage. The route table is `src/router/routes.js`; `vite.config.js`
reads it to build one HTML entry per path, each with its own title and description.

**The `/shop` address** is a contract, read and written only by `src/lib/shop-url.js`
(`parseShop(search)`, `shopHref(filters)`; round-trip tested): `family` (comma list of family
ids), `q`, `sort` (`featured`, `price-asc`, `price-desc`, `newest`, `rating`), `format`
(`spray`, `oil`, `sample` — the view), `heat=1` (heat resistance 4 or more), `notes`, `conc`,
`sillage`, `gender` (comma lists), `min` / `max` (whole KWD) and `gift=1` (the gift landing).
Unknown values are dropped and the address is rewritten in canonical order. Every way in —
the header panel and search, the homepage families and buttons, the Scent Finder's "see your
top matches", the footer — builds its link with `shopHref`.

**Old links** still land: `#contact` → `/contact`, `#top` → `/`, `#collection` and
`#bestsellers` → `/shop`, `#new-arrivals` → `/shop?sort=newest` (`LEGACY_HASHES`). `/#house`
and `/#ritual` are sections of the homepage, which the footer links to.

## Data model

All in `src/data`, plain modules with no React, validated by `src/data/schema.js` in tests.

- **`taxonomy.js`** — every enumerated value as `{ id, en, ar, … }`: `FAMILIES` (display
  order), `CONCENTRATIONS` (extrait 20–30%, EDP 15–20%, EDT 5–15%, attar 100% oil),
  `SILLAGE` (intimate → beast mode, `level` 1–4), `GENDERS`, `SEASONS`, `OCCASIONS`,
  `FORMATS` (with `kind`, standard `ml` and the `tryFirst` flag), `HEAT_SCALE` (1–5),
  `LONGEVITY_BANDS`, `LAYERING_KINDS`, and `*_BY_ID` lookups.
- **`notes.js`** — one entry per material, one English and one Arabic name each, with
  search aliases (`Cambodian Oud`, `ورد الطائف`).
- **`products.js`** — the fifteen fragrances:

  ```js
  {
    id: 'oud-noir', name: { en, ar }, tagline: { en, ar }, description: { en, ar },
    family: 'oud-musk', familyProfile: { 'oud-musk': 60, rose: 20, amber: 20 },   // percents, sum 100
    concentration: 'extrait', gender: 'unisex',
    longevity: 12, projectionSillage: 'strong', heatResistance: 3,      // hours, SILLAGE id, 1–5
    seasons: ['winter'], occasions: ['diwaniya', 'wedding'],
    topNotes: [NOTES.bergamot, …], heartNotes: […], baseNotes: […],
    layering: [{ kind: 'bukhoor', name, how }, { kind: 'attar', productId: 'ward-taifi', how }],
    formats: [{ id: 'full', ml: 100, priceFils: 119000 }, …, { id: 'sample', ml: 2, priceFils: 4500 }],
    palette: { from, via, to, glass }, year: 2019, bestseller: true, isNew: false,
  }
  ```

  Helpers: `PRODUCTS_BY_ID`, `CATALOGUE_NUMBERS` (positional, `01`…), `PRICE_BOUNDS`,
  `bottleFormats`, `fromPriceFils`, `formatOf`, `concentrationFor` (oil formats are attar),
  `allNotes`. There are no rating fields: ratings come only from real reviews.
- **`kuwait.js`** — the six governorates and their residential areas in both languages;
  outlying areas carry `remote: true`. `areasIn(governorate, lang)`, `isRemoteArea(id)`.
- **`delivery.js`** — the policy: `SAME_DAY_CUTOFF_HOUR` (14), `NO_DELIVERY_WEEKDAYS`
  (Friday), `SHIPPING_FILS`, `FREE_SHIPPING_FILS` (free when the fragrances come to this or
  more), `REMOTE_SURCHARGE_FILS`, `REMOTE_EXTRA_DAYS`, `RETURN_WINDOW_DAYS`.
- **`gifting.js`** — `GIFT_BOXES` (Signature, complimentary; Al Sadu keepsake; Majlis chest
  with bukhoor) and `GIFT_MESSAGE_MAX`.
- **`help.js`, `legal.js`** — the Shipping & Returns page, the FAQ and the legal pages as
  bilingual prose. No figure is typed into a sentence: `{threshold}`, `{cutoff}`,
  `{returnPeriod}`, `{remoteFee}`, `{vial}` and the rest are filled by `fillPolicy()` from the
  modules above, so the pages cannot promise anything the checkout does not apply.
- **`policy.js`** — those figures, formatted per language (`policyVars`, `fillPolicy`), and
  `HOUSE_FOUNDED`. Kept apart from the prose so the announcement bar, the bag, the homepage
  and the footer can quote a figure without the help pages in the first download;
  `help.js` re-exports them.

Reviews are not data: `src/lib/reviews.js` keeps them in the browser behind a small store
(`createLocalReviewStore`) that a real review service can replace.

**Money** is integer fils everywhere (1 KWD = 1000 fils). `formatPrice(fils, lang)` prints
`KWD 75.000` and `د.ك. ٧٥٫٠٠٠`; `ARABIC_DIGITS` in `src/lib/format.js` switches Arabic mode to
Latin digits if the house prefers.

## Language and direction

- Arabic and English are peers. `LocaleProvider` sets `lang` and `dir` on the document; every
  HTML entry also sets them before the first paint for a returning Arabic visitor.
- Interface copy lives in dictionaries: `src/i18n/strings.js` holds the site-wide core and
  each feature has `src/i18n/dict/<feature>.js` with keys prefixed by its namespace
  (`checkout.err.required`). English and Arabic must have the same keys and the same
  `{placeholders}`; `npm run check:i18n` and the tests enforce it, and a key defined twice
  throws in development.
- Catalogue text is `{ en, ar }` data rendered with `tr()`. Counts use `tc(key, n)` with
  `.one/.other` in English and `.zero/.one/.two/.few/.many/.other` in Arabic.
- Every number shown goes through `formatNumber`, `formatPrice`, `formatMl`, `formatHours`
  or `formatDate`, so Arabic mode shows Arabic-Indic digits.
- Layout uses logical utilities (`ms/me`, `ps/pe`, `start/end`, `border-s`, `text-start`);
  directional icons carry `rtl:rotate-180` or are swapped; Arabic drops uppercase and wide
  tracking (the `.t-*` and `.ticket` classes do this for you).

## Managing the shop (nafsah.com/admin)

The admin is [Sveltia CMS](https://sveltiacms.app), a Git-based editor served from
`public/admin/`. It edits the content files in `src/content/` and saves each change as a
commit to `main`, which runs the normal deploy (lint, tests, build) and republishes the site
in about a minute. If a change would break the shop, the checks fail and the live site stays
as it was.

| Admin section | File | What it controls |
|---|---|---|
| Products | `src/content/products/<id>.json` (one per product; the file name is the id) | Name, short description, photos, price, category, wearer, family, best seller / new; folded away: full description, notes, how it wears, layering, bottle colours |
| Deals | `src/content/deals.json` | A lower price on one size of a product, and when the deals end (the homepage Deals banner counts down to it; the deal prices stop then) |
| Coupons | `src/content/coupons.json` | Codes for a percentage or KWD off, with an expiry date, a minimum order and "once per visitor". Checked in the browser until the shop has a server, so for public promotions only |
| Bundles | `src/content/bundles.json` | Products sold together and the bundle price |
| Shop settings | `src/content/settings.json` | Sizes on sale, delivery fee, free-delivery threshold, cut-off, return window |

Photos uploaded in the admin go to `public/images/products/` and appear on the product card
and page.

**Signing in.** Open nafsah.com/admin and choose **Sign In Using Access Token**. Create the
token on GitHub: Settings → Developer settings → Personal access tokens → Fine-grained tokens
→ Generate new token, with **Repository access: Only select repositories →
almailgroup/nafsah-perfumes** and **Permissions → Contents: Read and write**. Anyone without
such a token can open the page but cannot change anything. Keep tokens private and give them
an expiry date.

Only the name, the short description, the category, the wearer, the family and a price are
needed to add a product; everything else takes a quiet default (src/data/products.js,
`fromContent`) until it is filled in.

The forms are generated from the shop's own lists (families, notes, sizes…) by
`scripts/cms-config.mjs`, which runs before every build (`npm run cms` to run it alone); edit
the script, not `public/admin/config.yml`. `src/content/content.test.js` checks that the
saved content is valid and that the forms cover every field.

## Changing things

- **A fragrance.** Edit `src/data/products.js`. Keep the id once published (carts and links use
  it), use note objects from `notes.js` (add the note there first), make `familyProfile` sum to
  100 with `family` as its largest share, and give every product a `sample` format. Sprays
  offer `full`, `spray50` and `sample` (signature extraits may add `quarter-tola`); attars
  offer `tola`, `quarter-tola` and `sample`. `npm test` runs the catalogue validator. New
  products are appended, because catalogue numbers are positional.
- **Delivery fees, the cut-off, rest days, the return window.** Change the constant in
  `src/data/delivery.js`. The delivery badge, cart, checkout, announcement bar, FAQ, Shipping
  & Returns page and terms all follow. The `*/index.html` meta descriptions carry no policy
  figures.
- **Areas.** `src/data/kuwait.js`: add a row under its governorate as `[id, English, Arabic]`,
  with `REMOTE` as a fourth value for an outlying area.
- **Gift boxes.** `src/data/gifting.js`: name, blurb and price in fils; the FAQ quotes them.
- **Copy.** Core interface copy and the house story, hero and layering text are in
  `src/i18n/strings.js`; feature copy is in `src/i18n/dict/` (`home.js` for the homepage's
  own lines, `nav.js` for the header, `shop.js` for `/shop`); policy prose in
  `src/data/help.js` and `src/data/legal.js`; meta descriptions in each `*/index.html`.
- **Who appears on the homepage.** `src/components/home/picks.js` names the cover vial, the
  edit's feature and four cards, and the ritual's pairings; its test keeps every fragrance on
  the page at most once.

## Design system

Strictly monochrome: white, fog and black, and nothing chromatic on any page. Square corners,
hairline rules, generous space. There is no accent hue and no error red. Rhythm comes from
white and fog grounds alternating and from a few black masses: the announcement strip, the
hero niche, the ritual band and the footer.

| Token | Value | Use |
| --- | --- | --- |
| `snow-50` | `#ffffff` | white: the page |
| `snow-100` | `#efefed` | fog: panels, vial plates, alternating grounds, the arches' tint |
| `snow-200` | `#e2e2df` | hairline |
| `snow-300` | `#c6c6c2` | strong hairline on white; muted text and eyebrows on black (11.5:1) |
| `snow-400` | `#8e8e8a` | ornament: section rules, arch frames, seals, lozenge outlines (3.3:1 on white) — never text |
| `snow-500` | `#767672` | control line: the resting outline of text fields and selects (4.6:1 on white, 4.0:1 on fog); focus and invalid go to `ink-950` — never text |
| `snow-600` | `#5a5a58` | muted text on white (6.9:1) and fog (6.0:1); the hover tone of black links |
| `ink-950` | `#0b0b0b` | black: type (19.7:1 on white), buttons, accents, every dark ground |
| `ink-800` | `#262626` | the lift on black: hover and pressed states, raised surfaces on black |

`src/lib/palette.js` holds the same values as `TOKENS` (`paper`, `panel`, `hairline`,
`hairlineStrong`, `ornament`, `muted`, `ink`, `inkRaised`) for SVG art and computed gradients;
its test keeps the two in step and fails if a hue creeps back in.

- **Fragrance liquids are grey.** The product data keeps each fragrance's real `palette`, but
  everything that draws one — `BottleVisual`, the arch pools and caustics, the sample rack, the
  family swatches, every thumbnail — goes through `displayPalette` / `displayColor` in
  `src/lib/palette.js`: the grey of the same luminance, lifted a little toward fog. Set
  `MONOCHROME = false` there to bring the colours back everywhere at once.
- **Drawn objects** — the gift boxes, the majlis chest, the mabkhara, the sample rack — are
  mixed from the tokens in `src/components/home/art/materials.js` (`WOOD`, `METAL`, `LINEN`,
  `SEAL`, `SADU_GROUND`): the signature box is black linen with a white seal.
- **Errors** are `ink-950` text behind an alert icon, and an invalid field takes an `ink-950`
  border: never colour alone. On black, `snow-300` text with the same icon.
- `src/components/monochrome.test.jsx` renders every drawing and fails on any colour that is
  not a neutral grey.

Type: **Open Sans** for Latin display and interface (the brand sheet's clean sans; Segoe UI is
its fallback), **Amiri** (a classical Naskh) for Arabic display and **Tajawal** for Arabic text, all
served from the site (`src/fonts.js`). Jost remains only for the labels printed on the drawn
bottles and art. The logo is set type, not an image: `components/ui/Wordmark.jsx`, NAFSAH in
**bronze** (`#8b7155`; `#b89c7e` on black, the palette's one hue, kept to the name) over
"Luxury • Elegant • Premium" (`nav.tagline`, in Arabic «فخامة، أناقة، تميّز»). The redesign's scale
is `.t-hero .t-h2x .t-h3 .t-lede .t-copy .t-small .t-eyebrow .t-quote` (they set no colour);
the older `.t-display .t-h2 .t-title .t-body .t-label .ticket .t-figure` remain. Buttons:
`.btn-ink` (black, the primary on white and fog), `.btn-paper` (white, on black) and
`.btn-outline` (a black outline). All re-tune size, leading and tracking for
Arabic under `[dir="rtl"]`, so an Arabic override of a `.t-*` class needs the
`[[dir=rtl]_&]:` variant (Tailwind's `rtl:` loses to it). Icons are lucide-react at a
1.25–1.75 stroke.

The motif is the **round-headed arch** of Kuwaiti doors and majlis windows: vials stand in
`ArchVial` plates, the families in an arcade, the ritual's steps in black niches
(`src/components/ui/Arch.jsx`, `tone` `paper | tint | dark`). The mashrabiya star is a faint
lattice inside the arches and on the one black band (`.band-dark`); there are no decorative weave bands; `.panel` is the `snow-100` fog ground. Components that sit on black take
`tone="dark"` (`Eyebrow`, `LinkCta`, `SectionHead`, `Sep`, `QuickAdd`, `DeliveryLine`,
`QuestionList`), and a black ground holding controls takes `.on-dark` for its focus ring. Motion is
transform and opacity only; the two ambient loops (the cover's lattice light, the ritual's
bukhoor smoke) run only while on screen (`useAmbient`), and nothing moves under reduced
motion.

Bottles are drawn, not photographed: `BottleVisual` renders each as an SVG whose liquid is
the product's `palette` through `displayPalette` (grey while the house is monochrome), with its
concentration on the label. To use photography, replace it
with an `<img>` and add an image field to each product.

## Accessibility

Landmarks and a skip link to `#main` on every route; one `h1` per page; real buttons and
labels; radio groups (the format toggle, star ratings, Scent Finder answers) with arrow keys
and a single tab stop, mirrored in Arabic; every meter has its value in text; the Perfumes
panel closes on Escape with focus back on its button; dialogs (the search sheet, the phone
menu, the product page, the bag, checkout) trap focus, close on Escape from the top of a
stack and restore focus and scroll; the announcement strip stops on hover and focus and has
a pause control; reduced-motion preferences are honoured; visible focus rings throughout,
black on white (with a white gap) and white on black (with a black gap).

## Tests

`npm test` runs Vitest over the catalogue validator, Kuwait data, formatting, the delivery
promise (on fixed Kuwait clocks), address validation, search and filters, the `/shop` address
round trip, the homepage picks, the route table and legacy hashes, reviews, the Scent Finder
ranking, the cart reducer and migration, the dictionaries, and the main interactive
components (header, cards and quick-add, footer, the `/shop` controls, checkout).

## Search engines

`npm run build` ends with `scripts/prerender.mjs`, which writes each page's words into its
HTML so search engines and link previews read them without running JavaScript:

- **Every page is rendered at build time** in English with the site's own components
  (`src/entry-server.jsx`) and written inside `<div id="root">`: the 10 pages, the 11
  collections and one page per product on sale. In the browser `src/main.jsx` fetches the
  page's code first (`preloadFor`, `src/pages/lazy-pages.jsx`) and then renders the app
  over it in one step, so nothing shifts. A returning Arabic reader's first paint is held
  back (`data-lang-pending`) until the app has drawn the page in Arabic.
- **Each page's `<head>`** gets its title, description, canonical address
  (`https://www.nafsah.com/...`, with the trailing slash GitHub Pages serves), Open Graph
  and Twitter tags (the desert night banner as the share image) and schema.org JSON-LD:
  Organization and WebSite on the homepage, CollectionPage with its products on each
  collection, Product with its KWD offer and return policy on each product, FAQPage on the
  FAQ and breadcrumbs everywhere. The copy and rules are in `src/seo/seo.js`; route
  descriptions stay in each HTML entry's `<meta name="description">`.
- **`/sitemap.xml`** lists every page worth finding (not `/account`, `/track-order` or
  `/shop`, which Shop All supersedes); **`/robots.txt`** allows everything but `/admin/`.
- **Product pictures**: until a product has a photograph, search results show its drawn
  bottle (`/images/products/<id>.svg`, written by the build).

After a deploy, submit `https://www.nafsah.com/sitemap.xml` in Google Search Console and
Bing Webmaster Tools.

## The installable app

The site is a PWA: on a phone, "Add to Home Screen" (Safari) or "Install app" (Chrome)
puts NAFSAH on the home screen, where it opens full screen with its own icon.

- `public/manifest.webmanifest`: the name, colours, icons (`public/icons/`, the bronze N
  on black) and shortcuts to Shop All, the wishlist and order tracking.
- `src/pwa/sw.js`, written to `/sw.js` by `scripts/prerender.mjs` with the build's id:
  pages from the network first (offline, the copy kept when last opened, else
  `public/offline.html`), the build's hashed files kept on first use, images and fonts
  refreshed behind their copy. Never the admin or another site.
- Registered by `src/main.jsx` on the built site only.

## Placeholders the owner must replace

This storefront is a working template. Before trading on it, replace or confirm:

- **Heritage story** — Yusuf Nafsah, the three-bench atelier, the Grasse bench, four-week
  maceration, the named material sources (Al Hada, Tamil Nadu, Florence), "never
  reformulated", and the Kuwait boutique decanting oils and vials (`src/i18n/strings.js`,
  the terms' "Who you are dealing with"). The founding year, 1974, is `HOUSE_FOUNDED` in
  `src/data/policy.js`, which the story, the house seal, the footer and the terms read; it is also written out as `FIRST_YEAR` in `src/data/schema.js`
  and in the `year` check in `db/schema.sql`.
- **Contact details** — the boutique address, opening hours and the Grasse atelier
  (`ContactPage.jsx`, `strings.js`). Email (info@nafsah.com), telephone (+965 1808606) and
  WhatsApp (+965 5080 8606) are set, in `src/data/contact.js`.
- **Prices** — every format price and the gift box prices (`products.js`, `gifting.js`).
- **Product facts** — notes, longevity, projection, heat resistance, seasons, occasions,
  layering pairings and the descriptions' claims ("rested in glass for a year", "distilled
  in copper the same morning") (`products.js`).
- **Delivery policy** — the fee, the free-delivery threshold, the outlying-area fee and
  extra day, the 14:00 cut-off, Friday rest, which areas are outlying (`delivery.js`,
  `kuwait.js`), plus refund timings (five working days) and the fourteen-day damage window
  in the help and terms prose.
- **Legal templates** — the privacy policy and terms of sale are drafts, not legal advice;
  have them reviewed under Kuwaiti law (`legal.js`).
- **Services not yet connected** — payments (KNET, cards, Apple Pay), order handling, the
  review service, the newsletter and the contact form, through which returns, Try First
  returns and GCC/international order requests all arrive. Checkout, the contact form and the
  newsletter are demonstrations.
- **Arabic copy and the area list** — have a native copy editor review the Arabic, and check
  the residential area names and governorate assignments in `kuwait.js`.

## Notes

This is a front-end demonstration. There is no backend: prices, inventory and orders are local
state, and the checkout never transmits payment details. `db/schema.sql` describes the
database it would use.
