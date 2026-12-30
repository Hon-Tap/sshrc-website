
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

// ======================================================
// SSHRC INSTITUTIONAL CONFIGURATION
// ======================================================

const CONTACT = {
  email: import.meta.env.VITE_PUBLIC_EMAIL || 'info@sshrc-ss.org',
  phone: import.meta.env.VITE_PUBLIC_PHONE || '+211 9XX XXX XXX',
  location: 'Juba, South Sudan',
  socials: [],
}

const NAV_ITEMS = [
  {
    label: 'Home',
    to: '/',
  },
  {
    label: 'About SSHRC',
    to: '/about',
    description:
      'Discover our institutional mandate, mission, leadership and commitment to evidence-informed action.',
    children: [
      {
        label: 'About Us',
        to: '/about',
        subtitle: 'Our mission, vision and institutional mandate',
      },
      {
        label: 'Our Team',
        to: '/team',
        subtitle: 'Leadership, researchers and collaborators',
      },
    ],
  },
  {
    label: 'Our Work',
    to: '/research',
    description:
      'Explore our research programmes, thematic interventions and evidence platforms.',
    children: [
      {
        label: 'Research',
        to: '/research',
        subtitle: 'Research priorities and programmes',
      },
      {
        label: 'Program Interventions',
        to: '/program-interventions',
        subtitle: 'Evidence-driven thematic interventions',
      },
      {
        label: 'Observatory',
        to: '/observatory',
        subtitle: 'Data, monitoring and research insights',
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
// BRAND CONFIGURATION
// ======================================================

const BRAND = {
  navy: '#073858',
  deepNavy: '#052D4B',
  blue: '#07558B',
  green: '#16804A',
  gold: '#E5A323',
  light: '#F4F7F9',
}

// ======================================================
// ICON SYSTEM
// ======================================================

function Icon({ name, className = 'h-4 w-4' }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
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
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    ),

    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),

    chevron: <path d="m6 9 6 6 6-6" />,

    arrow: (
      <path d="M5 12h14m-7-7 7 7-7 7" />
    ),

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

    external: (
      <>
        <path d="M14 3h7v7" />
        <path d="M21 3 10 14" />
        <path d="M18 13v7H4V6h7" />
      </>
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
      {paths[name] || paths.external}
    </svg>
  )
}

// ======================================================
// BRAND ACCENT
// ======================================================

function BrandAccent() {
  return (
    <div
      className="flex h-[3px] w-full"
      aria-hidden="true"
    >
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
  return (
    <div
      className={`grid overflow-hidden bg-[#052D4B] text-white transition-[grid-template-rows,opacity] duration-300 ${
        visible
          ? 'grid-rows-[1fr] opacity-100'
          : 'grid-rows-[0fr] opacity-0'
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="mx-auto flex min-h-[39px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-10">

          {/* Contact information */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-medium tracking-wide sm:text-xs">

            <a
              href={`mailto:${CONTACT.email}`}
              tabIndex={visible ? 0 : -1}
              className="inline-flex items-center gap-2 whitespace-nowrap text-white transition-colors hover:text-[#F8D37D]"
            >
              <Icon
                name="mail"
                className="h-3.5 w-3.5 shrink-0 text-[#E5A323]"
              />
              <span className="text-white">
                {CONTACT.email}
              </span>
            </a>

            <a
              href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}
              tabIndex={visible ? 0 : -1}
              className="inline-flex items-center gap-2 whitespace-nowrap text-white transition-colors hover:text-[#F8D37D]"
            >
              <Icon
                name="phone"
                className="h-3.5 w-3.5 shrink-0 text-[#E5A323]"
              />
              <span className="text-white">
                {CONTACT.phone}
              </span>
            </a>

            <span className="hidden items-center gap-2 text-white sm:inline-flex">
              <Icon
                name="location"
                className="h-3.5 w-3.5 shrink-0 text-[#E5A323]"
              />
              <span className="text-white">
                {CONTACT.location}
              </span>
            </span>

          </div>

          {/* Institutional tagline */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">

            {CONTACT.socials.length > 0 && (
              <div className="flex items-center gap-3">
                {CONTACT.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`SSHRC on ${social.label}`}
                    tabIndex={visible ? 0 : -1}
                    className="text-white/90 transition-colors hover:text-[#F8D37D]"
                  >
                    <Icon
                      name={social.label.toLowerCase()}
                      className="h-3.5 w-3.5"
                    />
                  </a>
                ))}
              </div>
            )}

            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.19em] text-[#F8D37D]">
              Research · Evidence · Action
            </span>

          </div>

        </div>
      </div>
    </div>
  )
}

// ======================================================
// NAVIGATION UTILITIES
// ======================================================

function ChevronDown({ open }) {
  return (
    <Icon
      name="chevron"
      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
        open
          ? 'rotate-180 text-[#16804A]'
          : 'text-[#07558B]'
      }`}
    />
  )
}

function getDropdownId(label) {
  return `sshrc-dropdown-${label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`
}

function isRouteActive(pathname, item) {
  if (item.to === '/') {
    return pathname === '/'
  }

  if (
    pathname === item.to ||
    pathname.startsWith(`${item.to}/`)
  ) {
    return true
  }

  return Boolean(
    item.children?.some(
      (child) =>
        pathname === child.to ||
        pathname.startsWith(`${child.to}/`)
    )
  )
}

// ======================================================
// MAIN NAVBAR
// ======================================================

function Navbar() {
  const location = useLocation()

  // Initialise from the browser without requiring
  // a synchronous state update inside an effect.
  const [isScrolled, setIsScrolled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.scrollY > 48
  )

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [mobileAccordion, setMobileAccordion] = useState(null)

  const [logoSrc, setLogoSrc] = useState(
    '/logo/sshrc-logo.png'
  )

  const navRef = useRef(null)
  const closeTimerRef = useRef(null)

  // ----------------------------------------------------
  // MENU MANAGEMENT
  // ----------------------------------------------------

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const closeAll = useCallback(() => {
    clearCloseTimer()
    setMobileMenuOpen(false)
    setOpenDropdown(null)
    setMobileAccordion(null)
  }, [clearCloseTimer])

  // ----------------------------------------------------
  // SCROLL BEHAVIOUR
  // ----------------------------------------------------

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY

      setIsScrolled((previous) => {
        if (previous && currentScroll <= 16) {
          return false
        }

        if (!previous && currentScroll > 48) {
          return true
        }

        return previous
      })
    }

    window.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    )

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // ----------------------------------------------------
  // OUTSIDE CLICK AND KEYBOARD MANAGEMENT
  // ----------------------------------------------------

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeAll()
      }
    }

    const handleOutsideClick = (event) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target)
      ) {
        clearCloseTimer()
        setOpenDropdown(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    )

    return () => {
      clearCloseTimer()

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )

      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      )
    }
  }, [closeAll, clearCloseTimer])

  // ----------------------------------------------------
  // DROPDOWN INTERACTIONS
  // ----------------------------------------------------

  const handleDropdownEnter = (label) => {
    clearCloseTimer()
    setOpenDropdown(label)
  }

  const handleDropdownLeave = () => {
    clearCloseTimer()

    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null)
      closeTimerRef.current = null
    }, 160)
  }

  const toggleDropdown = (label) => {
    clearCloseTimer()

    setOpenDropdown((previous) =>
      previous === label ? null : label
    )
  }

  const toggleMobileAccordion = (label) => {
    setMobileAccordion((previous) =>
      previous === label ? null : label
    )
  }

  // ----------------------------------------------------
  // NAVIGATION LINK STYLING
  // ----------------------------------------------------

  const navLinkClass = (active) => `
    group relative inline-flex shrink-0 items-center gap-1.5
    whitespace-nowrap rounded-lg px-3 py-2.5
    text-[13px] 2xl:text-[13.5px]
    font-bold tracking-[-0.01em]
    transition-colors duration-200
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[#E5A323]
    ${
      active
        ? 'bg-[#16804A]/10 text-[#16804A]'
        : 'text-[#073858] hover:bg-[#F1F6F8] hover:text-[#07558B]'
    }
  `

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full bg-white"
    >

      {/* ================================================
          TOP INSTITUTIONAL INFORMATION BAR
      ================================================ */}

      <UtilityBar visible={!isScrolled} />

      {/* ================================================
          PRIMARY NAVIGATION
      ================================================ */}

      <div
        className={`relative border-b border-slate-200 bg-white transition-shadow duration-300 ${
          isScrolled
            ? 'shadow-[0_8px_25px_-12px_rgba(7,56,88,0.25)]'
            : 'shadow-[0_3px_14px_-10px_rgba(7,56,88,0.18)]'
        }`}
      >

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">

          <nav
            aria-label="Main navigation"
            className={`flex items-center justify-between gap-4 transition-[height] duration-300 ${
              isScrolled
                ? 'h-[68px] lg:h-[72px]'
                : 'h-[80px] lg:h-[88px]'
            }`}
          >

            {/* ==========================================
                SSHRC LOGO
            ========================================== */}

            <Link
              to="/"
              onClick={closeAll}
              aria-label="South Sudan Humanitarian Research Centre homepage"
              className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
            >
              <img
                src={logoSrc}
                alt="South Sudan Humanitarian Research Centre"
                onError={() => {
                  if (logoSrc !== '/logo/sshrc-logo.jpg') {
                    setLogoSrc('/logo/sshrc-logo.jpg')
                  }
                }}
                className={`w-auto bg-transparent object-contain transition-all duration-300 ${
                  isScrolled
                    ? 'h-[47px] sm:h-[51px] lg:h-[55px]'
                    : 'h-[57px] sm:h-[63px] lg:h-[68px]'
                }`}
              />
            </Link>

            {/* ==========================================
                DESKTOP NAVIGATION
            ========================================== */}

            <div className="hidden items-center justify-end gap-0.5 xl:flex">

              {NAV_ITEMS.map((item) => {
                const hasChildren = Boolean(
                  item.children?.length
                )

                const active = isRouteActive(
                  location.pathname,
                  item
                )

                const isOpen = openDropdown === item.label

                const dropdownId = getDropdownId(item.label)

                // Regular navigation items
                if (!hasChildren) {
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={closeAll}
                      className={({ isActive }) =>
                        navLinkClass(isActive)
                      }
                    >
                      {item.label}

                      <span
                        className={`absolute bottom-1.5 left-3 right-3 h-[2px] origin-center rounded-full bg-[#16804A] transition-transform duration-200 ${
                          active
                            ? 'scale-x-100'
                            : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </NavLink>
                  )
                }

                // Navigation items with dropdowns
                return (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={() =>
                      handleDropdownEnter(item.label)
                    }
                    onMouseLeave={handleDropdownLeave}
                  >

                    <div
                      className={`group flex items-center rounded-lg transition-colors ${
                        active
                          ? 'bg-[#16804A]/10'
                          : 'hover:bg-[#F1F6F8]'
                      }`}
                    >

                      <NavLink
                        to={item.to}
                        onClick={closeAll}
                        className={`inline-flex items-center whitespace-nowrap rounded-l-lg py-2.5 pl-3 pr-1 text-[13px] 2xl:text-[13.5px] font-bold tracking-[-0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] ${
                          active
                            ? 'text-[#16804A]'
                            : 'text-[#073858] group-hover:text-[#07558B]'
                        }`}
                      >
                        {item.label}
                      </NavLink>

                      <button
                        type="button"
                        onClick={() =>
                          toggleDropdown(item.label)
                        }
                        aria-label={`Toggle ${item.label} submenu`}
                        aria-expanded={isOpen}
                        aria-controls={dropdownId}
                        className="flex h-9 w-7 items-center justify-center rounded-r-lg text-[#07558B] transition-colors hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                      >
                        <ChevronDown open={isOpen} />
                      </button>

                    </div>

                    {/* Dropdown panel */}

                    <div
                      id={dropdownId}
                      aria-hidden={!isOpen}
                      inert={!isOpen}
                      className={`absolute left-0 top-full z-50 w-[350px] pt-2.5 transition-all duration-200 ${
                        isOpen
                          ? 'visible translate-y-0 opacity-100'
                          : 'invisible pointer-events-none translate-y-2 opacity-0'
                      }`}
                    >

                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_20px_50px_-15px_rgba(7,56,88,0.25)]">

                        {/* Dropdown heading */}

                        <div className="border-b border-slate-200 bg-[#F4F7F9] px-5 py-4">

                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
                            Explore SSHRC
                          </span>

                          <h3 className="mt-1 font-editorial text-lg font-bold text-[#073858]">
                            {item.label}
                          </h3>

                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {item.description}
                          </p>

                        </div>

                        {/* Dropdown links */}

                        <div className="space-y-1 p-2.5">

                          {item.children.map((child) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              onClick={closeAll}
                              tabIndex={isOpen ? 0 : -1}
                              className="group/item flex items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-[#F1F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                            >

                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#16804A]" />

                              <div className="min-w-0 flex-1">

                                <p className="text-sm font-bold text-[#073858] transition-colors group-hover/item:text-[#07558B]">
                                  {child.label}
                                </p>

                                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                  {child.subtitle}
                                </p>

                              </div>

                              <Icon
                                name="arrow"
                                className="mt-1 h-4 w-4 shrink-0 text-[#16804A] opacity-0 transition-all group-hover/item:translate-x-1 group-hover/item:opacity-100"
                              />

                            </Link>
                          ))}

                        </div>

                        {/* Dropdown footer */}

                        <div className="border-t border-slate-200 bg-[#F8FAFB] px-5 py-3">

                          <Link
                            to={item.to}
                            onClick={closeAll}
                            tabIndex={isOpen ? 0 : -1}
                            className="inline-flex items-center gap-2 text-xs font-bold text-[#07558B] transition-colors hover:text-[#16804A]"
                          >
                            Explore all {item.label}

                            <Icon
                              name="arrow"
                              className="h-3.5 w-3.5"
                            />
                          </Link>

                        </div>

                      </div>

                    </div>

                  </div>
                )
              })}

              {/* ========================================
                  CONTACT CALL TO ACTION
              ======================================== */}

              <NavLink
                to="/contact"
                onClick={closeAll}
                className={({ isActive }) =>
                  `group ml-3 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 ${
                    isScrolled
                      ? 'h-[40px]'
                      : 'h-[44px]'
                  } ${
                    isActive
                      ? 'bg-[#16804A]'
                      : 'bg-[#073858] hover:bg-[#07558B]'
                  }`
                }
              >
                Contact Us

                <Icon
                  name="arrow"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </NavLink>

            </div>

            {/* ==========================================
                MOBILE MENU TOGGLE
            ========================================== */}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((previous) => !previous)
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
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-[#073858] transition-colors hover:border-[#07558B] hover:bg-[#F1F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] xl:hidden"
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
        className={`absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white shadow-[0_20px_35px_-15px_rgba(7,56,88,0.24)] transition-all duration-300 xl:hidden ${
          mobileMenuOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none -translate-y-2 opacity-0'
        }`}
      >

        <div className="max-h-[calc(100dvh-80px)] overflow-y-auto px-5 pb-6 pt-3">

          <div className="divide-y divide-slate-200">

            {NAV_ITEMS.map((item) => {
              const hasChildren = Boolean(
                item.children?.length
              )

              const active = isRouteActive(
                location.pathname,
                item
              )

              const isExpanded =
                mobileAccordion === item.label

              if (!hasChildren) {
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-4 text-[15px] font-bold transition-colors ${
                        isActive
                          ? 'text-[#16804A]'
                          : 'text-[#073858] hover:text-[#07558B]'
                      }`
                    }
                  >
                    {item.label}

                    <Icon
                      name="arrow"
                      className="h-4 w-4 text-[#07558B]"
                    />
                  </NavLink>
                )
              }

              return (
                <div key={item.to}>

                  <div className="flex items-center justify-between gap-2">

                    <NavLink
                      to={item.to}
                      onClick={closeAll}
                      className={`flex-1 py-4 text-[15px] font-bold transition-colors ${
                        active
                          ? 'text-[#16804A]'
                          : 'text-[#073858] hover:text-[#07558B]'
                      }`}
                    >
                      {item.label}
                    </NavLink>

                    <button
                      type="button"
                      onClick={() =>
                        toggleMobileAccordion(item.label)
                      }
                      aria-label={`Expand ${item.label} submenu`}
                      aria-expanded={isExpanded}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#07558B] transition-colors hover:bg-[#F1F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                    >
                      <ChevronDown open={isExpanded} />
                    </button>

                  </div>

                  {/* Mobile submenu */}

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

                      <div className="mb-3 space-y-1.5 rounded-lg border border-slate-200 bg-[#F8FAFB] p-2.5">

                        {item.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            onClick={closeAll}
                            tabIndex={isExpanded ? 0 : -1}
                            className="block rounded-lg px-3 py-3 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
                          >
                            <p className="text-sm font-bold text-[#073858]">
                              {child.label}
                            </p>

                            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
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

          {/* Mobile contact CTA */}

          <div className="mt-5">

            <Link
              to="/contact"
              onClick={closeAll}
              className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#073858] px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#07558B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
            >
              Contact Us

              <Icon
                name="arrow"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </Link>

          </div>

          {/* Mobile institutional information */}

          <div className="mt-6 border-t border-slate-200 pt-5">

            <p className="font-editorial text-sm font-bold text-[#073858]">
              Research · Evidence · Action
            </p>

            <p className="mt-1 text-xs text-slate-600">
              South Sudan Humanitarian Research Centre
            </p>

            <div className="mt-4 flex flex-col gap-3 text-xs font-semibold">

              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-flex items-center gap-2 text-[#07558B] hover:text-[#16804A]"
              >
                <Icon
                  name="mail"
                  className="h-3.5 w-3.5"
                />
                {CONTACT.email}
              </a>

              <a
                href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 text-[#07558B] hover:text-[#16804A]"
              >
                <Icon
                  name="phone"
                  className="h-3.5 w-3.5"
                />
                {CONTACT.phone}
              </a>

              <span className="inline-flex items-center gap-2 text-[#07558B]">
                <Icon
                  name="location"
                  className="h-3.5 w-3.5"
                />
                {CONTACT.location}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* ================================================
          INSTITUTIONAL BRAND ACCENT
      ================================================ */}

      <BrandAccent />

    </header>
  )
}

export default Navbar
