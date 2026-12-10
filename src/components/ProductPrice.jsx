import { formatCurrency } from '../lib/formatters'

export default function ProductPrice({ product, price, className = '' }) {
  const regularPrice = Number(product.originalPriceCents ?? product.priceCents ?? 0)
  const discountedPrice = Number(product.salePriceCents ?? 0)
  const hasDiscount = discountedPrice > 0 && regularPrice > discountedPrice

  if (!hasDiscount) return <span className={className}>{formatCurrency(price ?? regularPrice ?? product.priceCents)}</span>

  const discountPercent = Math.round(((regularPrice - discountedPrice) / regularPrice) * 100)
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <span className="text-charcoal/50 line-through">{formatCurrency(regularPrice)}</span>
      <span className="font-semibold text-[#7a1f2d]">{formatCurrency(discountedPrice)}</span>
      <span className="rounded-full bg-[#7a1f2d]/10 px-2 py-0.5 text-[0.7em] font-medium text-[#7a1f2d]">{discountPercent}% OFF</span>
    </span>
  )
}
