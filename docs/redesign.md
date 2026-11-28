# Nafsah UI redesign — specification

This is the brief the redesign is built from. Three directions were prototyped and judged:
**Majlis** (Gulf heritage, modern) won, with ideas grafted from **Atelier** (maison editorial)
and **Boutique** (niche boutique commerce). Where this document is silent, choose what a top
fragrance house would do, within the rules below.

## 0. Non-negotiables

- **Palette — strictly monochrome: white, fog, black** (tokens in `tailwind.config.js`; the
  owner's brief: "change the page colour fog, white, black" — "even remove the green colour of
  the page, only colour fog, white, black"). Nothing visible on any page is chromatic. There is
  no accent hue and no `green`, `gold` or `alert` token.
  - **White** `snow-50` `#ffffff`: the page.
  - **Fog** — soft neutral greys: `snow-100` `#efefed` (panels, vial plates, alternating section
    grounds, the arches' tint), `snow-200` `#e2e2df` (hairline), `snow-300` `#c6c6c2` (strong
    hairline on white; muted text on black, 11.5:1), `snow-400` `#8e8e8a` (**ornament**: what
    gold drew — section rules, arch frames, seals, the lozenge outline; 3.3:1 on white, used at
    40–70%, never text), `snow-600` `#5a5a58` (muted text: 6.9:1 on white, 6.0:1 on fog).
  - **Black** `ink-950` `#0b0b0b`: all type, primary buttons, every accent, and the dark grounds
    (the announcement bar, the hero niche, the ritual band, the footer, the edit's "All perfumes"
    tile, the Finder tile, the cart badge). `ink-800` `#262626`: the lift on black — hover and
    pressed states of black buttons and tiles, raised surfaces on a black ground.
  - On black: text `snow-50`, muted text and eyebrows `snow-300`, hairlines `snow-300` at
    reduced opacity (or `snow-50/15`).
  - **Errors** have no colour of their own: `ink-950` text behind an alert icon (`CircleAlert`),
    and an invalid field takes an `ink-950` border in place of its fog one — never colour alone
    (WCAG 1.4.1). On black, the same with `snow-300` text.
  - **Fragrance liquids** are shown in grey. A product's `palette` (`src/data/products.js`)
    keeps its real colours, but every render — vials, arch pools and caustics, the sample rack,
    family swatches, every thumbnail — goes through one door, `displayPalette` / `displayColor`
    in `src/lib/palette.js`: the grey of the same luminance, lifted 16% toward fog so the
    darkest oil still reads as glass. Liquids differ by shade alone (oud dark, citrus light).
    `MONOCHROME = false` there brings the colours back everywhere at once.
  - **Drawn objects** are mixed from the same steps (`src/components/home/art/materials.js`):
    the signature box is black linen closed with a white house seal (as `src/data/gifting.js`
    now describes it), the Al Sadu weave black, white and fog, the majlis chest and the
    mabkhara charcoal wood with grey metal (`WOOD`, `METAL`, `LINEN`, `SEAL`, `SADU_GROUND`).
  - **Logo and icons** are black on white (the footer's is reversed in white); the tab icons
    are a white N on black, and `theme-color` is `#ffffff`.
  - Rhythm without a hue: white and fog grounds alternate, and the black masses stay few.
- **Type**: Jost Variable 300–600 + italics (Latin), Reem Kufi (Arabic display),
  IBM Plex Sans Arabic (Arabic text). All self-hosted (`src/fonts.js`).
- **Logo**: the plain wordmark (`HEADER_LOGO` / `FOOTER_LOGO` in `src/brand.js`); the flag
  edition stays off while the house is monochrome.
- **Header**: the language switch sits immediately before **Contact** in reading order, in EN
  and AR. Nav labels keep the thick, close hover underline the owner chose (`.nav-link`).
  The black announcement bar stays.
- **Bilingual**: EN (LTR) and AR (RTL) with logical properties only; Arabic-Indic digits through
  `formatPrice` / `formatNumber` / `formatOrdinal` / `formatMl`; no letter-spacing or uppercase on
  Arabic; Reem Kufi gets `word-spacing: .14em`. All UI text through the i18n dictionaries.
- **Honesty**: no invented reviews, ratings, press, awards, stock counts or heritage facts. Reuse
  existing copy and data; new copy only navigates or restates data the house already publishes.
- **No photography yet**: every image area is an aspect-ratio slot (`photo`/`alt` props) that
  shows the art (`BottleVisual`, arches, lattice light, drawn still lifes) today and can take a
  real photograph later without layout change.
- **Every feature that already shipped keeps working**: product page (formats, pyramid, scent
  profile, layering, reviews, Try First, delivery badge, gift button), cart drawer and gifting,
  the Kuwait checkout, the Scent Finder, filters, language switch, lazy routes, legacy hashes.
- **Accessibility**: WCAG AA contrast, visible focus on white and on black, one `h1` per page,
  keyboard paths for every panel and sheet, `prefers-reduced-motion` honoured.

## 1. Concept and information architecture

The house as a Kuwaiti majlis: one motif — the **round-headed arch** of Kuwaiti doors and majlis
windows — carries the vials, the families and the ritual. White is the ground, fog the
alternate; one black niche on the cover and one black band (the ritual) are the dark masses,
with the footer; Al Sadu weave appears once, as a band; ornament is a fog hairline only.

**Routes**

| Path | Page |
|---|---|
| `/` | Editorial homepage (each fragrance appears at most once) |
| `/shop` | **New.** All perfumes: the full catalogue with families, views, filters and search |
| `/scent-finder`, `/contact`, `/shipping`, `/faq`, `/privacy`, `/terms` | unchanged |

`shop/index.html` is a new entry (copy `contact/index.html`: title "All Perfumes — Nafsah",
own description, the pre-paint language script).

**`/shop` address contract** (`src/lib/shop-url.js`, round-trip tested): `family` (comma list of
family ids), `q`, `sort` (`featured|price-asc|price-desc|newest|rating`), `format`
(`spray|oil|sample` — the view), `heat` (`1` = heat resistance ≥ 4, "For the heat"), `notes`,
`conc`, `sillage`, `gender` (comma lists), `min`/`max` (whole KWD), `gift` (`1` = gift landing).
`shopHref(filters)` builds an address; `parseShop(search)` reads one. Unknown values are dropped.

**Every way into `/shop`**: header Perfumes panel links, Perfume oils, Gifting
(`/shop?gift=1`), samples (`/shop?format=sample`), header search (Enter → `/shop?q=`), homepage
family arches (`/shop?family=id`), "Shop all" buttons, the Scent Finder's "see all matches"
(`/shop?family=…`), footer catalogue links, the legacy `#collection` hash (→ `/shop`).

**What moves**: the catalogue (Collection + Filters) leaves the homepage for `/shop`. Bestseller
and new-arrival rows, category tiles, trust badges, Story and NotesGuide sections are replaced
by the new homepage sections below. The skip link always targets `#main`.

## 2. Header (`src/components/header/`)

- **Desktop (`lg`+)**: sticky, 76px, white at 95% with backdrop blur, one `snow-400/40` hairline below.
  Three zones on one row: start — `Perfumes ▾`, `Perfume oils`, `Gifting`, `Scent Finder`;
  centre — the wordmark (≈30px high); end — `Search` (icon + word), language switch,
  `Contact`, bag with count. Labels 11px uppercase tracking-label in EN; Arabic 13px, no
  tracking. All labels use `.nav-link`.
- **Perfumes panel** (mega panel under the bar, white, ornament hairline): column 1 *Shop* — All
  perfumes (count), New arrivals, Perfume oils by the tola, 2 ml samples; column 2 *By family* —
  the seven families (short labels) with a small liquid swatch and count; column 3 *By strength*
  — the four concentrations; column 4 — a black Scent Finder card (`snow-300` eyebrow, white
  button). Opens on click (and hover-intent on desktop), closes on Escape (focus back to the
  button), outside click and any navigation. `aria-expanded`/`aria-controls`.
- **Search sheet**: full-width sheet under the bar with a large single-line input. Empty: "Begin
  with a family" chips and "Or a note" chips. Typing: live results (mini vial, name, family,
  from-price), max 6, then "Show every result (n)". Enter → `/shop?q=`; a result opens the
  product page. Focus trapped while open; Escape returns focus to the opener.
- **Phone (< `lg`)**: 60px bar — menu button (start), wordmark (centre), search + bag (end).
  The menu is a full-height sheet: nav items, families with swatches, language switch, Contact,
  delivery promise line. Focus trap, Escape, scroll lock (via `useOverlay`).

## 3. Homepage (`src/components/home/`), in order

Section heads: a small black **lozenge** (◆, drawn in CSS) + eyebrow (`.ticket`), a large title,
and on the end side a text link on an ornament hairline ("All 15 perfumes →"). Vertical rhythm
generous (desktop ≈ 120–160px between sections, phone ≈ 72–96px).

### 3.1 Hero — "The niche"
- Desktop: 7/5 split. Start: eyebrow "The house signature"; headline from existing copy
  "Scent is the / *last thing* / they forget" in Jost 300, `clamp(3.25rem, 9.6vw, 8.6rem)`,
  tracking −0.048em, the second line italic and indented; lede (existing); ink button
  "Shop all perfumes" + "Find your scent" text link. End: a tall **black arch niche**
  (3:4.2) with a fog hairline inner frame, a plaster shelf, a mashrabiya star (khatim) lattice
  whose light falls at an angle onto the vial and breathes slowly (opacity only, 12s; static
  under reduced motion), a cast shadow toward the reading end. The vial: Ambre Royale (No. 04).
  Caption under the niche: "No. 04 · Extrait" + name on the start side, "From KWD 34.000" on
  the end side.
- Phone: a poster — eyebrow, headline (≈15vw), the niche at ~86% width, caption and the
  "Shop all perfumes" button all above the fold at 390×844.

### 3.2 Promises strip
Three columns between hairlines, no icons: **Same-day delivery** (live line from
`deliveryPromise`: "Order in the next 3 h 12 min for delivery today", otherwise tomorrow/day,
plus the outlying-area caveat) → "Delivery terms"; **Try First** (free 2 ml vial with every Full
Bottle, 50 ml Spray and Tola Oil) → "How it works" opens `TryFirstModal`; **Made for the heat**
("Every fragrance is graded for Kuwaiti heat…") → "Shop for the heat" (`/shop?heat=1`). Each
title has a short ornament rule above it. Phone: a snapping horizontal rail with peek.

### 3.3 Families
Eyebrow "The families", title "Seven families, as the Gulf shelves them", link "All perfumes".
- `lg`+: an **arcade** of seven arches. Each arch: white top with a faint lattice, bottom pool
  filled with the liquid gradient of that family's lead fragrance (tinted, calm), short label,
  count ("2 fragrances" via `tc`), the family blurb under it. Hover: arch lifts 4px, label
  dims to `snow-600`. Link → `/shop?family=id`.
- Below `lg`: an **index** — numbered rows (01–07), short label large, blurb, count, a slim arch
  swatch at the end, chevron.

### 3.4 Scent Finder, started on the page
On `snow-100` fog (not black). Start: eyebrow "Not sure where to begin?", title "Find your scent
in five questions", the existing teaser text, "About a minute". End: **Question 1 of 5** with
its four real options (Diwaniya, Office, Weddings & occasions, Everyday) as large option cards;
choosing one goes to `/scent-finder?occasion=<id>`, which opens on question 2 with the answer
kept. Under it a quiet line listing the other four questions ("Then: character · season ·
projection · who it's for").

### 3.5 The edit — "Where to begin"
Eyebrow "The house edit", title "Where to begin". `md`+: a **feature plate** (Oud Noir, 4:5 arch,
its description, from-price, "View" + quick-add) pinned (sticky) beside a 2×2 grid of v3 cards:
Rose Impériale, Nuit de Jasmin, Qahwa, Citron de Mer. The fifth tile is a black arch "15 /
All perfumes / View all". Phone: no feature plate — a 2×2 grid then a full-width "All perfumes
15" row tile. Picks live in `picks.js` (tested: unique, exist, no repeats anywhere on the page).

### 3.6 Ritual — "Wear it the Gulf way" (the one black band)
Black (`ink-950`) band with a faint white mashrabiya pattern; **one Al Sadu weave band** at its
bottom edge. Eyebrow "Layering" (`snow-300`), title (white, Jost 300), the existing layering
intro. Three arches (black on black, lit with `ink-800`, fog hairline frames) joined by small fog
lozenges on a hairline:
**Step 01 Bukhoor first** (a drawn mabkhara with slow smoke; static under reduced motion),
**Step 02 Then the oil** (Ward Taifi as a tola vial), **Step 03 The spray last** (Musc Blanc).
Each: step number (`snow-300`), title, existing text, "Pair it with {name} · KWD …" link opening
that product. Close with one layering note quoted from the product data ("As the house layers
{name}"). Phone: a rail.

### 3.7 Gifting, with samples
`snow-100` panel. Start: a large white arch holding a drawn **still life** — the black linen
signature box with the white N seal (as `data/gifting.js` describes it), an Al Sadu keepsake box
in a black, white and fog weave, the charcoal majlis chest with grey metal, a message card. End: eyebrow "Gifting", title
"Three ways to give", body, the three boxes from `GIFT_BOXES` with real prices ("Included", "+
KWD 4.500", "+ KWD 12.000"), ink button "Choose a gift" → `/shop?gift=1`, link "Gifting
questions" → `/faq#gifting`. Below it, a **samples** row: a drawn rack of 2 ml vials, "Every
fragrance, in 2 ml", "Sample vials from KWD 3.500…", button "Shop samples" →
`/shop?format=sample`.

### 3.8 House note
Start: eyebrow "The house", title "Between Grasse and the Gulf", the founder's line as a large
Jost 300 italic pull quote with a hanging quote mark and attribution. End: a round **house seal**
(Arabic نَفْسَة + founding year from data, ornament hairline on fog, black letters), the existing house text, the four
existing commitments as a numbered 2×2 list (hidden on phones), "Talk to the atelier →".

### 3.9 Height budget
Homepage `scrollHeight` at 390: EN ≤ 8,600, AR ≤ 8,900 (it was ~27,600). Desktop ≈ 7,000–9,500.

## 4. Components

- **`src/components/ui/Arch.jsx`**: `ArchSlot` (round-headed arch frame, `ratio`, `tone`
  `paper|tint|dark` (white, fog, black), optional `photo`/`alt`, ornament hairline option, children = the art) and
  `ArchVial` (an `ArchSlot` with a `BottleVisual`, soft floor shadow toward the reading end,
  a caustic of the liquid colour — no blur filters, transforms/opacity only).
- **`src/components/ui/Ornament.jsx`**: `Lozenge`, `Eyebrow`, `SectionHead`, `Sep` (ornament
  hairline with a centred lozenge), `Swatch` (family liquid swatch), `LinkCta` (text link on a
  hairline with a direction-aware arrow), `Wrap` (page container, max 1560px, 20/36/56px gutters).
- **`src/components/ui/Reveal.jsx`**: fade-up on enter (opacity/transform), nothing hidden under
  reduced motion or without IntersectionObserver.
- **ProductCard v3 (`src/components/product-card/`)**: arch plate (3:4, tint ground, light, the
  vial), a tiny flag (Bestseller / New) in black above the vial, name (Jost 400, 17px), one
  descriptor line (tagline), "From KWD …". **Quick-add**: visible on touch, on hover/focus on
  desktop; ink outline button "Add · 100 ml · KWD 119.000" for the card's default format (the
  format the current view/filter selects); accessible name includes name, format and price;
  announces in a status region; never fakes stock. Clicking the plate or name opens the product
  page. No notes lists and no format toggles on cards. In the sample view the card is priced as
  the 2 ml sample.
- **Buttons**: `.btn-ink` (primary on white and fog: black, lifting to `ink-800`), `.btn-paper`
  (on black: white), `.btn-outline` (black outline, fills black); text links with arrows. Every
  `tone` prop that used to say `green` now says `dark`.
- **Bands**: `.band-dark` (`ink-950`, white mashrabiya at low opacity, focus ring built in),
  `.sadu` (an Al Sadu weave band drawn in CSS gradients — black, white and fog), `.panel`
  (`snow-100` fog), `.on-dark` (the focus ring for any other black ground).

## 5. `/shop` — "All perfumes" (`src/pages/ShopPage.jsx`, `src/components/shop/`)

1. **ShopHeader**: eyebrow, h1 "All perfumes" (or the family's name + blurb when exactly one
   family is selected; or the view's name), a lede per view (oil: "Pure oils by the tola and the
   quarter tola."; sample: "Every fragrance in 2 ml, from KWD 3.500."; heat; new), result count.
2. **ViewSwitch**: All formats / Sprays / Perfume oils / 2 ml samples (+ a "For the heat"
   toggle). Changing the view reprices cards (samples) and filters by format.
3. **FamilyTabs**: All + seven families with swatches and counts; multi-select; writes `family`.
4. **ShopToolbar** (replaces the old filter bar): search, price range (bounds follow the view),
   sort, and facet popovers for Notes, Concentration, Projection, Gender — **no Family facet**
   (tabs do that); active chips with "Clear all"; phone: "Filters (n)" opening the existing bottom
   sheet (without families).
5. **GiftBanner** when `gift=1`: "Choose a fragrance, then turn on 'Send as a gift' in your bag";
   quick-add there adds as a gift (opens the drawer on its gift panel); "Gift options in your
   bag" only when the cart has items.
6. **Grid**: 4 columns desktop, 3 tablet, 2 phone, v3 cards with quick-add; a
   **FinderInterlude** tile after the 6th card ("Not sure? Five questions").
7. **Empty state** naming the active filters with "Clear all" and a Scent Finder link.
Everything syncs to the address (`useShopUrlSync`); back/forward work.

## 6. Footer (`src/components/footer/Footer.jsx`)

Black (`ink-950`) with one Sadu band at its top edge. **Private list**: eyebrow, title "First access to
every new composition", the existing body, an email field drawn as a single `snow-300/40` line,
"Join →" (it says plainly nothing is stored yet, as today). **House block**: reversed wordmark,
tagline, boutique address, hours, email, phone. **Columns**: Shop (All perfumes, New arrivals,
Perfume oils, Samples, Gifting, Scent Finder), The house (Our story → `/#house`, Wear it the Gulf
way → `/#ritual`, Contact), Client care (Shipping & Returns, FAQ, Track an order, Consultation,
GCC & international orders). Phone: columns become accordions. **Small print**: payment chips
(KNET, Visa, Mastercard, Apple Pay, Cash on delivery), ©, Privacy, Terms; a full-width wordmark
sign-off at 12% opacity.

## 7. Product page touch-ups

Keep every feature. Align the visual language: the vial plate becomes an `ArchVial` on tint;
section eyebrows use the lozenge; buttons match. Family labels use `short`.

## 8. Global rules

- **Type scale** (Jost; Arabic uses Reem Kufi for display at the same steps, slightly larger):
  display `clamp(3.25rem, 9.6vw, 8.6rem)` 300 −0.048em; h2 `clamp(2.1rem, 4.2vw, 3.6rem)` 300
  −0.03em; h3 22–26px 400; body 16–17px/1.65; small 13–14px; ticket 10–11px uppercase
  tracking-label. Arabic: no tracking, no uppercase, line-height +0.1.
- **Motion**: transforms and opacity only; easing `cubic-bezier(.22,1,.36,1)`; reveals 600–800ms;
  ambient loops (lattice light, smoke) ≤ one per viewport, paused off-screen and static under
  reduced motion. No blur filters or mix-blend on cards/arches.
- **Focus**: 2px ring `ink-950` with a white offset on white and fog; on black, a white ring with
  an `ink-950` offset (`.on-dark`, built into `.band-dark`).
- **Performance**: `ShopPage` lazy; art is inline SVG/CSS; no new image downloads; keep the main
  chunk ≤ ~470 kB.

## 9. New dictionary keys (EN / AR)

`dict/nav.js`: nav.perfumes Perfumes / العطور · nav.oils Perfume oils / الدهون العطرية ·
nav.gifting Gifting / الهدايا · nav.finder Scent Finder / اكتشف عطرك · nav.samples {vial} samples /
عيّنات {vial} · nav.panel.shop Shop / تسوّق · nav.panel.byFamily By family / حسب العائلة ·
nav.panel.byStrength By strength / حسب التركيز · nav.menu Menu / القائمة · nav.search.close
Close search / إغلاق البحث · nav.search.hint Try a note — oud, saffron, rose, vetiver / جرّب نوتة:
عود، زعفران، ورد، نجيل · nav.search.families Begin with a family / ابدأ بعائلة عطرية ·
nav.search.notes Or a note / أو بنوتة · nav.search.showAll Show every result ({count}) / عرض كل
النتائج ({count}).

`dict/home.js`: home.hero.shopAll Shop all perfumes / تسوّق جميع العطور · home.allCount All
{count} perfumes / جميع العطور ({count}) · home.promises.heatBody Every fragrance is graded for
Kuwaiti heat — what holds at noon, and what belongs to winter nights. / لكلّ عطر تقدير لصموده في
حرّ الكويت: ما يثبت في الظهيرة، وما يليق بليالي الشتاء. · home.promises.deliveryLink Delivery
terms / شروط التوصيل · home.promises.heatLink Shop for the heat / عطور للحرّ ·
home.promises.orderWithin Order in the next {time} for delivery today / اطلب خلال {time} ليصلك
اليوم · home.families.eyebrow The families / العائلات العطرية · home.families.title Seven
families, as the Gulf shelves them / سبع عائلات، كما تُصنَّف في الخليج · home.finder.question
Question {n} of {total} / السؤال {n} من {total} · home.finder.then Then / ثم · home.edit.eyebrow
The house edit / مختارات الدار · home.edit.title Where to begin / من أين تبدأ · home.ritual.step
Step {n} / الخطوة {n} · home.ritual.pair Pair it with / يرافقه · home.ritual.quoteSource As the
house layers {name} / كما تقترح الدار ارتداء «{name}» · home.gift.title Three ways to give / ثلاث
طرق للإهداء · home.gift.body Every gift leaves the atelier in one of three boxes, with a message
card and a packing slip that never shows a price. / تغادر كلّ هدية المعمل في واحدة من ثلاث علب،
مع بطاقة إهداء وقسيمة شحن لا يظهر فيها أيّ سعر. · home.gift.included Included / مع كل هدية ·
home.gift.cta Choose a gift / اختر هدية · home.gift.faq Gifting questions / أسئلة الإهداء ·
home.samples.title Every fragrance, in {vial} / كلّ عطر بحجم {vial} · home.samples.body Sample
vials from {price}. Wear one through a day before you choose a bottle. / عيّنات ابتداءً من
{price}. ضعها يوماً كاملاً قبل أن تختار الزجاجة. · home.samples.cta Shop samples / تسوّق
العيّنات · home.house.more Talk to the atelier / تحدّث إلى المعمل.

`dict/shop.js`: shop.view.label Format / الشكل · shop.view.all All formats / كل الأشكال ·
shop.view.spray Sprays / البخاخات · shop.view.oil Perfume oils / الدهون العطرية ·
shop.view.sample {vial} samples / عيّنات {vial} · shop.flag.heat For the heat / للحرّ ·
shop.families Families / العائلات · shop.allFamilies All / الكل · shop.lede.oil Pure oils by the
tola and the quarter tola. / دهون صافية بالتولة وربع التولة. · shop.lede.sample Every fragrance in
{vial}, from {price}. / كلّ عطر بحجم {vial}، ابتداءً من {price}. · shop.lede.heat Fragrances the
house rates “{label}” or higher. / عطور تقيّمها الدار «{label}» أو أعلى. · shop.lede.new The
newest compositions, newest first. / أحدث التركيبات، الأحدث أولاً. · shop.gift.how Choose a
fragrance, then turn on “{switch}” in your bag. / اختر عطراً، ثم فعّل «{switch}» من سلّتك. ·
shop.gift.openBag Gift options in your bag / خيارات الهدية في سلّتك · shop.card.add Add / أضف ·
shop.card.addLabel Add {name}, {format}, {price}, to your bag / أضف {name}، {format}، {price}،
إلى السلة · shop.card.addGiftLabel Add {name}, {format}, {price}, as a gift / أضف {name}،
{format}، {price}، هديةً · shop.card.sample {vial} sample / عيّنة {vial}.

CORE: `titleShop` All Perfumes — Nafsah / جميع العطور — نَفْسَة. In Arabic strings, never use the
Latin middle dot "·" next to Arabic-Indic digits (it reads as a zero): use "،" or " — ".

## 10. Acceptance

1. Homepage height at 390 within §3.9; report 1440 EN/AR.
2. At 390×844 and 360×740 (EN/AR): h1, hero vial, caption price and "Shop all perfumes" in view.
3. Header at 1024/1280/1440 EN/AR: one row, ≥24px clear of the wordmark; the language switch's
   next element is Contact.
4. No horizontal overflow at 360/390/768/1024/1440 EN/AR (rails excluded).
5. One h1 per page; a sensible h2 outline.
6. Keyboard: panel Escape → focus back; search sheet and menu trap focus and return it; card tab
   order name → quick-add.
7. Reduced motion: no running animations, nothing left hidden.
8. `/shop`: URL round trip for every parameter; `?format=sample` shows 15 cards priced as 2 ml;
   `?family=amber` → h1 "Amber" + blurb; `?gift=1` banner and quick-add opens the gift panel;
   no Family facet in the toolbar or the sheet.
9. `/scent-finder?occasion=office` opens on question 2.
10. Lint, tests, `check:i18n`, build all green; no console errors EN/AR desktop/phone.
