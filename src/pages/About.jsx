import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

// ======================================================
// PROFILE-GROUNDED DATA (SSHRC 2027–2031)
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
    value: 'Lean core + fellows/associates (Y1 est. USD 390,000)',
  },
  { label: 'Review Cycle', value: 'Annual; major review 2029/2030' },
]

const CORE_VALUES = [
  {
    code: '01',
    title: 'Honest Facts',
    note: 'We collect, check, and share facts truthfully.',
  },
  {
    code: '02',
    title: 'Free to Speak',
    note: 'No leader or funder can change our findings.',
  },
  {
    code: '03',
    title: 'Led by Locals',
    note: 'South Sudanese people help pick the questions.',
  },
  {
    code: '04',
    title: 'Keep People Safe',
    note: 'We protect everyone who shares their story.',
  },
  {
    code: '05',
    title: 'Room for All',
    note: 'Women, men, youth, elders, and people with disabilities.',
  },
  {
    code: '06',
    title: 'Open & Answerable',
    note: 'We share how we worked, our limits, and our funding.',
  },
  {
    code: '07',
    title: 'Helpful Work',
    note: 'Our studies aim to solve real everyday problems.',
  },
  {
    code: '08',
    title: 'Always Learning',
    note: 'We share lessons from both wins and mistakes.',
  },
]

const FLAGSHIP_TIMELINE = [
  {
    cadence: 'From 2027',
    title: 'SSHRC Humanitarian Research Observatory',
    detail: 'Online evidence hub built step by step from 2027.',
  },
  {
    cadence: 'Every Year',
    title: 'South Sudan Humanitarian Evidence Report',
    detail: 'Yearly picture of needs, aid, and where more facts are needed.',
  },
  {
    cadence: 'Every Year',
    title: 'South Sudan Peace & Conflict Outlook',
    detail: 'Yearly look at peace talks, local tensions, and community trust.',
  },
  {
    cadence: 'Every 3 Months',
    title: 'SSHRC Research Digest',
    detail: 'Short, easy-to-read notes on new studies for South Sudan.',
  },
  {
    cadence: 'Periodic',
    title: 'South Sudan Governance & Civic Space Report',
    detail: 'Clear checks on public rules, fairness, and citizen voice.',
  },
  {
    cadence: 'Annual / Biennial',
    title: 'South Sudan Climate & Resilience Report',
    detail: 'Facts on floods, farming, rivers, and staying strong.',
  },
]

// ======================================================
// SHARED ACCENTS & RULED PAPER
// ======================================================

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

function SimpleRuledSheet({ label, title, body, note }) {
  return (
    <article
      className="h-full rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(7, 56, 88, 0.05) 35px, rgba(7, 56, 88, 0.05) 36px)',
      }}
    >
      <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#07558B]" />
        <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#07558B]">
          {label}
        </span>
      </div>

      <h2 className="mt-4 font-editorial text-3xl font-bold text-[#073858]">
        {title}
      </h2>

      <p className="mt-3 font-editorial text-xl font-medium leading-9 text-[#073858] sm:text-2xl">
        {body}
      </p>

      <p className="mt-4 text-sm leading-7 text-slate-600">{note}</p>
    </article>
  )
}

function CoreValueCard({ val }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#073858]/[0.07] font-mono text-xs font-bold text-[#073858]">
          {val.code}
        </span>
      </div>

      <h3 className="mt-4 font-editorial text-[22px] font-bold leading-snug text-[#073858]">
        {val.title}
      </h3>
      <p className="mt-2 text-base leading-7 text-slate-600">{val.note}</p>
    </article>
  )
}

// ======================================================
// ABOUT PAGE
// ======================================================

function About() {
  const [logoSrc, setLogoSrc] = useState('/logo/sshrc-logo.png')
  const [logoFailed, setLogoFailed] = useState(false)
  const [heroImgFailed, setHeroImgFailed] = useState(false)

  const handleLogoError = () => {
    if (logoSrc !== '/logo/sshrc-logo.jpg') {
      setLogoSrc('/logo/sshrc-logo.jpg')
    } else {
      setLogoFailed(true)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />

        {/* 01. Hero + Brief SSHRC Intro */}
        <section className="relative overflow-hidden bg-[#05243A] text-white">
          {!heroImgFailed && (
            <img
              src="/images/hero/slide-1-field.jpg"
              alt="Field consultation and evidence dialogue in South Sudan"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/75"
          />

          <div className="relative z-10 mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-10 lg:py-16">
            <Reveal>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#041D30]/70 px-4 py-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5A323]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-white">
                    About SSHRC · 2027–2031
                  </span>
                </div>

                <h1 className="mt-4 font-editorial text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
                  Research that listens.{' '}
                  <span className="text-[#F8D37D]">Facts that help.</span>
                </h1>
                <BrushUnderline color="#E5A323" className="mt-2.5 h-3 w-36" />

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100 sm:text-lg">
                  The South Sudan Humanitarian Research Centre (SSHRC) is a
                  proposed South Sudanese-led, non-profit research center. We
                  gather honest facts from communities and turn them into clear
                  ideas for aid, peace, and growth.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/team"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
                  >
                    Meet Our Team <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    to="/research"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-[#041D30]/70 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#041D30]"
                  >
                    See Research Topics
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-white/25 bg-white p-5 text-[#073858] shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-[#F8FBFE] p-1.5">
                      {!logoFailed ? (
                        <img
                          src={logoSrc}
                          alt="SSHRC logo"
                          onError={handleLogoError}
                          className="max-h-full w-auto object-contain"
                        />
                      ) : (
                        <span className="font-editorial text-sm font-bold text-[#07558B]">
                          SSHRC
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Quick Facts
                      </p>
                      <p className="font-editorial text-lg font-bold text-[#073858]">
                        Founding Draft
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#073858]">
                    Draft
                  </span>
                </div>

                <dl className="mt-3.5 space-y-2.5 text-xs">
                  {DOCUMENT_META.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3"
                    >
                      <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                        {row.label}
                      </dt>
                      <dd className="font-semibold text-[#073858] sm:text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 02. Vision & Mission on Simple Ruled Paper */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="grid gap-8 md:grid-cols-2">
            <Reveal>
              <SimpleRuledSheet
                label="Vision"
                title="What We Hope to See"
                body="A peaceful, strong, and growing South Sudan where aid and development choices use trusted local facts."
                note="Local people should help shape research—not just carry out outside plans."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <SimpleRuledSheet
                label="Mission"
                title="What We Do Every Day"
                body="Gather, build, and share local facts that help improve aid, peace, fair leadership, and lasting jobs in South Sudan."
                note="We connect real life in towns and counties with smart policy and action."
              />
            </Reveal>
          </div>
        </section>

        {/* 03. Core Values (Calm, Simple Palette) */}
        <section className="border-y border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                    Core Values
                  </p>
                  <h2 className="mt-1.5 font-editorial text-4xl font-bold text-[#073858] sm:text-5xl">
                    Rules We Live By
                  </h2>
                  <p className="mt-2 text-base text-slate-600 sm:text-lg">
                    Eight simple promises that guide how we work and partner.
                  </p>
                </div>
                <span className="rounded-full border border-slate-300 bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#073858]">
                  8 core values
                </span>
              </div>
            </Reveal>

            <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((val) => (
                <StaggerItem key={val.code}>
                  <CoreValueCard val={val} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* 04. Flagship Reports (Simple Timeline Design) */}
        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
          <Reveal>
            <div className="mb-10 max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Flagship Reports
              </p>
              <h2 className="mt-1.5 font-editorial text-4xl font-bold text-[#073858] sm:text-5xl">
                Our Planned Report Timeline
              </h2>
              <p className="mt-2 text-base text-slate-600 sm:text-lg">
                Key reports and tools we plan to release as SSHRC grows.
              </p>
            </div>
          </Reveal>

          <div className="relative border-l-2 border-slate-300 pl-6 sm:pl-9">
            <div className="space-y-5">
              {FLAGSHIP_TIMELINE.map((item) => (
                <div key={item.title} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full border-4 border-white bg-[#073858] sm:-left-[43px]"
                  />

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-[#07558B]/40 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-editorial text-2xl font-bold text-[#073858]">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-[#EEF5F9] px-3 py-1 font-mono text-xs font-bold text-[#073858]">
                        {item.cadence}
                      </span>
                    </div>
                    <p className="mt-2 text-base leading-7 text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 05. Polished Get In Touch Section */}
        <section className="border-t border-slate-200 bg-[#05243A] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F8D37D]">
                Get In Touch
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-white">
                Want to talk or partner with us?
              </h2>
              <p className="mt-2 text-base leading-7 text-slate-200">
                SSHRC is still in its founding consultation stage. We welcome
                ideas from researchers, universities, local groups, and
                partners.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/team"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                View Team
              </Link>
              <Link
                to="/contact#enquiry-form"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-6 py-3.5 text-sm font-bold text-[#05243A] transition-colors hover:bg-[#F8D37D]"
              >
                Send a Message <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default About