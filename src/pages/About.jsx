import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

// ======================================================
// PROFILE-GROUNDED DATA (BRIEF, NON-REPETITIVE)
// ======================================================

const DOCUMENT_META = [
  { label: 'Headquarters', value: 'Juba, Republic of South Sudan' },
  { label: 'Strategic Period', value: '1 Jan 2027 – 31 Dec 2031' },
  {
    label: 'Nature',
    value: 'Independent, non-profit, non-partisan, non-proselytizing',
  },
  {
    label: 'Model',
    value: 'Lean core + associates/fellows (Y1 est. USD 390,000)',
  },
  { label: 'Review Cycle', value: 'Annual; comprehensive 2029/2030' },
]

const CORE_VALUES = [
  { code: '01', title: 'Research integrity', note: 'Honest, credible evidence.', accent: '#07558B' },
  { code: '02', title: 'Independence', note: 'Protected from political or donor pressure.', accent: '#16804A' },
  { code: '03', title: 'Local ownership', note: 'South Sudanese-led questions and framing.', accent: '#E5A323' },
  { code: '04', title: 'Do no harm', note: 'Participant dignity and safety first.', accent: '#073858' },
  { code: '05', title: 'Inclusion', note: 'Gender, age, disability and displacement.', accent: '#16804A' },
  { code: '06', title: 'Accountability', note: 'Transparent methods, limits and funding.', accent: '#07558B' },
  { code: '07', title: 'Practical relevance', note: 'Built to inform decisions and action.', accent: '#E5A323' },
  { code: '08', title: 'Learning', note: 'Publishes lessons from success and failure.', accent: '#073858' },
]

const FLAGSHIP_PRODUCTS = [
  { title: 'South Sudan Humanitarian Evidence Report', cadence: 'Annual' },
  { title: 'South Sudan Peace & Conflict Outlook', cadence: 'Annual' },
  { title: 'South Sudan Governance & Civic Space Report', cadence: 'Periodic' },
  { title: 'South Sudan Climate & Resilience Report', cadence: 'Annual / Biennial' },
  { title: 'SSHRC Research Digest', cadence: 'Quarterly' },
  { title: 'SSHRC Humanitarian Research Observatory', cadence: 'From 2027' },
]

const TEAM_ROLES = [
  {
    role: 'Executive Director (proposed)',
    detail: 'Leads institutional execution, reporting and partner coordination.',
    tag: 'Leadership',
  },
  {
    role: 'Research & Policy Lead',
    detail: 'Coordinates the six thematic programmes, briefs and evaluations.',
    tag: 'Research',
  },
  {
    role: 'Research Methods, Data & MEL Unit',
    detail: 'Supports survey design, ethics, datasets and monitoring.',
    tag: 'Methods',
  },
  {
    role: 'Communications & Knowledge Unit',
    detail: 'Translates evidence into digests, dashboards and policy dialogue.',
    tag: 'Knowledge',
  },
  {
    role: 'Fellows & Associate Researchers',
    detail: 'South Sudanese analysts and specialists scaling with project demand.',
    tag: 'Network',
  },
]

// ======================================================
// SHARED HOME-HARMONIZED ACCENTS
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
      className="fixed left-0 right-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
    />
  )
}

function RuledA4Sheet({ folio, title, accent = '#07558B', body, caption }) {
  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#073858]/15 bg-[#FFFDF8] shadow-[0_20px_44px_-24px_rgba(7,56,88,0.34)] transition-transform duration-300 hover:-translate-y-1">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(7, 56, 88, 0.085) 31px, rgba(7, 56, 88, 0.085) 32px)',
          backgroundPosition: '0 58px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-11 top-0 w-px bg-rose-300/60 sm:left-14"
      />

      <div className="relative z-10 py-6 pl-14 pr-6 sm:py-7 sm:pl-20 sm:pr-8">
        <div className="flex items-center justify-between gap-2 border-b border-[#073858]/15 pb-2.5">
          <span
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            {folio}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
            A4 · 2027–2031
          </span>
        </div>

        <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#073858] sm:text-[26px]">
          {title}
        </h2>

        <p className="mt-3 font-editorial text-lg leading-[2rem] text-[#1E2E3B] sm:text-xl">
          {body}
        </p>

        <p className="mt-5 text-xs leading-6 text-slate-500">{caption}</p>
      </div>
    </article>
  )
}

function ValueCard({ val, index }) {
  const offsetClass = index % 2 === 1 ? 'lg:translate-y-2' : ''

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-22px_rgba(7,56,88,0.35)] ${offsetClass}`}
    >
      {/* Left accent spine */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ backgroundColor: val.accent }}
      />

      {/* Corner ink wash */}
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 opacity-80 transition-transform duration-500 group-hover:scale-110"
      >
        <circle cx="70" cy="50" r="42" fill={val.accent} fillOpacity="0.08" />
      </svg>

      <div className="relative z-10 pl-2">
        <div className="flex items-center justify-between">
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-[11px] font-bold text-white"
            style={{ backgroundColor: val.accent }}
          >
            {val.code}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 transition-colors group-hover:bg-[#E5A323]" />
        </div>

        <h3 className="mt-3.5 font-editorial text-lg font-semibold text-[#073858]">
          {val.title}
        </h3>
        <p className="mt-1.5 text-xs leading-6 text-slate-600">{val.note}</p>
      </div>
    </article>
  )
}

// ======================================================
// ABOUT PAGE
// ======================================================

function About() {
  const [logoFailed, setLogoFailed] = useState(false)
  const [heroImgFailed, setHeroImgFailed] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />

        {/* 01. Hero with Background Image + Document Control */}
        <section className="relative overflow-hidden bg-[#062B45] text-white">
          {!heroImgFailed && (
            <img
              src="/images/hero/slide-1-field.jpg"
              alt="Field consultation and evidence dialogue in South Sudan"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#05243A]/90 via-[#073858]/72 to-[#05243A]/65"
          />

          <div className="relative z-10 mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-10 lg:py-16">
            <Reveal>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#05243A]/55 px-3.5 py-1 backdrop-blur-xs">
                  <span className="h-2 w-2 rounded-full bg-[#E5A323]" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
                    Founding Profile · 2027–2031
                  </span>
                </div>

                <h1 className="mt-4 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
                  Research that listens.{' '}
                  <span className="text-[#F8D37D]">Evidence that matters.</span>
                </h1>
                <BrushUnderline color="#E5A323" className="mt-2.5 h-2.5 w-36" />

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
                  SSHRC is proposed as an independent, non-profit,
                  non-partisan, South Sudanese-led research and policy
                  institution connecting community realities with decisions.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/research"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
                  >
                    Research Agendas <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#05243A]/55 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-[#05243A]/80"
                  >
                    Contact
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-white/20 bg-white/95 p-5 text-[#073858] shadow-xl backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-14 items-center justify-center rounded-lg bg-[#FAFBFD] p-1.5">
                      {!logoFailed ? (
                        <img
                          src="/logo/sshrc-logo.jpg"
                          alt="SSHRC emblem"
                          onError={() => setLogoFailed(true)}
                          className="max-h-full w-auto object-contain mix-blend-multiply"
                        />
                      ) : (
                        <span className="font-editorial text-sm font-bold text-[#07558B]">
                          SSHRC
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                        Document Control
                      </p>
                      <p className="font-editorial text-base font-semibold text-[#073858]">
                        Founding Draft
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                    Pending Approval
                  </span>
                </div>

                <dl className="mt-3.5 space-y-2 text-xs">
                  {DOCUMENT_META.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        {row.label}
                      </dt>
                      <dd className="font-medium text-[#073858] sm:text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 02. Vision & Mission on Ruled A4 Sheets */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="grid gap-8 md:grid-cols-2">
            <Reveal>
              <RuledA4Sheet
                folio="Folio 01 · Vision"
                title="Our Vision"
                accent="#16804A"
                body="A peaceful, resilient and prosperous South Sudan where humanitarian and development decisions are informed by credible local evidence."
                caption="Anchored in localization beyond implementation—so national actors shape knowledge ownership and use."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <RuledA4Sheet
                folio="Folio 02 · Mission"
                title="Our Mission"
                accent="#07558B"
                body="To generate, strengthen and translate locally grounded evidence into knowledge, policies and practical solutions that improve humanitarian action, peacebuilding, governance, resilience and sustainable development in South Sudan."
                caption="Operating along a research-to-policy-to-practice chain from community realities to learning."
              />
            </Reveal>
          </div>
        </section>

        {/* 03. Core Values (Creative Spine + Ink-Wash Cards) */}
        <section className="border-y border-slate-200/80 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
            <Reveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                    Core Values
                  </p>
                  <h2 className="mt-1.5 font-editorial text-3xl font-semibold text-[#073858]">
                    Standards guiding inquiry and partnerships.
                  </h2>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] text-slate-600">
                  8 founding commitments
                </span>
              </div>
            </Reveal>

            <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((val, idx) => (
                <StaggerItem key={val.code}>
                  <ValueCard val={val} index={idx} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* 04. Flagship Outputs & Team */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Flagship Outputs */}
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                Flagship Outputs
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                Planned institutional series.
              </h2>

              <ul className="mt-5 space-y-2.5">
                {FLAGSHIP_PRODUCTS.map((item, idx) => (
                  <li
                    key={item.title}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-[#FCFDFE] px-4 py-3.5 transition-colors hover:border-[#07558B]/35 hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[#07558B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-[#073858]">
                        {item.title}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#EEF5F9] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#07558B]">
                      {item.cadence}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Team (replaces Governance committees) */}
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#07558B]">
                Team
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                Proposed founding team.
              </h2>

              <div className="mt-5 space-y-2.5">
                {TEAM_ROLES.map((member) => (
                  <div
                    key={member.role}
                    className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#16804A]/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#073858]">
                        {member.role}
                      </h3>
                      <span className="rounded-full border border-[#16804A]/20 bg-[#16804A]/8 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16804A]">
                        {member.tag}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-6 text-slate-600">
                      {member.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 05. Consultation Note */}
        <section className="border-t border-slate-200 bg-[#073858] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 py-11 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="max-w-2xl text-sm leading-7 text-slate-200">
              Establishment remains subject to consultation, registration and
              institutional approval. We welcome dialogue with South Sudanese
              researchers, universities, civil society and partners.
            </p>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-3 text-sm font-semibold text-[#073858] transition-colors hover:bg-[#F1B43B]"
            >
              Get in touch <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default About