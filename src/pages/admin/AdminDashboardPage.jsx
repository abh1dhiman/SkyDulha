import { Link } from 'react-router-dom'
import { ArrowUpRight, CircleAlert, MessageSquareText, PackageCheck, ShoppingCart, TicketPercent, WalletCards } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatCurrency, formatDate } from '../../lib/formatters'

function StatCard({ icon: Icon, label, value, note }) {
  return <div className="rounded-[24px] border border-charcoal/10 bg-white p-5 shadow-luxe"><div className="flex items-center justify-between"><p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">{label}</p><div className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-charcoal"><Icon className="h-4 w-4" /></div></div><p className="mt-6 font-serif text-4xl text-charcoal">{value}</p><p className="mt-2 text-xs text-charcoal/55">{note}</p></div>
}

export default function AdminDashboardPage() {
  const { orders, catalog, enquiries, coupons, logoutAdmin } = useStore()
  const grossSales = orders.reduce((sum, order) => sum + order.total, 0)
  const pendingOrders = orders.filter((order) => ['pending', 'placed', 'confirmed'].includes(order.fulfilmentStatus)).length
  const lowStock = catalog.filter((product) => product.stock <= 3).length
  const openEnquiries = enquiries.filter((enquiry) => ['new', 'open', 'awaiting response'].includes(enquiry.status)).length
  const activeCoupons = coupons.filter((coupon) => coupon.active).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Store operations</p><h1 className="mt-2 font-serif text-4xl text-charcoal">Good to see you</h1><p className="mt-2 text-sm text-charcoal/65">This overview reflects orders, inventory, coupons, and messages currently stored in the app.</p></div>
        <div className="flex flex-wrap gap-3"><Link to="/admin/products" className="rounded-full bg-charcoal px-4 py-2 text-xs uppercase tracking-[0.18em] text-white">Add product</Link><Link to="/admin/enquiries" className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] text-charcoal">Inbox {openEnquiries ? `(${openEnquiries})` : ''}</Link><button type="button" onClick={logoutAdmin} className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] text-charcoal">Logout</button></div>
      </div>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross sales" value={formatCurrency(grossSales)} note="Completed local orders, before profit calculations" icon={WalletCards} />
        <StatCard label="Orders awaiting action" value={pendingOrders} note="Placed or pending fulfilment" icon={ShoppingCart} />
        <StatCard label="Open enquiries" value={openEnquiries} note="New, open, or awaiting a reply" icon={MessageSquareText} />
        <StatCard label="Low stock" value={lowStock} note="Products with three or fewer units" icon={CircleAlert} />
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <section className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Inbox</p><h2 className="mt-2 font-serif text-3xl text-charcoal">Recent customer messages</h2></div><Link to="/admin/enquiries" className="text-xs uppercase tracking-[0.16em] text-charcoal/65">View all</Link></div><div className="mt-6 space-y-3">{enquiries.length ? enquiries.slice(0, 4).map((enquiry) => <article key={enquiry.id} className="rounded-2xl border border-charcoal/10 bg-mist p-4"><div className="flex items-start justify-between gap-4"><div><p className="font-medium text-charcoal">{enquiry.name}</p><p className="mt-1 text-sm text-charcoal/60">{enquiry.subject || enquiry.productTitle || 'General enquiry'} · {formatDate(enquiry.createdAt)}</p><p className="mt-2 line-clamp-2 text-sm text-charcoal/70">{enquiry.message}</p></div><span className="rounded-full bg-white px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-charcoal/60">{enquiry.status}</span></div></article>) : <div className="rounded-2xl border border-dashed border-charcoal/15 p-8 text-center text-sm text-charcoal/60">No customer messages yet. Contact and product enquiry submissions will appear here.</div>}</div></section>
        <section className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[0.18em] text-charcoal/55">Actions</p><h2 className="mt-2 font-serif text-3xl text-charcoal">Manage your store</h2></div><ArrowUpRight className="h-5 w-5 text-charcoal/50" /></div><div className="mt-6 space-y-3">{[{ to: '/admin/products', label: 'Products & stock', icon: PackageCheck }, { to: '/admin/coupons', label: `Coupons (${activeCoupons} active)`, icon: TicketPercent }, { to: '/admin/orders', label: 'Orders & fulfilment', icon: ShoppingCart }, { to: '/admin/enquiries', label: 'Customer inbox', icon: MessageSquareText }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-mist p-4 transition hover:border-charcoal/30"><span className="flex items-center gap-3 text-sm text-charcoal"><Icon className="h-4 w-4" />{label}</span><span>→</span></Link>)}</div></section>
      </div>
      <section className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl text-charcoal">Inventory watch</h2><Link to="/admin/products" className="text-xs uppercase tracking-[0.16em] text-charcoal/65">Manage products</Link></div><div className="mt-6 grid gap-3 md:grid-cols-2">{catalog.filter((product) => product.stock <= 8).slice(0, 6).map((product) => <div key={product.id} className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-mist p-4"><div><p className="font-medium text-charcoal">{product.title}</p><p className="text-sm text-charcoal/60">{product.sku} · {product.category}</p></div><span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.16em] ${product.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{product.stock === 0 ? 'Out of stock' : `${product.stock} left`}</span></div>)}{catalog.every((product) => product.stock > 8) ? <p className="text-sm text-charcoal/60">No low-stock products right now.</p> : null}</div></section>
    </div>
  )
}
