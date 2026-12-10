import { useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
]

export default function ShopPage() {
  const { catalog, categories: storeCategories } = useStore()
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all')
  const [sortBy, setSortBy] = useState('featured')

  const routeCategory = storeCategories.find((category) => category.slug === slug)?.title
  const currentCategory = searchParams.has('category') ? searchParams.get('category') : routeCategory || (slug ? '__unknown_category__' : selectedCategory)
  const categories = ['all', ...storeCategories.filter((category) => category.published).map((category) => category.title)]

  const filteredProducts = useMemo(() => {
    const query = (searchParams.get('search') || '').toLowerCase().trim()
    let nextProducts = catalog.filter((product) => product.published)

    if (currentCategory !== 'all') {
      nextProducts = nextProducts.filter((product) => product.category === currentCategory)
    }

    if (query) {
      nextProducts = nextProducts.filter((product) =>
        product.title.toLowerCase().includes(query) || product.description.toLowerCase().includes(query),
      )
    }

    if (sortBy === 'price-low') {
      nextProducts = [...nextProducts].sort((a, b) => a.priceCents - b.priceCents)
    }

    if (sortBy === 'price-high') {
      nextProducts = [...nextProducts].sort((a, b) => b.priceCents - a.priceCents)
    }

    return nextProducts
  }, [searchParams, currentCategory, sortBy])

  const handleCategory = (nextCategory) => {
    setSelectedCategory(nextCategory)
    const params = new URLSearchParams(searchParams)
    params.set('category', nextCategory)
    setSearchParams(params)
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6 sm:p-8">
        <p className="text-[10px] uppercase tracking-[0.25em] text-[#7a1f2d]">Premium wedding fashion</p>
        <h1 className="mt-3 font-serif text-4xl text-charcoal sm:text-5xl">{routeCategory || 'The Dulha Collection'}</h1>
      </section>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategory(category)}
              className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.16em] transition ${
                currentCategory === category
                  ? 'border-charcoal bg-charcoal text-white'
                  : 'border-charcoal/10 bg-white text-charcoal/70 hover:border-charcoal/25'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="text-xs uppercase tracking-[0.18em] text-charcoal/60">Sort</label>
          <select
            id="sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-sm text-charcoal focus:outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredProducts.length ? (
          filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)
        ) : (
          <div className="col-span-full rounded-[28px] border border-dashed border-charcoal/15 bg-white p-10 text-center text-charcoal/70">
            No pieces matched your search. Try another filter or return to the full collection.
          </div>
        )}
      </div>
    </div>
  )
}
