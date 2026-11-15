import { useStore } from '../../context/StoreContext'
import { formatCurrency, formatDate } from '../../lib/formatters'

export default function AdminOrdersPage() {
  const { orders } = useStore()

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Orders</p>
        <h1 className="mt-2 font-serif text-4xl text-charcoal">Fulfilment overview</h1>
      </div>

      <div className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe">
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-charcoal/15 bg-mist p-8 text-center text-charcoal/60">
              No orders yet. Customer checkout activity will appear here.
            </div>
          ) : (
            orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-charcoal/10 bg-mist p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">{order.orderReference}</p>
                    <p className="mt-2 font-medium text-charcoal">{order.customer.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-charcoal/60">{order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online payment'}</p>
                    <p className="mt-1 font-medium text-charcoal">{formatCurrency(order.total)}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Date</p>
                    <p className="mt-2 text-sm text-charcoal/70">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Status</p>
                    <p className="mt-2 text-sm text-charcoal/70">{order.fulfilmentStatus}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Payment</p>
                    <p className="mt-2 text-sm text-charcoal/70">{order.paymentStatus}</p>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
