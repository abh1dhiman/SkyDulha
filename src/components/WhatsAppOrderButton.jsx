import { useId, useState } from 'react'
import { WHATSAPP_BUSINESS_NUMBER, isWhatsAppConfigured } from '../config/whatsapp'
import { buildWhatsAppMessage, createWhatsAppUrl, getProductPrice } from '../lib/whatsapp'
import WhatsAppIcon from './WhatsAppIcon'

export default function WhatsAppOrderButton({
  product,
  quantity = 1,
  selectedVariant = '',
  requiresVariant = false,
  priceCents,
  className = '',
  disabled = false,
  compact = false,
}) {
  const [status, setStatus] = useState('')
  const statusId = useId()

  const orderOnWhatsApp = () => {
    if (!isWhatsAppConfigured) {
      setStatus('WhatsApp ordering is not configured yet. Set VITE_WHATSAPP_NUMBER to your country code and number.')
      return
    }

    if (requiresVariant && !selectedVariant) {
      setStatus('Please select a size, color, or model before ordering.')
      return
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      setStatus('Please select a valid quantity before ordering.')
      return
    }

    const productUrl = `${window.location.origin}/product/${encodeURIComponent(product.slug || product.id)}`
    const message = buildWhatsAppMessage({
      product,
      quantity,
      selectedVariant,
      productUrl,
      priceCents: priceCents ?? getProductPrice(product, selectedVariant),
    })
    const url = createWhatsAppUrl(WHATSAPP_BUSINESS_NUMBER, message)

    window.open(url, '_blank', 'noopener,noreferrer')
    setStatus('Opening WhatsApp…')
    window.setTimeout(() => setStatus(''), 2500)
  }

  return (
    <div className="min-w-0 flex-1">
      <button
        type="button"
        onClick={orderOnWhatsApp}
        disabled={disabled || product.stock < 1}
        aria-label={`Order ${product.title} on WhatsApp`}
        aria-describedby={status ? statusId : undefined}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-center text-xs font-semibold tracking-wide text-[#073b1e] shadow-[0_8px_20px_rgba(37,211,102,0.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#20bd5a] hover:shadow-[0_10px_24px_rgba(37,211,102,0.28)] active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        <span>{compact ? 'Order' : 'Order on WhatsApp'}</span>
      </button>
      {status ? (
        <p id={statusId} role="status" aria-live="polite" className="mt-2 text-xs leading-5 text-charcoal/70">
          {status}
        </p>
      ) : null}
    </div>
  )
}
