import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useState } from 'react'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/formatters'

const checkoutSchema = z.object({
  name: z.string().min(2, 'Please provide your full name.'),
  email: z.string().email('Please use a valid email address.'),
  phone: z.string().min(8, 'Please provide a valid phone number.'),
  line1: z.string().min(3, 'Address line 1 is required.'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required.'),
  country: z.string().min(2, 'Country is required.'),
  pincode: z.string().min(4, 'PIN code is required.'),
  paymentMethod: z.enum(['cod', 'online']),
})

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { cartItems, summary, checkoutOrder, validateCoupon } = useStore()
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: 'cod',
      country: 'India',
    },
  })

  const onSubmit = async (values) => {
    try {
      const order = await checkoutOrder({ customerDetails: values, paymentMethod: values.paymentMethod, coupon })
      navigate('/order-confirmation', { state: { order } })
    } catch (error) {
      window.alert(error.message)
    }
  }

  if (!cartItems.length) {
    return (
      <div className="rounded-[30px] border border-dashed border-charcoal/15 bg-white p-10 text-center text-charcoal/70">
        Your cart is empty. Add a wedding outfit or accessory before proceeding to checkout.
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-[30px] border border-charcoal/10 bg-white p-6 shadow-luxe sm:p-8">
        <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/50">Checkout</p>
        <h1 className="mt-3 font-serif text-4xl text-charcoal">Secure order</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>Full name</span>
              <input {...register('name')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.name ? <span className="text-xs text-red-700">{errors.name.message}</span> : null}
            </label>
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>Email</span>
              <input {...register('email')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.email ? <span className="text-xs text-red-700">{errors.email.message}</span> : null}
            </label>
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>Phone</span>
              <input {...register('phone')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.phone ? <span className="text-xs text-red-700">{errors.phone.message}</span> : null}
            </label>
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>PIN code</span>
              <input {...register('pincode')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.pincode ? <span className="text-xs text-red-700">{errors.pincode.message}</span> : null}
            </label>
          </div>

          <label className="block space-y-2 text-sm text-charcoal/70">
            <span>Address line 1</span>
            <input {...register('line1')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
            {errors.line1 ? <span className="text-xs text-red-700">{errors.line1.message}</span> : null}
          </label>

          <label className="block space-y-2 text-sm text-charcoal/70">
            <span>Address line 2 (optional)</span>
            <input {...register('line2')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>City</span>
              <input {...register('city')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.city ? <span className="text-xs text-red-700">{errors.city.message}</span> : null}
            </label>
            <label className="space-y-2 text-sm text-charcoal/70">
              <span>Country</span>
              <input {...register('country')} className="w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
              {errors.country ? <span className="text-xs text-red-700">{errors.country.message}</span> : null}
            </label>
          </div>

          <div className="rounded-2xl border border-charcoal/10 bg-mist p-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/60">Payment</p>
            <div className="mt-4 space-y-3">
              <label className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white px-4 py-3">
                <span className="text-sm text-charcoal/80">Cash on delivery</span>
                <input type="radio" value="cod" {...register('paymentMethod')} className="h-4 w-4 accent-charcoal" />
              </label>
              <label className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white px-4 py-3">
                <span className="text-sm text-charcoal/80">Razorpay hosted checkout (sandbox-ready)</span>
                <input type="radio" value="online" {...register('paymentMethod')} className="h-4 w-4 accent-charcoal" />
              </label>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-[0.18em] text-white disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>
      </div>

      <aside className="rounded-[30px] border border-charcoal/10 bg-white p-6 shadow-luxe">
        <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">Order summary</p>
        <div className="mt-5 space-y-3">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 border-b border-charcoal/10 pb-3">
              <div>
                <p className="font-medium text-charcoal">{item.title}</p>
                <p className="text-sm text-charcoal/60">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm text-charcoal">{formatCurrency(item.priceCents * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-3 text-sm text-charcoal/70">
          <div className="flex items-center justify-between"><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
          <div className="flex gap-2"><input aria-label="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon code" className="min-w-0 flex-1 rounded-full border border-charcoal/10 bg-mist px-3 py-2 text-sm" /><button type="button" onClick={() => { try { setCoupon(validateCoupon(couponCode, summary.subtotal)); setCouponError('') } catch (error) { setCoupon(null); setCouponError(error.message) } }} className="rounded-full border border-charcoal/20 px-3 py-2 text-xs uppercase tracking-[0.12em]">Apply</button></div>
          {coupon ? <div className="flex items-center justify-between text-emerald-700"><span>{coupon.code} discount</span><span>-{formatCurrency(coupon.discount)}</span></div> : null}
          {couponError ? <p className="text-xs text-red-700">{couponError}</p> : null}
          <div className="flex items-center justify-between"><span>Shipping</span><span>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</span></div>
          <div className="flex items-center justify-between border-t border-charcoal/10 pt-3 text-lg font-medium text-charcoal"><span>Total</span><span>{formatCurrency(summary.total - (coupon?.discount || 0))}</span></div>
        </div>
      </aside>
    </div>
  )
}
