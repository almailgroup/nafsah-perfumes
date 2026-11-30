import { MessageCircle, Phone } from 'lucide-react'
import { classNames } from '../../lib/format'

/**
 * WhatsApp's mark as the shopper knows it — a round speech bubble with a
 * handset in it — drawn from the site's own icon set. Decorative: the link
 * it sits in carries the name.
 */
export default function WhatsAppIcon({ className, strokeWidth = 1.5 }) {
  return (
    <span aria-hidden="true" className={classNames('relative inline-block shrink-0', className)}>
      <MessageCircle className="absolute inset-0 h-full w-full" strokeWidth={strokeWidth} />
      <Phone className="absolute left-[29%] top-[27%] h-[42%] w-[42%]" strokeWidth={strokeWidth * 1.2} />
    </span>
  )
}
