import { ArrowRight, ChevronDown, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'

const heroImage = 'images/DulhaHome.png'

export default function HomePage() {
  const { catalog, categories, catalogLoading, catalogError, refreshCatalog } = useStore()
  const [showAllCategories, setShowAllCategories] = useState(false)
  const activeCategories = categories.filter((category) => category.published).sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))
  const published = catalog.filter((product) => product.published)
  const featured = published.filter((product) => product.featured).slice(0, 4)
  const featuredProducts = featured.length ? featured : published.slice(0, 4)
  const newArrivals = [...published].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 4)

  return (
    <div className="space-y-12 pb-8 sm:space-y-16">
      <section className="overflow-hidden rounded-[28px] border border-[#7a1f2d]/10 bg-[#f3eee5] shadow-luxe">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
          <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#7a1f2d]">  Sky Dulha Collection</p>
            <h1 className="mt-5 max-w-xl font-serif text-5xl leading-[1.05] text-charcoal sm:text-6xl">Customize Your<br />STYLE</h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-charcoal/70 sm:text-base">Discover an exclusive collection of premium outfits and all essentials.</p>
            <Link to="/shop" className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#7a1f2d] px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-white">
              Explore Collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <img
  src={heroImage}
  alt="Premium groom in elegant wedding fashion"
  className="h-[380px] w-full bg-neutral-100 object-cover p-4 lg:h-[620px] lg:p-8"
  fetchPriority="high"
/>
        </div>
      </section>

      <section>
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="text-[10px] uppercase tracking-[0.24em] text-[#7a1f2d]">Curated for the groom</p><h2 className="mt-2 font-serif text-4xl text-charcoal">Shop by Category</h2></div>
          <Link to="/shop" className="text-[10px] uppercase tracking-[0.18em] text-charcoal/70">View All Categories</Link>
        </div>
        {catalogError ? <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950"><p className="font-medium">We couldn’t connect to the catalog.</p><p className="mt-1">Check the Supabase project URL and DNS/network connection. {catalogError}</p><button type="button" onClick={refreshCatalog} className="mt-3 min-h-10 rounded-full border border-amber-900/20 bg-white px-4 text-xs uppercase tracking-[0.12em]">Retry</button></div> : null}
        {!catalogError && catalogLoading && !activeCategories.length ? <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white p-8 text-center text-sm text-charcoal/65">Loading categories…</div> : null}
        {!catalogError && !catalogLoading && activeCategories.length ? <>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
          {activeCategories.map((category, index) => (
            <Link key={category.id} to={`/category/${category.slug}`} className={`group overflow-hidden rounded-[20px] border border-charcoal/10 bg-white ${index >= 6 && !showAllCategories ? 'hidden md:block' : ''}`}>
              {category.imageUrl ? <img src={category.imageUrl} alt={category.title} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105 sm:aspect-[3/4]" /> : <div className="aspect-[4/5] bg-gradient-to-br from-[#f3eee5] to-[#e4d8c6] sm:aspect-[3/4]" aria-hidden="true" />}
              <div className="p-2 text-center sm:p-3"><h3 className="line-clamp-2 font-serif text-sm text-charcoal sm:text-lg">{category.title}</h3></div>
            </Link>
          ))}
        </div>
        {activeCategories.length > 6 ? <button type="button" onClick={() => setShowAllCategories((value) => !value)} className="mx-auto mt-5 flex min-h-11 items-center gap-2 rounded-full border border-charcoal/15 bg-white px-5 text-xs uppercase tracking-[0.16em] md:hidden">{showAllCategories ? 'Show Less' : 'Show More'}<ChevronDown className={`h-4 w-4 transition-transform ${showAllCategories ? 'rotate-180' : ''}`} /></button> : null}
        </> : null}
        {!catalogError && !catalogLoading && !activeCategories.length ? <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white p-8 text-center text-sm text-charcoal/65">Categories will appear here when they are available.</div> : null}
      </section>

      {featuredProducts.length ? (
        <section>
          <div className="mb-7"><p className="text-[10px] uppercase tracking-[0.24em] text-[#7a1f2d]">The signature edit</p><h2 className="mt-2 font-serif text-4xl text-charcoal">Featured Collection</h2></div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </section>
      ) : null}

      {newArrivals.length ? (
        <section>
          <div className="mb-7"><p className="text-[10px] uppercase tracking-[0.24em] text-[#7a1f2d]">Just added</p><h2 className="mt-2 font-serif text-4xl text-charcoal">New Arrivals</h2></div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </section>
      ) : null}

      <section className="grid items-center gap-8 rounded-[28px] border border-charcoal/10 bg-white p-7 sm:p-10 lg:grid-cols-[1fr_1fr]">
        <div><p className="text-[10px] uppercase tracking-[0.24em] text-[#7a1f2d]">Our philosophy</p><h2 className="mt-3 font-serif text-4xl leading-tight text-charcoal sm:text-5xl">Make Every Moment Royal.</h2></div>
        <p className="max-w-xl text-sm leading-7 text-charcoal/70 sm:text-base">SKY Dulha Collection brings together refined tailoring, rich fabrics and considered details for grooms who want every celebration to feel exceptional.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[{ icon: Truck, title: 'Wedding-ready delivery', text: 'Carefully packed and dispatched with timely updates.' }, { icon: ShieldCheck, title: 'Secure assistance', text: 'Personal support for sizing, availability and styling.' }, { icon: Sparkles, title: 'Premium curation', text: 'Where tradition meets elegance for every celebration.' }].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-[22px] border border-charcoal/10 bg-[#f7f5f1] p-6"><Icon className="h-5 w-5 text-[#7a1f2d]" /><h3 className="mt-4 font-serif text-2xl text-charcoal">{title}</h3><p className="mt-2 text-sm leading-6 text-charcoal/65">{text}</p></div>
        ))}
      </section>
    </div>
  )
}
