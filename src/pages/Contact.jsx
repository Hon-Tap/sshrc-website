import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import SEO from '../components/seo/SEO'
import Reveal from '../components/animations/Reveal'

// ======================================================
// SSHRC CONTACT CONFIGURATION
// ======================================================

const CONTACT_EMAIL = 'info@sshrc-ss.org'
const WHATSAPP_NUMBER = '237673512603'
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`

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

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=61598178695279',
    description: 'Follow SSHRC for institutional updates, activities and announcements.',
    color: '#1877F2',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/147194013/',
    description: 'Connect with SSHRC on research, professional and institutional developments.',
    color: '#0A66C2',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.5 9h3.4v11.5H3.5V9Zm5.6 0h3.2v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.5v6.3h-3.4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.7H9.1V9Z" />
      </svg>
    ),
  },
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
            <Link to="/" className="transition hover:text-white">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#F4D58A]">Contact</span>
          </nav>

          <div className="mt-12 max-w-3xl">
            <div className="border-l-2 border-[#E5A323] pl-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F4D58A]">
                Connect with SSHRC
              </p>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Let&apos;s build knowledge.
              <span className="block text-[#E8C36B]">Let&apos;s create impact.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
              Whether you are a researcher, institution, humanitarian organisation
              or development partner, we welcome meaningful conversations that
              advance research, collaboration and sustainable development in
              South Sudan.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#enquiry-form"
                className="inline-flex min-h-12 items-center gap-3 bg-[#16804A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#11683C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
              >
                Send an enquiry <span aria-hidden="true">↓</span>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-12 items-center border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
              >
                Email SSHRC
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323]"
              >
                WhatsApp <span aria-hidden="true">↗</span>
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
  const cards = [
    {
      eyebrow: 'Our location',
      title: 'Juba, South Sudan',
      description:
        'Engaging with research institutions, communities and partners across South Sudan.',
      footer: 'Republic of South Sudan',
    },
    {
      eyebrow: 'Email correspondence',
      title: CONTACT_EMAIL,
      description:
        'For institutional correspondence, research enquiries and partnership discussions.',
      footer: 'Official institutional email',
      href: `mailto:${CONTACT_EMAIL}`,
      action: 'Write to SSHRC',
    },
    {
      eyebrow: 'Direct communication',
      title: 'WhatsApp',
      description:
        'Reach the SSHRC Executive Office through its designated WhatsApp contact.',
      footer: 'Executive Office contact',
      href: WHATSAPP_URL,
      action: 'Message SSHRC',
      external: true,
    },
  ]

  return (
    <section className="border-b border-slate-200 bg-[#F3F6F7]">
      <div className="mx-auto grid max-w-[1320px] gap-5 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-3 lg:px-12">
        {cards.map((card, index) => (
          <Reveal key={card.eyebrow} delay={index * 0.08}>
            <article className="flex h-full flex-col border border-slate-200 bg-white p-6">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#23845B]">
                {card.eyebrow}
              </span>
              <h2 className="mt-4 break-words font-serif text-xl font-semibold text-[#123B52]">
                {card.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
              <div className="mt-auto pt-5">
                {card.href ? (
                  <a
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                    className="inline-flex border-t border-slate-200 pt-4 text-xs font-bold text-[#07558B] transition hover:text-[#16804A]"
                  >
                    {card.action} →
                  </a>
                ) : (
                  <span className="inline-block border-t border-slate-200 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {card.footer}
                  </span>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// ======================================================
// SOCIAL MEDIA
// ======================================================

function SocialMediaSection() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
              Our digital community
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#123B52] sm:text-4xl">
              Connect with SSHRC online.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600">
              Follow our official social media channels for institutional updates,
              research activities, publications, opportunities and announcements.
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-9 grid max-w-3xl gap-5 sm:grid-cols-2">
          {SOCIAL_LINKS.map((social) => (
            <Reveal key={social.name}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit the official SSHRC ${social.name} page (opens in a new tab)`}
                className="group flex h-full items-center gap-5 border border-slate-200 bg-[#F8FAFB] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#07558B]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07558B]"
              >
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition group-hover:scale-105"
                  style={{ backgroundColor: social.color }}
                >
                  <span className="h-7 w-7">{social.icon}</span>
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-xl font-semibold text-[#123B52]">
                    {social.name}
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">
                    {social.description}
                  </span>
                  <span className="mt-3 inline-block text-xs font-bold text-[#07558B] transition group-hover:text-[#16804A]">
                    Visit official page ↗
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// ======================================================
// ENGAGEMENT AREAS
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
              Research and evidence become more meaningful when different
              perspectives and experiences contribute to the process. SSHRC
              welcomes engagement across the research, humanitarian and
              development sectors.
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
// ENQUIRY FORM — REAL SERVER-SIDE EMAIL DELIVERY
// ======================================================

function EnquirySection() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organisation: '',
    enquiryType: ENQUIRY_TYPES[0],
    message: '',
    website: '', // Honeypot field. Real visitors should leave this empty.
  })
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
    if (status !== 'sending') {
      setStatus('idle')
      setFeedback('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      organisation: form.organisation.trim(),
      enquiryType: form.enquiryType,
      message: form.message.trim(),
      website: form.website,
    }

    if (
      !payload.fullName ||
      !payload.email ||
      !payload.message ||
      payload.message.length < 10
    ) {
      setStatus('error')
      setFeedback('Please complete the required fields and provide a message of at least 10 characters.')
      return
    }

    setStatus('sending')
    setFeedback('Sending your enquiry securely to SSHRC...')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Your message could not be sent. Please try again.')
      }

      setStatus('success')
      setFeedback(
        `Thank you, ${payload.fullName}. Your enquiry has been sent to SSHRC. A member of our team can respond to ${payload.email}.`
      )
      setForm({
        fullName: '',
        email: '',
        organisation: '',
        enquiryType: ENQUIRY_TYPES[0],
        message: '',
        website: '',
      })
    } catch (error) {
      setStatus('error')
      setFeedback(
        error.message ||
          'We could not send your enquiry. Please email info@sshrc-ss.org directly.'
      )
    }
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
          <Reveal>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.19em] text-[#23845B]">
                Institutional correspondence
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#123B52] sm:text-4xl">
                Start a conversation with SSHRC.
              </h2>
              <p className="mt-5 text-base leading-8 text-slate-600">
                Have a research proposal, collaboration idea or question about
                our work? We would be pleased to hear from you.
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
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#16804A] hover:text-[#07558B]"
                >
                  Contact us on WhatsApp <span aria-hidden="true">↗</span>
                </a>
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
                  Your message will be delivered directly to the SSHRC institutional inbox.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="text-xs font-bold text-[#123B52]">
                    Full name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.fullName}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="text-xs font-bold text-[#123B52]">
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
                  <label htmlFor="organisation" className="text-xs font-bold text-[#123B52]">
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
                  <label htmlFor="enquiryType" className="text-xs font-bold text-[#123B52]">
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
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="message" className="text-xs font-bold text-[#123B52]">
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

              {/* Hidden honeypot: leave empty; bots often fill every field. */}
              <div
                aria-hidden="true"
                className="absolute -left-[10000px] h-px w-px overflow-hidden"
              >
                <label htmlFor="website">Do not fill this field</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={updateField}
                />
              </div>

              {feedback && (
                <div
                  role={status === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`mt-5 border p-4 text-sm leading-6 ${
                    status === 'success'
                      ? 'border-[#16804A]/30 bg-[#16804A]/5 text-[#12613A]'
                      : status === 'error'
                        ? 'border-red-200 bg-red-50 text-red-800'
                        : 'border-slate-200 bg-slate-50 text-[#123B52]'
                  }`}
                >
                  {feedback}
                </div>
              )}

              <div className="mt-7 border-t border-slate-200 pt-6">
                <p className="text-xs leading-6 text-slate-500">
                  By submitting, you agree that SSHRC may use the information
                  provided to respond to your enquiry.
                </p>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 bg-[#123B52] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#07558B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16804A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'sending' ? 'Sending enquiry...' : status === 'success' ? 'Send another enquiry' : 'Send enquiry'}
                  <span aria-hidden="true">{status === 'sending' ? '…' : '→'}</span>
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
                Together, we can strengthen locally grounded research, improve
                access to evidence and contribute to more informed decisions
                for South Sudan.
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
                About SSHRC <span aria-hidden="true">→</span>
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
        <SocialMediaSection />
        <EngagementSection />
        <EnquirySection />
        <CollaborationSection />
      </main>
    </MotionConfig>
  )
}

export default Contact
