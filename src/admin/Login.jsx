import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { supabase } from '../services/supabase'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [checkingSession, setCheckingSession] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        if (data?.session) {
          navigate('/admin', { replace: true })
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (authError) {
      setError(authError.message || 'Invalid credentials.')
      setSubmitting(false)
      return
    }

    navigate('/admin', { replace: true })
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05243A] text-white">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#75E3BE]">
          Checking session…
        </p>
      </div>
    )
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]'

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#05243A] px-4 py-12 text-[#073858]">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="border-b border-slate-100 pb-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#16804A]">
            SSHRC Editorial Desk
          </p>
          <h1 className="mt-1.5 font-editorial text-3xl font-bold text-[#073858]">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            Use your Supabase staff account to manage news, publications,
            research, interventions, and flood hotspots.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[#073858]"
            >
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@sshrc.org"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[#073858]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#073858] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in to CMS →'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link to="/" className="font-semibold text-[#07558B] hover:underline">
            ← Back to public site
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-wider">
            Supabase Auth
          </span>
        </div>
      </div>
    </main>
  )
}

export default Login