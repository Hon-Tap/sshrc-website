import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

import { supabase } from '../services/supabase'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/news', label: 'News' },
  { to: '/admin/publications', label: 'Publications' },
  { to: '/admin/research', label: 'Research' },
  { to: '/admin/interventions', label: 'Interventions' },
  { to: '/admin/flood-hotspots', label: 'Flood Hotspots' },
]

function AdminLayout() {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(data?.session ?? null)
      })
      .finally(() => {
        if (active) setCheckingAuth(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession ?? null)
      setCheckingAuth(false)
    })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    setSidebarOpen(false)
    navigate('/admin/login', { replace: true })
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7F9] text-[#073858]">
        <p className="font-mono text-xs uppercase tracking-[0.2em]">
          Checking session…
        </p>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05243A] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#073858] p-8 shadow-xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#75E3BE]">
            SSHRC CMS
          </p>
          <h1 className="mt-2 font-editorial text-2xl font-bold">
            Sign in required
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-200">
            Your Supabase session is missing or expired. Sign in to manage
            dispatches, publications, research, and observatory records.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/admin/login"
              className="rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-bold text-[#05243A] transition hover:bg-[#F8D37D]"
            >
              Go to login →
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Public site
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const userEmail = session.user?.email || 'Authenticated editor'

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-[#073858]">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-[#05243A] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="rounded-lg border border-white/20 px-2.5 py-1.5 font-mono text-xs"
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>
          <span className="font-editorial text-lg font-bold text-[#F8D37D]">
            SSHRC Admin
          </span>
        </div>
        <Link
          to="/"
          className="font-mono text-[11px] uppercase tracking-wider text-slate-200 hover:text-white"
        >
          Site ↗
        </Link>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between bg-[#05243A] p-5 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="border-b border-white/15 pb-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#75E3BE]">
                Content Desk
              </p>
              <Link
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className="mt-1 block font-editorial text-2xl font-bold text-white"
              >
                SSHRC <span className="text-[#F8D37D]">CMS</span>
              </Link>
            </div>

            <nav aria-label="Admin navigation" className="mt-5 space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#07558B] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="space-y-3 border-t border-white/15 pt-4">
            <div className="truncate font-mono text-[11px] text-slate-300">
              {userEmail}
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="flex-1 rounded-lg border border-white/20 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-white/10"
              >
                View site
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg bg-[#E5A323] px-3 py-2 text-xs font-bold text-[#05243A] transition hover:bg-[#F8D37D]"
              >
                Sign out
              </button>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        {/* Main workspace */}
        <div className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AdminLayout