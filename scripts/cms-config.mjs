/**
 * Writes public/admin/config.yml, the admin's form definitions (Sveltia CMS
 * at nafsah.com/admin), from the shop's own taxonomy, notes and products, so
 * every choice in the admin is a value the shop understands. Runs before
 * every build (package.json "build"); YAML is a superset of JSON, so the file
 * is written as JSON.
 */
import { readFileSync, writeFileSync } from 'node:fs'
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
const products = JSON.parse(readFileSync(new URL('src/content/products.json', root), 'utf8')).products

const options = (list, label = (x) => x.en) => list.map((x) => ({ label: label(x), value: x.id }))
const select = (name, label, list, extra = {}) => ({ name, label, widget: 'select', options: options(list), ...extra })
const bilingual = (name, label, { widget = 'string', required = true, hint } = {}) => ({
  name,
  label,
  widget: 'object',
  required,
  ...(hint ? { hint } : {}),
  fields: [
    { name: 'en', label: 'English', widget, required },
    { name: 'ar', label: 'Arabic (العربية)', widget, required },
  ],
})
const kwd = (name, label, hint) => ({ name, label, widget: 'number', value_type: 'float', min: 0, step: 0.5, hint: hint ?? 'In KWD, e.g. 49.5' })

const productOptions = products.map((p) => ({ label: `${p.name.en} (${p.id})`, value: p.id }))
const sizeOptions = FORMATS.map((f) => ({ label: `${f.en}${f.ml ? ` — ${f.ml} ml` : ''}`, value: f.id }))
const noteOptions = NOTE_LIST.map((n) => ({ label: `${n.en} — ${n.ar}`, value: n.id }))
const notes = (name, label) => ({ name, label, widget: 'select', multiple: true, options: noteOptions, required: false })

const productFields = [
  { name: 'id', label: 'Web name', widget: 'string', pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', 'lowercase-with-dashes'], hint: 'Used in links. Do not change it once a product is live.' },
  bilingual('name', 'Name'),
  bilingual('tagline', 'Short description (one line on the card)'),
  bilingual('description', 'Full description', { widget: 'text' }),
  select('category', 'Category', CATEGORIES, { default: 'perfume' }),
  select('gender', 'For', GENDERS),
  select('family', 'Main family', FAMILIES),
  {
    name: 'familyProfile',
    label: 'Family mix (shares add up to 100)',
    widget: 'list',
    summary: '{{fields.family}} {{fields.share}}%',
    fields: [select('family', 'Family', FAMILIES), { name: 'share', label: 'Share %', widget: 'number', value_type: 'int', min: 0, max: 100 }],
  },
  select('concentration', 'Concentration', CONCENTRATIONS),
  {
    name: 'sizes',
    label: 'Sizes and prices',
    hint: 'Only the sizes ticked in Shop settings → Sizes on sale are shown on the site.',
    widget: 'list',
    summary: '{{fields.size}} — KWD {{fields.price}}',
    fields: [{ name: 'size', label: 'Size', widget: 'select', options: sizeOptions }, kwd('price', 'Price')],
  },
  {
    name: 'images',
    label: 'Product photos',
    hint: 'The first photo is shown on the product card and page. Square or 4:5, white or light grey background works best.',
    widget: 'list',
    required: false,
    field: { name: 'image', label: 'Photo', widget: 'image' },
  },
  { name: 'bestseller', label: 'Best seller', widget: 'boolean', default: false },
  { name: 'isNew', label: 'New arrival', widget: 'boolean', default: false },
  { name: 'year', label: 'Year introduced', widget: 'number', value_type: 'int', min: 1900, max: 2100 },
  notes('topNotes', 'Top notes'),
  notes('heartNotes', 'Heart notes'),
  notes('baseNotes', 'Base notes'),
  { name: 'longevity', label: 'Longevity (hours on skin)', widget: 'number', value_type: 'int', min: 1, max: 48 },
  select('projectionSillage', 'Projection', SILLAGE),
  {
    name: 'heatResistance',
    label: 'Heat resistance (1–5)',
    widget: 'number',
    value_type: 'int',
    min: 1,
    max: 5,
    hint: HEAT_SCALE.map((h) => `${h.value} = ${h.en}`).join(' · '),
  },
  select('seasons', 'Seasons', SEASONS, { multiple: true, required: false }),
  select('occasions', 'Occasions', OCCASIONS, { multiple: true, required: false }),
  {
    name: 'layering',
    label: 'Layering suggestions',
    widget: 'list',
    required: false,
    summary: '{{fields.kind}} {{fields.productId}}',
    fields: [
      select('kind', 'Kind', LAYERING_KINDS),
      { name: 'productId', label: 'Pair with (a Nafsah product)', widget: 'select', options: productOptions, required: false },
      bilingual('name', 'Or name it (when not a Nafsah product)', { required: false }),
      bilingual('how', 'How to layer', { widget: 'text' }),
    ],
  },
  {
    name: 'palette',
    label: 'Bottle colours (drawn bottle, shown in greys)',
    widget: 'object',
    collapsed: true,
    fields: ['from', 'via', 'to', 'glass'].map((name) => ({ name, label: name, widget: 'color' })),
  },
]

const config = {
  backend: { name: 'github', repo: 'almailgroup/nafsah-perfumes', branch: 'main' },
  site_url: 'https://www.nafsah.com',
  display_url: 'https://www.nafsah.com',
  logo: { src: '/favicon-32.png' },
  media_folder: 'public/images/products',
  public_folder: '/images/products',
  collections: [
    {
      name: 'shop',
      label: 'Shop',
      editor: { preview: false },
      files: [
        {
          name: 'products',
          label: 'Products',
          file: 'src/content/products.json',
          format: 'json',
          fields: [{ name: 'products', label: 'Products', widget: 'list', summary: '{{fields.name.en}}', fields: productFields }],
        },
        {
          name: 'deals',
          label: 'Deals',
          file: 'src/content/deals.json',
          format: 'json',
          fields: [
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
              summary: '{{fields.name.en}} — KWD {{fields.price}}',
              fields: [
                { name: 'id', label: 'Web name', widget: 'string', pattern: ['^[a-z0-9]+(-[a-z0-9]+)*$', 'lowercase-with-dashes'] },
                bilingual('name', 'Name'),
                bilingual('blurb', 'Description', { widget: 'text' }),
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
          name: 'settings',
          label: 'Shop settings',
          file: 'src/content/settings.json',
          format: 'json',
          fields: [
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
