import { useState } from 'react'
import { useStore } from '../context/StoreContext'

const inputClass = 'mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a1f2d]/20'

export function ContactPage() {
  const { submitEnquiry } = useStore()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const submit = (event) => {
    event.preventDefault()
    submitEnquiry({ ...form, subject: 'General concierge enquiry' })
    setSent(true)
  }
  return (
    <div className="mx-auto max-w-2xl rounded-[30px] border border-charcoal/10 bg-white p-8 shadow-luxe">
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#7a1f2d]">Concierge</p>
      <h1 className="mt-3 font-serif text-4xl">How can we help?</h1>
      {sent ? <div className="mt-8 rounded-2xl bg-mist p-5 text-sm">Thank you. Your enquiry has been recorded.</div> : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Message<textarea required value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className={`${inputClass} min-h-36`} /></label>
          <button className="rounded-full bg-[#7a1f2d] px-5 py-3 text-xs uppercase tracking-[0.16em] text-white">Send enquiry</button>
        </form>
      )}
    </div>
  )
}

export function LegalPage({ title, children }) {
  return (
    <div className="mx-auto max-w-3xl rounded-[30px] border border-charcoal/10 bg-white p-8 shadow-luxe">
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#7a1f2d]">SKY Dulha Collection</p>
      <h1 className="mt-3 font-serif text-4xl text-charcoal">{title}</h1>
      <div className="mt-8 space-y-5 text-sm leading-7 text-charcoal/70">{children}</div>
    </div>
  )
}
