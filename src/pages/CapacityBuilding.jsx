
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig } from 'motion/react'

import SEO from '../components/seo/SEO'
import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

// ======================================================
// CAPACITY DEVELOPMENT PROGRAMMES
// SSHRC STRATEGIC PERIOD: 2027–2031
// ======================================================

const PROGRAMMES = [
  {
    id: 'methods',
    number: '01',
    title: 'Research Methods and Data',
    subtitle: 'Building practical research competence',
    format: 'Training & Research Clinics',
    accent: '#07558B',
    description:
      'Developing practical research skills and methodological competence among emerging researchers, practitioners and institutions working in South Sudan.',
    areas: [
      'Research design and survey development',
      'Qualitative and quantitative research methods',
      'Ethical data collection and informed consent',
      'Monitoring, evaluation and learning (MEL)',
      'Data analysis, interpretation and reporting',
    ],
    outcomes: [
      'Improved research design and implementation skills',
      'Stronger data collection and analytical practices',
      'Better research reports and evidence-based briefs',
    ],
    audience: 'Researchers, students, field practitioners and data professionals',
  },
  {
    id: 'fellowships',
    number: '02',
    title: 'Emerging Researchers Fellowship',
    subtitle: 'Developing the next generation of researchers',
    format: 'Mentorship & Fellowships',
    accent: '#16804A',
    description:
      'A proposed mentorship and professional development pathway connecting emerging South Sudanese researchers with experienced academics, analysts and research practitioners.',
    areas: [
      'Academic writing and publication development',
      'Research supervision and mentorship',
      'Policy analysis and evidence communication',
      'Peer review and research presentation',
      'Professional development and research networking',
    ],
    outcomes: [
      'Stronger academic and professional research portfolios',
      'Improved writing and analytical capabilities',
      'Greater participation in national research activities',
    ],
    audience: 'University graduates, postgraduate students and early-career researchers',
  },
  {
    id: 'institutions',
    number: '03',
    title: 'Institutional Strengthening',
    subtitle: 'Strengthening organisational research systems',
    format: 'Institutional Support & Advisory',
    accent: '#C18A20',
    description:
      'Supporting universities, civil society organisations and research institutions to improve their research systems, knowledge management and evidence-use practices.',
    areas: [
      'Institutional research frameworks and policies',
      'Knowledge management and documentation',
      'Research ethics and quality assurance',
      'Monitoring, evaluation and organisational learning',
      'Evidence-informed programme development',
    ],
    outcomes: [
      'Stronger institutional research systems',
      'Improved documentation and knowledge sharing',
      'Better integration of evidence into organisational decisions',
    ],
    audience: 'Universities, national NGOs, research institutions and civic organisations',
  },
  {
    id: 'exchange',
    number: '04',
    title: 'Academic and Civic Exchange',
    subtitle: 'Connecting knowledge, institutions and communities',
    format: 'Dialogues & Knowledge Exchange',
    accent: '#073858',
    description:
      'Creating opportunities for researchers, universities, practitioners and communities to exchange knowledge, share experiences and develop collaborative research initiatives.',
    areas: [
      'Academic and research roundtables',
      'University and institutional collaboration',
      'Cross-sector knowledge-sharing forums',
      'Community research engagement',
      'Regional research networking',
    ],
    outcomes: [
      'Stronger collaboration between research institutions',
      'Greater exchange of knowledge and experience',
      'New opportunities for joint research initiatives',
    ],
    audience: 'Academics, institutions, civil society, practitioners and community representatives',
  },
]

// ======================================================
// LEARNING PRINCIPLES
// ======================================================

const LEARNING_PRINCIPLES = [
  {
    number: '01',
    title: 'Locally grounded',
    description:
      'Learning activities respond to South Sudanese realities, national priorities and the experiences of local communities.',
  },
  {
    number: '02',
    title: 'Evidence driven',
    description:
      'Training promotes credible methodologies, analytical thinking and the responsible application of research findings.',
  },
  {
    number: '03',
    title: 'Inclusive and accessible',
    description:
      'We seek to create opportunities for participation across gender, age, professional background and geographical location.',
  },
  {
    number: '04',
    title: 'Collaborative',
    description:
      'We value partnerships, mentorship and knowledge exchange between individuals and institutions.',
  },
  {
    number: '05',
    title: 'Ethical and responsible',
    description:
      'Research capacity development must respect human dignity, confidentiality, informed consent and professional integrity.',
  },
  {
    number: '06',
    title: 'Sustainable',
    description:
      'Our approach prioritises lasting skills, institutional ownership and the continued development of local expertise.',
  },
]

// ======================================================
// EXPECTED DEVELOPMENT AREAS
// ======================================================

const DEVELOPMENT_AREAS = [
  {
    number: '01',
    title: 'Individual competence',
    description:
      'Strengthening the technical, analytical, academic and professional capabilities of researchers and practitioners.',
  },
  {
    number: '02',
    title: 'Institutional systems',
    description:
      'Improving research management, quality assurance, documentation and organisational learning.',
  },
  {
    number: '03',
    title: 'Knowledge production',
    description:
      'Encouraging locally generated research, accessible publications and stronger evidence communication.',
  },
  {
    number: '04',
    title: 'Research collaboration',
    description:
      'Building professional networks and partnerships that support knowledge exchange and joint initiatives.',
  },
]

// ======================================================
// REUSABLE SECTION HEADING
// ======================================================

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}) {
  return (
    <div className={`mb-10 max-w-3xl ${centered ? 'mx-auto text-center' : ''}`}>
      <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
        {eyebrow}
      </p>

      <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#123B52] sm:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-8 text-slate-600">
          {description}
        </p>
      )}
    </div>
  )
}

// ======================================================
// HERO
// ======================================================

function CapacityHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">

      <div className="absolute inset-0 -z-10">
        <img
          src="/images/hero/slide-4-observatory.jpg"
          alt="Research collaboration and knowledge development"
          className="h-full w-full object-cover"
          fetchPriority="high"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#061F31]/95 via-[#092C42]/85 to-[#092C42]/55" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#061F31]/60 via-transparent to-transparent" />
      </div>

      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">

        <Reveal>
          <div className="max-w-4xl">

            <div className="border-l-2 border-[#E5A323] pl-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]">
                Capacity Development
              </p>
            </div>

            <h1 className="mt-7 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[4.1rem]">
              Strengthening knowledge.
              <span className="block text-[#E8C36B]">
                Building local capacity.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-100 sm:text-lg">
              Investing in people, research skills and institutional
              capabilities to strengthen South Sudan&apos;s capacity
              to generate, analyse and apply credible evidence.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">

              <a
                href="#programmes"
                className="inline-flex min-h-12 items-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C]"
              >
                Explore our programmes
                <span aria-hidden="true">↓</span>
              </a>

              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center border border-white/60 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Discuss a partnership
              </Link>

            </div>

          </div>
        </Reveal>

      </div>

      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]" />

    </section>
  )
}

// ======================================================
// INTRODUCTION
// ======================================================

function CapacityIntroduction() {
  return (
    <section className="bg-white">

      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center lg:px-12 lg:py-20">

        <Reveal>
          <div>

            <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
              Our approach
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
              Developing the people and institutions behind better research.
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              Strong research institutions depend on more than
              information and technology. They require skilled
              researchers, capable institutions, ethical practices
              and opportunities for continuous learning.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Through its proposed capacity development agenda,
              SSHRC seeks to support South Sudanese researchers,
              emerging professionals, universities and national
              organisations in strengthening their ability to
              produce and use reliable knowledge.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Our approach combines practical training, mentorship,
              institutional engagement and collaborative learning.
              The emphasis is on developing sustainable capabilities
              that contribute to stronger research practice and
              evidence-informed decision-making.
            </p>

          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="border border-slate-200 bg-[#F3F6F7] p-7 sm:p-9">

            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              Strategic direction
            </p>

            <h3 className="mt-4 font-serif text-2xl font-semibold text-[#123B52]">
              Capacity for lasting impact
            </h3>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Our capacity development framework connects
              individual professional growth with institutional
              strengthening and national research development.
            </p>

            <div className="mt-7 space-y-5 border-t border-slate-200 pt-6">

              {[
                'People and professional development',
                'Research and analytical competence',
                'Institutional systems and practices',
                'Collaboration and knowledge exchange',
              ].map((item, index) => (
                <div key={item} className="flex items-start gap-4">

                  <span className="font-mono text-sm font-bold text-[#C18A20]">
                    0{index + 1}
                  </span>

                  <p className="text-sm font-semibold leading-6 text-[#123B52]">
                    {item}
                  </p>

                </div>
              ))}

            </div>

            <div className="mt-7 border-t border-slate-200 pt-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
                Strategic period
              </span>

              <p className="mt-1 font-serif text-2xl font-semibold text-[#07558B]">
                2027–2031
              </p>
            </div>

          </div>
        </Reveal>

      </div>

    </section>
  )
}

// ======================================================
// PROGRAMME TRACKS
// ======================================================

function ProgrammeTracks() {
  const [activeTrack, setActiveTrack] = useState('all')

  const visibleProgrammes =
    activeTrack === 'all'
      ? PROGRAMMES
      : PROGRAMMES.filter((programme) => programme.id === activeTrack)

  return (
    <section id="programmes" className="scroll-mt-24 bg-[#F3F6F7]">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>
          <SectionHeading
            eyebrow="Our programme areas"
            title="Four pathways to stronger research capacity"
            description="Our proposed programmes address the skills, systems and professional relationships needed to strengthen research and knowledge production in South Sudan."
          />
        </Reveal>

        <Reveal>
          <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-5">

            <span className="mr-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Explore:
            </span>

            <button
              type="button"
              onClick={() => setActiveTrack('all')}
              aria-pressed={activeTrack === 'all'}
              className={`px-4 py-2 text-xs font-bold transition ${
                activeTrack === 'all'
                  ? 'bg-[#123B52] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]'
              }`}
            >
              All programmes
            </button>

            {PROGRAMMES.map((programme) => (
              <button
                key={programme.id}
                type="button"
                onClick={() => setActiveTrack(programme.id)}
                aria-pressed={activeTrack === programme.id}
                className={`px-4 py-2 text-xs font-bold transition ${
                  activeTrack === programme.id
                    ? 'bg-[#123B52] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#07558B]'
                }`}
              >
                {programme.number} · {programme.title}
              </button>
            ))}

          </div>
        </Reveal>

        <StaggerContainer className="grid gap-6 md:grid-cols-2">

          {visibleProgrammes.map((programme) => (

            <StaggerItem key={programme.id}>

              <article className="flex h-full flex-col border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">

                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: programme.accent }}
                />

                <div className="flex flex-1 flex-col p-6 sm:p-8">

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <span className="font-mono text-sm font-bold text-slate-400">
                      PROGRAMME {programme.number}
                    </span>

                    <span className="border border-slate-200 bg-[#F7F9FA] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      {programme.format}
                    </span>

                  </div>

                  <h3 className="mt-6 font-serif text-2xl font-semibold leading-tight text-[#123B52]">
                    {programme.title}
                  </h3>

                  <p
                    className="mt-2 text-xs font-bold uppercase tracking-wider"
                    style={{ color: programme.accent }}
                  >
                    {programme.subtitle}
                  </p>

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    {programme.description}
                  </p>

                  <div className="mt-7 border-t border-slate-200 pt-5">

                    <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#123B52]">
                      Key development areas
                    </h4>

                    <ul className="mt-4 space-y-3">

                      {programme.areas.map((area) => (
                        <li
                          key={area}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0"
                            style={{ backgroundColor: programme.accent }}
                          />

                          {area}
                        </li>
                      ))}

                    </ul>

                  </div>

                  <div className="mt-7 border-t border-slate-200 pt-5">

                    <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#123B52]">
                      Expected outcomes
                    </h4>

                    <ul className="mt-4 space-y-2.5">

                      {programme.outcomes.map((outcome) => (
                        <li
                          key={outcome}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                        >
                          <span className="font-bold text-[#16804A]">
                            ✓
                          </span>

                          {outcome}
                        </li>
                      ))}

                    </ul>

                  </div>

                  <div className="mt-auto border-t border-slate-200 pt-5">

                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                      Intended participants
                    </p>

                    <p className="mt-2 text-sm leading-6 text-[#123B52]">
                      {programme.audience}
                    </p>

                    <Link
                      to="/contact"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#07558B] transition hover:text-[#16804A]"
                    >
                      Enquire about this programme
                      <span aria-hidden="true">→</span>
                    </Link>

                  </div>

                </div>

              </article>

            </StaggerItem>

          ))}

        </StaggerContainer>

      </div>

    </section>
  )
}

// ======================================================
// EXPECTED DEVELOPMENT OUTCOMES
// ======================================================

function DevelopmentOutcomes() {
  return (
    <section className="bg-white">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>
          <SectionHeading
            eyebrow="Expected contribution"
            title="From individual skills to institutional impact"
            description="Capacity development should produce lasting improvements beyond individual training sessions. Our framework connects professional development with stronger institutions and a more capable research environment."
          />
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {DEVELOPMENT_AREAS.map((area) => (

            <Reveal key={area.number}>

              <article className="h-full border border-slate-200 border-t-2 border-t-[#16804A] p-6 transition hover:shadow-md">

                <span className="font-mono text-sm font-bold text-[#C18A20]">
                  {area.number}
                </span>

                <h3 className="mt-5 font-serif text-xl font-semibold text-[#123B52]">
                  {area.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {area.description}
                </p>

              </article>

            </Reveal>

          ))}

        </div>

      </div>

    </section>
  )
}

// ======================================================
// LEARNING PRINCIPLES
// ======================================================

function LearningPrinciples() {
  return (
    <section className="bg-[#F3F6F7]">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>
          <SectionHeading
            eyebrow="How we work"
            title="Principles that guide our learning approach"
            description="Our commitment to responsible capacity development is reflected in the principles that guide programme design, implementation and institutional partnerships."
          />
        </Reveal>

        <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {LEARNING_PRINCIPLES.map((principle) => (

            <StaggerItem key={principle.number}>

              <article className="flex h-full gap-5 border border-slate-200 bg-white p-6">

                <span className="font-mono text-lg font-bold text-[#C18A20]">
                  {principle.number}
                </span>

                <div>

                  <h3 className="font-serif text-xl font-semibold text-[#123B52]">
                    {principle.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {principle.description}
                  </p>

                </div>

              </article>

            </StaggerItem>

          ))}

        </StaggerContainer>

      </div>

    </section>
  )
}

// ======================================================
// PROGRAMME ANNOUNCEMENTS
// ======================================================

function ProgrammeAnnouncements() {
  return (
    <section className="bg-white">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>

          <div className="grid gap-8 border border-slate-200 bg-[#F7F9FA] p-7 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">

            <div className="max-w-3xl">

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
                Programme announcements
              </p>

              <h2 className="mt-3 font-serif text-2xl font-semibold text-[#123B52] sm:text-3xl">
                Opportunities will be announced as programmes develop.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Fellowship applications, training opportunities,
                research clinics and institutional engagement
                activities will be communicated through official
                SSHRC announcements when arrangements, schedules
                and application requirements are confirmed.
              </p>

              <p className="mt-3 text-xs leading-6 text-slate-500">
                The programme areas presented on this page describe
                SSHRC&apos;s proposed capacity development direction.
                They should not be interpreted as currently open
                applications or confirmed training schedules.
              </p>

            </div>

            <div className="flex flex-col gap-3">

              <Link
                to="/news"
                className="inline-flex items-center justify-center gap-3 bg-[#123B52] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#07558B]"
              >
                Follow SSHRC updates
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center border border-[#123B52]/30 px-6 py-3.5 text-sm font-semibold text-[#123B52] transition hover:bg-white"
              >
                Register your interest
              </Link>

            </div>

          </div>

        </Reveal>

      </div>

    </section>
  )
}

// ======================================================
// COLLABORATION
// ======================================================

function CollaborationSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">

      <div
        aria-hidden="true"
        className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border border-white/[0.08]"
      />

      <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-20">

        <div className="max-w-3xl">

          <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#F4D58A]">
            Work with SSHRC
          </p>

          <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight !text-white sm:text-4xl">
            Stronger research begins with stronger partnerships.
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-8 !text-white/85">
            We welcome engagement with universities, researchers,
            humanitarian organisations, civil society and
            development partners interested in strengthening
            research and professional capacity in South Sudan.
          </p>

        </div>

        <div className="flex shrink-0 flex-wrap gap-3">

          <Link
            to="/about"
            className="inline-flex min-h-12 items-center justify-center border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            About SSHRC
          </Link>

          <Link
            to="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C]"
          >
            Discuss collaboration
            <span aria-hidden="true">→</span>
          </Link>

        </div>

      </div>

    </section>
  )
}

// ======================================================
// MAIN PAGE
// ======================================================

function CapacityBuilding() {
  return (
    <MotionConfig reducedMotion="user">

      <main className="bg-white text-[#123B52]">

        <SEO
          title="Capacity Building | Research Training & Development in South Sudan | SSHRC"
          description="Explore SSHRC's proposed capacity development programmes for South Sudan, including research methods training, emerging researcher fellowships, institutional strengthening, academic exchange and professional development."
          canonical="https://www.sshrc-ss.org/capacity-building"
          keywords="capacity building South Sudan, research training South Sudan, research capacity development, South Sudanese researchers, research fellowships South Sudan, institutional strengthening, research methods training, humanitarian research training, academic collaboration South Sudan, professional development"
        />

        <CapacityHero />

        <CapacityIntroduction />

        <ProgrammeTracks />

        <DevelopmentOutcomes />

        <LearningPrinciples />

        <ProgrammeAnnouncements />

        <CollaborationSection />

      </main>

    </MotionConfig>
  )
}

export default CapacityBuilding
