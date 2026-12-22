import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'
import {
  getFeaturedPublications,
  getFeaturedResearch,
  getLatestNews,
} from '../services/content'

// ======================================================
// BRAND PALETTE (ALIGNED TO SSHRC LOGO)
// Primary Navy: #073858 | Ocean Blue: #07558B
// Field Green:  #16804A | Warm Gold:  #E5A323
// ======================================================

const HERO_SLIDES = [
  {
    src: '/images/hero/slide-1-field.jpg',
    alt: 'Researchers and community representatives discussing humanitarian findings in South Sudan',
    tag: 'Field Work · Juba & Counties',
    caption: 'Real stories and facts from communities across South Sudan',
  },
  {
    src: '/images/hero/slide-2-peace.jpg',
    alt: 'Community peacebuilding dialogue and local governance consultation',
    tag: 'Peace & Leadership',
    caption: 'Helping local leaders and neighbors solve problems together',
  },
  {
    src: '/images/hero/slide-3-climate.jpg',
    alt: 'Seasonal wetlands and floodplain landscapes across South Sudan',
    tag: 'Weather, Land & Farms',
    caption: 'Practical plans for floods, farming, and clean water',
  },
  {
    src: '/images/hero/slide-4-observatory.jpg',
    alt: 'Policy synthesis and collaborative evidence review',
    tag: 'Evidence Hub · 2027–2031',
    caption: 'Turning field notes into clear choices for public good',
  },
]

const RESEARCH_PILLARS = [
  {
    number: '01',
    title: 'Helping People in Crisis',
    description:
      'How families stay safe, find shelter, and get fair aid when emergencies hit.',
    to: '/research',
    ink: '#07558B',
    ruleTint: 'rgba(7, 85, 139, 0.14)',
    image: '/images/lenses/humanitarian-action.jpg',
    imageAlt: 'Field coordinators and displaced families in South Sudan',
    caption: 'Safety · Shelter · Fair Aid',
  },
  {
    number: '02',
    title: 'Peace & Fair Rules',
    description:
      'How local talks, community trust, and strong leaders keep towns steady.',
    to: '/research',
    ink: '#16804A',
    ruleTint: 'rgba(22, 128, 74, 0.14)',
    image: '/images/lenses/peace-governance.jpg',
    imageAlt: 'Community dialogue and local governance gathering',
    caption: 'Peace Talks · Trust · Local Leaders',
  },
  {
    number: '03',
    title: 'Climate, Land & Jobs',
    description:
      'How to handle floods, protect rivers, and help farmers and families earn a living.',
    to: '/research',
    ink: '#B87D0B',
    ruleTint: 'rgba(229, 163, 35, 0.18)',
    image: '/images/lenses/climate-development.jpg',
    imageAlt: 'Wetlands, floodplains and livelihoods across the Nile basin',
    caption: 'Flood Care · Rivers · Family Income',
  },
]

const INTERVENTION_PILLARS = [
  {
    code: 'I',
    title: 'Food & Farming',
    summary: 'Better seeds, open markets, and backup plans when harvests drop.',
    to: '/program-interventions',
    stroke: '#B87D0B',
  },
  {
    code: 'II',
    title: 'Peacebuilding',
    summary: 'Safe meeting spaces, early warnings, and healing between groups.',
    to: '/program-interventions',
    stroke: '#16804A',
  },
  {
    code: 'III',
    title: 'Climate Action',
    summary: 'Flood maps, smarter land use, and ready-to-use local plans.',
    to: '/program-interventions',
    stroke: '#07558B',
  },
  {
    code: 'IV',
    title: 'Jobs & Skills',
    summary: 'Training for youth, group savings, and businesses led by women.',
    to: '/program-interventions',
    stroke: '#073858',
  },
]

const INSTITUTIONAL_GATES = [
  {
    eyebrow: 'Live Data Room',
    title: 'Crisis & Evidence Tracker',
    description:
      'See up-to-date county reports, short briefs, and what is changing on the ground.',
    to: '/observatory',
    cta: 'Open Tracker',
  },
  {
    eyebrow: 'Learning & Growth',
    title: 'Training & Fellowships',
    description:
      'Hands-on workshops, ethical data habits, and mentoring for South Sudanese researchers.',
    to: '/capacity-building',
    cta: 'See Programs',
  },
]

// ======================================================
// RULED PAPER & LOGO-COLORED ACCENTS
// ======================================================

function RuledPaperSurface({
  children,
  accentColor = '#07558B',
  className = '',
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-300/90 bg-white shadow-[0_10px_28px_-18px_rgba(7,56,88,0.28)] ${className}`}
      style={{
        backgroundImage: `
          linear-gradient(to right, ${accentColor}38 0, ${accentColor}38 3px, transparent 3px),
          repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 31px,
            rgba(7, 85, 139, 0.08) 31px,
            rgba(7, 85, 139, 0.08) 32px
          )
        `,
        backgroundPosition: '0 0, 0 12px',
      }}
    >
      <div className="relative z-10 h-full pl-3">{children}</div>
    </div>
  )
}

function BrushUnderline({ color = '#E5A323', className = 'w-32 h-2.5' }) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="none"
    >
      <motion.path
        d="M3 12.5C42 5.2 94 3.4 177 8.8"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.45 }}
        whileInView={{ pathLength: 1, opacity: 0.95 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

function ReadingProgressRule() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
    />
  )
}

// ======================================================
// SHARED UI HELPERS
// ======================================================

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function EditorialHeading({
  eyebrow,
  title,
  subtitle,
  strokeColor = '#E5A323',
  titleClassName = 'text-3xl sm:text-4xl lg:text-[46px]',
}) {
  return (
    <div className="max-w-3xl">
      <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#16804A]">
        {eyebrow}
      </p>
      <h2
        className={`mt-2.5 font-editorial font-bold leading-[1.12] tracking-tight text-[#073858] ${titleClassName}`}
      >
        {title}
      </h2>
      <BrushUnderline color={strokeColor} className="mt-2.5 h-3 w-36" />
      {subtitle && (
        <p className="mt-4 text-base leading-7 text-slate-700 sm:text-[17px]">
          {subtitle}
        </p>
      )}
    </div>
  )
}

function ArrowLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-2 text-sm font-bold text-[#07558B] underline-offset-4 transition-colors hover:text-[#16804A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4 ${className}`}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  )
}

function SoftNotice({
  message,
  actionLabel = 'Browse research',
  actionTo = '/research',
}) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-300 bg-white px-6 py-5 sm:flex-row sm:items-center">
      <p className="font-editorial text-lg text-[#073858]">{message}</p>
      <ArrowLink to={actionTo} className="shrink-0">
        {actionLabel}
      </ArrowLink>
    </div>
  )
}

function SkeletonRow({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-4 h-5 w-4/5 rounded bg-slate-200" />
          <div className="mt-3 h-3 w-full rounded bg-slate-100" />
          <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

// ======================================================
// 01. HERO
// ======================================================

function MotherHeroStage() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 7000)

    return () => window.clearInterval(timer)
  }, [isPaused])

  const currentSlide = HERO_SLIDES[activeIndex]

  return (
    <section
      aria-label="SSHRC Research Initiative Showcase"
      className="relative min-h-[520px] overflow-hidden bg-[#05243A] text-white lg:min-h-[570px]"
    >
      <div className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={currentSlide.src}
            src={currentSlide.src}
            alt={currentSlide.alt}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.88, scale: 1.0 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.4, ease: 'easeInOut' },
              scale: { duration: 8, ease: 'easeOut' },
            }}
            className="h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#041D30]/90 via-[#073858]/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#041D30]/80 via-transparent to-[#041D30]/25"
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[520px] max-w-[1280px] flex-col justify-between px-5 py-11 sm:px-8 lg:min-h-[570px] lg:px-10 lg:py-14">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-[#041D30]/75 px-4 py-1.5 backdrop-blur-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E5A323]" />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white">
              {currentSlide.tag}
            </span>
          </div>

          <h1 className="mt-5 font-editorial text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[58px]">
            Honest facts from everyday life in South Sudan.
          </h1>

          <BrushUnderline color="#E5A323" className="mt-2.5 h-3 w-44" />

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-100 sm:text-lg">
            We listen to local communities and share clear research on aid,
            peace, weather, and jobs—from Juba to every state.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to="/research"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#136E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#041D30]"
            >
              See What We Study
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-[#041D30]/70 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-[#041D30]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
            >
              Open Data Tracker
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/25 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-editorial text-base italic text-[#F8D37D]">
            {currentSlide.caption}
          </p>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Hero slides"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}: ${slide.tag}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-9 bg-[#E5A323]'
                        : 'w-2.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="ml-2 rounded-lg border border-white/35 bg-[#041D30]/70 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#041D30]"
            >
              {isPaused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

// ======================================================
// 02. OUR PURPOSE (POLISHED INSTITUTIONAL MANDATE)
// ======================================================

function MandateSection() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <section
      className="relative overflow-hidden border-b border-slate-200 bg-[#F7FAFC]"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 39px, rgba(7, 85, 139, 0.045) 39px, rgba(7, 85, 139, 0.045) 40px)',
      }}
    >
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[290px_1fr] md:gap-14 md:py-22 lg:px-10">
        <Reveal>
          <div className="mx-auto w-full max-w-[290px] md:mx-0">
            <RuledPaperSurface accentColor="#07558B" className="p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#073858]">
                <span>Est. 2027</span>
                <span className="text-[#16804A]">Juba, SS</span>
              </div>

              <div className="mt-4 flex min-h-[132px] items-center justify-center rounded-xl border border-slate-200/80 bg-white/95 px-3 py-3">
                {!logoFailed ? (
                  <img
                    src="/logo/sshrc-logo.jpg"
                    alt="South Sudan Humanitarian Research Centre emblem"
                    onError={() => setLogoFailed(true)}
                    className="max-h-28 w-auto object-contain"
                  />
                ) : (
                  <div className="text-center">
                    <p className="font-editorial text-2xl font-bold text-[#07558B]">
                      SSHRC
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      Research · Evidence · Action
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between">
                <span className="h-1.5 w-20 rounded-full bg-[#E5A323]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#073858]">
                  Independent
                </span>
              </div>
            </RuledPaperSurface>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="max-w-4xl rounded-2xl border border-slate-200/90 bg-white/95 p-7 shadow-sm sm:p-9">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#16804A]/12 px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#16804A]">
                Our Purpose
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Institutional Mandate
              </span>
            </div>

            <h2 className="mt-4 font-editorial text-3xl font-bold leading-[1.16] text-[#073858] sm:text-4xl lg:text-[32px]">
              Good answers start by listening closely to the people living the
              problem.
            </h2>

            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">
              SSHRC is an independent, non-profit research center in South
              Sudan. We connect county-level stories, careful studies, and
              public talks so leaders can make fairer choices.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/about"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#073858] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#07558B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
              >
                <span>About Our Center</span>
                <span
                  aria-hidden="true"
                  className="text-[#E5A323] transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#07558B]/25 bg-white px-6 py-3 text-sm font-bold text-[#073858] transition-all hover:-translate-y-0.5 hover:border-[#16804A] hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
              >
                Work With Our Team
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// 03. THREE BIG THINGS WE STUDY (CORE RESEARCH TRACKS)
// ======================================================

function LensMedia({ pillar }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative mb-5 h-48 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      {!failed ? (
        <img
          src={pillar.image}
          alt={pillar.imageAlt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col justify-between p-4"
          style={{ backgroundColor: pillar.ruleTint }}
        >
          <span
            className="inline-block h-2 w-14 rounded-full"
            style={{ backgroundColor: pillar.ink }}
          />
          <span className="font-editorial text-xl font-bold text-[#073858]">
            {pillar.title}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#041D30]/85 via-[#041D30]/40 to-transparent px-3.5 py-2.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
          {pillar.caption}
        </span>
      </div>
    </div>
  )
}

function ResearchHub({ items, loading, error }) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
      <Reveal>
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <EditorialHeading
            eyebrow="Main Research Topics"
            title="Three Humanitarian Viewpoints"
            subtitle="Clear, long-term studies that guide field work, short guides, and partnerships."
            strokeColor="#16804A"
            titleClassName="text-3xl sm:text-4xl lg:text-[32px]"
          />
          <ArrowLink to="/research">All research topics</ArrowLink>
        </div>
      </Reveal>

      <StaggerContainer className="grid gap-7 md:grid-cols-3">
        {RESEARCH_PILLARS.map((pillar) => (
          <StaggerItem key={pillar.number}>
            <Link to={pillar.to} className="block h-full focus:outline-none">
              <RuledPaperSurface
                accentColor={pillar.ink}
                className="group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-22px_rgba(7,56,88,0.35)] sm:p-7"
              >
                <div className="flex h-full flex-col">
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="font-editorial text-3xl font-bold leading-none"
                      style={{ color: pillar.ink }}
                    >
                      {pillar.number}
                    </span>
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: pillar.ink }}
                    />
                  </div>

                  <LensMedia pillar={pillar} />

                  <h3 className="font-editorial text-2xl font-bold leading-snug text-[#073858] transition-colors group-hover:text-[#07558B] sm:text-[26px]">
                    {pillar.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-base leading-7 text-slate-700">
                    {pillar.description}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#07558B]">
                    Read more <span aria-hidden="true">→</span>
                  </span>
                </div>
              </RuledPaperSurface>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="mt-16 border-t border-slate-200 pt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#07558B]">
              From Our Archive
            </p>
            <h3 className="mt-1 font-editorial text-2xl font-bold text-[#073858] sm:text-3xl">
              Featured Research Projects
            </h3>
          </div>
          <ArrowLink to="/research">All projects</ArrowLink>
        </div>

        {loading ? (
          <SkeletonRow />
        ) : error ? (
          <SoftNotice
            message="We could not load featured projects right now. You can still browse the full list."
            actionLabel="Browse research"
            actionTo="/research"
          />
        ) : items.length === 0 ? (
          <SoftNotice
            message="New project summaries will show up here as soon as they are published."
            actionLabel="View research topics"
            actionTo="/research"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/research/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#07558B] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[#16804A]">
                    <span>{item.category}</span>
                    {formatDate(item.published_at) && (
                      <span className="font-medium text-slate-500">
                        {formatDate(item.published_at)}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 font-editorial text-xl font-bold text-[#073858] group-hover:text-[#07558B]">
                    {item.title}
                  </h4>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-700">
                    {item.summary}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#07558B]">
                  Read project <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// ======================================================
// 04. PROGRAM INTERVENTIONS
// ======================================================

function InterventionsStrip() {
  return (
    <section className="border-y border-slate-200 bg-[#F2F6F9]">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <EditorialHeading
              eyebrow="Action in Communities"
              title="How we put research to work"
              subtitle="Four linked areas where studies turn into practical local projects."
              strokeColor="#07558B"
            />
            <ArrowLink to="/program-interventions">See all projects</ArrowLink>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INTERVENTION_PILLARS.map((item) => (
            <Link
              key={item.code}
              to={item.to}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#07558B] hover:shadow-lg"
            >
              <div>
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 font-editorial text-base font-bold"
                  style={{
                    borderColor: item.stroke,
                    color: item.stroke,
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  {item.code}
                </span>
                <h3 className="mt-4 font-editorial text-2xl font-bold text-[#073858] group-hover:text-[#07558B]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-700">
                  {item.summary}
                </p>
              </div>
              <span className="mt-6 text-sm font-bold text-[#16804A]">
                Learn more →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ======================================================
// 05. OBSERVATORY & CAPACITY BUILDING GATEWAYS
// ======================================================

function InstitutionalGateways() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
      <div className="grid gap-6 md:grid-cols-2">
        {INSTITUTIONAL_GATES.map((gate, i) => (
          <RuledPaperSurface
            key={gate.to}
            accentColor={i === 0 ? '#07558B' : '#16804A'}
            className="p-8"
          >
            <div className="flex h-full flex-col">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#16804A]">
                {gate.eyebrow}
              </p>
              <h3 className="mt-3 font-editorial text-2xl font-bold text-[#073858] sm:text-3xl">
                {gate.title}
              </h3>
              <p className="mt-3 flex-1 text-base leading-7 text-slate-700">
                {gate.description}
              </p>
              <div className="mt-6">
                <ArrowLink to={gate.to}>{gate.cta}</ArrowLink>
              </div>
            </div>
          </RuledPaperSurface>
        ))}
      </div>
    </section>
  )
}

// ======================================================
// 06. COMPACT PREVIEWS (PUBLICATIONS & NEWS)
// ======================================================

function CompactEvidenceAndDispatches({
  publications,
  news,
  loading,
  error,
}) {
  return (
    <section className="border-t border-slate-200 bg-[#FAFBFD]">
      <div className="mx-auto grid max-w-[1280px] gap-14 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-24">
        {/* Publications */}
        <div className="lg:col-span-6">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-slate-300 pb-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#16804A]">
                Reports & Guides
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-bold text-[#073858]">
                Recent Publications
              </h3>
            </div>
            <ArrowLink to="/publications">Full library</ArrowLink>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <SoftNotice
              message="Publications could not be loaded right now."
              actionLabel="Open library"
              actionTo="/publications"
            />
          ) : publications.length === 0 ? (
            <SoftNotice
              message="No published reports yet. Check back soon."
              actionLabel="Open library"
              actionTo="/publications"
            />
          ) : (
            <div className="space-y-4">
              {publications.map((pub) => (
                <Link
                  key={pub.id}
                  to={`/publications/${pub.slug}`}
                  className="group block rounded-xl border border-slate-300 bg-white p-5 transition-all hover:border-[#07558B] hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#07558B]">
                    <span>{pub.type || 'Report'}</span>
                    {formatDate(pub.published_at) && (
                      <span className="font-medium text-slate-500">
                        {formatDate(pub.published_at)}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1.5 font-editorial text-lg font-bold text-[#073858] group-hover:text-[#07558B]">
                    {pub.title}
                  </h4>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* News */}
        <div className="lg:col-span-6">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-slate-300 pb-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#07558B]">
                Updates
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-bold text-[#073858]">
                Latest News
              </h3>
            </div>
            <ArrowLink to="/news">All news</ArrowLink>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <SoftNotice
              message="News updates could not be loaded right now."
              actionLabel="All news"
              actionTo="/news"
            />
          ) : news.length === 0 ? (
            <SoftNotice
              message="No news posts yet. Check back soon."
              actionLabel="All news"
              actionTo="/news"
            />
          ) : (
            <div className="space-y-4">
              {news.map((post) => (
                <Link
                  key={post.id}
                  to={`/news/${post.slug}`}
                  className="group block rounded-xl border border-slate-300 bg-white p-5 transition-all hover:border-[#16804A] hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#16804A]">
                    <span>{post.category || 'Update'}</span>
                    {formatDate(post.published_at) && (
                      <span className="font-medium text-slate-500">
                        {formatDate(post.published_at)}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1.5 font-editorial text-lg font-bold text-[#073858] group-hover:text-[#16804A]">
                    {post.title}
                  </h4>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// ======================================================
// HOME PAGE ENTRY
// ======================================================

export default function Home() {
  const [research, setResearch] = useState([])
  const [publications, setPublications] = useState([])
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadContent() {
      try {
        const [researchRes, pubRes, newsRes] = await Promise.all([
          getFeaturedResearch(),
          getFeaturedPublications(),
          getLatestNews(),
        ])
        if (!active) return
        setResearch(Array.isArray(researchRes) ? researchRes : [])
        setPublications(Array.isArray(pubRes) ? pubRes : [])
        setNews(Array.isArray(newsRes) ? newsRes : [])
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadContent()
    return () => {
      active = false
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#073858]">
        <ReadingProgressRule />
        <main>
          <MotherHeroStage />
          <MandateSection />
          <ResearchHub items={research} loading={loading} error={error} />
          <InterventionsStrip />
          <InstitutionalGateways />
          <CompactEvidenceAndDispatches
            publications={publications}
            news={news}
            loading={loading}
            error={error}
          />
        </main>
      </div>
    </MotionConfig>
  )
}