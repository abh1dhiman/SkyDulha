import { Link } from 'react-router-dom'
import { ShieldCheck, ShoppingBag } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/formatters'

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, summary } = useStore()

  if (!cartItems.length) {
    return (
      <div className="rounded-[30px] border border-dashed border-charcoal/15 bg-white p-10 text-center">
        <ShoppingBag className="mx-auto h-8 w-8 text-charcoal/40" />
        <h1 className="mt-5 font-serif text-4xl text-charcoal">Your bag is empty</h1>
        <p className="mt-3 text-charcoal/60">Complete your wedding look with carefully selected pieces.</p>
        <Link to="/shop" className="mt-6 inline-flex rounded-full bg-charcoal px-6 py-3 text-xs uppercase tracking-[0.18em] text-white">
          Browse collection
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        {cartItems.map((item) => (
          <div key={item.id} className="flex gap-4 rounded-[28px] border border-charcoal/10 bg-white p-4 shadow-luxe sm:p-5">
            <img src={item.images?.[0]} alt={item.title} className="h-28 w-28 rounded-[18px] object-cover" />
            <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">{item.category}</p>
                <h2 className="mt-2 font-serif text-2xl text-charcoal">{item.title}</h2>
                <p className="mt-2 text-sm text-charcoal/60">{formatCurrency(item.priceCents)} each</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-full border border-charcoal/10 px-2 py-1">
                  <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 text-sm">−</button>
                  <span className="min-w-6 text-center text-sm">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 text-sm">+</button>
                </div>
                <button type="button" onClick={() => removeFromCart(item.id)} className="text-sm uppercase tracking-[0.16em] text-charcoal/60">
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      <aside className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe">
        <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">Summary</p>
        <h2 className="mt-3 font-serif text-3xl text-charcoal">Order total</h2>

        <div className="mt-6 space-y-3 text-sm text-charcoal/70">
          <div className="flex items-center justify-between"><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
          <div className="flex items-center justify-between"><span>Shipping</span><span>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</span></div>
          <div className="flex items-center justify-between border-t border-charcoal/10 pt-3 text-lg font-medium text-charcoal"><span>Total</span><span>{formatCurrency(summary.total)}</span></div>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-charcoal/10 bg-mist p-3 text-sm text-charcoal/70">
          <ShieldCheck className="h-5 w-5 text-charcoal/70" />
          Secure payment and delivery tracking included.
        </div>

        <Link to="/checkout" className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-[0.18em] text-white">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  )
}
