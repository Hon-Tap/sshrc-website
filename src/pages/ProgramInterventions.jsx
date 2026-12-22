import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

// ======================================================
// PROGRAM INTERVENTIONS DATA (SSHRC 2027–2031 FRAMEWORK)
// ======================================================

const INTERVENTION_AREAS = [
  {
    id: 'fsl',
    number: '01',
    title: 'Food Security & Livelihoods',
    abbreviation: 'FSL',
    accent: '#16804A',
    image: '/images/hero/slide-1-field.jpg',
    description:
      'Food security, agricultural systems and household resilience across counties.',
    focus: [
      'Household livelihoods',
      'Markets & agriculture',
      'Community recovery',
    ],
  },
  {
    id: 'peace',
    number: '02',
    title: 'Peacebuilding & Social Cohesion',
    abbreviation: 'PEACE',
    accent: '#07558B',
    image: '/images/hero/slide-2-peace.jpg',
    description:
      'Conflict drivers, local peace processes and social cohesion mechanisms.',
    focus: [
      'Conflict dynamics',
      'Community dialogue',
      'Reconciliation',
    ],
  },
  {
    id: 'climate',
    number: '03',
    title: 'Climate & Resilience',
    abbreviation: 'CLIMATE',
    accent: '#E5A323',
    image: '/images/hero/slide-3-climate.jpg',
    description:
      'Flooding, environmental change and adaptation pathways for communities.',
    focus: [
      'Climate vulnerability',
      'Flooding & ecology',
      'Natural resources',
    ],
  },
  {
    id: 'economy',
    number: '04',
    title: 'Economic Empowerment',
    abbreviation: 'ECONOMY',
    accent: '#073858',
    image: '/images/hero/slide-4-observatory.jpg',
    description:
      'Inclusive economic pathways, enterprise and local market participation.',
    focus: [
      'Local opportunities',
      'Small enterprise',
      'Inclusive growth',
    ],
  },
]

const APPROACH_STEPS = [
  {
    number: '01',
    title: 'Understand',
    accent: '#07558B',
    description: 'Listen to community perspectives and examine local context.',
  },
  {
    number: '02',
    title: 'Generate evidence',
    accent: '#16804A',
    description: 'Combine rigorous inquiry with local knowledge.',
  },
  {
    number: '03',
    title: 'Connect',
    accent: '#E5A323',
    description: 'Link researchers, universities, civil society and practitioners.',
  },
  {
    number: '04',
    title: 'Inform action',
    accent: '#073858',
    description: 'Translate findings into accessible briefs and learning.',
  },
]

// ======================================================
// SHARED ACCENTS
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

// ======================================================
// SECTIONS
// ======================================================

function InterventionHero() {
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative overflow-hidden bg-[#062B45] text-white">
      {!heroFailed && (
        <img
          src="/images/hero/slide-1-field.jpg"
          alt="Field landscape and community context in South Sudan"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#05243A]/92 via-[#073858]/75 to-[#05243A]/55"
      />

      <div className="relative z-10 mx-auto flex min-h-[380px] max-w-[1280px] flex-col justify-between px-5 py-9 sm:px-8 lg:min-h-[420px] lg:px-10 lg:py-11">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <span>/</span>
          <span>Our Work</span>
          <span>/</span>
          <span className="text-[#F8D37D]">Program Interventions</span>
        </nav>

        <div className="max-w-3xl py-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#75E3BE]">
            Thematic Framework · Founding Stage
          </p>

          <h1 className="mt-2.5 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
            Understanding challenges.{' '}
            <span className="text-[#F8D37D]">Informing meaningful action.</span>
          </h1>

          <BrushUnderline color="#E5A323" className="mt-2 h-2.5 w-36" />

          <p className="mt-3.5 max-w-2xl text-sm leading-7 text-slate-100 sm:text-base">
            Four interconnected thematic priorities guiding how SSHRC links
            local evidence, community realities and policy dialogue across South
            Sudan.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#intervention-areas"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#136E3F]"
            >
              Explore themes <span aria-hidden="true">↓</span>
            </a>
            <Link
              to="/research"
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#05243A]/55 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-[#05243A]/80"
            >
              Research agenda
            </Link>
          </div>
        </div>

        <div className="border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
          Proposed thematic priorities · Pending formal operationalisation
        </div>
      </div>
    </section>
  )
}

function InterventionIntroduction() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-12">
        <Reveal>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
              Thematic Priorities
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold leading-tight tracking-tight text-[#073858] sm:text-3xl">
              Connecting research with the realities communities face.
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-3 text-sm leading-7 text-slate-600">
            <p>
              South Sudan faces interconnected humanitarian, social,
              environmental and economic challenges that require
              context-sensitive evidence and collaboration.
            </p>
            <p>
              SSHRC is developing its programmatic framework around four
              thematic priorities to link local knowledge, research and
              policy-relevant dialogue.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function InterventionCard({ area, isActive, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <article
      onClick={() => onSelect(area.id)}
      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-18px_rgba(7,56,88,0.28)] ${
        isActive ? 'border-[#07558B] ring-2 ring-[#07558B]/15' : 'border-slate-200/90'
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 z-10 w-1 transition-all group-hover:w-1.5"
        style={{ backgroundColor: area.accent }}
      />

      <div className="relative h-36 overflow-hidden bg-[#073858]">
        {!imgFailed && (
          <img
            src={area.image}
            alt={area.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#05243A]/75 via-transparent to-transparent"
        />

        <span className="absolute bottom-2.5 left-4 font-editorial text-2xl font-semibold text-white/95">
          {area.number}
        </span>

        <span
          className="absolute right-3 top-3 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white"
          style={{ backgroundColor: area.accent }}
        >
          {area.abbreviation}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 pl-5">
        <div>
          <h3 className="font-editorial text-lg font-semibold leading-snug text-[#073858] group-hover:text-[#07558B]">
            {area.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
            {area.description}
          </p>

          <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
            {area.focus.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-[11px] leading-5 text-slate-600"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: area.accent }}
                />
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#07558B]">
          <span>Founding scope</span>
          <span className="group-hover:text-[#16804A]">
            {isActive ? 'Selected' : 'Focus →'}
          </span>
        </div>
      </div>
    </article>
  )
}

function InterventionAreas() {
  const [selectedId, setSelectedId] = useState('all')

  const visibleAreas = useMemo(() => {
    if (selectedId === 'all') return INTERVENTION_AREAS
    return INTERVENTION_AREAS.filter((a) => a.id === selectedId)
  }, [selectedId])

  const activeArea =
    INTERVENTION_AREAS.find((a) => a.id === selectedId) || INTERVENTION_AREAS[0]

  return (
    <section
      id="intervention-areas"
      className="scroll-mt-24 border-y border-slate-200/80 bg-[#F5F8FA]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
        <Reveal>
          <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                Four Thematic Areas
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
                Programmatic focus areas.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter intervention themes"
              className="flex flex-wrap gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedId === 'all'}
                onClick={() => setSelectedId('all')}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                  selectedId === 'all'
                    ? 'bg-[#073858] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]/40'
                }`}
              >
                All (4)
              </button>
              {INTERVENTION_AREAS.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedId === area.id}
                  onClick={() => setSelectedId(area.id)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                    selectedId === area.id
                      ? 'bg-[#073858] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]/40'
                  }`}
                >
                  {area.abbreviation}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <StaggerContainer
          className={`grid gap-4 sm:grid-cols-2 ${
            selectedId === 'all' ? 'xl:grid-cols-4' : 'max-w-md'
          }`}
        >
          {visibleAreas.map((area) => (
            <StaggerItem key={area.id}>
              <InterventionCard
                area={area}
                isActive={selectedId === area.id}
                onSelect={setSelectedId}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 sm:flex-row sm:items-center">
          <p className="text-xs leading-5 text-slate-600">
            <strong className="font-semibold text-[#073858]">
              {selectedId === 'all' ? 'Scope note:' : `${activeArea.title}:`}
            </strong>{' '}
            Proposed thematic priorities within SSHRC’s developing framework,
            not confirmation of active field operations.
          </p>
          {selectedId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedId('all')}
              className="shrink-0 font-mono text-[11px] font-semibold text-[#07558B] hover:text-[#16804A]"
            >
              Show all 4 →
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function InstitutionalApproach() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-12">
        <Reveal>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
              Our Approach
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#073858] sm:text-3xl">
              Evidence, context and collaboration.
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Grounding inquiry in local realities and sharing findings where
              decisions are made.
            </p>
            <Link
              to="/research"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#07558B] hover:text-[#16804A]"
            >
              Explore our research <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>

        <StaggerContainer className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {APPROACH_STEPS.map((item) => (
            <StaggerItem key={item.number}>
              <div className="relative h-full overflow-hidden rounded-xl border border-slate-200/90 bg-[#FCFDFE] p-4">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: item.accent }}
                />
                <div className="pl-2">
                  <span
                    className="font-mono text-[10px] font-bold"
                    style={{ color: item.accent }}
                  >
                    {item.number}
                  </span>
                  <h3 className="mt-1 font-editorial text-lg font-semibold text-[#073858]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}

function CollaborationSection() {
  return (
    <section className="border-t border-slate-200 bg-[#073858] text-white">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F8D37D]">
            Collaboration
          </p>
          <h2 className="mt-0.5 font-editorial text-2xl font-semibold">
            Interested in working with SSHRC?
          </h2>
          <p className="mt-0.5 text-sm text-slate-200">
            Connect with us on research exchange, consultations and thematic
            partnerships.
          </p>
        </div>

        <Link
          to="/contact"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-semibold text-[#073858] transition-colors hover:bg-[#F1B43B]"
        >
          Get in touch <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

function ProgramInterventions() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="overflow-hidden bg-white text-[#263746]">
        <ReadingProgressRule />
        <InterventionHero />
        <InterventionIntroduction />
        <InterventionAreas />
        <InstitutionalApproach />
        <CollaborationSection />
      </main>
    </MotionConfig>
  )
}

export default ProgramInterventions