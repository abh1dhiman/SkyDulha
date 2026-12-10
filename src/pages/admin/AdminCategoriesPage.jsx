import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, ImagePlus, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { supabaseClient } from '../../lib/supabase'
import { compressImageFile, findLegacyDuplicateUrl, getImageFingerprint, getImageFingerprintFromUrl, getImageStoragePath, uploadImageWithProgress, validateImageFile } from '../../lib/imageUpload'

function formatBytes(bytes) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function emptyCategory(nextPosition = 1) {
  return { id: '', dbId: '', title: '', slug: '', description: '', imageUrl: '', published: true, sortOrder: nextPosition }
}

export default function AdminCategoriesPage() {
  const { categories, products, catalogLoading, catalogError, refreshCatalog, saveCategory, removeCategory } = useStore()
  const [form, setForm] = useState(() => emptyCategory(categories.length + 1))
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [pendingImage, setPendingImage] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(null)
  const uploadedHashes = useRef(new Map())
  const previewUrls = useRef(new Set())

  useEffect(() => () => previewUrls.current.forEach((url) => globalThis.URL.revokeObjectURL(url)), [])

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const nextPosition = () => Math.max(0, ...categories.map((category) => Number(category.sortOrder) || 0)) + 1
  const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  const notify = (text, type = 'success') => { setMessage(text); setMessageType(type) }

  const uploadImage = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      validateImageFile(file)
    } catch (error) {
      return notify(error.message, 'error')
    }
    setUploadProgress({ phase: 'compressing', percent: 0 })
    try {
      const optimized = await compressImageFile(file, { maxDimension: 600, onProgress: (percent) => setUploadProgress({ phase: 'compressing', percent }) })
      const fingerprint = await getImageFingerprint(optimized.file)
      const alreadySaved = getImageFingerprintFromUrl(form.imageUrl) === fingerprint
        || (supabaseClient && await findLegacyDuplicateUrl(supabaseClient, [form.imageUrl], file))
      if (alreadySaved) {
        if (pendingImage?.previewUrl) {
          globalThis.URL.revokeObjectURL(pendingImage.previewUrl)
          previewUrls.current.delete(pendingImage.previewUrl)
          setPendingImage(null)
        }
        setUploadProgress(null)
        notify('This category already uses the same optimized image. No upload is needed.')
        return
      }
      const existingUpload = uploadedHashes.current.get(fingerprint)
      if (existingUpload) {
        if (pendingImage?.previewUrl) {
          globalThis.URL.revokeObjectURL(pendingImage.previewUrl)
          previewUrls.current.delete(pendingImage.previewUrl)
          setPendingImage(null)
        }
        if (existingUpload !== form.imageUrl) update('imageUrl', existingUpload)
        setUploadProgress(null)
        notify('This optimized image is already in Storage. Reusing its URL.')
        return
      }
      if (pendingImage?.previewUrl) {
        globalThis.URL.revokeObjectURL(pendingImage.previewUrl)
        previewUrls.current.delete(pendingImage.previewUrl)
      }
      const previewUrl = globalThis.URL.createObjectURL(optimized.file)
      previewUrls.current.add(previewUrl)
      setPendingImage({ ...optimized, previewUrl, fingerprint, path: getImageStoragePath(optimized.file, fingerprint) })
      setUploadProgress(null)
      notify(`Preview ready: ${formatBytes(optimized.outputBytes)} ${optimized.file.type.split('/')[1].toUpperCase()}, ${optimized.width} × ${optimized.height}. Upload when ready.`)
    } catch (error) {
      setUploadProgress(null)
      notify(error.message || 'Image upload failed. Please try again.', 'error')
    }
  }

  const uploadPendingImage = async () => {
    if (!supabaseClient) return notify('Supabase Storage is not configured.', 'error')
    if (!pendingImage || uploading) return
    setUploading(true)
    setUploadProgress({ phase: 'uploading', percent: 0 })
    try {
      const url = await uploadImageWithProgress(supabaseClient, 'product-images', pendingImage.path, pendingImage.file, (loaded, total) => {
        setUploadProgress({ phase: 'uploading', percent: Math.round((loaded / total) * 100) })
      })
      uploadedHashes.current.set(pendingImage.fingerprint, url)
      update('imageUrl', url)
      previewUrls.current.delete(pendingImage.previewUrl)
      globalThis.URL.revokeObjectURL(pendingImage.previewUrl)
      setPendingImage(null)
      notify(`Image uploaded (${formatBytes(pendingImage.outputBytes)}). Save the category to publish it.`)
    } catch (error) {
      notify(error.message || 'Image upload failed. Please try again.', 'error')
    } finally {
      setUploading(false)
      setUploadProgress(null)
    }
  }

  const discardPendingImage = () => {
    if (!pendingImage) return
    globalThis.URL.revokeObjectURL(pendingImage.previewUrl)
    previewUrls.current.delete(pendingImage.previewUrl)
    setPendingImage(null)
    setUploadProgress(null)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim()) return notify('Category name is required.', 'error')
    if (!Number.isInteger(Number(form.sortOrder)) || Number(form.sortOrder) < 1) return notify('Display position must be a whole number starting at 1.', 'error')
    setSaving(true)
    try {
      await saveCategory({ ...form, title: form.title.trim(), slug: slugify(form.title), description: form.description.trim(), sortOrder: Number(form.sortOrder) })
      notify(form.id ? 'Category updated.' : 'Category added.')
      setForm(emptyCategory(nextPosition() + (form.id ? 0 : 1)))
    } catch (error) {
      notify(error.message || 'Could not save the category.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const edit = (category) => {
    setForm({ ...category, dbId: supabaseClient ? (category.dbId || category.id) : '' })
    notify('Editing category. Save your changes when ready.')
  }

  const deleteCategory = async (category, count) => {
    if (count) return notify(`Move or remove its ${count} product${count === 1 ? '' : 's'} before deleting this category.`, 'error')
    if (!window.confirm(`Delete “${category.title}”? This action cannot be undone.`)) return
    setDeletingId(category.id)
    try {
      await removeCategory(category.id)
      notify('Category deleted.')
    if (form.id === category.id) setForm(emptyCategory(nextPosition()))
    } catch (error) {
      notify(error.message || 'Could not delete this category. Products may still be assigned to it.', 'error')
    } finally {
      setDeletingId('')
    }
  }

  const orderedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[10px] uppercase tracking-[0.2em] text-[#7a1f2d]">Catalog</p><h1 className="mt-2 font-serif text-4xl">Category management</h1><p className="mt-2 text-sm text-charcoal/65">Set the order shoppers see and manage each category’s products.</p></div>
        <button type="button" onClick={() => { setForm(emptyCategory(nextPosition())); setMessage('') }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-charcoal px-5 text-xs uppercase tracking-[0.15em] text-white"><Plus className="h-4 w-4" />Add category</button>
      </header>
      {catalogError ? <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium">Couldn’t load categories from Supabase.</p><p className="mt-1">Check the project URL, network connection, and Supabase API availability. {catalogError}</p></div><button type="button" onClick={refreshCatalog} className="min-h-10 rounded-full border border-amber-900/20 bg-white px-4 text-xs uppercase tracking-[0.12em]">Retry</button></div> : null}
      {message ? <p role={messageType === 'error' ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${messageType === 'error' ? 'bg-red-50 text-red-800' : 'bg-mist text-charcoal'}`}>{message}</p> : null}
      <div className="grid items-start gap-6 xl:grid-cols-[.8fr_1.2fr]">
    <form onSubmit={submit} className="rounded-[28px] border border-charcoal/10 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">{form.id ? 'Update details' : 'New category'}</p><h2 className="mt-1 font-serif text-3xl">{form.id ? 'Edit category' : 'Create category'}</h2></div>{form.id ? <button type="button" aria-label="Cancel editing" onClick={() => setForm(emptyCategory(nextPosition()))} className="rounded-full border p-2"><X className="h-4 w-4" /></button> : null}</div>
          <div className="mt-5 space-y-4">
            <label className="block text-sm">Category name<input required maxLength={80} value={form.title} onChange={(e) => update('title', e.target.value)} className="mt-2 w-full rounded-xl border border-charcoal/15 px-4" /></label>
            <label className="block text-sm">Description <span className="text-charcoal/45">(optional)</span><textarea value={form.description} onChange={(e) => update('description', e.target.value)} className="mt-2 min-h-20 w-full rounded-xl border border-charcoal/15 px-4 py-3" /></label>
            <label className="block text-sm"><span className="flex items-center gap-2"><ImagePlus className="h-4 w-4" />Category image</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} disabled={uploading || uploadProgress?.phase === 'compressing'} className="mt-2 w-full rounded-xl border border-charcoal/15 px-3 py-2 text-xs" /><span className="mt-1 block text-xs text-charcoal/50">JPG, PNG, or WebP, up to 20 MB. Optimized to a 600 px thumbnail before upload.</span></label>
            <label className="block text-sm">Or image URL<input type="url" value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} placeholder="https://..." className="mt-2 w-full rounded-xl border border-charcoal/15 px-4" /></label>
            {pendingImage ? <div className="relative"><img src={pendingImage.previewUrl} alt={`${form.title || 'Category'} optimized preview`} className="aspect-[16/9] w-full rounded-xl bg-mist object-contain" /><button type="button" onClick={discardPendingImage} disabled={uploading} className="absolute right-2 top-2 rounded-full bg-white/90 px-3 py-2 text-xs disabled:opacity-50">Remove preview</button><p className="mt-1 text-xs text-charcoal/55">{formatBytes(pendingImage.outputBytes)} · {pendingImage.width} × {pendingImage.height} · {pendingImage.file.type.split('/')[1].toUpperCase()}</p></div> : form.imageUrl ? <img src={form.imageUrl} alt={`${form.title || 'Category'} preview`} className="aspect-[16/9] w-full rounded-xl bg-mist object-contain" /> : <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-mist text-sm text-charcoal/45">Image preview</div>}
            {uploadProgress ? <div className="space-y-1" role="status"><div className="flex justify-between text-xs"><span>{uploadProgress.phase === 'compressing' ? 'Optimizing image…' : 'Uploading image…'}</span><span>{uploadProgress.percent}%</span></div><progress className="h-2 w-full accent-charcoal" max="100" value={uploadProgress.percent} /></div> : null}
            {pendingImage ? <button type="button" onClick={uploadPendingImage} disabled={uploading || uploadProgress?.phase === 'compressing'} className="w-full rounded-full border border-charcoal/20 px-4 py-2 text-xs uppercase tracking-[0.12em] disabled:opacity-50">{uploading ? 'Uploading image…' : 'Upload optimized image'}</button> : null}
            <label className="block text-sm">Display position<input type="number" min="1" step="1" required value={form.sortOrder} onChange={(e) => update('sortOrder', e.target.value)} className="mt-2 w-full rounded-xl border border-charcoal/15 px-4" /><span className="mt-1 block text-xs text-charcoal/50">If positions match, categories display alphabetically.</span></label>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => update('published', e.target.checked)} />Active on website</label>
            <button type="submit" disabled={uploading || saving || Boolean(pendingImage) || Boolean(uploadProgress)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-charcoal px-5 text-xs uppercase tracking-[0.15em] text-white disabled:opacity-50"><Upload className="h-4 w-4" />{saving ? 'Saving…' : form.id ? 'Save category' : 'Create category'}</button>
          </div>
        </form>
        <section className="rounded-[28px] border border-charcoal/10 bg-white p-5 sm:p-6"><div className="flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Storefront order</p><h2 className="mt-1 font-serif text-3xl">Categories <span className="font-sans text-sm text-charcoal/50">({categories.length})</span></h2></div></div>
          {catalogError ? null : catalogLoading && !orderedCategories.length ? <div className="mt-5 rounded-2xl border border-dashed border-charcoal/15 p-8 text-center text-sm text-charcoal/60">Loading categories…</div> : orderedCategories.length ? <div className="mt-5 space-y-3">{orderedCategories.map((category) => {
            const count = products.filter((product) => product.category === category.title).length
            return <article key={category.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-charcoal/10 p-3 sm:flex-nowrap">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-semibold">{category.sortOrder}</span>
              {category.imageUrl ? <img src={category.imageUrl} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" /> : <div className="h-14 w-14 shrink-0 rounded-xl bg-mist" />}
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{category.title}</p><p className="text-xs text-charcoal/55">{category.published ? 'Active' : 'Inactive'} · {count} product{count === 1 ? '' : 's'}</p></div>
              <Link to={`/admin/categories/${category.slug}/products`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-charcoal px-3 text-[10px] uppercase tracking-[0.1em] text-white"><FolderOpen className="h-3.5 w-3.5" /><span>Manage products</span></Link>
              <div className="flex gap-2"><button type="button" aria-label={`Edit ${category.title}`} onClick={() => edit(category)} className="rounded-full border p-2.5"><Pencil className="h-4 w-4" /></button><button type="button" aria-label={`Delete ${category.title}`} disabled={deletingId === category.id} onClick={() => deleteCategory(category, count)} className="rounded-full border border-red-200 p-2.5 text-red-700 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button></div>
            </article>
          })}</div> : <div className="mt-5 rounded-2xl border border-dashed border-charcoal/15 p-10 text-center text-sm text-charcoal/60">No categories yet. Create a category to start organizing products.</div>}
        </section>
      </div>
    </div>
  )
}
