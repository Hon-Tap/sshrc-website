import { useState } from 'react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

const INSTITUTION_LINKS = [
  { label: 'About SSHRC', to: '/about' },
  { label: 'Capacity Building', to: '/capacity-building' },
  { label: 'News & Insights', to: '/news' },
  { label: 'Contact', to: '/contact' },
]

const WORK_LINKS = [
  { label: 'Research Agenda', to: '/research' },
  { label: 'Program Interventions', to: '/program-interventions' },
  { label: 'Publications & Resources', to: '/publications' },
  { label: 'Observatory', to: '/observatory' },
]

const STATUS_NOTES = [
  { label: 'Headquarters', value: 'Juba, South Sudan (proposed)' },
  { label: 'Strategic Period', value: '2027–2031' },
  { label: 'Correspondence', value: 'Pending official confirmation' },
]

function Footer() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <footer className="relative overflow-hidden bg-[#05243A] text-white">
      {/* Harmonized brand accent rule */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
      />

      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.75fr_0.75fr_1fr]">
          {/* Brand Summary */}
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-14 items-center justify-center rounded-xl bg-white p-1.5 shadow-xs">
                {!logoFailed ? (
                  <img
                    src="/logo/sshrc-logo.jpg"
                    alt="SSHRC emblem"
                    onError={() => setLogoFailed(true)}
                    className="max-h-full w-auto object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="font-editorial text-sm font-bold text-[#073858]">
                    SSHRC
                  </span>
                )}
              </div>
              <div>
                <p className="font-editorial text-lg font-semibold leading-tight text-white">
                  SSHRC
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#75E3BE]">
                  Research · Evidence · Action
                </p>
              </div>
            </Link>

            <p className="mt-4 text-sm leading-7 text-slate-300">
              South Sudan Humanitarian Research Centre — proposed as an
              independent, non-profit, South Sudanese-led research and policy
              institution.
            </p>
          </div>

          {/* Institution */}
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F8D37D]">
              Institution
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
              {INSTITUTION_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-[#75E3BE]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Work */}
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#75E3BE]">
              Our Work
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
              {WORK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-[#F8D37D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Founding Desk */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/65">
              Founding Desk
            </p>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              {STATUS_NOTES.map((row) => (
                <div key={row.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                    {row.label}
                  </dt>
                  <dd className="mt-0.5 font-medium text-slate-100">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              to="/contact#enquiry-form"
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F8D37D] transition-colors hover:text-white"
            >
              Send an enquiry <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & Notice */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {CURRENT_YEAR} South Sudan Humanitarian Research Centre. All
            rights reserved.
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            Founding profile subject to consultation &amp; registration
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer