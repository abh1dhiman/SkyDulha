import { useMemo, useState } from 'react'
import { ImagePlus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { watchCategories } from '../../data/categories'

const fallbackImage = 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80'

function emptyForm() {
  return { id: '', title: '', sku: '', category: 'Classic', price: '', stock: 0, description: '', badge: '', imageUrls: '', published: false }
}

function toForm(product) {
  return {
    id: product.id,
    title: product.title,
    sku: product.sku,
    category: product.category,
    price: product.priceCents,
    stock: product.stock,
    description: product.description,
    badge: product.badge || '',
    imageUrls: product.images.join('\n'),
    published: product.published,
  }
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function AdminProductsPage() {
  const { products, saveProduct, removeProduct } = useStore()
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [query, setQuery] = useState('')
  const isEditing = Boolean(form.id)
  const visibleProducts = useMemo(() => products.filter((product) => `${product.title} ${product.sku}`.toLowerCase().includes(query.toLowerCase())), [products, query])

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const submit = (event) => {
    event.preventDefault()
    const title = form.title.trim()
    const sku = form.sku.trim().toUpperCase()
    const slug = slugify(title)
    if (!title || !sku || !slug) return setMessage('Title and SKU are required.')
    if (Number(form.price) < 0 || Number(form.stock) < 0) return setMessage('Price and stock cannot be negative.')
    if (products.some((product) => product.id !== form.id && (product.sku === sku || product.slug === slug))) return setMessage('SKU and product title must be unique.')
    const images = form.imageUrls.split(/\n|,/).map((url) => url.trim()).filter((url) => /^https?:\/\//i.test(url))
    saveProduct({
      id: form.id || `product-${Date.now()}`,
      slug,
      sku,
      title,
      category: form.category,
      priceCents: Math.round(Number(form.price)),
      stock: Number(form.stock),
      description: form.description.trim(),
      badge: form.badge.trim(),
      images: images.length ? images : [fallbackImage],
      features: ['Product details managed by the store'],
      published: Boolean(form.published),
    })
    setMessage(isEditing ? 'Product updated.' : 'Product added.')
    setForm(emptyForm())
  }

  const editProduct = (product) => { setForm(toForm(product)); setMessage('Editing product. Save to apply changes.') }
  const deleteProduct = (product) => {
    if (window.confirm(`Remove ${product.title}? This only affects local demo data.`)) {
      removeProduct(product.id)
      if (form.id === product.id) setForm(emptyForm())
      setMessage('Product removed.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6"><p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Catalog</p><h1 className="mt-2 font-serif text-4xl text-charcoal">Product management</h1><p className="mt-3 text-sm text-charcoal/65">Changes update the local storefront immediately. Production persistence and image uploads require Supabase Storage.</p></div>
      <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <form onSubmit={submit} className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe">
          <div className="flex items-center justify-between"><h2 className="font-serif text-3xl text-charcoal">{isEditing ? 'Edit product' : 'Add product'}</h2>{isEditing ? <button type="button" onClick={() => setForm(emptyForm())} className="text-xs uppercase tracking-[0.14em] text-charcoal/60">Cancel</button> : null}</div>
          {message ? <p role="status" className="mt-4 rounded-xl bg-mist p-3 text-sm text-charcoal/70">{message}</p> : null}
          <div className="mt-5 space-y-4">
            <label className="block text-sm text-charcoal/70">Title<input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label>
            <label className="block text-sm text-charcoal/70">SKU<input required value={form.sku} onChange={(event) => updateField('sku', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label>
            <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm text-charcoal/70">Price (INR)<input required min="0" type="number" value={form.price} onChange={(event) => updateField('price', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label><label className="block text-sm text-charcoal/70">Stock<input required min="0" type="number" value={form.stock} onChange={(event) => updateField('stock', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label></div>
            <label className="block text-sm text-charcoal/70">Category<select value={form.category} onChange={(event) => updateField('category', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3">{watchCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="block text-sm text-charcoal/70">Badge (optional)<input value={form.badge} onChange={(event) => updateField('badge', event.target.value)} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label>
            <label className="block text-sm text-charcoal/70">Description<textarea required value={form.description} onChange={(event) => updateField('description', event.target.value)} className="mt-2 min-h-24 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label>
            <label className="block text-sm text-charcoal/70"><span className="flex items-center gap-2"><ImagePlus className="h-4 w-4" />Image URLs</span><textarea value={form.imageUrls} onChange={(event) => updateField('imageUrls', event.target.value)} placeholder="One https:// image URL per line" className="mt-2 min-h-24 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" /></label>
            <label className="flex items-center gap-3 text-sm text-charcoal/70"><input type="checkbox" checked={form.published} onChange={(event) => updateField('published', event.target.checked)} />Published on storefront</label>
            <button type="submit" className="inline-flex w-full items-center justify-center rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-[0.18em] text-white">{isEditing ? 'Save changes' : 'Add product'}</button>
          </div>
        </form>
        <section className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h2 className="font-serif text-3xl text-charcoal">All products</h2><input aria-label="Search products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search catalog" className="rounded-full border border-charcoal/10 bg-mist px-4 py-2 text-sm" /></div><div className="mt-6 space-y-3">{visibleProducts.map((product) => <article key={product.id} className="flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-mist p-4 sm:flex-row sm:items-center"><img src={product.images[0]} alt="" className="h-16 w-16 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="font-medium text-charcoal">{product.title}</p><p className="text-sm text-charcoal/60">{product.sku} · {product.category} · {product.stock} in stock · {product.published ? 'Published' : 'Draft'}</p></div><div className="flex gap-2"><button type="button" onClick={() => editProduct(product)} className="inline-flex items-center gap-1 rounded-full border border-charcoal/10 bg-white px-3 py-2 text-xs uppercase tracking-[0.14em]"><Pencil className="h-3.5 w-3.5" />Edit</button><button type="button" onClick={() => deleteProduct(product)} className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-2 text-xs uppercase tracking-[0.14em] text-red-700"><Trash2 className="h-3.5 w-3.5" />Delete</button></div></article>)}</div></section>
      </div>
    </div>
  )
}
