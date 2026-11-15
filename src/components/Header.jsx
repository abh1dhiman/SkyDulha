import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop?category=Classic', label: 'Classic' },
  { to: '/shop?category=Luxury', label: 'Luxury' },
  { to: '/shop?category=Sports%20%26%20Rugged', label: 'Sports' },
]

export default function Header() {
  const navigate = useNavigate()
  const { cartItems } = useStore()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  const onSearch = (event) => {
    event.preventDefault()
    const q = search.trim()
    if (q) {
      navigate(`/shop?search=${encodeURIComponent(q)}`)
    } else {
      navigate('/shop')
    }
    setMenuOpen(false)
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-[#f5f2eb]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2 text-left sm:gap-3" onClick={closeMenu}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/10 bg-white text-base font-semibold text-charcoal shadow-sm sm:h-10 sm:w-10 sm:text-lg">
            L
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base tracking-[0.16em] text-charcoal sm:text-lg">REZA</p>
            <p className="text-[8px] uppercase tracking-[0.24em] text-charcoal/60 sm:text-[9px]">Watches</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `text-sm uppercase tracking-[0.16em] transition ${
                  isActive ? 'text-charcoal' : 'text-charcoal/65 hover:text-charcoal'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={onSearch} className="hidden flex-1 items-center rounded-full border border-charcoal/10 bg-white px-4 py-2 shadow-sm md:flex">
          <Search className="h-4 w-4 text-charcoal/50" />
          <input
            aria-label="Search watches"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search timepieces"
            className="w-full border-0 bg-transparent px-3 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link to="/cart" className="relative inline-flex items-center gap-2 rounded-full border border-charcoal/10 bg-white px-2 py-2 text-sm shadow-sm sm:px-3" onClick={closeMenu}>
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1 text-[10px] font-medium text-white">
              {cartItems.reduce((count, item) => count + item.quantity, 0)}
            </span>
          </Link>
          <Link to="/account" className="hidden items-center gap-2 rounded-full border border-charcoal/10 bg-charcoal px-3 py-2 text-sm text-white shadow-sm sm:inline-flex" onClick={closeMenu}>
            <UserRound className="h-4 w-4" />
            <span>Account</span>
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((current) => !current)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/10 bg-white text-charcoal shadow-sm md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-charcoal/10 bg-[#f5f2eb] md:hidden">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <form onSubmit={onSearch} className="mb-3 flex items-center rounded-full border border-charcoal/10 bg-white px-4 py-2 shadow-sm">
              <Search className="h-4 w-4 text-charcoal/50" />
              <input
                aria-label="Search watches"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search timepieces"
                className="w-full border-0 bg-transparent px-3 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none"
              />
            </form>
            <nav className="flex flex-col gap-2">
              {navItems.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `rounded-2xl px-3 py-2.5 text-xs uppercase tracking-[0.16em] transition ${
                      isActive ? 'bg-charcoal text-white' : 'bg-white text-charcoal/75'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <Link to="/account" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-4 py-3 text-sm text-white" onClick={closeMenu}>
              <UserRound className="h-4 w-4" />
              Account
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
