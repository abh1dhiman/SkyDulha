import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ImagePlus, Pencil, Trash2, Upload } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { supabaseClient } from '../../lib/supabase'
import { compressImageFile, findLegacyDuplicateUrl, getImageFingerprint, getImageFingerprintFromUrl, getImageStoragePath, uploadImageWithProgress, validateImageFile } from '../../lib/imageUpload'

function emptyForm(category = '') {
  return { id: '', dbId: '', title: '', sku: '', category, subcategory: '', price: '', salePrice: '', stock: 0, description: '', badge: '', imageUrls: '', published: true, archived: false, featured: false, isNew: true, bestSeller: false, colors: '', sizes: '', fabric: '', occasion: '' }
}
function formatBytes(bytes) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function AdminProductsPage() {
  const { products, saveProduct, removeProduct, categories, catalogError, refreshCatalog } = useStore()
  const { slug: categorySlug } = useParams()
  const activeCategory = categories.find((category) => category.slug === categorySlug)
  const [form, setForm] = useState(() => emptyForm(categories[0]?.title || ''))
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [query, setQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pendingImages, setPendingImages] = useState([])
  const [uploadProgress, setUploadProgress] = useState(null)
  const uploadedHashes = useRef(new Map())
  const previewUrls = useRef(new Set())
  useEffect(() => () => previewUrls.current.forEach((url) => globalThis.URL.revokeObjectURL(url)), [])
  const categoryNames = categories.map((category) => category.title)
  useEffect(() => {
    if (form.id) return
    const selectedCategoryExists = categories.some((category) => category.title === form.category)
    const nextCategory = activeCategory?.title || (selectedCategoryExists ? form.category : categories[0]?.title || '')
    if (nextCategory !== form.category) setForm((current) => ({ ...current, category: nextCategory }))
  }, [activeCategory?.id, activeCategory?.title, categories, form.id, form.category])
  const visibleProducts = useMemo(() => products.filter((product) => (!activeCategory || product.category === activeCategory.title) && `${product.title} ${product.sku}`.toLowerCase().includes(query.toLowerCase())), [products, query, activeCategory?.title])

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const notify = (text, type = 'success') => { setMessage(text); setMessageType(type) }

  const uploadImages = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    try {
      files.forEach(validateImageFile)
    } catch (error) {
      setMessage(error.message)
      return
    }
    setUploadProgress({ phase: 'compressing', percent: 0 })
    try {
      const staged = []
      const seen = new Set(pendingImages.map((image) => image.fingerprint))
      const existingUrls = form.imageUrls.split(/\n|,/).map((url) => url.trim()).filter(Boolean)
      for (let index = 0; index < files.length; index += 1) {
        const optimized = await compressImageFile(files[index], {
          maxDimension: 1200,
          onProgress: (percent) => setUploadProgress({ phase: 'compressing', percent: Math.round(((index + percent / 100) / files.length) * 100) }),
        })
        const fingerprint = await getImageFingerprint(optimized.file)
        if (seen.has(fingerprint)) continue
        seen.add(fingerprint)
        if (existingUrls.some((url) => getImageFingerprintFromUrl(url) === fingerprint)) continue
        if (supabaseClient && await findLegacyDuplicateUrl(supabaseClient, existingUrls, files[index])) continue
        const existingUrl = uploadedHashes.current.get(fingerprint)
        if (existingUrl) {
          if (!existingUrls.includes(existingUrl)) staged.push({ fingerprint, existingUrl, previewUrl: null, outputBytes: optimized.outputBytes, width: optimized.width, height: optimized.height, file: optimized.file })
          continue
        }
        const previewUrl = globalThis.URL.createObjectURL(optimized.file)
        previewUrls.current.add(previewUrl)
        staged.push({ ...optimized, fingerprint, previewUrl, path: getImageStoragePath(optimized.file, fingerprint) })
      }
      setPendingImages((current) => [...current, ...staged])
      setUploadProgress(null)
      setMessage(staged.length ? `${staged.length} optimized preview${staged.length === 1 ? '' : 's'} ready. Review and upload when ready.` : 'These images are already staged or in Storage; no duplicate upload was added.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setUploadProgress(null)
    }
  }

  const uploadPendingImages = async () => {
    if (!supabaseClient) return setMessage('Supabase Storage is not configured.')
    if (!pendingImages.length || uploading) return
    setUploading(true)
    const batch = [...pendingImages]
    try {
      for (let index = 0; index < batch.length; index += 1) {
        const image = batch[index]
        let url = image.existingUrl
        if (!url) {
          url = await uploadImageWithProgress(supabaseClient, 'product-images', image.path, image.file, (loaded, total) => {
            const percent = Math.round(((index + loaded / total) / batch.length) * 100)
            setUploadProgress({ phase: 'uploading', percent })
          })
          uploadedHashes.current.set(image.fingerprint, url)
        }
        setForm((current) => ({ ...current, imageUrls: [...current.imageUrls.split(/\n|,/).map((value) => value.trim()).filter(Boolean), url].join('\n') }))
        setPendingImages((current) => current.filter((candidate) => candidate.fingerprint !== image.fingerprint))
        if (image.previewUrl) {
          previewUrls.current.delete(image.previewUrl)
          globalThis.URL.revokeObjectURL(image.previewUrl)
        }
      }
      setMessage(`${batch.length} image${batch.length === 1 ? '' : 's'} uploaded. Their order is preserved in the product gallery.`)
    } catch (error) {
      setMessage(error.message || 'Image upload failed. Retry the remaining image(s).')
    } finally {
      setUploading(false)
      setUploadProgress(null)
    }
  }

  const discardPendingImage = (fingerprint) => {
    const image = pendingImages.find((item) => item.fingerprint === fingerprint)
    if (image) {
      if (image.previewUrl) {
        globalThis.URL.revokeObjectURL(image.previewUrl)
        previewUrls.current.delete(image.previewUrl)
      }
    }
    setPendingImages((current) => current.filter((item) => item.fingerprint !== fingerprint))
  }

  const clearPendingImages = () => {
    pendingImages.forEach((image) => {
      if (image.previewUrl) {
        globalThis.URL.revokeObjectURL(image.previewUrl)
        previewUrls.current.delete(image.previewUrl)
      }
    })
    setPendingImages([])
    setUploadProgress(null)
  }

  const editProduct = (product) => {
    clearPendingImages()
    setForm({
      id: product.id,
      dbId: supabaseClient ? product.id : '',
      title: product.title,
      sku: product.sku,
      category: activeCategory?.title || product.category,
      subcategory: product.subcategory || '',
      price: String(product.originalPriceCents || product.priceCents || ''),
      salePrice: product.salePriceCents ? String(product.salePriceCents) : '',
      stock: product.stock,
      description: product.description,
      badge: product.badge || '',
      imageUrls: (product.images || []).join('\n'),
      published: product.published,
      archived: Boolean(product.archived),
      featured: Boolean(product.featured),
      isNew: Boolean(product.isNew),
      bestSeller: Boolean(product.bestSeller),
      colors: (product.colors || product.details?.colors || []).join(', '),
      sizes: (product.sizes || product.details?.sizes || []).join(', '),
      fabric: product.fabric || product.details?.fabric || '',
      occasion: product.occasion || product.details?.occasion || '',
    })
  }

  const submitProduct = async (event) => {
    event.preventDefault()
    const title = form.title.trim()
    const sku = form.sku.trim().toUpperCase()
    if (!title || !sku) return notify('Title and SKU are required.', 'error')
    if (!Number.isFinite(Number(form.price)) || !Number.isInteger(Number(form.stock)) || Number(form.price) < 0 || Number(form.stock) < 0) return notify('Enter a valid non-negative price and whole-number stock quantity.', 'error')
    if (form.salePrice && (!Number.isFinite(Number(form.salePrice)) || Number(form.salePrice) < 0 || Number(form.salePrice) > Number(form.price))) return notify('Discounted price must be between zero and the regular price.', 'error')
    const images = form.imageUrls.split(/\n|,/).map((url) => url.trim()).filter((url) => /^https?:\/\//i.test(url))
    if (pendingImages.length || uploadProgress) return notify('Wait for image optimization to finish, then upload or remove the previews before saving the product.', 'error')
    setSaving(true)
    try {
      await saveProduct({
        id: form.dbId || form.id || `product-${Date.now()}`,
        dbId: form.dbId,
        slug: slugify(title),
        sku,
        title,
        category: activeCategory?.title || form.category,
        subcategory: form.subcategory.trim(),
        priceCents: Math.round(Number(form.price)),
        originalPriceCents: Math.round(Number(form.price)),
        salePriceCents: form.salePrice ? Math.round(Number(form.salePrice)) : null,
        stock: Number(form.stock),
        description: form.description.trim(),
        badge: form.badge.trim(),
        images,
        published: form.published,
        archived: form.archived,
        featured: form.featured,
        isNew: form.isNew,
        bestSeller: form.bestSeller,
        colors: form.colors.split(',').map((value) => value.trim()).filter(Boolean),
        sizes: form.sizes.split(',').map((value) => value.trim()).filter(Boolean),
        fabric: form.fabric.trim(),
        occasion: form.occasion.trim(),
        features: [form.fabric && `Fabric: ${form.fabric}`, form.occasion && `Occasion: ${form.occasion}`].filter(Boolean),
      })
      notify(form.dbId ? 'Product updated.' : 'Product added.')
      setForm(emptyForm(activeCategory?.title || categories[0]?.title || ''))
    } catch (error) {
      notify(error.message || 'Could not save the product. Check your connection and try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const previewImages = form.imageUrls.split(/\n|,/).map((url) => url.trim()).filter((url) => /^https?:\/\//i.test(url))

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6"><Link to="/admin/categories" className="text-[10px] uppercase tracking-[0.18em] text-charcoal/60">â† Categories</Link><p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#7a1f2d]">Catalog</p><h1 className="mt-2 font-serif text-4xl text-charcoal">{activeCategory ? `${activeCategory.title} products` : 'Product management'}</h1><p className="mt-2 text-sm text-charcoal/65">{activeCategory ? `Products assigned to ${activeCategory.title}. New products are automatically assigned here.` : 'Manage products across all categories.'}</p></div>
      {catalogError ? <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium">Couldn’t load the catalog from Supabase.</p><p className="mt-1">Check the project URL, network connection, and Supabase API availability. {catalogError}</p></div><button type="button" onClick={refreshCatalog} className="min-h-10 rounded-full border border-amber-900/20 bg-white px-4 text-xs uppercase tracking-[0.12em]">Retry</button></div> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <form onSubmit={submitProduct} className="rounded-[28px] border border-charcoal/10 bg-white p-6">
          <div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{form.id ? 'Edit product' : 'Add product'}</h2>{form.id ? <button type="button" disabled={uploading || uploadProgress?.phase === 'compressing'} onClick={() => { clearPendingImages(); setForm(emptyForm()) }} className="text-xs uppercase disabled:opacity-50">Cancel</button> : null}</div>
          {message ? <p role={messageType === 'error' ? 'alert' : 'status'} className={`mt-4 rounded-xl p-3 text-sm ${messageType === 'error' ? 'bg-red-50 text-red-800' : 'bg-mist text-charcoal'}`}>{message}</p> : null}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2">Product name<input required value={form.title} onChange={(e) => updateField('title', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">SKU<input required value={form.sku} onChange={(e) => updateField('sku', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Category<select required value={activeCategory?.title || form.category} disabled={Boolean(activeCategory)} onChange={(e) => updateField('category', e.target.value)} className="mt-2 w-full rounded-xl border px-4 disabled:bg-mist"><option value="" disabled>{categories.length ? 'Choose a category' : 'No categories available'}</option>{categoryNames.map((name) => <option key={name} value={name}>{name}</option>)}</select>{!categories.length ? <Link to="/admin/categories" className="mt-1 block text-xs text-[#7a1f2d] underline">Add a category first</Link> : null}</label>
            <label className="text-sm">Subcategory<input value={form.subcategory} onChange={(e) => updateField('subcategory', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Badge<input value={form.badge} onChange={(e) => updateField('badge', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Price (INR)<input required type="number" min="0" value={form.price} onChange={(e) => updateField('price', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Discounted price (INR)<input type="number" min="0" value={form.salePrice} onChange={(e) => updateField('salePrice', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Stock<input required type="number" min="0" value={form.stock} onChange={(e) => updateField('stock', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Fabric<input value={form.fabric} onChange={(e) => updateField('fabric', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Occasion<input value={form.occasion} onChange={(e) => updateField('occasion', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Colors (comma separated)<input value={form.colors} onChange={(e) => updateField('colors', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm">Sizes (comma separated)<input value={form.sizes} onChange={(e) => updateField('sizes', e.target.value)} className="mt-2 w-full rounded-xl border px-4" /></label>
            <label className="text-sm sm:col-span-2">Description<textarea required value={form.description} onChange={(e) => updateField('description', e.target.value)} className="mt-2 min-h-28 w-full rounded-xl border px-4 py-3" /></label>
            <label className="text-sm sm:col-span-2"><span className="flex items-center gap-2"><ImagePlus className="h-4 w-4" />Add product images</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadImages} disabled={uploading || uploadProgress?.phase === 'compressing'} className="mt-2 w-full rounded-xl border px-4" /><span className="mt-1 block text-xs text-charcoal/50">JPG, PNG, or WebP, up to 20 MB each. Optimized to a maximum 1200 px before upload.</span></label>
            <label className="text-sm sm:col-span-2">Image URLs<textarea value={form.imageUrls} onChange={(e) => updateField('imageUrls', e.target.value)} placeholder="https://..." className="mt-2 min-h-20 w-full rounded-xl border px-4 py-3" /></label>
            {previewImages.length || pendingImages.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:col-span-2">{previewImages.map((image, index) => <img key={`${image}-${index}`} src={image} alt={`Product gallery image ${index + 1}`} className="aspect-square w-full rounded-xl bg-mist p-2 object-contain" />)}{pendingImages.map((image, index) => <div key={image.fingerprint} className="relative"><img src={image.previewUrl || image.existingUrl} alt={`Optimized image preview ${index + 1}`} className="aspect-square w-full rounded-xl bg-mist p-2 object-contain" /><button type="button" onClick={() => discardPendingImage(image.fingerprint)} disabled={uploading} aria-label="Remove pending image" className="absolute right-1 top-1 rounded-full bg-white/90 px-2 py-1 text-xs disabled:opacity-50">Remove</button><span className="absolute bottom-1 left-1 rounded bg-white/90 px-1.5 py-0.5 text-[9px]">{image.existingUrl ? 'Already stored' : `${formatBytes(image.outputBytes)} · ${image.width}×${image.height}`}</span></div>)}</div> : null}
            {uploadProgress ? <div className="space-y-1 sm:col-span-2" role="status"><div className="flex justify-between text-xs"><span>{uploadProgress.phase === 'compressing' ? 'Optimizing images…' : 'Uploading images…'}</span><span>{uploadProgress.percent}%</span></div><progress className="h-2 w-full accent-charcoal" max="100" value={uploadProgress.percent} /></div> : null}
            {pendingImages.length ? <button type="button" onClick={uploadPendingImages} disabled={uploading || uploadProgress?.phase === 'compressing'} className="min-h-11 rounded-full border border-charcoal/20 px-4 text-xs uppercase tracking-[0.12em] disabled:opacity-50 sm:col-span-2">{uploading ? 'Uploading images…' : `Upload ${pendingImages.length} optimized image${pendingImages.length === 1 ? '' : 's'}`}</button> : null}
            <div className="grid grid-cols-2 gap-3 sm:col-span-2">{[['published', 'Active on website'], ['archived', 'Archived'], ['featured', 'Featured'], ['isNew', 'New Arrival'], ['bestSeller', 'Best Seller']].map(([field, label]) => <label key={field} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[field]} onChange={(e) => updateField(field, e.target.checked)} />{label}</label>)}</div>
            {(pendingImages.length > 0 || uploadProgress) ? <p id="product-save-help" className="text-sm text-amber-800 sm:col-span-2" role="status">{uploadProgress?.phase === 'compressing' ? 'Please wait for image optimization to finish.' : pendingImages.length ? 'Upload or remove the optimized image previews before saving this product.' : 'Please wait for the image upload to finish.'}</p> : null}
            <button type="submit" disabled={uploading || saving || pendingImages.length > 0 || Boolean(uploadProgress)} aria-describedby={pendingImages.length || uploadProgress ? 'product-save-help' : undefined} className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs uppercase text-white sm:col-span-2 disabled:opacity-50"><Upload className="h-4 w-4" />{saving ? 'Saving…' : uploading ? 'Uploading images…' : pendingImages.length || uploadProgress ? 'Finish image upload to save' : form.id ? 'Save changes' : 'Add product'}</button>
          </div>
        </form>
        <section className="rounded-[28px] border border-charcoal/10 bg-white p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="font-serif text-3xl">{activeCategory ? `${activeCategory.title} products` : 'All products'}</h2><p className="text-xs text-charcoal/55">{visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'}</p></div><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search products" className="w-36 rounded-full border px-4 sm:w-auto" /></div><div className="mt-6 space-y-3">{visibleProducts.map((product) => <article key={product.id} className="flex items-center gap-3 rounded-2xl border p-3"><img src={product.images?.[0]} alt="" className="h-16 w-16 rounded-xl bg-mist object-cover" /><div className="min-w-0 flex-1"><p className="font-medium">{product.title}</p><p className="text-xs text-charcoal/60">{product.category} · {product.stock} in stock · {product.archived ? 'Archived' : product.published ? 'Active' : 'Inactive'}</p></div><button type="button" disabled={uploading || uploadProgress?.phase === 'compressing'} aria-label={`Edit ${product.title}`} onClick={() => editProduct(product)} className="rounded-full border p-3 disabled:opacity-50"><Pencil className="h-4 w-4" /></button><button type="button" disabled={uploading || uploadProgress?.phase === 'compressing'} aria-label={`Delete ${product.title}`} onClick={async () => { if (window.confirm(`Delete ${product.title}?`)) { try { await removeProduct(product.id); setMessage('Product removed.') } catch (error) { setMessage(error.message) } } }} className="rounded-full border border-red-200 p-3 text-red-700 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button></article>)}{!visibleProducts.length ? <div className="rounded-2xl border border-dashed border-charcoal/15 p-8 text-center text-sm text-charcoal/60">{query ? 'No products match your search.' : 'This category is empty. Add a product using the form.'}</div> : null}</div></section>
      </div>
    </div>
  )
}
