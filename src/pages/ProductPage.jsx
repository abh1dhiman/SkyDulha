import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Minus, Plus, ShieldCheck, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { getProductPrice, getVariantLabel } from '../lib/whatsapp'
import WhatsAppOrderButton from '../components/WhatsAppOrderButton'
import ProductPrice from '../components/ProductPrice'

export default function ProductPage() {
  const { slug } = useParams()
  const { catalog, submitEnquiry } = useStore()
  const product = catalog.find((item) => item.slug === slug)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const touchStartX = useRef(null)
  const [selectedVariant, setSelectedVariant] = useState('')
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '' })
  const [enquirySent, setEnquirySent] = useState(false)
  const variants = Array.isArray(product?.variants) ? product.variants : []

  useEffect(() => {
    setSelectedVariant('')
    setActiveImage(0)
  }, [product?.id])

  if (!product) {
    return <div className="rounded-[30px] border border-dashed border-charcoal/15 bg-white p-10 text-center text-charcoal/70">This wedding outfit is no longer available.</div>
  }

  const productPrice = getProductPrice(product, selectedVariant)
  const images = product.images?.length ? product.images : []
  const showImage = (index) => setActiveImage((index + images.length) % images.length)
  const handleTouchEnd = (event) => {
    if (touchStartX.current === null || images.length < 2) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(distance) > 40) showImage(activeImage + (distance < 0 ? 1 : -1))
    touchStartX.current = null
  }
  const colors = product.colors || product.details?.colors || []
  const sizes = product.sizes || product.details?.sizes || []
  const fabric = product.fabric || product.details?.fabric || ''
  const occasion = product.occasion || product.details?.occasion || ''
  const sendEnquiry = (event) => {
    event.preventDefault()
    submitEnquiry({ ...enquiry, productId: product.id, productTitle: product.title, subject: `Product enquiry: ${product.title}` })
    setEnquirySent(true)
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="overflow-hidden rounded-[24px] border border-charcoal/10 bg-white p-3 shadow-luxe sm:rounded-[30px]">
          <div className="relative" onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }} onTouchEnd={handleTouchEnd}>
            {images.length ? <img src={images[activeImage]} alt={`${product.title} image ${activeImage + 1} of ${images.length}`} className="h-[360px] w-full rounded-[18px] object-contain bg-mist sm:h-[480px] lg:h-[560px]" /> : <div className="flex h-[360px] items-center justify-center rounded-[18px] bg-mist text-sm text-charcoal/50 sm:h-[480px] lg:h-[560px]">No product images</div>}
            {images.length > 1 ? <><button type="button" aria-label="Previous product image" onClick={() => showImage(activeImage - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow"><ArrowLeft className="h-5 w-5" /></button><button type="button" aria-label="Next product image" onClick={() => showImage(activeImage + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow"><ArrowRight className="h-5 w-5" /></button><span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs">{activeImage + 1} / {images.length}</span></> : null}
          </div>
          {images.length > 1 ? <div className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="Product images">
            {images.map((image, index) => (
              <button key={`${image}-${index}`} type="button" aria-label={`Show product image ${index + 1}`} aria-current={index === activeImage ? 'true' : undefined} onClick={() => showImage(index)} className={`shrink-0 overflow-hidden rounded-[14px] border-2 ${index === activeImage ? 'border-charcoal' : 'border-transparent'}`}>
                <img src={image} alt="" className="h-20 w-20 object-cover sm:h-24 sm:w-24" />
              </button>
            ))}
          </div>
          : null}
        </div>

        <div className="space-y-5 sm:space-y-6">
          <div>
            <p className="text-[9px] uppercase tracking-[0.22em] text-charcoal/55 sm:text-[10px]">{product.category}</p>
            <h1 className="mt-3 font-serif text-4xl text-charcoal sm:text-5xl">{product.title}</h1>
            <p className="mt-3 text-sm uppercase tracking-[0.12em] text-charcoal/55 sm:mt-4">{product.sku}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ProductPrice product={product} price={productPrice} className="text-2xl sm:text-3xl" />
            {product.badge ? <span className="rounded-full bg-gold/10 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-charcoal/70 sm:text-[10px]">{product.badge}</span> : null}
          </div>

          <p className="text-base leading-7 text-charcoal/70">{product.description}</p>

          {variants.length ? (
            <label className="block text-sm text-charcoal/70">
              Select a variant
              <select
                required
                value={selectedVariant}
                onChange={(event) => setSelectedVariant(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal"
              >
                <option value="">Choose a size, color, or model</option>
                {variants.map((variant) => {
                  const label = getVariantLabel(variant)
                  return <option key={label} value={label}>{label}</option>
                })}
              </select>
            </label>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex items-center rounded-full border border-charcoal/10 bg-white px-2 py-1 shadow-sm">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((count) => Math.max(1, count - 1))} className="p-2">
                <Minus className="h-4 w-4" />
              </button>
              <span aria-live="polite" className="min-w-8 text-center text-sm text-charcoal">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((count) => Math.min(product.stock, count + 1))} className="p-2">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <WhatsAppOrderButton
              product={product}
              quantity={quantity}
              selectedVariant={selectedVariant}
              requiresVariant={variants.length > 0}
              priceCents={productPrice}
              className="min-h-12 px-5 py-3 text-[10px] uppercase tracking-[0.18em] sm:text-xs"
            />
          </div>

          <div className="grid gap-4 rounded-[22px] border border-charcoal/10 bg-white p-4 sm:grid-cols-2 sm:p-5">
            <div className="flex items-start gap-3">
              <Truck className="mt-1 h-5 w-5 text-charcoal/70" />
              <div>
                <p className="font-medium text-charcoal">Order With Ease</p>
                <p className="text-sm text-charcoal/60">Easy WhatsApp Ordering & Assistance</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 text-charcoal/70" />
              <div>
                <p className="font-medium text-charcoal">Secure checkout</p>
                <p className="text-sm text-charcoal/60">Protected by verified order flow</p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-charcoal/10 bg-[#f7f5f1] p-5">
            <h2 className="font-serif text-2xl text-charcoal">Specifications</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              {[["Color", colors], ["Size", sizes], ["Fabric", fabric], ["Occasion", occasion]].filter(([, value]) => Array.isArray(value) ? value.length : Boolean(value)).map(([label, value]) => <div key={label}><dt className="text-xs uppercase tracking-[0.14em] text-charcoal/50">{label}</dt><dd className="mt-1 text-charcoal/80">{Array.isArray(value) ? value.join(', ') : value}</dd></div>)}
            </dl>
            <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
              {(product.features || []).map((feature) => {
                if (/^(occasion|fabric)\s*:/i.test(feature)) return null
                return <li key={feature} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-gold" />{feature}</li>
              })}
            </ul>
          </div>

          <section className="rounded-[24px] border border-charcoal/10 bg-white p-5">
            <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/55 sm:text-[10px]">Product concierge</p>
            <h2 className="mt-2 font-serif text-2xl text-charcoal">Ask about this timepiece</h2>
            {enquirySent ? (
              <p role="status" className="mt-4 rounded-2xl bg-mist p-4 text-sm leading-6 text-charcoal/75">Your enquiry has been recorded. Our team will respond using the email you provided.</p>
            ) : (
              <form onSubmit={sendEnquiry} className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="text-sm text-charcoal/70">Name<input required value={enquiry.name} onChange={(event) => setEnquiry({ ...enquiry, name: event.target.value })} className="mt-2 w-full rounded-xl border border-charcoal/10 bg-mist px-3 py-2" /></label>
                <label className="text-sm text-charcoal/70">Email<input required type="email" value={enquiry.email} onChange={(event) => setEnquiry({ ...enquiry, email: event.target.value })} className="mt-2 w-full rounded-xl border border-charcoal/10 bg-mist px-3 py-2" /></label>
                <label className="text-sm text-charcoal/70 sm:col-span-2">Phone (optional)<input value={enquiry.phone} onChange={(event) => setEnquiry({ ...enquiry, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-charcoal/10 bg-mist px-3 py-2" /></label>
                <label className="text-sm text-charcoal/70 sm:col-span-2">Message<textarea required value={enquiry.message} onChange={(event) => setEnquiry({ ...enquiry, message: event.target.value })} placeholder="Ask about availability, fit, or specifications." className="mt-2 min-h-24 w-full rounded-xl border border-charcoal/10 bg-mist px-3 py-2" /></label>
                <button className="rounded-full border border-charcoal/20 px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-charcoal sm:col-span-2 sm:text-xs">Send enquiry</button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
