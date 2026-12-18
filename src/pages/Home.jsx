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
import ParallaxImage from '../components/animations/ParallaxImage'
import {
  getFeaturedPublications,
  getFeaturedResearch,
  getLatestNews,
} from '../services/content'

// ======================================================
// HERO SLIDES (4 SLOW-ROTATING RESEARCH BACKGROUNDS)
// ======================================================

const HERO_SLIDES = [
  {
    src: '/images/hero/slide-1-field.jpg',
    alt: 'Researchers and community representatives discussing humanitarian findings in South Sudan',
    tag: 'Field Inquiry · Juba & Counties',
    caption: 'Locally grounded research across humanitarian settings',
  },
  {
    src: '/images/hero/slide-2-peace.jpg',
    alt: 'Community peacebuilding dialogue and local governance consultation',
    tag: 'Peace & Governance',
    caption: 'Bridging customary institutions, civic trust and policy',
  },
  {
    src: '/images/hero/slide-3-climate.jpg',
    alt: 'Seasonal wetlands and floodplain landscapes across South Sudan',
    tag: 'Climate & Resilience',
    caption: 'Evidence for adaptation, livelihoods and watershed stewardship',
  },
  {
    src: '/images/hero/slide-4-observatory.jpg',
    alt: 'Policy synthesis and collaborative evidence review',
    tag: 'Observatory · 2027–2031',
    caption: 'Translating data into accountable public-interest action',
  },
]

// ======================================================
// MOTHER-PAGE EDITORIAL DATA
// ======================================================

const RESEARCH_PILLARS = [
  {
    number: '01',
    title: 'Humanitarian Action',
    description:
      'Displacement dynamics, civilian protection, anticipatory aid and operational accountability across South Sudan.',
    to: '/research',
    ink: '#07558B',
    image: '/images/lenses/humanitarian-action.jpg',
    imageAlt: 'Field coordinators and displaced families in South Sudan',
    caption: 'Protection · Displacement · Access',
  },
  {
    number: '02',
    title: 'Peace & Governance',
    description:
      'Local mediation, civic trust, customary institutions and durable pathways toward sub-national stability.',
    to: '/research',
    ink: '#16804A',
    image: '/images/lenses/peace-governance.jpg',
    imageAlt: 'Community dialogue and local governance gathering',
    caption: 'Mediation · Civic Space · Institutions',
  },
  {
    number: '03',
    title: 'Climate & Development',
    description:
      'Flood resilience, watershed stewardship, pastoral adaptation and evidence-led recovery planning.',
    to: '/research',
    ink: '#E5A323',
    image: '/images/lenses/climate-development.jpg',
    imageAlt: 'Wetlands, floodplains and livelihoods across the Nile basin',
    caption: 'Adaptation · Wetlands · Livelihoods',
  },
]

const INTERVENTION_PILLARS = [
  {
    code: 'I',
    title: 'Food Security & Livelihoods',
    summary: 'Seed systems, market corridors and household shock buffers.',
    to: '/program-interventions',
    stroke: '#E5A323',
  },
  {
    code: 'II',
    title: 'Peacebuilding',
    summary: 'Dialogue platforms, early warning and community reconciliation.',
    to: '/program-interventions',
    stroke: '#16804A',
  },
  {
    code: 'III',
    title: 'Climate Change',
    summary: 'Adaptive land use, flood risk mapping and local preparedness.',
    to: '/program-interventions',
    stroke: '#07558B',
  },
  {
    code: 'IV',
    title: 'Economic Empowerment',
    summary: 'Youth skills, cooperative finance and women-led enterprise.',
    to: '/program-interventions',
    stroke: '#6D539E',
  },
]

const INSTITUTIONAL_GATES = [
  {
    eyebrow: 'Live Evidence Desk',
    title: 'Humanitarian Research Observatory',
    description:
      'Track converging crisis indicators, field briefings and cross-county synthesis in one place.',
    to: '/observatory',
    cta: 'Enter Observatory',
  },
  {
    eyebrow: 'Institutional Craft',
    title: 'Capacity Building & Fellowships',
    description:
      'Methods clinics, ethical data mentorship and applied research training for South Sudanese analysts.',
    to: '/capacity-building',
    cta: 'Explore Training',
  },
]

// ======================================================
// HANDWRITING & PAINT-INSPIRED ACCENTS
// ======================================================

function BrushUnderline({ color = '#E5A323', className = 'w-28 h-2.5' }) {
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
        strokeWidth="4.2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 0.92 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M24 15.6C76 12.4 122 12.2 158 14.2"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.45"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

function InkWashCard({ children, accentColor = '#07558B', className = '' }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#FCFDFE] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-24px_rgba(7,56,88,0.28)] ${className}`}
    >
      <svg
        viewBox="0 0 220 120"
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-6 h-28 w-48 opacity-75 transition-transform duration-500 group-hover:scale-105"
      >
        <path
          d="M36 18C92 4 176 10 212 46C188 78 134 94 84 74C52 61 18 42 36 18Z"
          fill={accentColor}
          fillOpacity="0.09"
        />
        <path
          d="M78 12C124 8 176 22 206 54"
          stroke={accentColor}
          strokeOpacity="0.22"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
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
      className="fixed left-0 right-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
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

function EditorialHeading({ eyebrow, title, subtitle, strokeColor = '#E5A323' }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
        {eyebrow}
      </p>
      <h2 className="mt-2.5 font-editorial text-3xl font-semibold leading-[1.15] tracking-tight text-[#073858] sm:text-4xl lg:text-[42px]">
        {title}
      </h2>
      <BrushUnderline color={strokeColor} className="mt-2 h-2.5 w-32" />
      {subtitle && (
        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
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
      className={`group inline-flex items-center gap-2 text-sm font-semibold text-[#07558B] transition-colors hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4 ${className}`}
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

function SoftNotice({ message, actionLabel = 'Explore archive', actionTo = '/research' }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-[#F7FAFC] px-6 py-5 sm:flex-row sm:items-center">
      <p className="font-editorial text-base italic text-[#073858]/85">
        {message}
      </p>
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
          className="h-48 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6"
        >
          <div className="h-2.5 w-24 rounded bg-slate-200" />
          <div className="mt-4 h-5 w-4/5 rounded bg-slate-200" />
          <div className="mt-3 h-3 w-full rounded bg-slate-100" />
          <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

// ======================================================
// 01. 4-SLIDE RESEARCH HERO (BRIGHTER & COMPACT HEIGHT)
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
      className="relative min-h-[520px] overflow-hidden bg-[#062B45] text-white lg:min-h-[580px]"
    >
      {/* Slow cross-fading background photographs with reduced dimness */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={currentSlide.src}
            src={currentSlide.src}
            alt={currentSlide.alt}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.86, scale: 1.0 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.5, ease: 'easeInOut' },
              scale: { duration: 8.5, ease: 'easeOut' },
            }}
            className="h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        {/* Balanced editorial scrim: keeps left copy crisp while letting photography breathe */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05243A]/85 via-[#073858]/48 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#05243A]/70 via-transparent to-[#05243A]/20"
        />
      </div>

      {/* Foreground Research Initiative Copy */}
      <div className="relative z-10 mx-auto flex min-h-[520px] max-w-[1280px] flex-col justify-between px-5 py-11 sm:px-8 lg:min-h-[580px] lg:px-10 lg:py-14">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#05243A]/55 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#E5A323]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white">
              {currentSlide.tag}
            </span>
          </div>

          <h1 className="mt-5 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[56px]">
            Evidence rooted in South Sudan’s lived realities.
          </h1>

          <BrushUnderline color="#E5A323" className="mt-2.5 h-3 w-44" />

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-100 drop-shadow-sm sm:text-[17px]">
            An independent research and policy initiative advancing
            humanitarian action, peacebuilding, climate resilience and
            locally led inquiry across Juba and the states.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to="/research"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
            >
              Explore Research Agendas
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-[#05243A]/55 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#05243A]/75"
            >
              Observatory
            </Link>
          </div>
        </div>

        {/* Bottom slide switcher & dispatch note */}
        <div className="mt-8 flex flex-col gap-3 border-t border-white/20 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-editorial text-sm italic text-[#F8D37D] drop-shadow-sm">
            {currentSlide.caption}
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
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
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-9 bg-[#E5A323]'
                        : 'w-2.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="ml-2 rounded-lg border border-white/30 bg-[#05243A]/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/90 transition-colors hover:bg-[#05243A]/75"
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
// 02. INSTITUTIONAL MANDATE (WITH ARCHIVAL LOGO PLAQUE)
// ======================================================

function MandateSection() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#F7F9FB] via-white to-[#EEF5F9]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#16804A]/[0.06] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[268px_1fr] md:gap-14 md:py-20 lg:px-10">
        <Reveal>
          <div className="relative mx-auto w-full max-w-[268px] md:mx-0">
            <div className="relative rounded-2xl border border-[#07558B]/15 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(7,56,88,0.35)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                <span>Est. 2027</span>
                <span className="text-[#16804A]">Juba, SS</span>
              </div>

              <div className="mt-4 flex min-h-[124px] items-center justify-center rounded-xl bg-[#FAFBFD] px-3 py-2">
                {!logoFailed ? (
                  <img
                    src="/logo/sshrc-logo.jpg"
                    alt="South Sudan Humanitarian Research Centre emblem"
                    onError={() => setLogoFailed(true)}
                    className="max-h-28 w-auto object-contain mix-blend-multiply"
                  />
                ) : (
                  <div className="text-center">
                    <p className="font-editorial text-2xl font-bold text-[#07558B]">
                      SSHRC
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      Research · Evidence · Action
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between pt-1">
                <BrushUnderline color="#E5A323" className="h-2 w-24" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#07558B]/75">
                  Independent
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="max-w-4xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
              Institutional Mandate
            </p>
            <h2 className="mt-2.5 font-editorial text-2xl font-medium leading-snug text-[#073858] sm:text-3xl lg:text-[34px]">
              Credible evidence begins by listening closely to the communities
              who live inside every crisis and transition.
            </h2>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              As an independent, non-profit South Sudanese research and policy
              institution, SSHRC connects county realities, rigorous inquiry and
              public dialogue so humanitarian and development choices reflect
              lived complexity.
            </p>

            {/* Upgraded Mandate Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/about"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#073858] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#07558B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
              >
                <span>Read institutional profile</span>
                <span
                  aria-hidden="true"
                  className="text-[#E5A323] transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[#07558B]/25 bg-white px-5 py-3 text-sm font-semibold text-[#073858] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#16804A]/50 hover:bg-[#F3F8F6] hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
              >
                Partner with our researchers
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// 03. THREE LENSES ON SOUTH SUDAN (WITH IMAGES, NO TOP LINE)
// ======================================================

function LensMedia({ pillar }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative mb-5 h-44 w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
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
          style={{
            background: `linear-gradient(135deg, ${pillar.ink}1F 0%, #07385814 55%, #FAFBFD 100%)`,
          }}
        >
          <span
            className="inline-block h-1.5 w-12 rounded-full"
            style={{ backgroundColor: pillar.ink }}
          />
          <span className="font-editorial text-lg italic text-[#073858]/70">
            {pillar.title}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#073858]/75 via-[#073858]/25 to-transparent px-3.5 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/95">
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
            eyebrow="Core Research Tracks"
            title="Three lenses on South Sudan"
            subtitle="Our mother research agendas anchor fieldwork, policy briefs and multi-year partnerships."
            strokeColor="#16804A"
          />
          <ArrowLink to="/research">Full research directory</ArrowLink>
        </div>
      </Reveal>

      <StaggerContainer className="grid gap-6 md:grid-cols-3">
        {RESEARCH_PILLARS.map((pillar) => (
          <StaggerItem key={pillar.number}>
            <Link to={pillar.to} className="block h-full focus:outline-none">
              <InkWashCard accentColor={pillar.ink} className="h-full p-6 sm:p-7">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="font-editorial text-3xl italic leading-none text-[#073858]/35">
                    {pillar.number}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: pillar.ink }}
                  />
                </div>

                <LensMedia pillar={pillar} />

                <h3 className="font-editorial text-2xl font-semibold text-[#073858] transition-colors group-hover:text-[#07558B]">
                  {pillar.title}
                </h3>

                <p className="mt-2.5 flex-1 text-sm leading-7 text-slate-600">
                  {pillar.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#07558B]">
                  Explore track <span aria-hidden="true">→</span>
                </span>
              </InkWashCard>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="mt-16 border-t border-slate-200 pt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Archive Highlight
            </p>
            <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#073858]">
              Featured Research Programmes
            </h3>
          </div>
          <ArrowLink to="/research">All programmes</ArrowLink>
        </div>

        {loading ? (
          <SkeletonRow />
        ) : error ? (
          <SoftNotice
            message="Featured research programmes are currently catching up with the archive."
            actionLabel="Browse research"
            actionTo="/research"
          />
        ) : items.length === 0 ? (
          <SoftNotice
            message="New featured research briefs will appear here as soon as editors publish them."
            actionLabel="View research tracks"
            actionTo="/research"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/research/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#16804A]">
                    <span>{item.category}</span>
                    {formatDate(item.published_at) && (
                      <span className="font-normal text-slate-400">
                        {formatDate(item.published_at)}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 font-editorial text-xl font-semibold text-[#073858] group-hover:text-[#07558B]">
                    {item.title}
                  </h4>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-600">
                    {item.summary}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#07558B]">
                  Read programme <span aria-hidden="true">→</span>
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
    <section className="border-y border-slate-200/90 bg-[#F4F7F9]">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <EditorialHeading
              eyebrow="Applied Action"
              title="Program interventions"
              subtitle="Four interconnected thematic pillars translating research into community-led execution."
              strokeColor="#07558B"
            />
            <ArrowLink to="/program-interventions">
              Inspect all interventions
            </ArrowLink>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INTERVENTION_PILLARS.map((item) => (
            <Link
              key={item.code}
              to={item.to}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div>
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border font-editorial text-sm italic"
                  style={{
                    borderColor: `${item.stroke}66`,
                    color: item.stroke,
                    backgroundColor: `${item.stroke}10`,
                  }}
                >
                  {item.code}
                </span>
                <h3 className="mt-4 font-editorial text-xl font-semibold text-[#073858] group-hover:text-[#07558B]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                  {item.summary}
                </p>
              </div>
              <span className="mt-6 text-xs font-semibold text-[#16804A]">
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
          <InkWashCard
            key={gate.to}
            accentColor={i === 0 ? '#07558B' : '#16804A'}
            className="p-8"
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#16804A]">
              {gate.eyebrow}
            </p>
            <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#073858]">
              {gate.title}
            </h3>
            <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
              {gate.description}
            </p>
            <div className="mt-6">
              <ArrowLink to={gate.to}>{gate.cta}</ArrowLink>
            </div>
          </InkWashCard>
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
        <div className="lg:col-span-6">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#16804A]">
                Publications Desk
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#073858]">
                Selected Publications
              </h3>
            </div>
            <ArrowLink to="/publications">Full library</ArrowLink>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <SoftNotice
              message="Publications index is momentarily refreshing; the complete catalogue remains available."
              actionLabel="Open library"
              actionTo="/publications"
            />
          ) : publications.length === 0 ? (
            <SoftNotice
              message="Featured briefs will be highlighted here as new editions are released."
              actionLabel="Open library"
              actionTo="/publications"
            />
          ) : (
            <ul className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200 bg-white">
              {publications.slice(0, 3).map((pub) => (
                <li key={pub.id}>
                  <Link
                    to={`/publications/${pub.slug}`}
                    className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-[#F5F9FC]"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#07558B]">
                        {pub.pub_type}
                      </span>
                      <h4 className="mt-1 font-editorial text-lg font-semibold text-[#073858] group-hover:text-[#16804A]">
                        {pub.title}
                      </h4>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-1 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#16804A]"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#16804A]">
                Field Dispatches
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#073858]">
                Latest from Newsroom
              </h3>
            </div>
            <ArrowLink to="/news">All news</ArrowLink>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <SoftNotice
              message="Newsroom highlights are momentarily catching up—visit the newsroom for all dispatches."
              actionLabel="Visit newsroom"
              actionTo="/news"
            />
          ) : news.length === 0 ? (
            <SoftNotice
              message="Fresh dispatches and convenings will surface here as they go live."
              actionLabel="Visit newsroom"
              actionTo="/news"
            />
          ) : (
            <div className="space-y-3.5">
              {news.slice(0, 3).map((article) => (
                <Link
                  key={article.id}
                  to={`/news/${article.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3.5 transition-all hover:border-[#07558B]/35 hover:shadow-sm"
                >
                  {article.cover_image_url && (
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <ParallaxImage
                        src={article.cover_image_url}
                        alt={article.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    {formatDate(article.published_at) && (
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {formatDate(article.published_at)}
                      </p>
                    )}
                    <h4 className="mt-0.5 truncate font-editorial text-base font-semibold text-[#073858] group-hover:text-[#07558B]">
                      {article.title}
                    </h4>
                  </div>
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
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
// HOME (MOTHER PAGE)
// ======================================================

function Home() {
  const [research, setResearch] = useState([])
  const [publications, setPublications] = useState([])
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadHomepageContent() {
      setLoading(true)
      setError(false)

      try {
        const [researchData, publicationsData, newsData] = await Promise.all([
          getFeaturedResearch(3),
          getFeaturedPublications(3),
          getLatestNews(3),
        ])

        if (!active) return
        setResearch(researchData)
        setPublications(publicationsData)
        setNews(newsData)
      } catch (err) {
        console.error('Failed to load homepage feeds:', err)
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadHomepageContent()

    return () => {
      active = false
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <ReadingProgressRule />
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
    </MotionConfig>
  )
}

export default Home