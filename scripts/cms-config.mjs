/**
 * Writes public/admin/config.yml, the admin's form definitions (Sveltia CMS
 * at nafsah.com/admin), from the shop's own taxonomy, notes and products, so
 * every choice in the admin is a value the shop understands. Runs before
 * every build (package.json "build"); YAML is a superset of JSON, so the file
 * is written as JSON.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { NOTE_LIST } from '../src/data/notes.js'
import {
  CATEGORIES,
  CONCENTRATIONS,
  FAMILIES,
  FORMATS,
  GENDERS,
  HEAT_SCALE,
  LAYERING_KINDS,
  OCCASIONS,
  SEASONS,
  SILLAGE,
} from '../src/data/taxonomy.js'

const root = new URL('..', import.meta.url)
const productDir = new URL('src/content/products/', root)
const products = readdirSync(productDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => ({ id: file.replace(/\.json$/, ''), ...JSON.parse(readFileSync(new URL(file, productDir), 'utf8')) }))
  .sort((a, b) => (a.position ?? 999) - (b.position ?? 999))

const options = (list, label = (x) => x.en) => list.map((x) => ({ label: label(x), value: x.id }))
const select = (name, label, list, extra = {}) => ({ name, label, widget: 'select', options: options(list), ...extra })
// Each text in both languages, as two plain fields side by side in the form.
const pair = (name, label, { widget = 'string', required = true, hint } = {}) => [
  { name: `${name}_en`, label: `${label} (English)`, widget, required, ...(hint ? { hint } : {}) },
  { name: `${name}_ar`, label: `${label} (Arabic — العربية)`, widget, required },
]
const kwd = (name, label, hint) => ({ name, label, widget: 'number', value_type: 'float', min: 0, step: 0.5, hint: hint ?? 'In KWD, e.g. 49.5' })

const productOptions = products.map((p) => ({ label: p.name_en, value: p.id }))
const sizeOptions = FORMATS.map((f) => ({ label: `${f.en}${f.ml ? ` — ${f.ml} ml` : ''}`, value: f.id }))
const noteOptions = NOTE_LIST.map((n) => ({ label: `${n.en} — ${n.ar}`, value: n.id }))
const notes = (name, label) => ({ name, label, widget: 'select', multiple: true, options: noteOptions, required: false })

const productFields = [
  // The essentials, always open.
  ...pair('name', 'Product name'),
  ...pair('tagline', 'Short description', { hint: 'One line shown under the name on the product card.' }),
  {
    name: 'images',
    label: 'Photos',
    hint: 'The first photo is shown on the card and the product page. Square or 4:5, on a white or light grey background.',
    widget: 'list',
    required: false,
    field: { name: 'image', label: 'Photo', widget: 'image' },
  },
  {
    name: 'sizes',
    label: 'Price',
    hint: 'Add the 50 ml price. Other sizes are kept but only shown when switched on in Shop settings.',
    widget: 'list',
    min: 1,
    summary: '{{fields.size}} — KWD {{fields.price}}',
    default: [{ size: 'spray50' }],
    fields: [
      { name: 'size', label: 'Size', widget: 'select', options: sizeOptions, default: 'spray50' },
      kwd('price', 'Price (KWD)'),
      { name: 'soldOut', label: 'Sold out', widget: 'boolean', default: false, required: false, hint: 'Shoppers see "Sold out" and can ask to be told when it is back.' },
    ],
  },
  {
    name: 'reviews',
    label: 'Reviews',
    hint: 'Real customers\' reviews, shown to every visitor with the star average. Reviews sent to you on WhatsApp can be added here.',
    widget: 'list',
    required: false,
    collapsed: true,
    summary: '{{fields.name}} — {{fields.rating}}★',
    fields: [
      { name: 'name', label: 'Name', widget: 'string' },
      { name: 'area', label: 'Area', widget: 'string', required: false, hint: 'e.g. Salmiya' },
      { name: 'rating', label: 'Stars', widget: 'number', value_type: 'int', min: 1, max: 5, default: 5 },
      { name: 'text', label: 'Review', widget: 'text' },
      { name: 'lang', label: 'Written in', widget: 'select', options: [{ label: 'English', value: 'en' }, { label: 'Arabic', value: 'ar' }], default: 'en' },
      { name: 'date', label: 'Date', widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'YYYY-MM-DD', time_format: false, required: false },
      { name: 'longevity', label: 'Longevity (1–5)', widget: 'number', value_type: 'int', min: 1, max: 5, required: false },
      { name: 'projection', label: 'Projection (1–5)', widget: 'number', value_type: 'int', min: 1, max: 5, required: false },
      { name: 'compliments', label: 'Compliments (1–5)', widget: 'number', value_type: 'int', min: 1, max: 5, required: false },
    ],
  },
  select('category', 'Category', CATEGORIES, { default: 'perfume' }),
  select('gender', 'For', GENDERS, { default: 'unisex' }),
  select('family', 'Fragrance family', FAMILIES),
  select('concentration', 'Concentration', CONCENTRATIONS, { default: 'edp' }),
  { name: 'bestseller', label: 'Show in Best Sellers', widget: 'boolean', default: false },
  { name: 'isNew', label: 'Show in New Arrivals', widget: 'boolean', default: false },
  {
    name: 'position',
    label: 'Order in the shop',
    widget: 'number',
    value_type: 'int',
    min: 1,
    required: false,
    hint: 'Lower numbers come first. Leave empty to place it at the end.',
  },
  // Everything else, folded away until needed.
  {
    name: 'details',
    label: 'Description & fragrance details',
    widget: 'object',
    collapsed: true,
    required: false,
    hint: 'Optional, but customers love them: the full description, the notes and how it wears.',
    fields: [
      ...pair('description', 'Full description', { widget: 'text', required: false }),
      notes('topNotes', 'Top notes'),
      notes('heartNotes', 'Heart notes'),
      notes('baseNotes', 'Base notes'),
      { name: 'longevity', label: 'Lasts on skin (hours)', widget: 'number', value_type: 'int', min: 1, max: 24, required: false, default: 8 },
      select('projectionSillage', 'Projection', SILLAGE, { required: false, default: 'moderate' }),
      {
        name: 'heatResistance',
        label: 'Holds up in the heat (1–5)',
        widget: 'number',
        value_type: 'int',
        min: 1,
        max: 5,
        required: false,
        default: 3,
        hint: HEAT_SCALE.map((h) => `${h.value} = ${h.en}`).join(' · '),
      },
      select('seasons', 'Seasons', SEASONS, { multiple: true, required: false }),
      select('occasions', 'Occasions', OCCASIONS, { multiple: true, required: false }),
    ],
  },
  {
    name: 'advanced',
    label: 'Advanced',
    widget: 'object',
    collapsed: true,
    required: false,
    hint: 'Layering suggestions, the family mix, the drawn bottle’s colours and the year. Safe to leave as they are.',
    fields: [
      {
        name: 'layering',
        label: 'Layering suggestions',
        widget: 'list',
        required: false,
        summary: '{{fields.kind}} {{fields.productId}}',
        fields: [
          select('kind', 'Kind', LAYERING_KINDS),
          { name: 'productId', label: 'Pair with (a Nafsah product)', widget: 'select', options: productOptions, required: false },
          ...pair('name', 'Or name it (when not a Nafsah product)', { required: false }),
          ...pair('how', 'How to layer', { widget: 'text' }),
        ],
      },
      {
        name: 'familyProfile',
        label: 'Family mix (shares add up to 100)',
        widget: 'list',
        required: false,
        summary: '{{fields.family}} {{fields.share}}%',
        fields: [select('family', 'Family', FAMILIES), { name: 'share', label: 'Share %', widget: 'number', value_type: 'int', min: 1, max: 100 }],
      },
      {
        name: 'palette',
        label: 'Drawn bottle colours (shown until a photo is added)',
        widget: 'object',
        required: false,
        collapsed: true,
        fields: ['from', 'via', 'to', 'glass'].map((name) => ({ name, label: name, widget: 'color', required: false })),
      },
      { name: 'year', label: 'Year introduced', widget: 'number', value_type: 'int', min: 1900, max: 2100, required: false },
    ],
  },
]

const config = {
  backend: { name: 'github', repo: 'almailgroup/nafsah-perfumes', branch: 'main' },
  site_url: 'https://www.nafsah.com',
  display_url: 'https://www.nafsah.com',
  app_title: 'NAFSAH Admin',
  logo: { src: '/admin/logo.png' },
  slug: { encoding: 'ascii', clean_accents: true },
  media_folder: 'public/images/products',
  public_folder: '/images/products',
  collections: [
    {
      name: 'products',
      label: 'Products',
      label_singular: 'Product',
      icon: 'local_mall',
      description: 'Every perfume in the shop. Click one to edit it, or “New Product” to add one.',
      folder: 'src/content/products',
      extension: 'json',
      format: 'json',
      create: true,
      delete: true,
      slug: '{{fields.name_en}}',
      identifier_field: 'name_en',
      summary: '{{name_en}}',
      thumbnail: 'images.*',
      sortable_fields: { fields: ['position', 'name_en'], default: { field: 'position', direction: 'ascending' } },
      view_filters: [
        { label: 'Best Sellers', field: 'bestseller', pattern: true },
        { label: 'New Arrivals', field: 'isNew', pattern: true },
        { label: 'Women', field: 'gender', pattern: 'women' },
        { label: 'Men', field: 'gender', pattern: 'men' },
        { label: 'Unisex', field: 'gender', pattern: 'unisex' },
      ],
      editor: { preview: false },
      fields: productFields,
    },
    {
      name: 'shop',
      label: 'Offers & settings',
      icon: 'sell',
      editor: { preview: false },
      files: [
        {
          name: 'deals',
          label: 'Deals',
          file: 'src/content/deals.json',
          format: 'json',
          fields: [
            {
              name: 'endsAt',
              label: 'Deals end',
              hint: 'Kuwait time. The homepage Deals banner counts down to it, and the deal prices stop at that moment. Leave empty for no end.',
              widget: 'datetime',
              required: false,
              format: 'YYYY-MM-DDTHH:mm',
              date_format: 'YYYY-MM-DD',
              time_format: 'HH:mm',
              picker_utc: false,
            },
            {
              name: 'deals',
              label: 'Deals',
              hint: 'A lower price on one size of a product. The usual price is shown crossed out.',
              widget: 'list',
              required: false,
              summary: '{{fields.product}} — KWD {{fields.price}}',
              fields: [
                { name: 'product', label: 'Product', widget: 'select', options: productOptions },
                { name: 'size', label: 'Size', widget: 'select', options: sizeOptions, default: 'spray50' },
                kwd('price', 'Deal price', 'In KWD, lower than the usual price'),
              ],
            },
          ],
        },
        {
          name: 'bundles',
          label: 'Bundles',
          file: 'src/content/bundles.json',
          format: 'json',
          fields: [
            {
              name: 'bundles',
              label: 'Bundles',
              widget: 'list',
              required: false,
              summary: '{{fields.name_en}} — KWD {{fields.price}}',
              fields: [
                { name: 'id', label: 'Web name', widget: 'string', pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', 'lowercase-with-dashes'] },
                ...pair('name', 'Name'),
                ...pair('blurb', 'Description', { widget: 'text' }),
                {
                  name: 'items',
                  label: 'Products in the bundle',
                  widget: 'list',
                  min: 2,
                  fields: [
                    { name: 'product', label: 'Product', widget: 'select', options: productOptions },
                    { name: 'size', label: 'Size', widget: 'select', options: sizeOptions, default: 'spray50' },
                  ],
                },
                kwd('price', 'Bundle price', 'In KWD, lower than the products bought apart'),
              ],
            },
          ],
        },
        {
          name: 'coupons',
          label: 'Coupons',
          file: 'src/content/coupons.json',
          format: 'json',
          fields: [
            {
              name: 'coupons',
              label: 'Coupon codes',
              hint: 'Checked in the shopper\'s browser until the shop has a server: use them for public promotions. "Once per visitor" is kept per device.',
              widget: 'list',
              required: false,
              summary: '{{fields.code}} — {{fields.type}} {{fields.value}}',
              fields: [
                { name: 'code', label: 'Code', widget: 'string', hint: 'Letters and numbers, e.g. WELCOME10', pattern: ['^[A-Za-z0-9-]{3,24}$', '3 to 24 letters, numbers or dashes'] },
                {
                  name: 'type',
                  label: 'Discount type',
                  widget: 'select',
                  options: [
                    { label: 'Percentage off', value: 'percent' },
                    { label: 'Fixed amount off (KWD)', value: 'fixed' },
                  ],
                  default: 'percent',
                },
                { name: 'value', label: 'Discount', widget: 'number', value_type: 'float', min: 0.5, step: 0.5, hint: 'A percentage (e.g. 10) or KWD (e.g. 5)' },
                { name: 'expires', label: 'Expires', widget: 'datetime', required: false, format: 'YYYY-MM-DD', date_format: 'YYYY-MM-DD', time_format: false, hint: 'Valid until the end of this day, Kuwait time. Empty: no expiry.' },
                kwd('minOrder', 'Minimum order', 'In KWD, after bundle savings. 0 for none'),
                { name: 'oncePerVisitor', label: 'Once per visitor', widget: 'boolean', default: true },
                { name: 'active', label: 'Active', widget: 'boolean', default: true },
              ],
            },
          ],
        },
        {
          name: 'settings',
          label: 'Shop settings',
          file: 'src/content/settings.json',
          format: 'json',
          fields: [
            {
              name: 'notifyFormUrl',
              label: '"Notify me" form address',
              hint: 'Optional. A form service address (e.g. https://formspree.io/f/…) that emails you when a shopper asks to be told a sold-out size is back. Empty: the shopper\'s own email app opens, addressed to you.',
              widget: 'string',
              required: false,
            },
            {
              name: 'sizesOnSale',
              label: 'Sizes on sale',
              hint: 'Only these sizes are shown and sold. A product with none of them is hidden.',
              widget: 'select',
              multiple: true,
              options: sizeOptions,
            },
            {
              name: 'delivery',
              label: 'Delivery & returns',
              widget: 'object',
              fields: [
                kwd('freeDeliveryFrom', 'Free delivery from (KWD)'),
                kwd('deliveryFee', 'Delivery fee (KWD)'),
                kwd('remoteSurcharge', 'Outlying-area surcharge (KWD)'),
                { name: 'remoteExtraDays', label: 'Outlying areas: extra delivery days', widget: 'number', value_type: 'int', min: 0, max: 7 },
                { name: 'sameDayCutoffHour', label: 'Same-day cut-off hour (24h, Kuwait time)', widget: 'number', value_type: 'int', min: 0, max: 23 },
                { name: 'returnWindowDays', label: 'Return window (days)', widget: 'number', value_type: 'int', min: 0, max: 90 },
              ],
            },
          ],
        },
      ],
    },
  ],
}

writeFileSync(new URL('public/admin/config.yml', root), `# Generated by scripts/cms-config.mjs — edit that script, not this file.\n${JSON.stringify(config, null, 2)}\n`)
console.log('admin config written')
