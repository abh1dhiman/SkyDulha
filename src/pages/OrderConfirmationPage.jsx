import { CheckCircle2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { formatCurrency, formatDate } from '../lib/formatters'

export default function OrderConfirmationPage() {
  const location = useLocation()
  const order = location.state?.order

  if (!order) {
    return (
      <div className="rounded-[30px] border border-dashed border-charcoal/15 bg-white p-10 text-center text-charcoal/70">
        We could not locate a recent order. Please return to the shop to continue.
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl rounded-[30px] border border-charcoal/10 bg-white p-6 shadow-luxe sm:p-8">
      <div className="flex items-center gap-3 text-charcoal">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Order placed</p>
          <h1 className="mt-2 font-serif text-4xl">Thank you</h1>
        </div>
      </div>

      <div className="mt-8 grid gap-4 rounded-2xl border border-charcoal/10 bg-mist p-5 sm:grid-cols-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/60">Reference</p>
          <p className="mt-2 font-medium text-charcoal">{order.orderReference}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/60">Date</p>
          <p className="mt-2 font-medium text-charcoal">{formatDate(order.createdAt)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/60">Total</p>
          <p className="mt-2 font-medium text-charcoal">{formatCurrency(order.total)}</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-charcoal/10 bg-white p-5">
        <p className="text-sm leading-6 text-charcoal/70">
          Your order has been recorded in a secure checkout flow. For online payments, confirmation is only finalized after server-side verification from the payment gateway. For COD orders, the store will contact you to confirm delivery timing.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/shop" className="rounded-full bg-charcoal px-6 py-3 text-xs uppercase tracking-[0.18em] text-white">
          Continue shopping
        </Link>
        <Link to="/" className="rounded-full border border-charcoal/10 bg-white px-6 py-3 text-xs uppercase tracking-[0.18em] text-charcoal">
          Return home
        </Link>
      </div>
    </div>
  )
}
