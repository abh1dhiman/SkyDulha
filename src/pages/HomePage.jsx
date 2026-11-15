import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { storeSettings } from '../data/catalog'
import { watchCategories } from '../data/categories'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/formatters'

const collectionHighlights = [
  { title: 'Classic', subtitle: 'Timeless silhouettes', image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=80' },
  { title: 'Luxury', subtitle: 'Quiet statement', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80' },
  { title: 'Sports & Rugged', subtitle: 'Built for motion', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80' },
]

const features = [
  { icon: Truck, title: 'Complimentary express delivery', description: 'On all orders above INR 2,499 with insured transit.' },
  { icon: ShieldCheck, title: 'Secure checkout', description: 'Protected payment flow and clear order status updates.' },
  { icon: Sparkles, title: 'Collector care', description: 'Expert support with 30-day returns and watch servicing guidance.' },
]

export default function HomePage() {
  const { catalog } = useStore()
  const featuredProducts = useMemo(() => catalog.filter((product) => product.published).slice(0, 5), [catalog])
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0)
  const [essentialsExpanded, setEssentialsExpanded] = useState(true)
  const activeFeatured = featuredProducts[activeFeaturedIndex] || featuredProducts[0]

  useEffect(() => {
    if (featuredProducts.length < 2) return undefined
    const carouselTimer = window.setInterval(() => setActiveFeaturedIndex((current) => (current + 1) % featuredProducts.length), 5000)
    return () => window.clearInterval(carouselTimer)
  }, [featuredProducts.length])

  useEffect(() => {
    if (activeFeaturedIndex >= featuredProducts.length) setActiveFeaturedIndex(0)
  }, [activeFeaturedIndex, featuredProducts.length])

  return (
    <div className="space-y-8 pb-6 sm:space-y-12 lg:space-y-16">
      <section className="rounded-[20px] border border-charcoal/10 bg-[#f9f7f3] p-3 shadow-luxe sm:rounded-[28px] sm:p-5 lg:p-10">
        <div className="mb-3 rounded-full border border-charcoal/10 bg-white px-3 py-2 text-center text-[8px] uppercase tracking-[0.22em] text-charcoal/70 sm:mb-4 sm:px-4 sm:text-[9px] lg:text-[10px]">
          {storeSettings.announcement}
        </div>

        <div className="mb-4 flex flex-wrap gap-2 sm:mb-6 lg:mb-8">
          {watchCategories.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-charcoal/10 bg-white px-2.5 py-1.5 text-[8px] uppercase tracking-[0.16em] text-charcoal/70 transition hover:border-charcoal/20 hover:text-charcoal sm:px-3 sm:text-[9px] lg:text-[10px]"
            >
              {category}
            </Link>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-6">
          <div>
            <p className="text-[8px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[9px] lg:text-[10px]">New collection 2026</p>
            <h1 className="mt-3 max-w-xl font-serif text-[clamp(1.8rem,7vw,3.2rem)] leading-[0.96] text-charcoal lg:text-[clamp(3rem,4vw,5rem)]">
              Crafted to mark the quiet moments.
            </h1>
            <p className="mt-3 max-w-lg text-[0.82rem] leading-6 text-charcoal/70 sm:mt-4 sm:text-sm lg:mt-6 lg:text-base lg:leading-7">
              Discover precise, sculpted timepieces that balance technical depth with warm, modern refinement.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-5 sm:gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-[9px] uppercase tracking-[0.18em] text-white transition hover:opacity-95 sm:px-5 sm:py-3 lg:text-[10px]">
                Shop collection
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
              <Link to="/shop?category=Chronograph" className="inline-flex items-center rounded-full border border-charcoal/10 bg-white px-4 py-2.5 text-[9px] uppercase tracking-[0.18em] text-charcoal transition hover:border-charcoal/20 sm:px-5 sm:py-3 lg:text-[10px]">
                Explore icons
              </Link>
            </div>
            
          </div>

          {activeFeatured ? (
            <div className="relative" aria-roledescription="carousel" aria-label="Featured watches">
              <div className="absolute left-3 top-3 z-10 rounded-full border border-white/40 bg-white/80 px-2.5 py-1 text-[8px] uppercase tracking-[0.24em] text-charcoal backdrop-blur-sm sm:left-4 sm:top-4 sm:text-[9px] lg:text-[10px]">
                Featured
              </div>
              <img src={activeFeatured.images[0]} alt={activeFeatured.title} className="h-[260px] w-full rounded-[20px] object-cover shadow-luxe sm:h-[330px] lg:h-[560px] lg:rounded-[30px]" />
              <div className="absolute inset-x-3 bottom-3 rounded-[16px] border border-charcoal/10 bg-white/90 p-3 shadow-luxe backdrop-blur-sm sm:inset-x-4 sm:bottom-4 sm:p-4 lg:rounded-[24px]">
                <div className="flex items-end justify-between gap-3">
                  <Link to={`/product/${activeFeatured.slug}`} className="min-w-0">
                    <p className="text-[8px] uppercase tracking-[0.18em] text-charcoal/60 sm:text-[9px] lg:text-[10px]">{activeFeatured.category}</p>
                    <p className="mt-2 truncate font-serif text-lg text-charcoal sm:text-xl lg:text-3xl">{activeFeatured.title}</p>
                    <p className="mt-2 text-xs text-charcoal/70 sm:text-sm">From {formatCurrency(activeFeatured.priceCents)}</p>
                  </Link>
                  {featuredProducts.length > 1 ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" onClick={() => setActiveFeaturedIndex((current) => (current - 1 + featuredProducts.length) % featuredProducts.length)} aria-label="Previous featured watch" className="rounded-full border border-charcoal/15 bg-white p-2 text-charcoal">
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setActiveFeaturedIndex((current) => (current + 1) % featuredProducts.length)} aria-label="Next featured watch" className="rounded-full border border-charcoal/15 bg-white p-2 text-charcoal">
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              {featuredProducts.length > 1 ? (
                <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-2">
                  {featuredProducts.map((product, index) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setActiveFeaturedIndex(index)}
                      aria-label={`Show ${product.title}`}
                      aria-current={index === activeFeaturedIndex}
                      className={`h-2 rounded-full transition ${index === activeFeaturedIndex ? 'w-6 bg-charcoal' : 'w-2 bg-white/80'}`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
          <div>
            <p className="text-[8px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[9px] lg:text-[10px]">Curated collections</p>
            <h2 className="mt-2 font-serif text-[clamp(1.5rem,5vw,2.5rem)] text-charcoal">A modern atelier for daily rituals</h2>
          </div>
          <Link to="/shop" className="text-[8px] uppercase tracking-[0.18em] text-charcoal/70 sm:text-[10px]">View all</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collectionHighlights.map((collection) => (
            <Link key={collection.title} to={`/shop?category=${encodeURIComponent(collection.title)}`} className="group overflow-hidden rounded-[18px] border border-charcoal/10 bg-white shadow-luxe sm:rounded-[24px]">
              <img src={collection.image} alt={collection.title} loading="lazy" className="h-40 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56 lg:h-72" />
              <div className="space-y-1.5 p-3 sm:p-4 lg:p-5">
                <p className="text-[8px] uppercase tracking-[0.2em] text-charcoal/60 sm:text-[9px] lg:text-[10px]">{collection.subtitle}</p>
                <h3 className="font-serif text-xl text-charcoal sm:text-2xl lg:text-3xl">{collection.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
          <div>
            <p className="text-[8px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[9px] lg:text-[10px]">New arrivals</p>
            <h2 className="mt-2 font-serif text-[clamp(1.5rem,5vw,2.5rem)] text-charcoal">Selected essentials</h2>
          </div>
          <Link to="/shop" className="text-[8px] uppercase tracking-[0.18em] text-charcoal/70 sm:text-[10px]">Shop the edit</Link>
        </div>
        <div id="selected-essentials-grid" className="grid grid-cols-2 items-start gap-2.5 sm:gap-4 xl:grid-cols-3">
          {catalog.slice(0, 6).map((product, index) => (
            <div key={product.id} className={index >= 2 && !essentialsExpanded ? 'hidden' : 'essentials-card-reveal'}>
              <ProductCard product={product} compact />
            </div>
          ))}
        </div>
        {catalog.length > 2 ? (
          <button
            type="button"
            aria-expanded={essentialsExpanded}
            aria-controls="selected-essentials-grid"
            onClick={() => setEssentialsExpanded((expanded) => !expanded)}
            className="mx-auto mt-4 flex min-h-11 items-center justify-center rounded-full border border-charcoal/15 bg-white px-5 py-2 text-xs font-medium text-charcoal transition hover:border-charcoal/35 sm:mt-5"
          >
            {essentialsExpanded ? 'Read Less' : 'Read More'}
          </button>
        ) : null}
      </section>

      <section className="rounded-[20px] border border-charcoal/10 bg-white p-4 sm:rounded-[24px] sm:p-5 lg:p-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-charcoal/10 bg-mist p-4 sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-white sm:h-12 sm:w-12">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl text-charcoal sm:text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-charcoal/70">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-[20px] border border-charcoal/10 bg-charcoal px-4 py-6 text-white sm:rounded-[28px] sm:px-6 lg:px-10 lg:py-10">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[8px] uppercase tracking-[0.24em] text-white/60 sm:text-[9px] lg:text-[10px]">Personal assistance</p>
            <h2 className="mt-2 max-w-2xl font-serif text-[clamp(1.5rem,5vw,2.8rem)] leading-tight text-white">Choosing a watch should feel considered, not rushed.</h2>
            <p className="mt-3 max-w-xl text-xs leading-6 text-white/70 sm:text-sm sm:leading-7">Ask our concierge about stock, proportions, materials, and product details before placing your order. We only confirm availability from the current store inventory.</p>
          </div>
          <Link to="/contact" className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2.5 text-[9px] uppercase tracking-[0.18em] text-charcoal transition hover:opacity-95 sm:px-5 lg:text-[10px]">
            Contact concierge
          </Link>
        </div>
      </section>
    </div>
  )
}
