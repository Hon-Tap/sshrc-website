
import { useState } from 'react'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

const SITE_NAME = 'South Sudan Humanitarian Research Centre'

const CONTACT_EMAIL = 'info@sshrc-ss.org'
const WHATSAPP_NUMBER = '237673512603'

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=61598178695279',
    color: 'hover:bg-[#1877F2]',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/147194013/',
    color: 'hover:bg-[#0A66C2]',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.5 9h3.4v11.5H3.5V9Zm5.6 0h3.2v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.5v6.3h-3.4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.7H9.1V9Z" />
      </svg>
    ),
  },
]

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
  { label: 'Location', value: 'Juba, South Sudan' },
  { label: 'Strategic Period', value: '2027–2031' },
  { label: 'Institutional Email', value: CONTACT_EMAIL },
]

function Footer() {
  const [logoSrc, setLogoSrc] = useState('/logo/sshrc-logo.png')
  const [logoFailed, setLogoFailed] = useState(false)

  function handleLogoError() {
    if (logoSrc !== '/logo/sshrc-logo.jpg') {
      setLogoSrc('/logo/sshrc-logo.jpg')
    } else {
      setLogoFailed(true)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-[#041D30] text-white">
      {/* Institutional colour identity */}
      <div className="flex h-1 w-full" aria-hidden="true">
        <div className="w-1/2 bg-[#07558B]" />
        <div className="w-1/4 bg-[#16804A]" />
        <div className="w-1/4 bg-[#E5A323]" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">

        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.75fr_0.75fr_1.05fr]">

          {/* Brand identity */}
          <div className="max-w-sm">
            <Link
              to="/"
              aria-label="SSHRC homepage"
              className="group inline-flex items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4 focus-visible:ring-offset-[#041D30]"
            >
              <div className="flex h-14 w-16 items-center justify-center rounded-xl border border-[#E5A323]/40 bg-white p-1.5 shadow-sm">
                {!logoFailed ? (
                  <img
                    src={logoSrc}
                    alt="SSHRC official logo"
                    onError={handleLogoError}
                    className="max-h-full w-auto object-contain"
                    loading="lazy"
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
              The South Sudan Humanitarian Research Centre advances
              locally grounded research and accessible evidence to
              inform humanitarian action, peacebuilding and
              sustainable development.
            </p>

            {/* Social media */}
            <div className="mt-7">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#F8D37D]">
                Connect with SSHRC
              </p>

              <div className="mt-4 flex items-center gap-3">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit SSHRC on ${social.name} (opens in a new tab)`}
                    title={`SSHRC on ${social.name}`}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all duration-200 hover:-translate-y-1 hover:border-transparent ${social.color} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]`}
                  >
                    <span className="h-5 w-5">
                      {social.icon}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-2 text-xs text-slate-300">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="block transition-colors hover:text-[#F8D37D]"
              >
                {CONTACT_EMAIL}
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-[#6EE7B7]"
              >
                WhatsApp institutional contact
                <span aria-hidden="true">↗</span>
              </a>
            </div>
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

          {/* Our work */}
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

          {/* Founding desk */}
          <div className="rounded-2xl border border-[#7DD3FC]/30 bg-[#073858]/85 p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                Founding Desk
              </p>
              <span
                className="h-2.5 w-2.5 rounded-full bg-[#E5A323]"
                aria-hidden="true"
              />
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              {STATUS_NOTES.map((row) => (
                <div key={row.label}>
                  <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#93C5FD]">
                    {row.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm font-semibold text-white">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              to="/contact#enquiry-form"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16804A] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#136E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
            >
              Send an enquiry
              <span aria-hidden="true">→</span>
            </Link>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/20 pt-6 text-xs font-medium text-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {CURRENT_YEAR} {SITE_NAME}. All rights reserved.
          </p>

          <p className="font-mono text-xs text-[#F8D37D]">
            Research · Evidence · Action
          </p>
        </div>

      </div>
    </footer>
  )
}

export default Footer
