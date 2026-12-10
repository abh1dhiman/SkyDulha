
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-charcoal/10 bg-[#f7f5f1]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-8 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:gap-10 lg:px-8">

        <div className="col-span-2 lg:col-span-1">
          <p className="font-serif text-xl tracking-[0.08em] text-charcoal sm:text-2xl">
            SKY DULHA COLLECTION
          </p>
          <p className="mt-3 max-w-xs text-xs leading-5 text-charcoal/70 sm:text-sm sm:leading-6">
            Premium fashion for royal celebrations and unforgettable moments.
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-charcoal/60">
            Company
          </p>
          <ul className="mt-3 space-y-2 text-xs text-charcoal/70 sm:text-sm sm:space-y-3">
            <li><Link to="/shop">Shop all</Link></li>
            <li><Link to="/shop?category=Sherwani">Sherwanis</Link></li>
            <li><Link to="/admin/login">Staff access</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-charcoal/60">
            Support
          </p>
          <ul className="mt-3 space-y-2 text-xs text-charcoal/70 sm:text-sm sm:space-y-3">
            <li><Link to="/contact">Contact concierge</Link></li>
            <li><Link to="/shipping-policy">Shipping policy</Link></li>
            <li><Link to="/return-policy">Return policy</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-charcoal/60">
            Privacy
          </p>
          <ul className="mt-3 space-y-2 text-xs text-charcoal/70 sm:text-sm sm:space-y-3">
            <li><Link to="/privacy-policy">Privacy policy</Link></li>
            <li><Link to="/terms">Terms</Link></li>
            <li>WhatsApp ordering</li>
          </ul>
        </div>

      </div>

      <div className="border-t border-charcoal/10 px-3 py-4 text-center text-[10px] uppercase tracking-[0.12em] text-charcoal/60 sm:text-xs sm:tracking-[0.18em]">
        © 2026 SKY Dulha Collection • Made for royal celebrations
      </div>
    </footer>
  )
}
