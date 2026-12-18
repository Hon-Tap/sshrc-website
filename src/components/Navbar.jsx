import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

// ======================================================
// SSHRC CONTACT CONFIGURATION
// ======================================================

const CONTACT = {
  email: import.meta.env.VITE_PUBLIC_EMAIL || '',
  phone: import.meta.env.VITE_PUBLIC_PHONE || '',
  location: 'South Sudan',

  socials: [
    // Add verified institutional accounts here.
    // { label: 'LinkedIn', href: 'https://linkedin.com/company/...' },
    // { label: 'Facebook', href: 'https://facebook.com/...' },
    // { label: 'X', href: 'https://x.com/...' },
  ],
}

// ======================================================
// NAVIGATION CONFIGURATION
// ======================================================

const NAV_ITEMS = [
  {
    label: 'Home',
    to: '/',
  },
  {
    label: 'About SSHRC',
    to: '/about',
  },
  {
    label: 'Our Work',
    to: '/research',
    description:
      'Explore SSHRC’s research, thematic interventions and institutional evidence platforms.',
    children: [
      {
        label: 'Research',
        to: '/research',
        subtitle: 'Research priorities, programmes and evidence',
      },
      {
        label: 'Program Interventions',
        to: '/program-interventions',
        subtitle: 'Four interconnected thematic areas',
      },
      {
        label: 'Observatory',
        to: '/observatory',
        subtitle: 'Humanitarian research and evidence',
      },
    ],
  },
  {
    label: 'Publications & Resources',
    to: '/publications',
  },
  {
    label: 'Capacity Building',
    to: '/capacity-building',
  },
  {
    label: 'News & Insights',
    to: '/news',
  },
]

// ======================================================
// ICON COMPONENT
// ======================================================

function Icon({ name, className = 'h-4 w-4' }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }

  const paths = {
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.09 3.18 2 2 0 0 1 4.08 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.06 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7a2 2 0 0 1 1.76 2.04Z" />
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    menu: (
      <>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </>
    ),
    close: (
      <>
        <path d="m18 6-12 12" />
        <path d="m6 6 12 12" />
      </>
    ),
    linkedin: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
    facebook: (
      <path d="M15 21v-8h3l.5-4H15V7c0-1.2.4-2 2-2h2V1.4C18.2 1.2 17.1 1 16 1c-3.3 0-5 2-5 5.5V9H8v4h3v8h4Z" />
    ),
    x: (
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.2L5.7 22H2.5l7.3-8.4L1.8 2h6.5l4.4 6.6L18.9 2Zm-1.1 18h1.7L7.2 3.9H5.4L17.8 20Z" />
    ),
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...common}
    >
      {paths[name]}
    </svg>
  )
}

// ======================================================
// BRAND ACCENT
// ======================================================

function BrandAccent() {
  return (
    <div className="flex h-[3px] w-full" aria-hidden="true">
      <div className="w-1/2 bg-[#07558B]" />
      <div className="w-1/4 bg-[#16804A]" />
      <div className="w-1/4 bg-[#E5A323]" />
    </div>
  )
}

// ======================================================
// UTILITY BAR
// ======================================================

function UtilityBar({ visible }) {
  const hasSocials = CONTACT.socials.length > 0

  return (
    <div
      className={`grid bg-[#073D63] text-white transition-[grid-template-rows,opacity] duration-300 ease-out ${
        visible ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="overflow-hidden">
        <div className="mx-auto flex min-h-9 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-10">
          <div className="flex items-center gap-5 text-[11px] font-medium tracking-wide sm:text-xs">
            {CONTACT.email && (
              <a
                href={`mailto:${CONTACT.email}`}
                tabIndex={visible ? 0 : -1}
                className="hidden items-center gap-2 transition-colors hover:text-[#75E3BE] sm:inline-flex"
              >
                <Icon name="mail" className="h-3.5 w-3.5 text-[#75E3BE]" />
                {CONTACT.email}
              </a>
            )}

            {CONTACT.phone && (
              <a
                href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}
                tabIndex={visible ? 0 : -1}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#75E3BE]"
              >
                <Icon name="phone" className="h-3.5 w-3.5 text-[#75E3BE]" />
                {CONTACT.phone}
              </a>
            )}

            <span className="inline-flex items-center gap-1.5 text-white/85">
              <Icon name="location" className="h-3.5 w-3.5 text-[#75E3BE]" />
              {CONTACT.location}
            </span>
          </div>

          {hasSocials ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.15em] text-white/60 md:block">
                Follow SSHRC
              </span>

              {CONTACT.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`SSHRC on ${social.label}`}
                  title={social.label}
                  tabIndex={visible ? 0 : -1}
                  className="text-white/80 transition-colors hover:text-[#75E3BE]"
                >
                  <Icon
                    name={social.label.toLowerCase()}
                    className="h-3.5 w-3.5"
                  />
                </a>
              ))}
            </div>
          ) : (
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 sm:block">
              Research. Evidence. Action.
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ======================================================
// CHEVRON
// ======================================================

function ChevronDown({ open }) {
  return (
    <Icon
      name="chevron"
      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
        open ? 'rotate-180 text-[#16804A]' : 'text-slate-400'
      }`}
    />
  )
}

// ======================================================
// NAVIGATION HELPERS
// ======================================================

function isRouteActive(pathname, item) {
  if (pathname === item.to) return true
  if (item.to !== '/' && pathname.startsWith(`${item.to}/`)) return true

  return Boolean(
    item.children?.some((child) => {
      const childPath = child.to.split('#')[0]
      return (
        pathname === childPath ||
        (childPath !== '/' && pathname.startsWith(`${childPath}/`))
      )
    }),
  )
}

// ======================================================
// MAIN NAVBAR
// ======================================================

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [mobileAccordion, setMobileAccordion] = useState(null)

  const navRef = useRef(null)
  const closeTimerRef = useRef(null)
  const location = useLocation()

  // ----------------------------------------------------
  // Clear pending dropdown close timer
  // ----------------------------------------------------

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  // ----------------------------------------------------
  // Close all navigation menus
  // ----------------------------------------------------

  const closeAll = useCallback(() => {
    clearCloseTimer()
    setMobileMenuOpen(false)
    setOpenDropdown(null)
    setMobileAccordion(null)
  }, [clearCloseTimer])

  // ----------------------------------------------------
  // Close menus on route change
  // ----------------------------------------------------

  useEffect(() => {
    closeAll()
  }, [location.pathname, closeAll])

  // ----------------------------------------------------
  // Smooth scroll detection with hysteresis
  // ----------------------------------------------------

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY
      setIsScrolled((prev) => (prev ? y > 16 : y > 48))
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // ----------------------------------------------------
  // Keyboard, outside-click & timer cleanup
  // ----------------------------------------------------

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeAll()
    }

    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        clearCloseTimer()
        setOpenDropdown(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handleOutsideClick)

    return () => {
      clearCloseTimer()
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [closeAll, clearCloseTimer])

  const activeItem = (item) => isRouteActive(location.pathname, item)

  // ----------------------------------------------------
  // Dropdown hover / click controls
  // ----------------------------------------------------

  const handleDropdownEnter = (label) => {
    clearCloseTimer()
    setOpenDropdown(label)
  }

  const handleDropdownLeave = () => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null)
    }, 120)
  }

  const toggleDropdown = (label) => {
    clearCloseTimer()
    setOpenDropdown((prev) => (prev === label ? null : label))
  }

  const toggleMobileAccordion = (label) => {
    setMobileAccordion((prev) => (prev === label ? null : label))
  }

  // ----------------------------------------------------
  // Reusable navigation styles
  // ----------------------------------------------------

  const getNavLinkClass = (active) => `
    group relative inline-flex shrink-0 items-center gap-1.5
    whitespace-nowrap rounded-lg px-2.5 py-2
    text-[13px] xl:text-[13.5px]
    font-semibold tracking-[-0.015em]
    transition-colors duration-200
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[#E5A323]
    ${
      active
        ? 'text-[#16804A]'
        : 'text-[#18364D] hover:bg-[#F3F7FA] hover:text-[#07558B]'
    }
  `

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md'
          : 'bg-white'
      }`}
    >
      {/* ================================================
          UTILITY BAR
      ================================================ */}

      <UtilityBar visible={!isScrolled} />

      {/* ================================================
          MAIN NAVIGATION
      ================================================ */}

      <div
        className={`relative border-b border-slate-200/80 transition-shadow duration-300 ${
          isScrolled
            ? 'shadow-[0_10px_30px_-14px_rgba(6,63,107,0.22)]'
            : 'shadow-[0_3px_16px_-10px_rgba(6,63,107,0.10)]'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
          <nav
            aria-label="Main navigation"
            className={`flex items-center justify-between gap-4 transition-[height] duration-300 ease-out ${
              isScrolled
                ? 'h-[58px] lg:h-[62px]'
                : 'h-[72px] lg:h-[78px]'
            }`}
          >
            {/* LOGO */}

            <Link
              to="/"
              onClick={closeAll}
              aria-label="South Sudan Humanitarian Research Centre homepage"
              className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
            >
              <img
                src="/logo/sshrc-logo.jpg"
                alt="South Sudan Humanitarian Research Centre"
                className={`w-auto origin-left object-contain mix-blend-multiply transition-all duration-300 ease-out ${
                  isScrolled
                    ? 'h-[38px] sm:h-[42px] lg:h-[44px]'
                    : 'h-[48px] sm:h-[52px] lg:h-[58px]'
                }`}
              />
            </Link>

            {/* DESKTOP NAVIGATION */}

            <div className="hidden items-center justify-end gap-0.5 xl:flex">
              {NAV_ITEMS.map((item) => {
                const hasChildren = Boolean(item.children?.length)
                const active = activeItem(item)
                const isOpen = openDropdown === item.label

                const dropdownId = `dropdown-${item.label
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')}`

                if (!hasChildren) {
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={closeAll}
                      className={({ isActive }) => getNavLinkClass(isActive)}
                    >
                      {item.label}

                      <span
                        className={`absolute bottom-0.5 left-2.5 right-2.5 h-[2px] origin-center rounded-full bg-[#16804A] transition-transform duration-200 ${
                          active
                            ? 'scale-x-100'
                            : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </NavLink>
                  )
                }

                return (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={() => handleDropdownEnter(item.label)}
                    onMouseLeave={handleDropdownLeave}
                  >
                    <div className="group relative flex items-center rounded-lg transition-colors duration-200 hover:bg-[#F3F7FA]">
                      <NavLink
                        to={item.to}
                        onClick={closeAll}
                        className={() =>
                          `inline-flex shrink-0 items-center whitespace-nowrap rounded-l-lg py-2 pl-2.5 pr-1 text-[13px] xl:text-[13.5px] font-semibold tracking-[-0.015em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] ${
                            active
                              ? 'text-[#16804A]'
                              : 'text-[#18364D] group-hover:text-[#07558B]'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>

                      <button
                        type="button"
                        onClick={() => toggleDropdown(item.label)}
                        aria-label={`Toggle ${item.label} submenu`}
                        aria-expanded={isOpen}
                        aria-controls={dropdownId}
                        className="flex h-8 w-6 items-center justify-center rounded-r-lg pr-1.5 text-slate-400 transition-colors hover:text-[#07558B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                      >
                        <ChevronDown open={isOpen} />
                      </button>

                      <span
                        className={`pointer-events-none absolute bottom-0.5 left-2.5 right-2.5 h-[2px] origin-center rounded-full bg-[#16804A] transition-transform duration-200 ${
                          active
                            ? 'scale-x-100'
                            : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </div>

                    {/* Dropdown panel */}

                    <div
                      id={dropdownId}
                      aria-hidden={!isOpen}
                      inert={!isOpen}
                      className={`absolute left-0 top-full w-[340px] pt-2.5 transition-all duration-200 ${
                        isOpen
                          ? 'visible translate-y-0 opacity-100'
                          : 'invisible pointer-events-none translate-y-1.5 opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_20px_50px_-15px_rgba(6,63,107,0.22)]">
                        <div className="border-b border-slate-100 bg-gradient-to-br from-[#F1F7FA] to-white px-5 py-4">
                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
                            Explore SSHRC
                          </span>

                          <h3 className="mt-1 font-editorial text-[18px] font-semibold text-[#07558B]">
                            {item.label}
                          </h3>

                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <div className="space-y-1 p-2.5">
                          {item.children.map((child) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              onClick={closeAll}
                              tabIndex={isOpen ? 0 : -1}
                              className="group/item flex items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-[#F3F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                            >
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#16804A]/40 transition-colors group-hover/item:bg-[#16804A]" />

                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-[#17364D] transition-colors group-hover/item:text-[#07558B]">
                                  {child.label}
                                </p>

                                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                                  {child.subtitle}
                                </p>
                              </div>

                              <Icon
                                name="arrow"
                                className="mt-1 h-3.5 w-3.5 shrink-0 -translate-x-1 text-[#16804A] opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100"
                              />
                            </Link>
                          ))}
                        </div>

                        <div className="border-t border-slate-100 bg-slate-50/80 px-5 py-3">
                          <Link
                            to={item.to}
                            onClick={closeAll}
                            tabIndex={isOpen ? 0 : -1}
                            className="inline-flex items-center gap-2 text-xs font-bold text-[#07558B] transition-colors hover:text-[#16804A]"
                          >
                            Explore all {item.label}
                            <Icon name="arrow" className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* CONTACT CTA */}

              <NavLink
                to="/contact"
                onClick={closeAll}
                className={({ isActive }) =>
                  `group ml-3 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 ${
                    isScrolled ? 'h-[36px]' : 'h-[40px]'
                  } ${
                    isActive
                      ? 'bg-[#16804A]'
                      : 'bg-gradient-to-r from-[#07558B] to-[#063F6B] hover:from-[#063F6B] hover:to-[#042E50]'
                  }`
                }
              >
                Contact Us
                <Icon
                  name="arrow"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </NavLink>
            </div>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev)
                setMobileAccordion(null)
                setOpenDropdown(null)
              }}
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="sshrc-mobile-navigation"
              className={`flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#07558B] transition-all duration-300 hover:border-[#07558B]/40 hover:bg-[#F3F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] xl:hidden ${
                isScrolled ? 'h-9 w-9' : 'h-10 w-10'
              }`}
            >
              <Icon
                name={mobileMenuOpen ? 'close' : 'menu'}
                className="h-5 w-5"
              />
            </button>
          </nav>
        </div>
      </div>

      {/* ================================================
          MOBILE NAVIGATION
      ================================================ */}

      <div
        id="sshrc-mobile-navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={`absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white shadow-[0_20px_35px_-15px_rgba(6,63,107,0.20)] transition-all duration-300 xl:hidden ${
          mobileMenuOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <div className="max-h-[calc(100dvh-70px)] overflow-y-auto px-5 pb-6 pt-3">
          <div className="divide-y divide-slate-100">
            {NAV_ITEMS.map((item) => {
              const hasChildren = Boolean(item.children?.length)
              const active = activeItem(item)
              const isExpanded = mobileAccordion === item.label

              if (!hasChildren) {
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-4 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'text-[#16804A]'
                          : 'text-[#17364D] hover:text-[#07558B]'
                      }`
                    }
                  >
                    {item.label}
                    <Icon name="arrow" className="h-4 w-4 text-slate-400" />
                  </NavLink>
                )
              }

              return (
                <div key={item.to}>
                  <div className="flex items-center justify-between gap-2">
                    <NavLink
                      to={item.to}
                      onClick={closeAll}
                      className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                        active
                          ? 'text-[#16804A]'
                          : 'text-[#17364D] hover:text-[#07558B]'
                      }`}
                    >
                      {item.label}
                    </NavLink>

                    <button
                      type="button"
                      onClick={() => toggleMobileAccordion(item.label)}
                      aria-label={`Expand ${item.label} submenu`}
                      aria-expanded={isExpanded}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#F3F7FA] hover:text-[#07558B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                    >
                      <ChevronDown open={isExpanded} />
                    </button>
                  </div>

                  <div
                    aria-hidden={!isExpanded}
                    inert={!isExpanded}
                    className={`grid transition-all duration-200 ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="mb-3 space-y-1 rounded-xl bg-[#F3F7FA] p-2.5">
                        {item.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            onClick={closeAll}
                            tabIndex={isExpanded ? 0 : -1}
                            className="block rounded-lg px-3 py-3 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                          >
                            <p className="text-[13px] font-semibold text-[#17364D]">
                              {child.label}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              {child.subtitle}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* MOBILE CONTACT CTA */}

          <div className="mt-5">
            <Link
              to="/contact"
              onClick={closeAll}
              className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#07558B] to-[#063F6B] px-5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
            >
              Contact Us
              <Icon
                name="arrow"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* MOBILE INSTITUTIONAL FOOTER */}

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="font-editorial text-sm font-semibold text-[#07558B]">
              Research. Evidence. Action.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              South Sudan Humanitarian Research Centre
            </p>

            {(CONTACT.email || CONTACT.phone) && (
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                {CONTACT.email && (
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#07558B]"
                  >
                    <Icon name="mail" className="h-3.5 w-3.5" />
                    Email SSHRC
                  </a>
                )}

                {CONTACT.phone && (
                  <a
                    href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#07558B]"
                  >
                    <Icon name="phone" className="h-3.5 w-3.5" />
                    Call SSHRC
                  </a>
                )}
              </div>
            )}

            {CONTACT.socials.length > 0 && (
              <div className="mt-4 flex items-center gap-4">
                {CONTACT.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`SSHRC on ${social.label}`}
                    className="text-slate-500 transition-colors hover:text-[#16804A]"
                  >
                    <Icon
                      name={social.label.toLowerCase()}
                      className="h-4 w-4"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BRAND ACCENT */}

      <BrandAccent />
    </header>
  )
}

export default Navbar