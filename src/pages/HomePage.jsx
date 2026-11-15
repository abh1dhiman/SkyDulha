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
    <div className="space-y-12 pb-6 sm:space-y-16">
      <section className="rounded-[28px] border border-charcoal/10 bg-[#f9f7f3] p-4 shadow-luxe sm:rounded-[36px] sm:p-6 lg:p-10">
        <div className="mb-4 rounded-full border border-charcoal/10 bg-white px-3 py-2 text-center text-[9px] uppercase tracking-[0.22em] text-charcoal/70 sm:px-4 sm:text-[10px]">
          {storeSettings.announcement}
        </div>

        <div className="mb-6 flex flex-wrap gap-2 sm:mb-8">
          {watchCategories.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-charcoal/10 bg-white px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-charcoal/70 transition hover:border-charcoal/20 hover:text-charcoal sm:text-[10px]"
            >
              {category}
            </Link>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[10px]">New collection 2026</p>
            <h1 className="mt-4 max-w-xl font-serif text-4xl leading-none text-charcoal sm:text-5xl lg:text-6xl xl:text-7xl">
              Crafted to mark the quiet moments.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-charcoal/70 sm:mt-6 sm:text-base">
              Discover precise, sculpted timepieces that balance technical depth with warm, modern refinement.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8 sm:gap-4">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-white transition hover:opacity-95 sm:px-6">
                Shop collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/shop?category=Chronograph" className="inline-flex items-center rounded-full border border-charcoal/10 bg-white px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-charcoal transition hover:border-charcoal/20 sm:px-6">
                Explore icons
              </Link>
            </div>
            <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-3">
              <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
                <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/55 sm:text-[10px]">Movement</p>
                <p className="mt-3 font-serif text-2xl text-charcoal sm:text-3xl">Swiss</p>
              </div>
              <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
                <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/55 sm:text-[10px]">Warranty</p>
                <p className="mt-3 font-serif text-2xl text-charcoal sm:text-3xl">2Y</p>
              </div>
              <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
                <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/55 sm:text-[10px]">Crafted</p>
                <p className="mt-3 font-serif text-2xl text-charcoal sm:text-3xl">India</p>
              </div>
            </div>
          </div>

          {activeFeatured ? (
            <div className="relative" aria-roledescription="carousel" aria-label="Featured watches">
              <div className="absolute left-4 top-4 z-10 rounded-full border border-white/40 bg-white/80 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-charcoal backdrop-blur-sm sm:left-5 sm:top-5 sm:text-[10px]">
                Featured
              </div>
              <img src={activeFeatured.images[0]} alt={activeFeatured.title} className="h-[360px] w-full rounded-[24px] object-cover shadow-luxe sm:h-[460px] lg:h-[560px] lg:rounded-[30px]" />
              <div className="absolute inset-x-4 bottom-4 rounded-[20px] border border-charcoal/10 bg-white/90 p-4 shadow-luxe backdrop-blur-sm sm:inset-x-5 sm:bottom-5 sm:rounded-[24px] sm:p-4">
                <div className="flex items-end justify-between gap-3 sm:gap-4">
                  <Link to={`/product/${activeFeatured.slug}`} className="min-w-0">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-charcoal/60 sm:text-[10px]">{activeFeatured.category}</p>
                    <p className="mt-2 truncate font-serif text-xl text-charcoal sm:text-2xl lg:text-3xl">{activeFeatured.title}</p>
                    <p className="mt-2 text-sm text-charcoal/70">From {formatCurrency(activeFeatured.priceCents)}</p>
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
        <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[10px]">Curated collections</p>
            <h2 className="mt-2 font-serif text-3xl text-charcoal sm:text-4xl">A modern atelier for daily rituals</h2>
          </div>
          <Link to="/shop" className="text-[10px] uppercase tracking-[0.18em] text-charcoal/70 sm:text-xs">View all</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collectionHighlights.map((collection) => (
            <Link key={collection.title} to={`/shop?category=${encodeURIComponent(collection.title)}`} className="group overflow-hidden rounded-[24px] border border-charcoal/10 bg-white shadow-luxe sm:rounded-[28px]">
              <img src={collection.image} alt={collection.title} loading="lazy" className="h-64 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-80" />
              <div className="space-y-2 p-5">
                <p className="text-[9px] uppercase tracking-[0.2em] text-charcoal/60 sm:text-[10px]">{collection.subtitle}</p>
                <h3 className="font-serif text-2xl text-charcoal sm:text-3xl">{collection.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[10px]">New arrivals</p>
            <h2 className="mt-2 font-serif text-3xl text-charcoal sm:text-4xl">Selected essentials</h2>
          </div>
          <Link to="/shop" className="text-[10px] uppercase tracking-[0.18em] text-charcoal/70 sm:text-xs">Shop the edit</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {catalog.slice(0, 3).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-charcoal/10 bg-white p-5 sm:rounded-[32px] sm:p-6 lg:p-10">
        <div className="grid gap-5 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-charcoal/10 bg-mist p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-charcoal">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-charcoal/70">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-[28px] border border-charcoal/10 bg-charcoal px-5 py-8 text-white sm:rounded-[32px] sm:px-8 lg:px-10 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-white/60 sm:text-[10px]">Personal assistance</p>
            <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight text-white sm:text-4xl">Choosing a watch should feel considered, not rushed.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">Ask our concierge about stock, proportions, materials, and product details before placing your order. We only confirm availability from the current store inventory.</p>
          </div>
          <Link to="/contact" className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-charcoal transition hover:opacity-95 sm:px-6">
            Contact concierge
          </Link>
        </div>
      </section>
    </div>
  )
}
