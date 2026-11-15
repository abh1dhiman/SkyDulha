import { useEffect, useState } from 'react'

const SETTINGS_KEY = 'watchlane-settings'
const defaultSettings = {
  announcement: 'Free express shipping on orders above INR 2,499. Complimentary 30-day returns on all timepieces.',
  shippingThresholdInr: 2499,
  shippingFeeInr: 149,
  contactEmail: 'hello@rezawatches.com',
  contactPhone: '+91 98765 43210',
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(() => {
    const cached = window.localStorage.getItem(SETTINGS_KEY)
    return cached ? JSON.parse(cached) : defaultSettings
  })

  useEffect(() => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-charcoal/10 bg-[#f9f7f3] p-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">Configuration</p>
        <h1 className="mt-2 font-serif text-4xl text-charcoal">Store settings</h1>
      </div>

      <div className="rounded-[28px] border border-charcoal/10 bg-white p-6 shadow-luxe">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm text-charcoal/70 md:col-span-2">
            <span>Announcement bar</span>
            <input value={settings.announcement} onChange={(e) => setSettings((current) => ({ ...current, announcement: e.target.value }))} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" />
          </label>

          <label className="block text-sm text-charcoal/70">
            <span>Shipping threshold (INR)</span>
            <input type="number" value={settings.shippingThresholdInr} onChange={(e) => setSettings((current) => ({ ...current, shippingThresholdInr: Number(e.target.value) }))} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" />
          </label>

          <label className="block text-sm text-charcoal/70">
            <span>Shipping fee (INR)</span>
            <input type="number" value={settings.shippingFeeInr} onChange={(e) => setSettings((current) => ({ ...current, shippingFeeInr: Number(e.target.value) }))} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" />
          </label>

          <label className="block text-sm text-charcoal/70">
            <span>Support email</span>
            <input value={settings.contactEmail} onChange={(e) => setSettings((current) => ({ ...current, contactEmail: e.target.value }))} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" />
          </label>

          <label className="block text-sm text-charcoal/70">
            <span>Support phone</span>
            <input value={settings.contactPhone} onChange={(e) => setSettings((current) => ({ ...current, contactPhone: e.target.value }))} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3" />
          </label>
        </div>
      </div>
    </div>
  )
}
