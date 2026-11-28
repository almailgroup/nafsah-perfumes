import { fillPolicy } from '../data/policy'
import { useLocale } from '../i18n/locale-context'
import { classNames, formatDate, formatOrdinal } from '../lib/format'
import { Link } from '../router/RouterProvider'
import { CONTACT } from '../router/router-context'
import { Eyebrow, LinkCta, Lozenge, Wrap } from './ui/Ornament'

/* A section's anchor is its explicit id, so a clause keeps the same address
   in both languages and through any rewording — someone can send
   /terms#returns-and-cancellation to a colleague reading the site in Arabic
   and land them on the same clause. The slug is only a fallback. */
const anchor = (section) =>
  section.id ??
  section.heading.en
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** A quiet onward link under a section or an answer: the house text link on its ornament hairline. */
export function ProseLink({ link, className }) {
  const { tr } = useLocale()
  return (
    <LinkCta to={link.to} className={classNames('mt-6', className)}>
      {tr(link.label)}
    </LinkCta>
  )
}

/**
 * The inner pages' section around <main>: paper, the page gutter and the
 * redesign's vertical rhythm. Shared by the prose pages, the FAQ, Contact
 * and the Scent Finder so every inner page starts and ends in the same place.
 */
export function PageFrame({ children, className, innerRef }) {
  return (
    <section ref={innerRef} className={classNames('bg-snow-50 pb-20 pt-10 sm:pb-28 sm:pt-14 lg:pb-36 lg:pt-20', className)}>
      <Wrap>{children}</Wrap>
    </section>
  )
}

/**
 * An inner page's head (docs/redesign.md §0, §8), the same hand as /shop's:
 * the lozenge eyebrow and the page's one h1 on the start side, the lede (and
 * any `meta` line, such as the date) on the end side from lg, all over one
 * ornament hairline. `children` sit at the foot of the end column (a button).
 */
export function PageHead({ eyebrow, title, lede, meta, titleRef, titleId, children, className }) {
  return (
    <header
      className={classNames(
        'grid gap-y-6 border-b border-snow-400/45 pb-10 sm:pb-14 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:pb-16',
        className,
      )}
    >
      <div className="min-w-0 lg:col-span-7">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1
          ref={titleRef}
          id={titleId}
          tabIndex={titleRef ? -1 : undefined}
          className="t-h2x mt-5 max-w-[18ch] text-balance text-ink-950 outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:mt-6"
        >
          {title}
        </h1>
      </div>
      <div className="min-w-0 lg:col-span-5 lg:pb-2">
        {lede && <p className="t-lede max-w-[52ch] text-snow-600">{lede}</p>}
        {meta && <p className="t-eyebrow mt-5 text-snow-600 lg:mt-6">{meta}</p>}
        {children}
      </div>
    </header>
  )
}

/**
 * The closing panel of a help or legal page: a question, a line, and the way
 * to a person. On snow-100, the one raised ground of the page.
 */
export function HelpPanel({ title, body, children, className }) {
  return (
    <div className={classNames('panel px-6 py-9 sm:px-10 sm:py-11', className)}>
      <Lozenge tone="outline" size={8} />
      <h2 className="t-h3 mt-5 text-ink-950">{title}</h2>
      <p className="t-copy mt-3 max-w-[46ch] text-snow-600">{body}</p>
      <div className="mt-7 flex flex-wrap gap-3">{children}</div>
    </div>
  )
}

/**
 * One layout for every prose page — privacy, terms, shipping. The difference
 * between them is the writing, not the design: an eyebrow, a lede, the date
 * on an ornament hairline, a contents list that sticks while you read, and
 * numbered clauses that match it.
 *
 * `eyebrow` names the shelf the page sits on (Help for shipping, Legal for the
 * rest); `note` is optional and only the legal pages pass one. Every
 * {placeholder} in the prose is filled from the delivery, return and gifting
 * constants by fillPolicy().
 */
export default function DocumentPage({ doc, note, eyebrow }) {
  const { lang, t, tr } = useLocale()
  const fill = (entry) => fillPolicy(tr(entry), lang)

  const paragraph = (entry, index) => (
    <p key={index} className="t-copy mt-4 text-ink-950 first:mt-0">
      {fill(entry)}
    </p>
  )

  return (
    <main id="main">
      <PageFrame>
        <PageHead
          eyebrow={eyebrow ?? t('legalEyebrow')}
          title={tr(doc.title)}
          lede={fill(doc.lede)}
          meta={t('lastUpdated', { date: formatDate(doc.updated, lang) })}
        />

        <div className="mt-12 grid gap-12 sm:mt-16 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
          <nav aria-label={t('contents')} className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start xl:col-span-3">
            <h2 className="t-eyebrow text-snow-600">{t('contents')}</h2>
            <ol className="mt-5 border-t border-snow-200">
              {doc.sections.map((section, index) => (
                <li key={anchor(section)} className="border-b border-snow-200">
                  <a
                    href={`#${anchor(section)}`}
                    className="group flex gap-4 py-3 transition-colors duration-400 ease-house hover:text-snow-600"
                  >
                    <span aria-hidden="true" className="t-eyebrow pt-[3px] text-ink-950">
                      {formatOrdinal(index + 1, lang)}
                    </span>
                    <span className="t-small text-ink-950 transition-colors duration-400 ease-house group-hover:text-snow-600">
                      {tr(section.heading)}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0 lg:col-span-8 xl:col-span-7 xl:col-start-5">
            {doc.sections.map((section, index) => (
              <section
                key={anchor(section)}
                id={anchor(section)}
                className="scroll-mt-14 border-t border-snow-200 py-10 first:border-t-0 first:pt-0 sm:py-12 lg:scroll-mt-9"
              >
                <span aria-hidden="true" className="t-eyebrow block text-ink-950">
                  {formatOrdinal(index + 1, lang)}
                </span>
                <h2 className="t-h3 mt-3 text-ink-950">{tr(section.heading)}</h2>
                <div className="max-w-[64ch]">
                  {section.body && <div className="mt-5">{section.body.map(paragraph)}</div>}

                  {section.list && (
                    <ul className="mt-5 space-y-3">
                      {section.list.map((item) => (
                        <li key={item.en} className="flex gap-3.5">
                          <Lozenge size={5} className="mt-[0.72rem]" />
                          <span className="t-copy text-ink-950">{fill(item)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {section.table && (
                  /* A table from sm up. On a phone three columns leave a word or
                     two per line, so each row becomes a short block — its
                     first cell as the heading, then label and value pairs. */
                  <div className="mt-6">
                    <table className="w-full border-collapse text-start">
                      <thead className="hidden sm:table-header-group">
                        <tr className="border-y border-snow-400/45">
                          {section.table.head.map((cell) => (
                            <th
                              key={cell.en}
                              scope="col"
                              className="t-eyebrow py-3.5 pe-5 text-start text-snow-600 last:pe-0"
                            >
                              {tr(cell)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="block border-t border-snow-400/45 sm:table-row-group sm:border-t-0">
                        {section.table.rows.map((row) => (
                          <tr key={row[0].en} className="block border-b border-snow-200 py-4 sm:table-row sm:py-0">
                            {row.map((cell, cellIndex) => {
                              const Cell = cellIndex === 0 ? 'th' : 'td'
                              return (
                                <Cell
                                  key={cellIndex}
                                  scope={cellIndex === 0 ? 'row' : undefined}
                                  className={classNames(
                                    't-small text-start align-top font-normal sm:table-cell sm:py-4 sm:pe-5 sm:last:pe-0',
                                    cellIndex === 0
                                      ? 'block text-[15px] text-ink-950 sm:w-[30%] [[dir=rtl]_&]:text-[15px]'
                                      : 'mt-2 grid grid-cols-[6.5rem_1fr] gap-3 text-ink-950 sm:mt-0',
                                  )}
                                >
                                  {cellIndex > 0 && (
                                    <span className="t-eyebrow pt-0.5 text-snow-600 sm:hidden">
                                      {tr(section.table.head[cellIndex])}
                                    </span>
                                  )}
                                  <span>{fill(cell)}</span>
                                </Cell>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.after && <div className="mt-5 max-w-[64ch]">{section.after.map(paragraph)}</div>}

                {section.link && <ProseLink link={section.link} />}
              </section>
            ))}

            <HelpPanel title={t('legalQuestionsTitle')} body={t('legalQuestionsBody')} className="mt-6">
              <Link to={CONTACT} className="btn-ink">
                {t('contact')}
              </Link>
            </HelpPanel>

            {note && <p className="t-small mt-10 max-w-[64ch] text-snow-600">{tr(note)}</p>}
          </div>
        </div>
      </PageFrame>
    </main>
  )
}
