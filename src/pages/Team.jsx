import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

// ======================================================
// DATA (REPLACE NAMES, BIOS & PHOTOS WHEN CONFIRMED)
// ======================================================

const FEATURED_LEAD = {
  name: 'Executive Director (Proposed)',
  role: 'Executive Director, SSHRC — South Sudan',
  tag: 'Leadership',
  status: 'Proposed',
  image: '/images/team/placeholder-director.jpg',
  shortBio:
    'Leads institutional execution, research independence, partnerships, and accountability across Juba and the states.',
  fullBio:
    'The Executive Director serves as the head of management (ex officio, non-voting on the Board), overseeing daily operations, partner coordination, resource mobilization, and delivery of SSHRC’s 2027–2031 strategic plan across all research programmes and operations units.',
}

const BOARD_MEMBERS = [
  {
    name: 'Board Chair',
    status: 'To Be Confirmed',
    role: 'Chair, Board of Directors',
    tag: 'Governance',
    image: '/images/team/board-chair.jpg',
    bio: 'Provides strategic oversight, leads governance, and protects SSHRC’s independence.',
  },
  {
    name: 'Vice Chair',
    status: 'To Be Confirmed',
    role: 'Vice Chair, Board of Directors',
    tag: 'Oversight',
    image: '/images/team/board-vice-chair.jpg',
    bio: 'Supports the Chair and coordinates delegated board governance functions.',
  },
  {
    name: 'Finance & Audit Lead',
    status: 'To Be Confirmed',
    role: 'Treasurer & Finance Committee Chair',
    tag: 'Finance',
    image: '/images/team/board-finance.jpg',
    bio: 'Oversees financial controls, annual audits, budgeting, and institutional risk.',
  },
  {
    name: 'Ethics & Quality Lead',
    status: 'To Be Confirmed',
    role: 'Research & Ethics Committee Chair',
    tag: 'Ethics',
    image: '/images/team/board-ethics.jpg',
    bio: 'Safeguards research integrity, participant protection, and honest reporting.',
  },
]

const PROGRAMME_TRACKS = [
  {
    consultant: 'Peace, Security & Social Cohesion Consultant',
    officers: 'Peacebuilding Researchers / Officers',
    support: 'Assistants / Volunteers',
    accent: '#16804A',
  },
  {
    consultant: 'Climate Change Research Consultant',
    officers: 'Climate Change Researchers / Officers',
    support: 'Assistants / Volunteers',
    accent: '#B87D0B',
  },
  {
    consultant: 'FSL Consultant',
    officers: 'FSL Researchers / Officers',
    support: 'Assistants / Volunteers',
    accent: '#07558B',
  },
  {
    consultant: 'MEAL Manager',
    officers: 'MEAL Assistants',
    support: 'Assistants / Volunteers',
    accent: '#073858',
  },
]

const OPERATIONS_UNITS = [
  {
    lead: 'Finance Manager',
    officers: 'Finance Officers',
    support: 'Assistants / Volunteers',
  },
  {
    lead: 'Communications Specialist',
    officers: 'Communications Managers',
    support: 'Assistants / Volunteers',
  },
  {
    lead: 'Technology & Innovation',
    officers: 'IT Officers',
    support: 'Assistants / Volunteers',
  },
  {
    lead: 'Logistics & Procurement',
    officers: 'Officers',
    support: 'Assistants / Volunteers',
  },
]

// ======================================================
// PLACEHOLDER PORTRAIT COMPONENT
// ======================================================

function PortraitBox({ src, alt, label, className = 'h-64' }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative w-full overflow-hidden bg-[#E9F1F6] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#073858] via-[#07558B] to-[#0B4F78] p-6 text-center text-white">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/30 bg-white/10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-10 w-10 text-white/90"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" strokeLinecap="round" />
            </svg>
          </div>
          <span className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#F8D37D]">
            {label || 'Photo Placeholder'}
          </span>
        </div>
      )}
    </div>
  )
}

// ======================================================
// INSPIRED FEATURED LEADERSHIP CARD
// ======================================================

function FeaturedLeadCard({ member, onReadMore }) {
  return (
    <article className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F6F8] shadow-sm transition-shadow hover:shadow-md md:grid-cols-[360px_1fr] lg:grid-cols-[420px_1fr]">
      <PortraitBox
        src={member.image}
        alt={member.name}
        label="Executive Portrait Placeholder"
        className="h-72 md:h-full md:min-h-[300px]"
      />

      <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#16804A]">
          {member.tag} · {member.status}
        </span>

        <h3 className="mt-3 font-editorial text-3xl font-bold text-[#073858] sm:text-[34px]">
          {member.name}
        </h3>

        <p className="mt-2 text-base font-medium text-slate-700">
          {member.role}
        </p>

        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
          {member.shortBio}
        </p>

        <button
          type="button"
          onClick={() => onReadMore(member)}
          className="mt-7 inline-flex w-fit items-center gap-4 text-xs font-extrabold uppercase tracking-[0.16em] text-[#073858] transition-colors hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4"
        >
          <span>Read More</span>
          <span
            aria-hidden="true"
            className="inline-flex items-center transition-transform duration-200 group-hover:translate-x-1.5"
          >
            <span className="h-[1.5px] w-12 bg-[#E5A323]" />
            <span className="-ml-1 text-base leading-none text-[#E5A323]">
              →
            </span>
          </span>
        </button>
      </div>
    </article>
  )
}

// ======================================================
// CLEAN COMPACT MEMBER CARD
// ======================================================

function MemberCard({ member, accent = '#07558B', onReadMore }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07558B]/40 hover:shadow-md">
      <PortraitBox
        src={member.image}
        alt={member.name}
        label={member.tag}
        className="h-56"
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: accent }}
          >
            {member.tag}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
            {member.status}
          </span>
        </div>

        <h3 className="mt-3 font-editorial text-2xl font-bold text-[#073858]">
          {member.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-[#16804A]">
          {member.role}
        </p>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
          {member.bio}
        </p>

        <button
          type="button"
          onClick={() => onReadMore(member)}
          className="mt-5 inline-flex w-fit items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#073858] transition-colors hover:text-[#16804A]"
        >
          <span>Read More</span>
          <span className="h-[1.5px] w-7 bg-[#E5A323] transition-all duration-200 group-hover:w-10" />
          <span aria-hidden="true" className="-ml-2 text-sm text-[#E5A323]">
            →
          </span>
        </button>
      </div>
    </article>
  )
}

// ======================================================
// INTERACTIVE ORGANOGRAM (SSHRC STRUCTURE)
// ======================================================

function OrgNode({ title, variant = 'default', className = '' }) {
  const styles = {
    top: 'bg-[#05243A] text-white border-[#05243A] shadow-sm',
    exec: 'bg-[#07558B] text-white border-[#07558B] shadow-sm',
    director: 'bg-[#EEF5F9] text-[#073858] border-[#07558B]/40 font-bold',
    ops: 'bg-[#ECFDF5] text-[#065F46] border-[#16804A]/40 font-bold',
    default: 'bg-white text-[#073858] border-slate-300',
    support: 'bg-slate-50 text-slate-600 border-slate-200 text-[11px]',
  }

  return (
    <div
      className={`rounded-xl border px-3 py-2.5 text-center text-xs font-semibold leading-snug ${styles[variant]} ${className}`}
    >
      {title}
    </div>
  )
}

function OrganogramSection() {
  return (
    <section className="border-y border-slate-200 bg-[#F7FAFC]">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
            Organizational Structure
          </p>
          <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#073858] sm:text-4xl">
            How SSHRC Is Organized
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Clear reporting lines from the Board of Directors through research
            programmes, the observatory, and operations[cite: 20].
          </p>
        </div>

        {/* Horizontally scrollable on small screens so lines stay intact */}
        <div className="overflow-x-auto pb-4">
          <div className="min-w-[920px] rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs">
            {/* Level 1: Board */}
            <div className="flex flex-col items-center">
              <OrgNode
                title="BOARD OF DIRECTORS"
                variant="top"
                className="w-60 py-3.5 text-sm tracking-wide"
              />
              <div className="h-6 w-0.5 bg-[#07558B]/50" />

              {/* Level 2: Executive Director */}
              <OrgNode
                title="EXECUTIVE DIRECTOR"
                variant="exec"
                className="w-60 py-3.5 text-sm tracking-wide"
              />
              <div className="h-6 w-0.5 bg-[#07558B]/50" />
            </div>

            {/* Horizontal branch connecting Programmes + Observatory & Operations */}
            <div className="relative grid grid-cols-12 gap-6 pt-6">
              {/* Top connector bar */}
              <div
                aria-hidden="true"
                className="absolute left-[18%] right-[18%] top-0 h-0.5 bg-[#07558B]/50"
              />

              {/* Left Branch: Programmes & Observatory (col-span-6) */}
              <div className="relative col-span-6 flex flex-col items-center">
                <div className="absolute -top-6 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-[#07558B]/50" />

                <div className="grid w-full grid-cols-2 gap-3">
                  <OrgNode
                    title="Humanitarian Programme Director"
                    variant="director"
                  />
                  <OrgNode title="Research Observatory" variant="director" />
                </div>

                <div className="h-6 w-0.5 bg-[#07558B]/40" />

                {/* 4 Programme Columns */}
                <div className="relative grid w-full grid-cols-4 gap-2.5 pt-5">
                  <div
                    aria-hidden="true"
                    className="absolute left-[12.5%] right-[12.5%] top-0 h-0.5 bg-[#07558B]/40"
                  />
                  {PROGRAMME_TRACKS.map((track) => (
                    <div
                      key={track.consultant}
                      className="relative flex flex-col items-center"
                    >
                      <div className="absolute -top-5 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-[#07558B]/40" />
                      <OrgNode
                        title={track.consultant}
                        className="min-h-[68px] w-full flex items-center justify-center"
                      />
                      <div className="h-4 w-0.5 bg-slate-300" />
                      <OrgNode
                        title={track.officers}
                        className="min-h-[58px] w-full flex items-center justify-center"
                      />
                      <div className="h-4 w-0.5 bg-slate-300" />
                      <OrgNode
                        title={track.support}
                        variant="support"
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Branch: Operations (col-span-6) */}
              <div className="relative col-span-6 flex flex-col items-center">
                <div className="absolute -top-6 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-[#16804A]/50" />

                <OrgNode
                  title="Operations Director"
                  variant="ops"
                  className="w-60 py-3"
                />

                <div className="h-6 w-0.5 bg-[#16804A]/40" />

                {/* 4 Operations Columns */}
                <div className="relative grid w-full grid-cols-4 gap-2.5 pt-5">
                  <div
                    aria-hidden="true"
                    className="absolute left-[12.5%] right-[12.5%] top-0 h-0.5 bg-[#16804A]/40"
                  />
                  {OPERATIONS_UNITS.map((unit) => (
                    <div
                      key={unit.lead}
                      className="relative flex flex-col items-center"
                    >
                      <div className="absolute -top-5 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-[#16804A]/40" />
                      <OrgNode
                        title={unit.lead}
                        className="min-h-[68px] w-full flex items-center justify-center"
                      />
                      <div className="h-4 w-0.5 bg-slate-300" />
                      <OrgNode
                        title={unit.officers}
                        className="min-h-[58px] w-full flex items-center justify-center"
                      />
                      <div className="h-4 w-0.5 bg-slate-300" />
                      <OrgNode
                        title={unit.support}
                        variant="support"
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500 lg:hidden">
          Swipe left or right to view the full organogram.
        </p>
      </div>
    </section>
  )
}

// ======================================================
// BIO MODAL (TRIGGERED BY "READ MORE")
// ======================================================

function BioModal({ member, onClose }) {
  return (
    <AnimatePresence>
      {member && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={member.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041D30]/70 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 bg-[#F8FBFE] p-6">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
                  {member.tag} {member.status ? `· ${member.status}` : ''}
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-bold text-[#073858]">
                  {member.name}
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#07558B]">
                  {member.role}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-bold text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="p-6 text-sm leading-7 text-slate-700">
              {member.fullBio || member.bio}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ======================================================
// TEAM PAGE
// ======================================================

export default function Team() {
  const [selectedMember, setSelectedMember] = useState(null)

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-[#05243A] text-white">
          <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider !text-[#F8D37D] hover:underline"
            >
              <span aria-hidden="true">←</span> Back to About SSHRC
            </Link>
            <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.2em] !text-[#6EE7B7]">
              People of SSHRC
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-bold !text-white sm:text-5xl">
              Leadership, Board &amp; Structure
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 !text-white/90 sm:text-lg">
              Meet the leadership roles, board seats, and organizational
              structure guiding SSHRC’s research and operations.
            </p>
          </div>
        </section>

        {/* Featured Leadership Card (UNDP-inspired split card) */}
        <section className="mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-8 lg:px-10">
          <div className="mb-6">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Executive Leadership
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
              Office of the Executive Director
            </h2>
          </div>

          <FeaturedLeadCard
            member={FEATURED_LEAD}
            onReadMore={setSelectedMember}
          />
        </section>

        {/* Board of Directors */}
        <section className="mx-auto max-w-[1280px] px-5 py-12 pb-16 sm:px-8 lg:px-10">
          <div className="mb-8">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
              Governance
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
              Board of Directors
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOARD_MEMBERS.map((member) => (
              <MemberCard
                key={member.role}
                member={member}
                accent="#07558B"
                onReadMore={setSelectedMember}
              />
            ))}
          </div>
        </section>

        {/* Full Organogram */}
        <OrganogramSection />

        {/* CTA Footer */}
        <section className="bg-white">
          <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7F9] p-6">
              <p className="text-sm font-medium text-slate-700">
                Appointments and portraits will be updated as consultation and
                registration are finalized.
              </p>
              <Link
                to="/contact#enquiry-form"
                className="inline-flex items-center gap-2 rounded-xl bg-[#073858] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#07558B]"
              >
                Contact Us <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Profile Modal */}
        <BioModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      </main>
    </MotionConfig>
  )
}