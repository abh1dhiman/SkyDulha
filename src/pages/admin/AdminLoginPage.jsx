import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useStore } from '../../context/StoreContext'
import { isDemoAdminEnabled, isSupabaseConfigured } from '../../lib/supabase'

const adminLoginSchema = z.object({
  email: z.string().email('Use a valid admin email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const { adminSession, loginAdmin } = useStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    try {
      await loginAdmin(values)
      navigate('/admin')
    } catch (error) {
      window.alert(error.message || 'Authentication failed.')
    }
  }

  if (adminSession) {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="mx-auto max-w-lg rounded-[30px] border border-charcoal/10 bg-white p-6 shadow-luxe sm:p-8">
      <p className="text-[10px] uppercase tracking-[0.24em] text-charcoal/55">Protected access</p>
      <h1 className="mt-3 font-serif text-4xl text-charcoal">Admin login</h1>
      <p className="mt-3 text-sm text-charcoal/60">Store management is available only to authorized Supabase accounts.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <label className="block text-sm text-charcoal/70">
          <span>Email</span>
          <input {...register('email')} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
          {errors.email ? <span className="mt-1 block text-xs text-red-700">{errors.email.message}</span> : null}
        </label>

        <label className="block text-sm text-charcoal/70">
          <span>Password</span>
          <input type="password" {...register('password')} className="mt-2 w-full rounded-2xl border border-charcoal/10 bg-mist px-4 py-3 focus:outline-none" />
          {errors.password ? <span className="mt-1 block text-xs text-red-700">{errors.password.message}</span> : null}
        </label>

        <button type="submit" disabled={isSubmitting || (!isSupabaseConfigured && !isDemoAdminEnabled)} className="inline-flex w-full items-center justify-center rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-[0.18em] text-white disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      {!isSupabaseConfigured && !isDemoAdminEnabled ? <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Supabase is not configured. Add the public URL and anon key before staff can sign in.</div> : null}
      {isDemoAdminEnabled ? <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Development demo access is enabled. It is not available in production builds and does not grant database access.</div> : null}
    </div>
  )
}
