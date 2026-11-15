import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../lib/formatters'
import { useStore } from '../context/StoreContext'

export default function CartDrawer({ onClose }) {
  const { cartItems, removeFromCart, updateQuantity, summary } = useStore()

  return (
    <aside className="w-full max-w-md rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Cart</p>
          <h2 className="mt-2 font-serif text-3xl text-charcoal">Bag</h2>
        </div>
        <button type="button" onClick={onClose} className="text-sm uppercase tracking-[0.16em] text-charcoal/60">
          Close
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {cartItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-charcoal/15 bg-mist p-8 text-center">
            <ShoppingBag className="mx-auto h-7 w-7 text-charcoal/40" />
            <p className="mt-4 text-sm text-charcoal/60">Your cart is empty.</p>
          </div>
        ) : (
          cartItems.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-2xl border border-charcoal/10 p-3">
              <img src={item.images?.[0]} alt={item.title} className="h-20 w-20 rounded-xl object-cover" />
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-charcoal">{item.title}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.12em] text-charcoal/50">{item.category}</p>
                  </div>
                  <button type="button" onClick={() => removeFromCart(item.id)} className="text-charcoal/50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-charcoal/10 px-2 py-1">
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-medium text-charcoal">
                    {formatCurrency(item.priceCents * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 border-t border-charcoal/10 pt-4">
        <div className="flex items-center justify-between text-sm text-charcoal/70">
          <span>Subtotal</span>
          <span>{formatCurrency(summary.subtotal)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-sm text-charcoal/70">
          <span>Shipping</span>
          <span>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</span>
        </div>
        <div className="mt-4 flex items-center justify-between text-lg font-medium text-charcoal">
          <span>Total</span>
          <span>{formatCurrency(summary.total)}</span>
        </div>
      </div>

      <Link
        to="/checkout"
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-charcoal px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-white"
      >
        Secure checkout
      </Link>
    </aside>
  )
}
