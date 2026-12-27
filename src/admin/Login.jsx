import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { supabase } from '../services/supabase'

const LOGO_CANDIDATES = [
  '/logo/sshrc-logo.png',
  '/logo/sshrc-logo.jpg',
  '/favicon.svg',
]

function BrandLogo({ className = 'h-12 w-12' }) {
  const [candidateIdx, setCandidateIdx] = useState(0)

  if (candidateIdx >= LOGO_CANDIDATES.length) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center rounded-xl bg-[#073858] font-editorial text-xl font-bold text-[#F8D37D] ${className}`}
      >
        S
      </div>
    )
  }

  return (
    <img
      src={LOGO_CANDIDATES[candidateIdx]}
      alt="South Sudan Humanitarian Research Centre logo"
      onError={() => setCandidateIdx((i) => i + 1)}
      className={`object-contain ${className}`}
    />
  )
}

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
        <div className="flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-2.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#6EE7B7]" />
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#75E3BE]">
            Verifying session…
          </p>
        </div>
      </div>
    )
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B] focus:bg-white focus:ring-2 focus:ring-[#07558B]/15'

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05243A] px-4 py-10 text-[#073858]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#07558B]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#E5A323]/15 blur-3xl"
      />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left Institutional Panel */}
        <aside className="flex flex-col justify-between bg-gradient-to-br from-[#041D30] via-[#073858] to-[#07558B] p-8 text-white">
          <div>
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white p-2.5 shadow-sm">
              <BrandLogo className="h-11 w-11" />
              <div className="pr-2 text-[#073858]">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
                  SSHRC
                </p>
                <p className="font-editorial text-sm font-bold leading-tight">
                  Evidence Desk
                </p>
              </div>
            </div>

            <p className="mt-7 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#6EE7B7]">
              Restricted Staff Portal
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-bold leading-snug text-white">
              South Sudan Humanitarian Research Centre
            </h2>
            <p className="mt-3 text-xs leading-6 text-slate-200">
              Authorized access for publishing verified dispatches, policy
              briefs, research items, observatory datasets, and flood corridor
              coordinates.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-slate-200">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E5A323]" />
              <span>Schema-resilient CMS &amp; media storage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />
              <span>COD-AB aligned spatial &amp; observatory feeds</span>
            </div>
          </div>
        </aside>

        {/* Right Sign-In Form */}
        <section className="flex flex-col justify-between p-8 sm:p-10">
          <div>
            <div className="border-b border-slate-100 pb-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#16804A]">
                SSHRC Editorial Desk
              </p>
              <h1 className="mt-1.5 font-editorial text-3xl font-bold text-[#073858]">
                Admin Sign In
              </h1>
              <p className="mt-1.5 text-xs leading-6 text-slate-600">
                Sign in with your Supabase staff account to manage news,
                publications, research, interventions, and flood hotspots.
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
                  placeholder="sshrc.admin@sshrc-ss.org"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold text-[#073858]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#07558B] hover:text-[#16804A]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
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
                className="w-full rounded-xl bg-[#073858] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#07558B] disabled:opacity-60"
              >
                {submitting ? 'Signing in…' : 'Sign in to CMS →'}
              </button>
            </form>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <Link
              to="/"
              className="font-semibold text-[#07558B] hover:underline"
            >
              ← Back to public site
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Supabase Auth
            </span>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Login