
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import SEO from '../components/seo/SEO'
import Reveal from '../components/animations/Reveal'

// ======================================================
// CONTACT INFORMATION
// ======================================================

const CONTACT_EMAIL = 'info@sshrc-ss.org'

const ENQUIRY_TYPES = [
  'General enquiry',
  'Research collaboration',
  'Publications and data',
  'Institutional partnerships',
  'Capacity building and fellowships',
  'Humanitarian research',
  'Media and communications',
  'Other',
]

const ENGAGEMENT_AREAS = [
  {
    number: '01',
    title: 'Research institutions',
    description:
      'Universities, academics and independent researchers interested in joint studies, research exchange and knowledge production.',
  },
  {
    number: '02',
    title: 'Humanitarian organisations',
    description:
      'Humanitarian actors seeking research collaboration, contextual analysis and evidence to inform programmes.',
  },
  {
    number: '03',
    title: 'Development partners',
    description:
      'Institutions and partners interested in policy dialogue, sustainable development and evidence-informed initiatives.',
  },
  {
    number: '04',
    title: 'Communities and civil society',
    description:
      'Community organisations and local stakeholders interested in research participation, knowledge sharing and engagement.',
  },
]

// ======================================================
// READING PROGRESS
// ======================================================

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
// HERO
// ======================================================

function ContactHero() {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <section className="relative isolate overflow-hidden bg-[#092C42] text-white">

      {!imageFailed && (
        <img
          src="/images/hero/slide-2-peace.jpg"
          alt="Community dialogue and collaboration in South Sudan"
          onError={() => setImageFailed(true)}
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
      )}

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061F31]/95 via-[#092C42]/85 to-[#092C42]/65" />

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-white/70"
          >
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <span className="text-[#F4D58A]">
              Contact
            </span>
          </nav>

          <div className="mt-12 max-w-3xl">

            <div className="border-l-2 border-[#E5A323] pl-4">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]">
                Connect with SSHRC
              </p>

            </div>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Let&apos;s build knowledge.
              <span className="block text-[#E8C36B]">
                Let&apos;s create impact.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
              Whether you are a researcher, institution, humanitarian
              organisation or development partner, we welcome
              meaningful conversations that advance research,
              collaboration and sustainable development in
              South Sudan.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#enquiry-form"
                className="inline-flex min-h-12 items-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C]"
              >
                Send an enquiry
                <span aria-hidden="true">↓</span>
              </a>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-12 items-center border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Email SSHRC
              </a>

            </div>

          </div>

        </Reveal>

      </div>

      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]" />

    </section>
  )
}

// ======================================================
// CONTACT INFORMATION
// ======================================================

function ContactInformation() {
  return (
    <section className="border-b border-slate-200 bg-[#F3F6F7]">

      <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-3 lg:px-12">

        <Reveal>
          <article className="h-full border border-slate-200 bg-white p-6">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              Our location
            </span>

            <h2 className="mt-4 font-serif text-xl font-semibold text-[#123B52]">
              Juba, South Sudan
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Engaging with research institutions, communities
              and partners across South Sudan.
            </p>

            <span className="mt-5 inline-block border-t border-slate-200 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Republic of South Sudan
            </span>

          </article>
        </Reveal>

        <Reveal delay={0.08}>
          <article className="h-full border border-slate-200 bg-white p-6">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              Email correspondence
            </span>

            <h2 className="mt-4 break-all font-serif text-xl font-semibold text-[#123B52]">
              {CONTACT_EMAIL}
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              For institutional correspondence, research enquiries
              and partnership discussions.
            </p>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-5 inline-flex border-t border-slate-200 pt-4 text-xs font-bold text-[#07558B] transition hover:text-[#16804A]"
            >
              Write to SSHRC →
            </a>

          </article>
        </Reveal>

        <Reveal delay={0.16}>
          <article className="h-full border border-slate-200 bg-white p-6">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
              Institutional engagement
            </span>

            <h2 className="mt-4 font-serif text-xl font-semibold text-[#123B52]">
              Work with us
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              We welcome dialogue with universities, research
              organisations, humanitarian actors and development
              partners.
            </p>

            <Link
              to="/about"
              className="mt-5 inline-flex border-t border-slate-200 pt-4 text-xs font-bold text-[#07558B] transition hover:text-[#16804A]"
            >
              Learn about SSHRC →
            </Link>

          </article>
        </Reveal>

      </div>

    </section>
  )
}

// ======================================================
// WHO WE ENGAGE WITH
// ======================================================

function EngagementSection() {
  return (
    <section className="bg-white">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>

          <div className="max-w-3xl">

            <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
              Areas of engagement
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
              Who we work with
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Research and evidence become more meaningful when
              different perspectives and experiences contribute
              to the process. SSHRC welcomes engagement across
              the research, humanitarian and development sectors.
            </p>

          </div>

        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">

          {ENGAGEMENT_AREAS.map((item) => (

            <Reveal key={item.number}>

              <article className="flex h-full gap-5 border border-slate-200 p-6 transition hover:border-[#07558B]/40 hover:shadow-sm sm:p-7">

                <span className="font-mono text-sm font-bold text-[#C18A20]">
                  {item.number}
                </span>

                <div>

                  <h3 className="font-serif text-xl font-semibold text-[#123B52]">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>

                </div>

              </article>

            </Reveal>

          ))}

        </div>

      </div>

    </section>
  )
}

// ======================================================
// ENQUIRY FORM
// ======================================================

function EnquirySection() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organisation: '',
    enquiryType: ENQUIRY_TYPES[0],
    message: '',
  })

  function updateField(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const subject = encodeURIComponent(
      `SSHRC Enquiry: ${form.enquiryType}`
    )

    const body = encodeURIComponent(
      [
        `Name: ${form.fullName}`,
        `Email: ${form.email}`,
        `Organisation: ${form.organisation || 'Not provided'}`,
        `Enquiry type: ${form.enquiryType}`,
        '',
        'Message:',
        form.message,
      ].join('\n')
    )

    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  const fieldClass =
    'mt-2 w-full rounded-none border border-slate-300 bg-white px-4 py-3 text-sm text-[#123B52] outline-none transition placeholder:text-slate-400 focus:border-[#07558B] focus:ring-2 focus:ring-[#07558B]/10'

  return (
    <section
      id="enquiry-form"
      className="scroll-mt-24 border-y border-slate-200 bg-[#F3F6F7]"
    >

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr]">

          {/* LEFT INFORMATION */}

          <Reveal>

            <div>

              <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
                Institutional correspondence
              </p>

              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
                Start a conversation with SSHRC.
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600">
                Have a research proposal, collaboration idea or
                question about our work? We would be pleased to
                hear from you.
              </p>

              <div className="mt-8 border-l-2 border-[#16804A] bg-white p-5">

                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#23845B]">
                  Direct correspondence
                </p>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-3 block break-all text-base font-semibold text-[#07558B] hover:text-[#16804A]"
                >
                  {CONTACT_EMAIL}
                </a>

                <p className="mt-3 text-xs leading-6 text-slate-500">
                  You can also contact us directly through your
                  preferred email application.
                </p>

              </div>

              <div className="mt-9">

                <h3 className="font-serif text-xl font-semibold text-[#123B52]">
                  Before submitting an enquiry
                </h3>

                <ul className="mt-5 space-y-4 text-sm leading-7 text-slate-600">

                  <li className="flex gap-3">
                    <span className="font-bold text-[#16804A]">01</span>
                    Clearly describe the purpose of your enquiry.
                  </li>

                  <li className="flex gap-3">
                    <span className="font-bold text-[#16804A]">02</span>
                    Include your institution or organisation where relevant.
                  </li>

                  <li className="flex gap-3">
                    <span className="font-bold text-[#16804A]">03</span>
                    Avoid sharing sensitive personal information or confidential field records.
                  </li>

                </ul>

              </div>

            </div>

          </Reveal>

          {/* FORM */}

          <Reveal delay={0.08}>

            <form
              onSubmit={handleSubmit}
              className="border border-slate-200 bg-white p-6 shadow-sm sm:p-9"
            >

              <div className="mb-8 border-b border-slate-200 pb-6">

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
                  Enquiry form
                </p>

                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#123B52]">
                  How can we help?
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Complete the fields below to prepare your enquiry.
                </p>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="fullName"
                    className="text-xs font-bold text-[#123B52]"
                  >
                    Full name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={form.fullName}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    className={fieldClass}
                  />

                </div>

                <div>

                  <label
                    htmlFor="email"
                    className="text-xs font-bold text-[#123B52]"
                  >
                    Email address *
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={updateField}
                    placeholder="name@example.com"
                    className={fieldClass}
                  />

                </div>

                <div>

                  <label
                    htmlFor="organisation"
                    className="text-xs font-bold text-[#123B52]"
                  >
                    Organisation
                  </label>

                  <input
                    id="organisation"
                    name="organisation"
                    type="text"
                    autoComplete="organization"
                    maxLength={150}
                    value={form.organisation}
                    onChange={updateField}
                    placeholder="Your institution or organisation"
                    className={fieldClass}
                  />

                </div>

                <div>

                  <label
                    htmlFor="enquiryType"
                    className="text-xs font-bold text-[#123B52]"
                  >
                    Enquiry category *
                  </label>

                  <select
                    id="enquiryType"
                    name="enquiryType"
                    required
                    value={form.enquiryType}
                    onChange={updateField}
                    className={fieldClass}
                  >

                    {ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              <div className="mt-5">

                <label
                  htmlFor="message"
                  className="text-xs font-bold text-[#123B52]"
                >
                  Your message *
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  required
                  minLength={10}
                  maxLength={5000}
                  value={form.message}
                  onChange={updateField}
                  placeholder="Tell us about your enquiry, research interest or proposed collaboration..."
                  className={`${fieldClass} resize-y`}
                />

                <p className="mt-2 text-right text-[11px] text-slate-400">
                  {form.message.length}/5000 characters
                </p>

              </div>

              <div className="mt-7 border-t border-slate-200 pt-6">

                <p className="text-xs leading-6 text-slate-500">
                  Selecting the button below will open your email
                  application with your enquiry prepared for
                  {` ${CONTACT_EMAIL}`}. Review and send it from there.
                </p>

                <button
                  type="submit"
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-[#123B52] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#07558B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16804A]"
                >
                  Prepare email enquiry
                  <span aria-hidden="true">→</span>
                </button>

              </div>

            </form>

          </Reveal>

        </div>

      </div>

    </section>
  )
}

// ======================================================
// FINAL COLLABORATION SECTION
// ======================================================

function CollaborationSection() {
  return (
    <section className="bg-[#092C42] text-white">

      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

        <Reveal>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

            <div className="max-w-3xl">

              <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#F4D58A]">
                Research · Evidence · Action
              </p>

              <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Better knowledge begins with meaningful collaboration.
              </h2>

              <p className="mt-5 text-base leading-8 text-white/85">
                Together, we can strengthen locally grounded
                research, improve access to evidence and
                contribute to more informed decisions for
                South Sudan.
              </p>

            </div>

            <div className="flex shrink-0 flex-wrap gap-3">

              <Link
                to="/research"
                className="inline-flex min-h-12 items-center justify-center border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore our research
              </Link>

              <Link
                to="/about"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C]"
              >
                About SSHRC
                <span aria-hidden="true">→</span>
              </Link>

            </div>

          </div>

        </Reveal>

      </div>

    </section>
  )
}

// ======================================================
// MAIN CONTACT PAGE
// ======================================================

function Contact() {
  return (
    <MotionConfig reducedMotion="user">

      <main className="bg-white text-[#123B52]">

        <SEO
          title="Contact SSHRC | South Sudan Humanitarian Research Centre"
          description="Contact the South Sudan Humanitarian Research Centre (SSHRC) in Juba for research collaboration, institutional partnerships, humanitarian research, publications, data and capacity development enquiries."
          canonical="https://www.sshrc-ss.org/contact"
          keywords="contact SSHRC, South Sudan Humanitarian Research Centre, humanitarian research South Sudan, research partnerships South Sudan, research collaboration Juba, development partners South Sudan, institutional research enquiries"
        />

        <ReadingProgressRule />

        <ContactHero />

        <ContactInformation />

        <EngagementSection />

        <EnquirySection />

        <CollaborationSection />

      </main>

    </MotionConfig>
  )
}

export default Contact
