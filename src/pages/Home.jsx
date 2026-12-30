
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  MotionConfig,
  motion,
} from 'motion/react'

import SEO from '../components/seo/SEO'
import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

import {
  getFeaturedPublications,
  getFeaturedResearch,
  getLatestNews,
} from '../services/content'

import { supabase } from '../services/supabase'

const SITE_URL = 'https://www.sshrc-ss.org'

/* =========================================================
   HOMEPAGE CONTENT
========================================================= */

const HERO_SLIDES = [
  {
    src: '/images/hero/slide-1-field.jpg',
    alt: 'Community members and humanitarian workers taking part in a field discussion in South Sudan',
    eyebrow: 'Research grounded in communities',
    caption:
      'Listening to communities. Understanding the evidence. Informing action.',
  },
  {
    src: '/images/hero/slide-2-peace.jpg',
    alt: 'Community dialogue supporting peacebuilding and local leadership',
    eyebrow: 'Peace, governance and recovery',
    caption:
      'Supporting informed dialogue and locally grounded solutions.',
  },
  {
    src: '/images/hero/slide-3-climate.jpg',
    alt: 'Wetlands and floodplain landscape in South Sudan',
    eyebrow: 'Climate, environment and livelihoods',
    caption:
      'Making environmental information useful for communities and decision-makers.',
  },
  {
    src: '/images/hero/slide-4-observatory.jpg',
    alt: 'Researchers reviewing evidence and information for policy and programmes',
    eyebrow: 'Evidence for better decisions',
    caption:
      'Turning reliable information into practical public value.',
  },
]

const THEMES = [
  {
    number: '01',
    title: 'Humanitarian action',
    description:
      'Research on displacement, vulnerability, access to assistance, protection and the factors shaping people’s wellbeing during crises.',
    image: '/images/lenses/humanitarian-action.jpg',
    alt: 'Humanitarian field work and community engagement in South Sudan',
    to: '/research',
    accent: 'border-t-[#0876A8]',
    label: 'People · Protection · Response',
  },
  {
    number: '02',
    title: 'Peace, governance and recovery',
    description:
      'Evidence on peacebuilding, local governance, social cohesion, accountability and pathways towards sustainable recovery.',
    image: '/images/lenses/peace-governance.jpg',
    alt: 'Community dialogue and local governance meeting',
    to: '/research',
    accent: 'border-t-[#23845B]',
    label: 'Peace · Institutions · Recovery',
  },
  {
    number: '03',
    title: 'Climate, environment and livelihoods',
    description:
      'Understanding climate risks, flooding, food systems, natural resources and the livelihoods that sustain communities.',
    image: '/images/lenses/climate-development.jpg',
    alt: 'Floodplain and wetland landscape in South Sudan',
    to: '/research',
    accent: 'border-t-[#D49A24]',
    label: 'Climate · Food systems · Livelihoods',
  },
]

const PROGRAMMES = [
  {
    number: '01',
    title: 'Food security and livelihoods',
    description:
      'Evidence and practical approaches that strengthen food systems, household resilience and livelihood opportunities.',
  },
  {
    number: '02',
    title: 'Peacebuilding and social cohesion',
    description:
      'Locally informed approaches to dialogue, conflict sensitivity, trust and peaceful community relations.',
  },
  {
    number: '03',
    title: 'Climate resilience and preparedness',
    description:
      'Research and information that help communities and institutions understand and prepare for environmental risks.',
  },
  {
    number: '04',
    title: 'Research capacity and skills',
    description:
      'Opportunities to strengthen research practice, responsible data use and locally led knowledge production.',
  },
]

const GATEWAYS = [
  {
    eyebrow: 'Information and analysis',
    title: 'Humanitarian Observatory',
    description:
      'Explore published information, field observations and monitoring resources that support a clearer understanding of humanitarian and environmental conditions.',
    to: '/observatory',
    action: 'Explore the observatory',
    number: '01',
  },
  {
    eyebrow: 'Learning and professional development',
    title: 'Capacity building',
    description:
      'Discover learning initiatives designed to strengthen research skills, ethical practice, data literacy and the contribution of South Sudanese researchers.',
    to: '/capacity-building',
    action: 'Explore learning opportunities',
    number: '02',
  },
]

/* =========================================================
   UTILITIES
========================================================= */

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

function safeImageUrl(value) {
  if (typeof value !== 'string') return null

  const url = value.trim()

  if (
    /^https?:\/\//i.test(url) ||
    url.startsWith('/')
  ) {
    return url
  }

  return null
}

function getItemDate(item) {
  return (
    item.published_at ||
    item.publishedAt ||
    item.created_at ||
    null
  )
}

function getItemImage(item) {
  return (
    item.cover_image_url ||
    item.coverImageUrl ||
    item.cover_url ||
    item.image_url ||
    ''
  )
}

function getItemSummary(item) {
  return (
    item.summary ||
    item.excerpt ||
    item.description ||
    ''
  )
}

/* =========================================================
   IMAGE COMPONENT
========================================================= */

function ImageOrFallback({
  src,
  alt,
  className = '',
  priority = false,
}) {
  const [failed, setFailed] = useState(false)

  const cleanSrc = safeImageUrl(src)

  useEffect(() => {
    setFailed(false)
  }, [cleanSrc])

  if (!cleanSrc || failed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-gradient-to-br from-[#0B3550] via-[#17627B] to-[#287B62] ${className}`}
      >
        <span className="font-serif text-3xl font-semibold tracking-[0.18em] text-white/70">
          SSHRC
        </span>
      </div>
    )
  }

  return (
    <img
      src={cleanSrc}
      alt={alt || ''}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}

/* =========================================================
   SECTION INTRODUCTION
========================================================= */

function SectionIntro({
  eyebrow,
  title,
  description,
  action,
  to,
}) {
  return (
    <div className="mb-10 flex flex-col gap-5 border-b border-slate-200 pb-7 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
          {eyebrow}
        </p>

        <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#123B52] sm:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {description}
          </p>
        )}
      </div>

      {action && to && (
        <Link
          to={to}
          className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-[#07558B] transition hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D49A24] focus-visible:ring-offset-4"
        >
          {action}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  )
}

/* =========================================================
   HERO SECTION
========================================================= */

function Hero() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const slide = HERO_SLIDES[active]

  useEffect(() => {
    if (paused) return undefined

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % HERO_SLIDES.length)
    }, 7000)

    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <section
      aria-label="SSHRC introduction"
      className="relative isolate min-h-[590px] overflow-hidden bg-[#092C42] text-white lg:min-h-[650px]"
    >
      {/* Background slideshow */}
      <div className="absolute inset-0 -z-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            initial={{ opacity: 0, scale: 1.025 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="h-full w-full object-cover"
            fetchPriority={active === 0 ? 'high' : 'auto'}
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-[#061F31]/95 via-[#092C42]/80 to-[#092C42]/25" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#061F31]/75 via-transparent to-[#061F31]/20" />
      </div>

      <div className="mx-auto flex min-h-[590px] max-w-[1320px] flex-col justify-center px-5 py-16 sm:px-8 lg:min-h-[650px] lg:px-12">
        <div className="max-w-4xl">
          <motion.p
            key={slide.eyebrow}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 border-l-2 border-[#D9A52B] pl-4 text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]"
          >
            {slide.eyebrow}
          </motion.p>

          <h1 className="mt-7 max-w-4xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[4.4rem]">
            Research that listens.{' '}
            <span className="text-[#E8C36B]">
              Evidence that matters.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-slate-100 sm:text-lg">
            The South Sudan Humanitarian Research Centre advances
            locally grounded research and accessible evidence to
            inform humanitarian action, peacebuilding and
            sustainable development.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/research"
              className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C36B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#092C42]"
            >
              Explore our research
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/about"
              className="inline-flex min-h-12 items-center justify-center border border-white/65 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C36B]"
            >
              About SSHRC
            </Link>
          </div>
        </div>

        {/* Slideshow caption and controls */}
        <div className="mt-16 flex flex-col gap-5 border-t border-white/25 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p
            className="max-w-2xl text-sm font-medium text-white/90"
            aria-live="polite"
          >
            {slide.caption}
          </p>

          <div
            className="flex items-center gap-3"
            aria-label="Hero slideshow controls"
          >
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show slide ${index + 1}: ${item.eyebrow}`}
                  aria-pressed={active === index}
                  className={`h-2 rounded-full transition-all ${
                    active === index
                      ? 'w-8 bg-[#E8C36B]'
                      : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              className="border border-white/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white hover:bg-white/10"
            >
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   INSTITUTIONAL MANDATE
========================================================= */

function Mandate() {
  return (
    <section className="bg-[#F3F6F7]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.7fr] lg:items-center lg:px-12 lg:py-20">
        <Reveal>
          <div className="flex min-h-[230px] flex-col justify-between border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              <span>Institutional profile</span>
              <span>South Sudan</span>
            </div>

            <div className="flex flex-1 items-center justify-center py-8">
              <img
                src="/logo/sshrc-logo.jpg"
                alt="South Sudan Humanitarian Research Centre logo"
                loading="lazy"
                className="max-h-32 max-w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="h-1 w-16 bg-[#D9A52B]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#123B52]">
                Research · Evidence · Action
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
              Who we are
            </p>

            <h2 className="mt-3 max-w-3xl font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
              Local knowledge. Rigorous research. Evidence for action.
            </h2>

            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700">
              The South Sudan Humanitarian Research Centre (SSHRC)
              is an independent research initiative focused on
              generating and sharing knowledge on the issues
              affecting communities across South Sudan. We connect
              community perspectives, field-based observations and
              research to support informed discussion, responsible
              programming and better decision-making.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 bg-[#123B52] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#07558B]"
              >
                Discover our mandate
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/team"
                className="inline-flex items-center gap-2 border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#123B52] transition hover:border-[#16804A]"
              >
                Meet the team
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* =========================================================
   RESEARCH PRIORITIES
========================================================= */

function ResearchThemes() {
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
      <Reveal>
        <SectionIntro
          eyebrow="Our research priorities"
          title="Understanding the issues shaping lives across South Sudan"
          description="Our work brings together community perspectives and research across interconnected humanitarian, social, environmental and development priorities."
          action="View all research"
          to="/research"
        />
      </Reveal>

      <StaggerContainer className="grid gap-6 md:grid-cols-3">
        {THEMES.map((theme) => (
          <StaggerItem key={theme.number}>
            <Link
              to={theme.to}
              className={`group flex h-full flex-col border border-slate-200 border-t-4 ${theme.accent} bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_-28px_rgba(9,44,66,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D49A24]`}
            >
              <div className="relative h-52 overflow-hidden bg-slate-100">
                <ImageOrFallback
                  src={theme.image}
                  alt={theme.alt}
                  className="h-full w-full transition duration-700 group-hover:scale-105"
                />

                <span className="absolute left-4 top-4 bg-white px-3 py-1.5 text-xs font-bold tracking-widest text-[#123B52]">
                  {theme.number}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#23845B]">
                  {theme.label}
                </p>

                <h3 className="mt-3 font-serif text-2xl font-semibold text-[#123B52] group-hover:text-[#07558B]">
                  {theme.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                  {theme.description}
                </p>

                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#07558B]">
                  Explore theme
                  <span
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}

/* =========================================================
   PROGRAMME AREAS
========================================================= */

function ProgrammeAreas() {
  return (
    <section className="bg-[#F3F6F7]">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <Reveal>
          <SectionIntro
            eyebrow="From evidence to action"
            title="Connecting research with practical priorities"
            description="Research is most useful when it helps people understand choices, strengthen local responses and identify opportunities for change."
            action="Explore our work"
            to="/program-interventions"
          />
        </Reveal>

        <div className="grid gap-x-10 md:grid-cols-2">
          {PROGRAMMES.map((item) => (
            <Reveal key={item.number}>
              <Link
                to="/program-interventions"
                className="group flex gap-5 border-b border-slate-200 py-7 first:pt-2 hover:border-[#16804A]"
              >
                <span className="pt-1 font-serif text-2xl font-semibold text-[#C18A20]">
                  {item.number}
                </span>

                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#123B52] group-hover:text-[#07558B]">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>

                <span
                  className="ml-auto pt-1 text-lg text-[#16804A] transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   OBSERVATORY AND CAPACITY BUILDING
========================================================= */

function InstitutionalGateways({ hotspots }) {
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
      <Reveal>
        <SectionIntro
          eyebrow="Explore our platforms"
          title="Knowledge and resources for informed decisions"
          description="Access research outputs, monitoring resources and learning opportunities from across the Centre’s areas of work."
        />
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2">
        {GATEWAYS.map((item) => (
          <Reveal key={item.number}>
            <Link
              to={item.to}
              className="group flex h-full flex-col border border-slate-200 bg-white p-7 transition hover:border-[#16804A] hover:shadow-lg sm:p-9"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.17em] text-[#23845B]">
                  {item.eyebrow}
                </span>

                <span className="font-serif text-3xl text-slate-200">
                  {item.number}
                </span>
              </div>

              <h3 className="mt-8 font-serif text-2xl font-semibold text-[#123B52] sm:text-3xl">
                {item.title}
              </h3>

              <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                {item.description}
              </p>

              <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#07558B]">
                {item.action}
                <span
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Published monitoring highlights */}
      {hotspots.length > 0 && (
        <div className="mt-10 border border-slate-200 bg-[#F7F9FA] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#23845B]">
                Published monitoring updates
              </p>

              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#123B52]">
                Flood and environmental watch locations
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Selected locations with published updates from the observatory.
              </p>
            </div>

            <Link
              to="/observatory"
              className="text-sm font-bold text-[#07558B] hover:text-[#16804A]"
            >
              View observatory →
            </Link>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {hotspots.map((spot) => (
              <Link
                key={spot.id}
                to="/observatory"
                className="border border-slate-200 bg-white p-4 transition hover:border-[#07558B]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {spot.state || 'South Sudan'}
                  </span>

                  {spot.severity && (
                    <span className="bg-[#F3F6F7] px-2 py-1 text-[10px] font-bold uppercase text-[#07558B]">
                      {spot.severity}
                    </span>
                  )}
                </div>

                <h4 className="mt-2 font-semibold text-[#123B52]">
                  {spot.name}
                </h4>

                {spot.summary && (
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                    {spot.summary}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

/* =========================================================
   RESEARCH, PUBLICATIONS AND NEWS PREVIEWS
========================================================= */

function ContentPreview({
  title,
  eyebrow,
  to,
  action,
  items,
  loading,
  error,
  emptyMessage,
  kind,
}) {
  return (
    <section className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mb-9 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              {eyebrow}
            </p>

            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#123B52]">
              {title}
            </h2>
          </div>

          <Link
            to={to}
            className="text-sm font-bold text-[#07558B] hover:text-[#16804A]"
          >
            {action} →
          </Link>
        </div>

        {loading ? (
          <div
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-4"
            aria-label={`Loading ${title.toLowerCase()}`}
          >
            {[0, 1, 2, 3].map((number) => (
              <div
                key={number}
                className="h-64 animate-pulse border border-slate-200 bg-slate-50"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="status"
            className="border border-slate-200 bg-[#F7F9FA] p-6 text-sm text-slate-600"
          >
            This content is temporarily unavailable. Please visit the full section to explore available resources.
          </div>
        ) : items.length === 0 ? (
          <div className="border border-slate-200 bg-[#F7F9FA] p-6 text-sm text-slate-600">
            {emptyMessage}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => {
              const date = formatDate(getItemDate(item))
              const image = getItemImage(item)
              const summary = getItemSummary(item)

              const href =
                kind === 'research'
                  ? item.slug
                    ? `/research/${item.slug}`
                    : '/research'
                  : kind === 'publication'
                    ? item.slug
                      ? `/publications/${item.slug}`
                      : '/publications'
                    : item.slug
                      ? `/news/${item.slug}`
                      : '/news'

              const category =
                item.type ||
                item.category ||
                item.programme ||
                (kind === 'news' ? 'News' : 'Research')

              return (
                <Link
                  key={item.id}
                  to={href}
                  className="group flex min-h-[285px] flex-col border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-[#07558B] hover:shadow-md"
                >
                  {image && (
                    <div className="h-40 overflow-hidden border-b border-slate-200 bg-slate-100">
                      <ImageOrFallback
                        src={image}
                        alt={item.title || ''}
                        className="h-full w-full transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#23845B]">
                      <span>{category}</span>

                      {date && (
                        <time
                          dateTime={getItemDate(item)}
                          className="font-medium tracking-normal text-slate-400"
                        >
                          {date}
                        </time>
                      )}
                    </div>

                    <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-[#123B52] group-hover:text-[#07558B]">
                      {item.title}
                    </h3>

                    {summary && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                        {summary}
                      </p>
                    )}

                    <span className="mt-auto pt-5 text-xs font-bold text-[#07558B]">
                      Read more →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

/* =========================================================
   PARTNERSHIP CALL TO ACTION
========================================================= */

function PartnershipCallout() {
  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">
      {/* Decorative background elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 -z-10 h-[420px] w-[420px] rounded-full border border-white/[0.07]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 -z-10 h-[300px] w-[300px] rounded-full border border-white/[0.07]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 -z-10 h-full w-1/3 bg-gradient-to-l from-[#07558B]/20 to-transparent"
      />

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#E5A323]" />

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]">
                Work with SSHRC
              </p>
            </div>

            <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.2] tracking-tight text-white sm:text-4xl lg:text-[2.8rem]">
              Stronger evidence begins with collaboration.
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/85 sm:text-base">
              We welcome constructive engagement with researchers,
              communities, institutions and organisations working
              to understand and address the challenges facing
              South Sudan.
            </p>
          </div>

          <div className="lg:justify-self-end">
            <Link
              to="/contact"
              className="group inline-flex min-h-[52px] items-center justify-center gap-4 bg-[#16804A] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#11683C] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4 focus-visible:ring-offset-[#092C42]"
            >
              Discuss a collaboration

              <span
                aria-hidden="true"
                className="text-lg transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
            South Sudan Humanitarian Research Centre
          </p>

          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
            Research · Evidence · Action
          </p>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   DATA FALLBACKS
========================================================= */

async function fetchResearchFallback() {
  const { data, error } = await supabase
    .from('research_items')
    .select(
      'id, title, slug, programme, summary, cover_image_url, is_featured, published_at, created_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', {
      ascending: false,
      nullsFirst: false,
    })
    .limit(3)

  if (error) throw error

  return (data || []).map((row) => ({
    ...row,
    category: row.programme || 'Research',
  }))
}

async function fetchPublicationsFallback() {
  const { data, error } = await supabase
    .from('publications')
    .select(
      'id, title, slug, category, summary, cover_image_url, file_url, external_url, published_at, created_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', {
      ascending: false,
      nullsFirst: false,
    })
    .limit(4)

  if (error) throw error

  return (data || []).map((row) => ({
    ...row,
    type: row.category || 'Report',
  }))
}

async function fetchNewsFallback() {
  const { data, error } = await supabase
    .from('news_articles')
    .select(
      'id, title, slug, category, excerpt, cover_image_url, is_featured, published_at, created_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', {
      ascending: false,
      nullsFirst: false,
    })
    .limit(4)

  if (error) throw error

  return data || []
}

async function fetchPublishedHotspots() {
  const { data, error } = await supabase
    .from('flood_hotspots')
    .select(
      'id, slug, name, state, severity, summary, updated_at'
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .limit(3)

  if (error) throw error

  return data || []
}

/* =========================================================
   HOMEPAGE DATA LOADER
========================================================= */

async function resolveRows(result, fallback) {
  if (
    result.status === 'fulfilled' &&
    Array.isArray(result.value) &&
    result.value.length > 0
  ) {
    return {
      rows: result.value,
      error: false,
    }
  }

  try {
    return {
      rows: await fallback(),
      error: false,
    }
  } catch {
    return {
      rows: [],
      error: result.status === 'rejected',
    }
  }
}

/* =========================================================
   HOMEPAGE
========================================================= */

export default function Home() {
  const [research, setResearch] = useState([])
  const [publications, setPublications] = useState([])
  const [news, setNews] = useState([])
  const [hotspots, setHotspots] = useState([])

  const [loading, setLoading] = useState(true)

  const [errors, setErrors] = useState({
    research: false,
    publications: false,
    news: false,
  })

  useEffect(() => {
    let active = true

    async function loadHomeContent() {
      setLoading(true)

      const results = await Promise.allSettled([
        typeof getFeaturedResearch === 'function'
          ? getFeaturedResearch(3)
          : fetchResearchFallback(),

        typeof getFeaturedPublications === 'function'
          ? getFeaturedPublications(4)
          : fetchPublicationsFallback(),

        typeof getLatestNews === 'function'
          ? getLatestNews(4)
          : fetchNewsFallback(),

        fetchPublishedHotspots(),
      ])

      if (!active) return

      const [
        researchResult,
        publicationResult,
        newsResult,
      ] = await Promise.all([
        resolveRows(results[0], fetchResearchFallback),
        resolveRows(results[1], fetchPublicationsFallback),
        resolveRows(results[2], fetchNewsFallback),
      ])

      if (!active) return

      setResearch(researchResult.rows.slice(0, 3))
      setPublications(publicationResult.rows.slice(0, 4))
      setNews(newsResult.rows.slice(0, 4))

      setHotspots(
        results[3].status === 'fulfilled' &&
          Array.isArray(results[3].value)
          ? results[3].value
          : []
      )

      setErrors({
        research: researchResult.error,
        publications: publicationResult.error,
        news: newsResult.error,
      })

      setLoading(false)
    }

    loadHomeContent()

    return () => {
      active = false
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white text-[#123B52]">
        {/* Homepage SEO */}
        <SEO
          title="South Sudan Humanitarian Research Centre | Research, Evidence and Action"
          description="The South Sudan Humanitarian Research Centre (SSHRC) advances locally grounded research and accessible evidence on humanitarian action, peacebuilding, climate resilience and sustainable development."
          canonical={`${SITE_URL}/`}
          keywords="South Sudan research, humanitarian research South Sudan, humanitarian action, peacebuilding, climate resilience, South Sudan development, humanitarian data, local research, South Sudan Humanitarian Research Centre"
        />

        <Hero />

        <Mandate />

        <ResearchThemes />

        <ContentPreview
          title="Featured research"
          eyebrow="Selected work"
          to="/research"
          action="Explore all research"
          items={research}
          loading={loading}
          error={errors.research}
          emptyMessage="Featured research projects will appear here as they are published."
          kind="research"
        />

        <ProgrammeAreas />

        <InstitutionalGateways hotspots={hotspots} />

        <ContentPreview
          title="Research and publications"
          eyebrow="Knowledge products"
          to="/publications"
          action="Browse the publication library"
          items={publications}
          loading={loading}
          error={errors.publications}
          emptyMessage="Research reports, policy briefs and other publications will appear here when they are published."
          kind="publication"
        />

        <ContentPreview
          title="Latest from SSHRC"
          eyebrow="News and insights"
          to="/news"
          action="View all updates"
          items={news}
          loading={loading}
          error={errors.news}
          emptyMessage="News, announcements and field updates will appear here when they are published."
          kind="news"
        />

        <PartnershipCallout />
      </div>
    </MotionConfig>
  )
}
