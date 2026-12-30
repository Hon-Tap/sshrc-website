
import { Link } from 'react-router-dom'
import { MotionConfig } from 'motion/react'

import SEO from '../components/seo/SEO'
import Reveal from '../components/animations/Reveal'
import StaggerContainer from '../components/animations/StaggerContainer'
import StaggerItem from '../components/animations/StaggerItem'

// ======================================================
// INSTITUTIONAL INFORMATION
// ======================================================

const INSTITUTIONAL_FACTS = [
  {
    label: 'Headquarters',
    value: 'Juba, South Sudan',
  },
  {
    label: 'Strategic framework',
    value: 'Proposed period: 2027–2031',
  },
  {
    label: 'Institutional character',
    value: 'Non-profit · Non-partisan',
  },
  {
    label: 'Research approach',
    value: 'Locally grounded · Evidence-led',
  },
]

const CORE_VALUES = [
  {
    number: '01',
    title: 'Integrity and honesty',
    description:
      'We pursue accurate, verifiable and responsible research, communicate findings honestly and acknowledge the limitations of available evidence.',
  },
  {
    number: '02',
    title: 'Intellectual independence',
    description:
      'We uphold independent inquiry and objective analysis. Research findings should be guided by evidence rather than political, institutional or financial interests.',
  },
  {
    number: '03',
    title: 'Local ownership',
    description:
      'We recognise the knowledge and experiences of South Sudanese communities and promote meaningful local participation in defining research priorities.',
  },
  {
    number: '04',
    title: 'Do no harm',
    description:
      'We prioritise research ethics, confidentiality, informed consent and the safety, dignity and wellbeing of everyone involved in our work.',
  },
  {
    number: '05',
    title: 'Inclusion and equity',
    description:
      'We value diverse perspectives and seek to include women, men, young people, older persons and people with disabilities in knowledge production.',
  },
  {
    number: '06',
    title: 'Transparency and accountability',
    description:
      'We promote openness in our research methods, institutional practices, partnerships and use of resources.',
  },
  {
    number: '07',
    title: 'Relevance and public value',
    description:
      'We focus on questions that matter to communities and decision-makers, translating research into useful knowledge and practical insights.',
  },
  {
    number: '08',
    title: 'Continuous learning',
    description:
      'We encourage reflection, collaboration and improvement, recognising that responsible research develops through experience and shared learning.',
  },
]

const STRATEGIC_PRIORITIES = [
  {
    number: '01',
    title: 'Humanitarian action and protection',
    description:
      'Understanding humanitarian needs, displacement, vulnerability, protection, service access and the effectiveness of humanitarian responses.',
    tags: ['Humanitarian needs', 'Protection', 'Displacement'],
    color: '#0876A8',
  },
  {
    number: '02',
    title: 'Peace, governance and recovery',
    description:
      'Examining peacebuilding, conflict dynamics, local governance, social cohesion, accountability and pathways towards sustainable recovery.',
    tags: ['Peacebuilding', 'Governance', 'Social cohesion'],
    color: '#23845B',
  },
  {
    number: '03',
    title: 'Climate, environment and livelihoods',
    description:
      'Generating evidence on flooding, climate risks, environmental change, food security, natural resources and community resilience.',
    tags: ['Climate resilience', 'Food security', 'Livelihoods'],
    color: '#C18A20',
  },
  {
    number: '04',
    title: 'Research and institutional capacity',
    description:
      'Strengthening local research capabilities, ethical data collection, analytical skills, knowledge management and evidence-informed decision-making.',
    tags: ['Research skills', 'Data literacy', 'Knowledge systems'],
    color: '#07558B',
  },
]

const FLAGSHIP_OUTPUTS = [
  {
    number: '01',
    frequency: 'Online platform',
    status: 'In development',
    title: 'SSHRC Humanitarian Research Observatory',
    description:
      'An evidence platform intended to bring together research, datasets, field observations and information relevant to humanitarian and environmental conditions in South Sudan.',
  },
  {
    number: '02',
    frequency: 'Annual',
    status: 'Proposed',
    title: 'South Sudan Humanitarian Evidence Report',
    description:
      'A proposed annual publication examining humanitarian conditions, needs, response patterns and emerging evidence gaps.',
  },
  {
    number: '03',
    frequency: 'Annual',
    status: 'Planned',
    title: 'South Sudan Peace and Conflict Outlook',
    description:
      'A planned analytical publication exploring conflict dynamics, peace processes, local tensions and prospects for social cohesion.',
  },
  {
    number: '04',
    frequency: 'Quarterly',
    status: 'Proposed',
    title: 'SSHRC Research Digest',
    description:
      'Accessible summaries of research findings, emerging developments and knowledge relevant to South Sudan.',
  },
  {
    number: '05',
    frequency: 'Periodic',
    status: 'Proposed',
    title: 'South Sudan Governance and Civic Space Report',
    description:
      'Research examining governance institutions, accountability, civic participation and the wider environment for public engagement.',
  },
  {
    number: '06',
    frequency: 'Annual / Biennial',
    status: 'Proposed',
    title: 'South Sudan Climate and Resilience Report',
    description:
      'A proposed publication examining climate-related risks, flooding, environmental change, food systems and community resilience.',
  },
]

// ======================================================
// REUSABLE COMPONENTS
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

function TextLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-3 text-sm font-bold text-[#07558B] transition-colors hover:text-[#16804A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-4"
    >
      {children}
      <span
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  )
}

// ======================================================
// ABOUT HERO
// ======================================================

function AboutHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">
      <div className="absolute inset-0 -z-10">
        <img
          src="/images/hero/slide-1-field.jpg"
          alt="Community engagement and humanitarian field research in South Sudan"
          className="h-full w-full object-cover"
          fetchPriority="high"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#061F31]/95 via-[#092C42]/85 to-[#092C42]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061F31]/65 via-transparent to-transparent" />
      </div>

      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <Reveal>
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-3 border-l-2 border-[#E5A323] pl-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]">
                About the Centre
              </span>
            </div>

            <h1 className="mt-7 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[4.2rem]">
              Research rooted in reality.
              <span className="mt-2 block text-[#E8C36B]">
                Evidence for meaningful change.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-100 sm:text-lg">
              The South Sudan Humanitarian Research Centre (SSHRC) is a
              South Sudanese-led research initiative under development.
              It seeks to generate, analyse and share knowledge that
              informs humanitarian action, peacebuilding and sustainable
              development.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/research"
                className="inline-flex min-h-12 items-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#092C42]"
              >
                Explore our research
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center border border-white/60 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#092C42]"
              >
                Connect with SSHRC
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
// INSTITUTIONAL PROFILE
// ======================================================

function InstitutionalProfile() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:px-12 lg:py-20">
        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
              Who we are
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
              Building a stronger culture of research and evidence in
              South Sudan.
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              South Sudan faces complex and interconnected humanitarian,
              political, social and environmental challenges. Understanding
              these realities requires credible research, reliable
              information and meaningful engagement with the communities
              experiencing them.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              The South Sudan Humanitarian Research Centre is being
              developed as a locally grounded research institution
              committed to addressing these knowledge needs. Its
              proposed approach places South Sudanese perspectives,
              responsible research and evidence-based analysis at the
              centre of knowledge production.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Through research, publications, data resources, learning
              initiatives and partnerships, SSHRC seeks to contribute
              to a stronger national research environment and make
              relevant knowledge more accessible to communities,
              institutions and development partners.
            </p>

            <div className="mt-7">
              <TextLink to="/research">
                Discover our research priorities
              </TextLink>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="border border-slate-200 bg-[#F4F7F9] p-7 sm:p-9">
            <div className="border-b border-slate-200 pb-5">
              <img
                src="/logo/sshrc-logo.jpg"
                alt="South Sudan Humanitarian Research Centre logo"
                className="h-24 w-auto max-w-full object-contain"
              />

              <h3 className="mt-5 font-serif text-xl font-semibold text-[#123B52]">
                Institutional profile
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Research, evidence and knowledge for South Sudan.
              </p>
            </div>

            <dl className="divide-y divide-slate-200">
              {INSTITUTIONAL_FACTS.map((fact) => (
                <div key={fact.label} className="py-4">
                  <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                    {fact.label}
                  </dt>

                  <dd className="mt-1.5 text-sm font-semibold leading-6 text-[#123B52]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="border-t border-slate-200 pt-4 text-xs leading-6 text-slate-500">
              The 2027–2031 strategic framework is proposed and remains
              subject to institutional review and approval.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// VISION AND MISSION
// ======================================================

function VisionMission() {
  return (
    <section className="bg-[#F3F6F7]">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Our purpose"
            title="A clear direction. A shared commitment."
            description="Our proposed institutional direction sets out the future SSHRC seeks to contribute to and the work through which it intends to make a difference."
          />
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <article className="h-full border-t-4 border-[#07558B] bg-white p-7 shadow-sm sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#07558B]">
                Our vision
              </p>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#123B52]">
                The future we seek
              </h3>

              <p className="mt-5 text-lg leading-9 text-slate-700">
                A peaceful, informed and resilient South Sudan where
                decisions affecting communities are guided by credible
                evidence, local knowledge and a commitment to
                sustainable development.
              </p>

              <div className="mt-8 border-t border-slate-200 pt-5">
                <p className="text-sm leading-7 text-slate-500">
                  A future in which research contributes meaningfully
                  to public understanding, effective institutions
                  and improved community wellbeing.
                </p>
              </div>
            </article>
          </Reveal>

          <Reveal delay={0.1}>
            <article className="h-full border-t-4 border-[#16804A] bg-white p-7 shadow-sm sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16804A]">
                Our mission
              </p>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#123B52]">
                What we are committed to doing
              </h3>

              <p className="mt-5 text-lg leading-9 text-slate-700">
                To generate, analyse and communicate reliable,
                locally grounded research that strengthens
                humanitarian understanding, supports peacebuilding
                and informs sustainable development in South Sudan.
              </p>

              <div className="mt-8 border-t border-slate-200 pt-5">
                <p className="text-sm leading-7 text-slate-500">
                  We seek to achieve this through ethical research,
                  collaboration, accessible publications and
                  evidence-informed knowledge sharing.
                </p>
              </div>
            </article>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <div className="mt-6 border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              Proposed institutional mandate
            </p>

            <p className="mt-3 max-w-5xl text-base leading-8 text-slate-700">
              To advance independent and responsible research,
              strengthen local knowledge production, promote
              access to reliable information and support the
              application of evidence in humanitarian,
              governance, peacebuilding and development practice.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// CORE VALUES
// ======================================================

function CoreValues() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Our guiding principles"
            title="The values behind our work"
            description="These proposed institutional principles are intended to shape how SSHRC conducts research, engages communities, works with partners and communicates evidence."
          />
        </Reveal>

        <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_VALUES.map((value) => (
            <StaggerItem key={value.number}>
              <article className="group flex h-full flex-col border border-slate-200 border-t-2 border-t-[#16804A] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#07558B]/40 hover:shadow-lg">
                <span className="font-mono text-sm font-bold text-[#C18A20]">
                  {value.number}
                </span>

                <h3 className="mt-5 font-serif text-xl font-semibold leading-snug text-[#123B52]">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {value.description}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-6">
                  <span className="h-1 w-8 bg-[#16804A] transition-all group-hover:w-12" />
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
// PROPOSED STRATEGIC FRAMEWORK
// ======================================================

function StrategicPriorities() {
  return (
    <section className="bg-[#F3F6F7]">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Proposed strategic framework · 2027–2031"
            title="Four interconnected areas of focus"
            description="The proposed 2027–2031 framework brings together humanitarian research, peace and governance, environmental understanding and the development of local research capacity. These priorities represent SSHRC's intended strategic direction and are subject to institutional review and approval."
          />
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {STRATEGIC_PRIORITIES.map((priority) => (
            <Reveal key={priority.number}>
              <article className="flex h-full flex-col border border-slate-200 bg-white p-7 transition duration-300 hover:shadow-md sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-sm font-bold text-slate-400">
                    PRIORITY {priority.number}
                  </span>

                  <span
                    className="h-1 w-12"
                    style={{ backgroundColor: priority.color }}
                  />
                </div>

                <h3 className="mt-6 font-serif text-2xl font-semibold leading-tight text-[#123B52]">
                  {priority.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                  {priority.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {priority.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-slate-200 bg-[#F7F9FA] px-3 py-1.5 text-[11px] font-semibold text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border border-slate-200 bg-white p-6 sm:p-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#23845B]">
                Explore our work
              </p>

              <h3 className="mt-2 font-serif text-xl font-semibold text-[#123B52]">
                Discover the research themes informing this proposed direction.
              </h3>
            </div>

            <Link
              to="/research"
              className="inline-flex items-center gap-3 bg-[#123B52] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#07558B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2"
            >
              Explore research
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// PROPOSED KNOWLEDGE PRODUCTS
// ======================================================

function FlagshipOutputs() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Proposed knowledge products"
            title="Building a lasting body of South Sudanese research"
            description="The following publications and platforms form part of SSHRC's proposed 2027–2031 programme of knowledge production. Their development, frequency and publication will depend on institutional capacity, partnerships and available resources."
          />
        </Reveal>

        <div className="border-t border-slate-200">
          {FLAGSHIP_OUTPUTS.map((output) => (
            <Reveal key={output.number}>
              <article className="grid gap-4 border-b border-slate-200 py-7 md:grid-cols-[70px_1fr_170px] md:items-start md:gap-8">
                <span className="font-serif text-2xl font-semibold text-[#C18A20]">
                  {output.number}
                </span>

                <div>
                  <h3 className="font-serif text-xl font-semibold leading-snug text-[#123B52] sm:text-2xl">
                    {output.title}
                  </h3>

                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                    {output.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 md:justify-self-end">
                  <span className="w-fit border border-[#07558B]/15 bg-[#F3F6F7] px-3 py-2 text-xs font-bold text-[#07558B]">
                    {output.frequency}
                  </span>

                  <span className="w-fit border border-[#16804A]/20 bg-[#16804A]/[0.06] px-3 py-2 text-xs font-semibold text-[#16804A]">
                    {output.status}
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-8">
            <TextLink to="/publications">
              Explore available publications and resources
            </TextLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ======================================================
// COLLABORATION SECTION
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
            Partnerships and collaboration
          </p>

          <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Advancing knowledge through collective effort.
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-8 text-white/85">
            We welcome engagement with researchers, universities,
            humanitarian organisations, public institutions,
            civil society and communities interested in advancing
            locally grounded research and evidence in South Sudan.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            to="/team"
            className="inline-flex min-h-12 items-center justify-center border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#092C42]"
          >
            Meet our team
          </Link>

          <Link
            to="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#092C42]"
          >
            Contact SSHRC
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

// ======================================================
// MAIN ABOUT PAGE
// ======================================================

function About() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#123B52]">
        <SEO
          title="About SSHRC | South Sudan Humanitarian Research Centre"
          description="Learn about the South Sudan Humanitarian Research Centre, its proposed institutional direction, vision, mission, values and strategic priorities for humanitarian research, peacebuilding, governance and sustainable development."
          canonical="https://www.sshrc-ss.org/about"
          keywords="About SSHRC, South Sudan Humanitarian Research Centre, South Sudan research institution, humanitarian research South Sudan, peacebuilding research, governance research, climate resilience South Sudan, local research and development"
        />

        <AboutHero />

        <InstitutionalProfile />

        <VisionMission />

        <CoreValues />

        <StrategicPriorities />

        <FlagshipOutputs />

        <CollaborationSection />
      </main>
    </MotionConfig>
  )
}

export default About
