import { Plus } from 'lucide-react'
import { HelpPanel, PageFrame, PageHead, ProseLink } from './DocumentPage'
import { FAQ, fillPolicy } from '../data/help'
import { useLocale } from '../i18n/locale-context'
import { formatOrdinal } from '../lib/format'
import { Link } from '../router/RouterProvider'
import { CONTACT, SHIPPING } from '../router/router-context'

/**
 * Built on <details>, not a hand-rolled accordion. It is keyboard operable and
 * announced correctly without any of that being written here, and Chrome will
 * open a closed answer when find-in-page matches inside it — which a div with
 * an onClick will not do.
 *
 * Each group carries its own anchor (/faq#gifting), and every {placeholder}
 * in an answer is filled from the delivery, return and gifting constants.
 * From lg a group's number and name hold the start column beside its
 * questions, as the prose pages' contents do.
 */
export default function FaqPage() {
  const { lang, t, tr } = useLocale()
  const fill = (entry) => fillPolicy(tr(entry), lang)

  return (
    <main id="main">
      <PageFrame>
        <PageHead eyebrow={t('helpEyebrow')} title={t('faqHeading')} lede={t('faqLede')} />

        <div className="mt-12 sm:mt-16 lg:mt-20">
          {FAQ.groups.map((group, groupIndex) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`faq-${group.id}`}
              className="mt-14 grid scroll-mt-14 gap-y-5 first:mt-0 sm:mt-16 lg:scroll-mt-9 lg:grid-cols-12 lg:gap-x-10"
            >
              <h2 id={`faq-${group.id}`} className="lg:col-span-4 xl:col-span-3">
                <span aria-hidden="true" className="t-eyebrow block text-green-600">
                  {formatOrdinal(groupIndex + 1, lang)}
                </span>
                <span className="t-h3 mt-2 block text-ink-950">{tr(group.group)}</span>
              </h2>

              <div className="border-t border-gold-500/45 lg:col-span-8 xl:col-span-7 xl:col-start-5">
                {group.items.map((item) => (
                  <details key={item.q.en} className="group border-b border-snow-200">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 sm:py-6 [&::-webkit-details-marker]:hidden">
                      <h3 className="t-lede text-ink-950 transition-colors duration-400 ease-house group-hover:text-green-600">
                        {tr(item.q)}
                      </h3>
                      {/* A plus that turns to a cross: open and close in one mark. */}
                      <span
                        aria-hidden="true"
                        className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold-500/60 text-green-600 transition-colors duration-400 ease-house group-hover:border-green-600 group-open:border-green-600 group-open:bg-green-600 group-open:text-snow-50"
                      >
                        <Plus
                          className="h-3.5 w-3.5 transition-transform duration-400 ease-house group-open:rotate-45"
                          strokeWidth={1.5}
                        />
                      </span>
                    </summary>
                    <div className="max-w-[64ch] pb-8 pe-12 pt-0.5">
                      <p className="t-copy text-ink-950">{fill(item.a)}</p>
                      {item.link && <ProseLink link={item.link} />}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <div className="mt-16 sm:mt-20 lg:grid lg:grid-cols-12 lg:gap-x-10">
            <HelpPanel
              title={t('moreHelpTitle')}
              body={t('moreHelpBody')}
              className="lg:col-span-8 lg:col-start-5 xl:col-span-7 xl:col-start-5"
            >
              <Link to={CONTACT} className="btn-ink">
                {t('contact')}
              </Link>
              <Link to={SHIPPING} className="btn-outline">
                {t('shippingReturns')}
              </Link>
            </HelpPanel>
          </div>
        </div>
      </PageFrame>
    </main>
  )
}
