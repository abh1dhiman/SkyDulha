import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="rounded-[30px] border border-dashed border-charcoal/15 bg-white p-10 text-center shadow-luxe">
      <p className="text-[10px] uppercase tracking-[0.24em] text-charcoal/55">404</p>
      <h1 className="mt-4 font-serif text-5xl text-charcoal">Page not found</h1>
      <p className="mt-3 text-charcoal/70">The wedding collection you’re looking for has moved or no longer exists.</p>
      <Link to="/" className="mt-6 inline-flex rounded-full bg-charcoal px-6 py-3 text-xs uppercase tracking-[0.18em] text-white">
        Back to home
      </Link>
    </div>
  )
}
