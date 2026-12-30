
import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Link } from 'react-router-dom'

/*
 * IMPORTANT:
 * Leadership and board information below contains proposed roles and
 * placeholder identities. Replace these records only after SSHRC confirms
 * the appointments, names, biographies and photographs.
 */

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
  },
  {
    consultant: 'Climate Change Research Consultant',
    officers: 'Climate Change Researchers / Officers',
    support: 'Assistants / Volunteers',
  },
  {
    consultant: 'FSL Consultant',
    officers: 'FSL Researchers / Officers',
    support: 'Assistants / Volunteers',
  },
  {
    consultant: 'MEAL Manager',
    officers: 'MEAL Assistants',
    support: 'Assistants / Volunteers',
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

function SectionEyebrow({ children, light = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-[#E5A323]" />
      <p
        className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
          light ? 'text-[#E5A323]' : 'text-[#07558B]'
        }`}
      >
        {children}
      </p>
    </div>
  )
}

function PortraitBox({ src, alt, label, className = 'h-64' }) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#E9F1F6] ${className}`}
    >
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
              <path
                d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <span className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F8D37D]">
            {label || 'Photo Placeholder'}
          </span>
        </div>
      )}
    </div>
  )
}

function FeaturedLeadCard({ member, onReadMore }) {
  return (
    <article className="grid overflow-hidden border border-slate-200 bg-white shadow-sm md:grid-cols-[340px_1fr] lg:grid-cols-[420px_1fr]">
      <PortraitBox
        src={member.image}
        alt={`Portrait placeholder for ${member.name}`}
        label="Executive Portrait Placeholder"
        className="h-72 md:h-full md:min-h-[340px]"
      />

      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16804A]">
            {member.tag}
          </span>
          <span className="border border-[#E5A323]/50 bg-[#FFF8E8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8A5A00]">
            {member.status}
          </span>
        </div>

        <h3 className="mt-4 font-editorial text-3xl font-bold leading-tight text-[#092C42] sm:text-4xl">
          {member.name}
        </h3>

        <p className="mt-3 text-sm font-semibold text-[#07558B]">
          {member.role}
        </p>

        <p className="mt-5 max-w-xl text-sm leading-8 text-slate-600">
          {member.shortBio}
        </p>

        <button
          type="button"
          onClick={() => onReadMore(member)}
          className="mt-7 inline-flex w-fit items-center gap-4 text-xs font-extrabold uppercase tracking-[0.15em] text-[#092C42] transition hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4"
        >
          Read profile
          <span className="inline-flex items-center" aria-hidden="true">
            <span className="h-px w-10 bg-[#E5A323]" />
            <span className="-ml-1 text-lg text-[#E5A323]">→</span>
          </span>
        </button>
      </div>
    </article>
  )
}

function MemberCard({ member, onReadMore }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
      <PortraitBox
        src={member.image}
        alt={`Portrait placeholder for ${member.name}`}
        label={member.tag}
        className="h-52 sm:h-56"
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#07558B] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {member.tag}
          </span>

          <span className="border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
            {member.status}
          </span>
        </div>

        <h3 className="mt-4 font-editorial text-xl font-bold leading-snug text-[#092C42]">
          {member.name}
        </h3>

        <p className="mt-2 text-sm font-semibold leading-6 text-[#16804A]">
          {member.role}
        </p>

        <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
          {member.bio}
        </p>

        <button
          type="button"
          onClick={() => onReadMore(member)}
          className="mt-6 inline-flex w-fit items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#092C42] transition hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4"
        >
          Read profile
          <span className="h-px w-7 bg-[#E5A323] transition-all group-hover:w-10" />
          <span className="-ml-2 text-sm text-[#E5A323]" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </article>
  )
}

function OrgNode({ title, variant = 'default', className = '' }) {
  const styles = {
    top: 'border-[#05243A] bg-[#05243A] text-white',
    exec: 'border-[#07558B] bg-[#07558B] text-white',
    director: 'border-[#07558B]/40 bg-[#EEF5F9] font-bold text-[#073858]',
    ops: 'border-[#16804A]/40 bg-[#ECFDF5] font-bold text-[#065F46]',
    default: 'border-slate-300 bg-white text-[#073858]',
    support: 'border-slate-200 bg-slate-50 text-[11px] text-slate-600',
  }

  return (
    <div
      className={`flex items-center justify-center rounded-sm border px-3 py-3 text-center text-xs font-semibold leading-snug ${styles[variant]} ${className}`}
    >
      {title}
    </div>
  )
}

function OrganogramSection() {
  return (
    <section className="border-y border-slate-200 bg-[#F4F7F9]">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionEyebrow>Organisational structure</SectionEyebrow>

            <h2 className="mt-4 font-editorial text-3xl font-bold text-[#092C42] sm:text-4xl">
              How SSHRC is organised
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              An overview of the proposed governance, research programme and
              operational reporting structure.
            </p>
          </div>

          <span className="inline-flex w-fit border border-[#E5A323]/50 bg-[#FFF8E8] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#805600]">
            Proposed structure · Subject to confirmation
          </span>
        </div>

        <div className="border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
          <div
            className="overflow-x-auto pb-4"
            role="region"
            aria-label="Proposed SSHRC organisational chart. Scroll horizontally to view the full structure."
            tabIndex={0}
          >
            <div className="min-w-[900px]">
              {/* Governance and executive leadership */}
              <div className="flex flex-col items-center">
                <OrgNode
                  title="BOARD OF DIRECTORS"
                  variant="top"
                  className="w-64 py-4 text-sm tracking-wider"
                />

                <div className="h-7 w-px bg-[#07558B]/50" />

                <OrgNode
                  title="EXECUTIVE DIRECTOR"
                  variant="exec"
                  className="w-64 py-4 text-sm tracking-wider"
                />

                <div className="h-8 w-px bg-[#07558B]/50" />
              </div>

              {/* Main reporting branches */}
              <div className="relative grid grid-cols-2 gap-8 pt-7">
                <div
                  aria-hidden="true"
                  className="absolute left-1/4 right-1/4 top-0 h-px bg-[#07558B]/50"
                />

                {/* Research and programme branch */}
                <div className="relative flex flex-col items-center">
                  <div className="absolute -top-7 left-1/2 h-7 w-px bg-[#07558B]/50" />

                  <div className="grid w-full grid-cols-2 gap-3">
                    <OrgNode
                      title="Humanitarian Programme Director"
                      variant="director"
                      className="min-h-16"
                    />
                    <OrgNode
                      title="Research Observatory"
                      variant="director"
                      className="min-h-16"
                    />
                  </div>

                  <div className="mt-5 h-5 w-px bg-[#07558B]/40" />

                  <div className="relative grid w-full grid-cols-4 gap-2.5 pt-5">
                    <div
                      aria-hidden="true"
                      className="absolute left-[12.5%] right-[12.5%] top-0 h-px bg-[#07558B]/40"
                    />

                    {PROGRAMME_TRACKS.map((track) => (
                      <div
                        key={track.consultant}
                        className="relative flex flex-col items-center"
                      >
                        <div className="absolute -top-5 left-1/2 h-5 w-px bg-[#07558B]/40" />

                        <OrgNode
                          title={track.consultant}
                          className="min-h-[76px] w-full"
                        />

                        <div className="h-4 w-px bg-slate-300" />

                        <OrgNode
                          title={track.officers}
                          className="min-h-[64px] w-full"
                        />

                        <div className="h-4 w-px bg-slate-300" />

                        <OrgNode
                          title={track.support}
                          variant="support"
                          className="w-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Operations branch */}
                <div className="relative flex flex-col items-center">
                  <div className="absolute -top-7 left-1/2 h-7 w-px bg-[#16804A]/50" />

                  <OrgNode
                    title="OPERATIONS DIRECTOR"
                    variant="ops"
                    className="w-64 py-3.5"
                  />

                  <div className="mt-5 h-5 w-px bg-[#16804A]/40" />

                  <div className="relative grid w-full grid-cols-4 gap-2.5 pt-5">
                    <div
                      aria-hidden="true"
                      className="absolute left-[12.5%] right-[12.5%] top-0 h-px bg-[#16804A]/40"
                    />

                    {OPERATIONS_UNITS.map((unit) => (
                      <div
                        key={unit.lead}
                        className="relative flex flex-col items-center"
                      >
                        <div className="absolute -top-5 left-1/2 h-5 w-px bg-[#16804A]/40" />

                        <OrgNode
                          title={unit.lead}
                          className="min-h-[76px] w-full"
                        />

                        <div className="h-4 w-px bg-slate-300" />

                        <OrgNode
                          title={unit.officers}
                          className="min-h-[64px] w-full"
                        />

                        <div className="h-4 w-px bg-slate-300" />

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

          <p className="mt-3 text-xs leading-6 text-slate-500">
            On smaller screens, scroll horizontally within the chart to view
            the complete proposed reporting structure.
          </p>
        </div>
      </div>
    </section>
  )
}

function BioModal({ member, onClose }) {
  useEffect(() => {
    if (!member) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [member, onClose])

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          key="profile-modal"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041D30]/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-5 border-b border-slate-200 bg-[#F4F7F9] p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#16804A]">
                    {member.tag}
                  </p>

                  {member.status && (
                    <span className="border border-[#E5A323]/50 bg-[#FFF8E8] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#805600]">
                      {member.status}
                    </span>
                  )}
                </div>

                <h3
                  id="profile-modal-title"
                  className="mt-3 font-editorial text-2xl font-bold leading-tight text-[#092C42]"
                >
                  {member.name}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#07558B]">
                  {member.role}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile"
                className="shrink-0 border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
              >
                ✕
              </button>
            </div>

            <div className="p-6 text-sm leading-8 text-slate-700 sm:p-7">
              {member.fullBio || member.bio}
            </div>

            <div className="border-t border-slate-100 px-6 py-4 text-right sm:px-7">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold uppercase tracking-wider text-[#07558B] hover:text-[#092C42]"
              >
                Close profile
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Team() {
  const [selectedMember, setSelectedMember] = useState(null)

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-white text-[#092C42]">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#092C42] text-white">
          <div className="absolute -right-16 -top-20 h-80 w-80 rounded-full border border-white/[0.07]" />
          <div className="absolute right-8 top-12 h-52 w-52 rounded-full border border-white/[0.07]" />
          <div className="absolute bottom-0 left-0 h-1.5 w-28 bg-[#E5A323]" />

          <div className="relative mx-auto max-w-[1320px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F8D37D] transition hover:text-white"
            >
              <span aria-hidden="true">←</span>
              About SSHRC
            </Link>

            <div className="mt-8 max-w-3xl">
              <SectionEyebrow light>
                People and governance
              </SectionEyebrow>

              <h1 className="mt-5 font-editorial text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-6xl">
                Leadership, Board
                <span className="block text-[#E5A323]">
                  &amp; Structure
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
                An overview of the leadership roles, governance responsibilities
                and proposed organisational structure guiding the South Sudan
                Humanitarian Research Centre.
              </p>
            </div>
          </div>
        </section>

        {/* Executive leadership */}
        <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="mb-7">
            <SectionEyebrow>Executive leadership</SectionEyebrow>

            <h2 className="mt-4 font-editorial text-3xl font-bold text-[#092C42] sm:text-4xl">
              Office of the Executive Director
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              The proposed executive leadership role and its institutional
              responsibilities.
            </p>
          </div>

          <FeaturedLeadCard
            member={FEATURED_LEAD}
            onReadMore={setSelectedMember}
          />

          <p className="mt-4 text-xs leading-6 text-slate-500">
            The identity and appointment of the Executive Director are
            provisional and subject to formal confirmation.
          </p>
        </section>

        {/* Board of Directors */}
        <section className="border-t border-slate-200 bg-[#F4F7F9]">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionEyebrow>Governance and oversight</SectionEyebrow>

                <h2 className="mt-4 font-editorial text-3xl font-bold text-[#092C42] sm:text-4xl">
                  Board of Directors
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                  Proposed board roles covering institutional governance,
                  financial oversight and research integrity.
                </p>
              </div>

              <span className="w-fit border border-[#E5A323]/50 bg-[#FFF8E8] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#805600]">
                Appointments to be confirmed
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {BOARD_MEMBERS.map((member) => (
                <MemberCard
                  key={member.role}
                  member={member}
                  onReadMore={setSelectedMember}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Organisational chart */}
        <OrganogramSection />

        {/* Closing CTA */}
        <section className="bg-white">
          <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
            <div className="relative overflow-hidden border border-slate-200 bg-[#F4F7F9] p-7 sm:p-9">
              <div className="absolute bottom-0 left-0 h-1 w-24 bg-[#E5A323]" />

              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#07558B]">
                    Connect with SSHRC
                  </p>

                  <h2 className="mt-3 font-editorial text-2xl font-bold text-[#092C42]">
                    Learn more about our institutional structure.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Contact the SSHRC team for further information about
                    leadership, governance and organisational arrangements.
                  </p>
                </div>

                <Link
                  to="/contact#enquiry-form"
                  className="inline-flex shrink-0 items-center justify-center gap-3 bg-[#07558B] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#092C42]"
                >
                  Contact SSHRC
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Member profile modal */}
        <BioModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      </main>
    </MotionConfig>
  )
}
