import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getProductPrice } from '../lib/whatsapp'
import WhatsAppOrderButton from './WhatsAppOrderButton'
import ProductPrice from './ProductPrice'

export default function ProductCard({ product, compact = false }) {
  return (
    <article className={`group overflow-hidden border border-charcoal/10 bg-white shadow-luxe ${compact ? 'rounded-[18px] sm:rounded-[24px] lg:rounded-[28px]' : 'rounded-[24px] sm:rounded-[28px]'}`}>
      <div className="relative overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className={`w-full object-cover transition duration-500 group-hover:scale-105 ${compact ? 'aspect-square h-auto sm:aspect-auto sm:h-56 lg:h-80' : 'h-72 sm:h-80'}`}
        />
        {product.badge ? (
          <span className={`absolute rounded-full bg-white/85 uppercase text-charcoal ${compact ? 'left-2.5 top-2.5 px-2.5 py-1 text-[8px] tracking-[0.16em] sm:left-4 sm:top-4 sm:px-3 sm:text-[10px]' : 'left-4 top-4 px-3 py-1 text-[9px] tracking-[0.18em] sm:text-[10px]'}`}>
            {product.badge}
          </span>
        ) : null}
      </div>
      <div className={compact ? 'space-y-2 p-2.5 sm:space-y-4 sm:p-4 lg:p-5' : 'space-y-4 p-4 sm:p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className={`uppercase tracking-[0.2em] text-charcoal/55 ${compact ? 'text-[8px] sm:text-[10px]' : 'text-[9px] sm:text-[10px]'}`}>{product.category}</p>
            <h3 className={`mt-1 font-serif text-charcoal sm:mt-2 ${compact ? 'text-sm leading-tight sm:text-xl lg:text-2xl' : 'text-2xl'}`}>{product.title}</h3>
          </div>
          <ProductPrice product={product} price={getProductPrice(product)} className={`shrink-0 font-medium text-charcoal ${compact ? 'text-xs sm:text-base lg:text-lg' : 'text-base sm:text-lg'}`} />
        </div>
        <p className={`text-charcoal/70 ${compact ? 'line-clamp-2 text-[11px] leading-4 sm:line-clamp-none sm:text-sm sm:leading-6' : 'text-sm leading-6'}`}>{product.description}</p>
        <div className={`flex flex-col ${compact ? 'gap-2 sm:gap-3' : 'gap-3'}`}>
          <span className={`uppercase tracking-[0.14em] text-charcoal/60 ${compact ? 'text-[8px] sm:text-xs' : 'text-[10px] sm:text-xs'}`}>{product.stock} in stock</span>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[280px]">
            <WhatsAppOrderButton
              product={product}
              selectedVariant={product.variant || product.strap || product.accent || ''}
              compact={compact}
              className={compact ? 'min-h-10 px-1 text-[9px] sm:min-h-11 sm:px-3 sm:text-xs' : 'min-h-11 px-2 text-[10px] sm:px-3 sm:text-xs'}
            />
            <Link to={`/product/${product.slug}`} className={`inline-flex items-center justify-center rounded-full border border-charcoal/10 py-2 uppercase tracking-[0.16em] text-charcoal ${compact ? 'min-h-10 gap-1 px-1 text-[9px] sm:min-h-11 sm:gap-2 sm:px-3 sm:text-xs' : 'min-h-11 gap-2 px-3 text-[10px] sm:text-xs'}`}>
              View
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
