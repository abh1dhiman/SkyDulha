import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../lib/formatters'
import { getProductPrice } from '../lib/whatsapp'
import WhatsAppOrderButton from './WhatsAppOrderButton'

export default function ProductCard({ product }) {
  return (
    <article className="group overflow-hidden rounded-[24px] border border-charcoal/10 bg-white shadow-luxe sm:rounded-[28px]">
      <div className="relative overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className="h-72 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-80"
        />
        {product.badge ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-charcoal sm:text-[10px]">
            {product.badge}
          </span>
        ) : null}
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/55 sm:text-[10px]">{product.category}</p>
            <h3 className="mt-2 font-serif text-2xl text-charcoal">{product.title}</h3>
          </div>
          <p className="shrink-0 text-base font-medium text-charcoal sm:text-lg">{formatCurrency(getProductPrice(product))}</p>
        </div>
        <p className="text-sm leading-6 text-charcoal/70">{product.description}</p>
        <div className="flex flex-col gap-3">
          <span className="text-[10px] uppercase tracking-[0.14em] text-charcoal/60 sm:text-xs">{product.stock} in stock</span>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[280px]">
            <WhatsAppOrderButton
              product={product}
              selectedVariant={product.variant || product.strap || product.accent || ''}
              className="min-h-11 px-2 text-[10px] sm:px-3 sm:text-xs"
            />
            <Link to={`/product/${product.slug}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-charcoal/10 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-charcoal sm:text-xs">
              View
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
