import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-charcoal/10 bg-[#f7f5f1]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="font-serif text-2xl tracking-[0.14em] text-charcoal">REZA WATCHES</p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-charcoal/70">
            Premium timepieces shaped for everyday ritual and quiet expression.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60">Company</p>
          <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
            <li><Link to="/shop">Shop all</Link></li>
            <li><Link to="/shop?category=Chronograph">Collections</Link></li>
            <li><Link to="/admin/login">Staff access</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60">Support</p>
          <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
            <li><Link to="/contact">Contact concierge</Link></li>
            <li><Link to="/shipping-policy">Shipping policy</Link></li>
            <li><Link to="/return-policy">Return policy</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60">Privacy</p>
          <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
            <li><Link to="/privacy-policy">Privacy policy</Link></li>
            <li><Link to="/terms">Terms</Link></li>
            <li>Secure checkout</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-charcoal/10 py-4 text-center text-xs uppercase tracking-[0.18em] text-charcoal/60">
        © 2026 Reza Watches • Crafted for thoughtful living
      </div>
    </footer>
  )
}
