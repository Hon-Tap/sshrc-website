import { useState } from 'react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

const INSTITUTION_LINKS = [
  { label: 'About SSHRC', to: '/about' },
  { label: 'Our Team', to: '/team' },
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
  const [logoSrc, setLogoSrc] = useState('/logo/sshrc-logo.png')
  const [logoFailed, setLogoFailed] = useState(false)

  const handleLogoError = () => {
    if (logoSrc !== '/logo/sshrc-logo.jpg') {
      setLogoSrc('/logo/sshrc-logo.jpg')
    } else {
      setLogoFailed(true)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-[#041D30] text-white">
      {/* Logo-aligned 3-tone accent rule */}
      <div className="flex h-1 w-full" aria-hidden="true">
        <div className="w-1/2 bg-[#07558B]" />
        <div className="w-1/4 bg-[#16804A]" />
        <div className="w-1/4 bg-[#E5A323]" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.75fr_0.75fr_1.05fr]">
          {/* Brand Summary */}
          <div className="max-w-sm">
            <Link
              to="/"
              className="group inline-flex items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4 focus-visible:ring-offset-[#041D30]"
            >
              <div className="flex h-14 w-16 items-center justify-center rounded-xl border border-[#E5A323]/40 bg-white p-1.5 shadow-sm">
                {!logoFailed ? (
                  <img
                    src={logoSrc}
                    alt="SSHRC emblem"
                    onError={handleLogoError}
                    className="max-h-full w-auto object-contain"
                  />
                ) : (
                  <span className="font-editorial text-sm font-bold text-[#073858]">
                    SSHRC
                  </span>
                )}
              </div>
              <div>
                <p className="font-editorial text-xl font-bold leading-tight text-white">
                  SSHRC
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F8D37D]">
                  Research · Evidence · Action
                </p>
              </div>
            </Link>

            <p className="mt-4 text-sm leading-7 text-slate-200">
              South Sudan Humanitarian Research Centre — proposed as an
              independent, non-profit, South Sudanese-led research and policy
              institution.
            </p>
          </div>

          {/* Institution */}
          <div>
            <p className="border-b border-[#E5A323]/50 pb-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#F8D37D]">
              Institution
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white">
              {INSTITUTION_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block rounded transition-colors hover:text-[#F8D37D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Work */}
          <div>
            <p className="border-b border-[#16804A] pb-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#6EE7B7]">
              Our Work
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white">
              {WORK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block rounded transition-colors hover:text-[#6EE7B7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Founding Desk */}
          <div className="rounded-2xl border border-[#7DD3FC]/30 bg-[#073858]/85 p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                Founding Desk
              </p>
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5A323]" />
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              {STATUS_NOTES.map((row) => (
                <div key={row.label}>
                  <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#93C5FD]">
                    {row.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-white">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              to="/contact#enquiry-form"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16804A] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#136E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
            >
              Send an enquiry <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & Notice */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/20 pt-6 text-xs font-medium text-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {CURRENT_YEAR} South Sudan Humanitarian Research Centre. All
            rights reserved.
          </p>
          <p className="font-mono text-xs text-[#F8D37D]">
            Founding profile subject to consultation &amp; registration
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer