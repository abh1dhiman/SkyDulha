import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatCurrency } from '../../lib/formatters'

export default function AdminCouponsPage() {
  const { coupons, setCoupons, products } = useStore()
  const [form, setForm] = useState({ code: '', type: 'percentage', value: 10, minCart: 0, productIds: [] })
  const [message, setMessage] = useState('')
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const toggleProduct = (productId) => {
    update('productIds', form.productIds.includes(productId)
      ? form.productIds.filter((id) => id !== productId)
      : [...form.productIds, productId])
  }

  const submit = (event) => {
    event.preventDefault()
    const code = form.code.trim().toUpperCase()
    if (coupons.some((coupon) => coupon.code === code)) return setMessage('Coupon codes must be unique.')
    if (Number(form.value) <= 0 || (form.type === 'percentage' && Number(form.value) > 100)) return setMessage('Enter a valid discount value.')

    setCoupons((current) => [{
      id: `coupon-${Date.now()}`,
      code,
      type: form.type,
      value: Number(form.value),
      minCart: Number(form.minCart),
      productIds: form.productIds,
      active: true,
      uses: 0,
    }, ...current])
    setForm({ code: '', type: 'percentage', value: 10, minCart: 0, productIds: [] })
    setMessage('Coupon created.')
  }

  const deleteCoupon = (coupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return
    setCoupons((current) => current.filter((item) => item.id !== coupon.id))
    setMessage('Coupon deleted.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Commerce</p><h1 className="mt-2 font-serif text-4xl text-charcoal">Coupon studio</h1></div>
        <Link to="/admin" className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.16em]">Dashboard</Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <form onSubmit={submit} className="rounded-[28px] border border-charcoal/10 bg-white p-6">
          <h2 className="font-serif text-2xl">Generate coupon</h2>
          {message ? <p role="status" className="mt-4 rounded-xl bg-mist p-3 text-sm">{message}</p> : null}
          <label className="mt-5 block text-sm">Code<input required placeholder="SUMMER10" value={form.code} onChange={(event) => update('code', event.target.value)} className="mt-2 w-full rounded-2xl border bg-mist px-4 py-3" /></label>
          <label className="mt-3 block text-sm">Discount type<select value={form.type} onChange={(event) => update('type', event.target.value)} className="mt-2 w-full rounded-2xl border bg-mist px-4 py-3"><option value="percentage">Percentage</option><option value="fixed">Fixed INR</option></select></label>
          <label className="mt-3 block text-sm">Discount value<input required type="number" min="1" max={form.type === 'percentage' ? '100' : undefined} value={form.value} onChange={(event) => update('value', event.target.value)} className="mt-2 w-full rounded-2xl border bg-mist px-4 py-3" /></label>
          <label className="mt-3 block text-sm">Minimum cart value (INR)<input type="number" min="0" value={form.minCart} onChange={(event) => update('minCart', event.target.value)} className="mt-2 w-full rounded-2xl border bg-mist px-4 py-3" /></label>
          <fieldset className="mt-5"><legend className="text-sm font-medium">Applicable products</legend><p className="mt-1 text-xs text-charcoal/60">Leave all unselected to apply site-wide.</p><div className="mt-3 max-h-48 space-y-2 overflow-y-auto rounded-2xl border border-charcoal/10 p-3">{products.map((product) => <label key={product.id} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.productIds.includes(product.id)} onChange={() => toggleProduct(product.id)} />{product.title}</label>)}</div></fieldset>
          <button className="mt-5 w-full rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-[0.16em] text-white">Create coupon</button>
        </form>
        <div className="space-y-3">{coupons.map((coupon) => <article key={coupon.id} className="rounded-2xl border border-charcoal/10 bg-white p-5"><div className="flex items-start justify-between gap-4"><div><p className="font-medium tracking-[0.12em]">{coupon.code}</p><p className="mt-1 text-sm text-charcoal/60">{coupon.type === 'percentage' ? `${coupon.value}% off` : `${formatCurrency(coupon.value)} off`} · min {formatCurrency(coupon.minCart)}</p><p className="mt-2 text-xs text-charcoal/55">{coupon.productIds?.length ? `Applies to ${coupon.productIds.length} selected product${coupon.productIds.length === 1 ? '' : 's'}` : 'Applies to all products'} · Used {coupon.uses || 0} times</p></div><div className="flex gap-2"><button type="button" onClick={() => setCoupons((current) => current.map((item) => item.id === coupon.id ? { ...item, active: !item.active } : item))} className="rounded-full border px-3 py-2 text-xs uppercase tracking-[0.14em]">{coupon.active ? 'Active' : 'Disabled'}</button><button type="button" onClick={() => deleteCoupon(coupon)} aria-label={`Delete ${coupon.code}`} className="rounded-full border border-red-200 px-3 py-2 text-red-700"><Trash2 className="h-4 w-4" /></button></div></div></article>)}</div>
      </div>
    </div>
  )
}
