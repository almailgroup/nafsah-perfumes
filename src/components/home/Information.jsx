import { useId } from 'react'
import { policyVars } from '../../data/policy'
import { useLocale } from '../../i18n/locale-context'
import { Link } from '../../router/RouterProvider'
import { CONTACT, FAQ, SHIPPING, TRACK_ORDER } from '../../router/router-context'
import { SectionHead, Wrap } from '../ui/Ornament'
import Reveal from '../ui/Reveal'

/**
 * Under the product sections: what a customer wants to know before buying —
 * the house, returns, shipping and delivery, ordering — every figure filled
 * from the policy data (src/data/policy.js), so it never disagrees with the
 * checkout. Links to the full Shipping & Returns page, the FAQ, order
 * tracking and Contact. #house and #info are its anchors (the footer's
 * "Our story" lands here).
 */
export default function Information() {
  const { lang, t } = useLocale()
  const titleId = useId()
  const vars = { ...policyVars(lang), year: policyVars(lang).founded }

  const blocks = [
    { id: 'house', title: t('home.info.aboutTitle'), body: t('home.info.aboutBody', vars) },
    { id: 'returns', title: t('home.info.returnsTitle'), body: t('home.info.returnsBody', vars) },
    { id: 'shipping', title: t('home.info.shippingTitle'), body: t('home.info.shippingBody', vars) },
    { id: 'care', title: t('home.info.careTitle'), body: t('home.info.careBody', vars) },
  ]
  const links = [
    { to: SHIPPING, label: t('home.info.more') },
    { to: TRACK_ORDER, label: t('home.info.track') },
    { to: FAQ, label: t('home.info.faq') },
    { to: CONTACT, label: t('home.info.contact') },
  ]

  return (
    <section id="info" aria-labelledby={titleId} className="scroll-mt-24 bg-snow-50 py-14 sm:py-20 lg:py-24">
      <Wrap>
        <SectionHead id={titleId} title={t('home.info.title')} />
        <ul className="mt-10 grid gap-x-10 gap-y-10 border-t border-snow-300 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {blocks.map((block, index) => (
            <Reveal as="li" key={block.id} id={block.id === 'house' ? 'house' : undefined} delay={index * 70} className="scroll-mt-28">
              <span aria-hidden="true" className="block h-px w-8 bg-ink-950" />
              <h3 className="t-h3 mt-5 text-ink-950">{block.title}</h3>
              <p className="t-copy mt-3 max-w-[40ch] text-snow-600">{block.body}</p>
            </Reveal>
          ))}
        </ul>
        <ul className="mt-12 flex flex-wrap gap-3">
          {links.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="btn-outline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  )
}
