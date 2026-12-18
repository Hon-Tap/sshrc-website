import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'

// ======================================================
// CONTACT & ENGAGEMENT DATA (SSHRC 2027–2031)
// ======================================================

const CONTACT_CHANNELS = [
  {
    code: '01',
    label: 'Proposed Headquarters',
    value: 'Juba, Republic of South Sudan',
    note: 'Pending formal registration and premises confirmation.',
    accent: '#07558B',
  },
  {
    code: '02',
    label: 'Institutional Email',
    value: 'To be confirmed upon launch',
    note: 'Official correspondence channel.',
    accent: '#16804A',
  },
  {
    code: '03',
    label: 'Telephone Desk',
    value: 'To be confirmed upon launch',
    note: 'Direct institutional enquiries.',
    accent: '#E5A323',
  },
]

const ENQUIRY_TYPES = [
  { value: '', label: 'Select enquiry category' },
  { value: 'General enquiry', label: 'General enquiry' },
  { value: 'Research collaboration', label: 'Research collaboration' },
  { value: 'Publications & data', label: 'Publications & data' },
  { value: 'Partnership opportunities', label: 'Partnership opportunities' },
  { value: 'Capacity building', label: 'Capacity building & fellowships' },
  { value: 'Media & communications', label: 'Media & communications' },
]

const ENGAGEMENT_TRACKS = [
  {
    code: '01',
    title: 'Researchers & Universities',
    summary: 'Joint studies, methods clinics and peer exchange.',
  },
  {
    code: '02',
    title: 'Humanitarian & Policy Actors',
    summary: 'Evidence needs, assessments and decision briefs.',
  },
  {
    code: '03',
    title: 'Development Partners',
    summary: 'Founding consultations and institutional alignment.',
  },
  {
    code: '04',
    title: 'Communities & Civil Society',
    summary: 'Local priorities, ethics and participatory dialogue.',
  },
]

// ======================================================
// HARMONIZED ACCENTS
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

function ContactHero() {
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative overflow-hidden bg-[#062B45] text-white">
      {!heroFailed && (
        <img
          src="/images/hero/slide-2-peace.jpg"
          alt="Dialogue and consultation in South Sudan"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#05243A]/92 via-[#073858]/72 to-[#05243A]/55"
      />

      <div className="relative z-10 mx-auto flex min-h-[380px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:min-h-[430px] lg:px-10 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#F8D37D]">Contact</span>
        </nav>

        <div className="max-w-3xl py-4">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#75E3BE]">
            Institutional Correspondence
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
            Connect with <span className="text-[#F8D37D]">SSHRC.</span>
          </h1>
          <BrushUnderline color="#E5A323" className="mt-2 h-2.5 w-32" />
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">
            Open dialogue for researchers, humanitarian practitioners,
            universities and partners interested in locally grounded evidence.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#enquiry-form"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16804A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#136E3F]"
            >
              Send an enquiry <span aria-hidden="true">↓</span>
            </a>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#05243A]/55 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-[#05243A]/80"
            >
              Founding profile
            </Link>
          </div>
        </div>

        <div className="border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
          Juba, Republic of South Sudan · Founding consultation stage
        </div>
      </div>
    </section>
  )
}

function ContactChannels() {
  return (
    <section className="border-b border-slate-200/80 bg-[#F7F9FB]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-4 md:grid-cols-3">
          {CONTACT_CHANNELS.map((item) => (
            <article
              key={item.code}
              className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: item.accent }}
              />
              <div className="pl-2">
                <span
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: item.accent }}
                >
                  {item.code} · {item.label}
                </span>
                <p className="mt-2 font-editorial text-lg font-semibold text-[#073858]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function EnquirySection() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    organisation: '',
    enquiryType: '',
    subject: '',
    message: '',
    consent: false,
  })
  const [notice, setNotice] = useState('')

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (notice) setNotice('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setNotice(
      'Draft recorded locally for preview. Live inbox routing is not yet active while SSHRC completes registration and institutional confirmation.'
    )
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FCFDFE] px-3.5 py-2.5 text-sm text-[#073858] outline-none transition placeholder:text-slate-400 focus:border-[#07558B] focus:bg-white focus:ring-2 focus:ring-[#07558B]/15'

  const labelClass =
    'block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#073858]'

  return (
    <section
      id="enquiry-form"
      className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-16 sm:px-8 lg:px-10"
    >
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal>
          <div className="space-y-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#16804A]">
                Enquiry Desk
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#073858]">
                Direct institutional note.
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Share your scope, timeline or collaboration question. Please
                omit sensitive personal data or confidential field records in
                this pre-launch form.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {ENGAGEMENT_TRACKS.map((track) => (
                <div
                  key={track.code}
                  className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] px-4 py-3"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#16804A]">
                    {track.code} · {track.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {track.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_44px_-28px_rgba(7,56,88,0.28)] sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className={labelClass}>
                  Full name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Dr. / Mr. / Ms. Full Name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Institutional email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@institution.org"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="organisation" className={labelClass}>
                  Organisation / Institution
                </label>
                <input
                  id="organisation"
                  name="organisation"
                  type="text"
                  autoComplete="organization"
                  value={formData.organisation}
                  onChange={handleChange}
                  placeholder="University, NGO or agency"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="enquiryType" className={labelClass}>
                  Category *
                </label>
                <select
                  id="enquiryType"
                  name="enquiryType"
                  required
                  value={formData.enquiryType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {ENQUIRY_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="subject" className={labelClass}>
                Subject *
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="Brief summary of your enquiry"
                className={inputClass}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="message" className={labelClass}>
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                minLength={10}
                maxLength={3000}
                value={formData.message}
                onChange={handleChange}
                placeholder="Outline the context, question or proposed collaboration..."
                className={`${inputClass} resize-y`}
              />
              <p className="mt-1.5 text-right font-mono text-[10px] text-slate-400">
                {formData.message.length}/3000
              </p>
            </div>

            <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-xs leading-6 text-slate-600">
              <input
                type="checkbox"
                name="consent"
                required
                checked={formData.consent}
                onChange={handleChange}
                className="mt-1 h-4 w-4 shrink-0 accent-[#07558B]"
              />
              <span>
                I consent to this enquiry being reviewed once SSHRC’s official
                correspondence desk opens. *
              </span>
            </label>

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#E5A323]/40 bg-[#FFF9EA] px-4 py-3 text-xs leading-6 text-[#6B4E16]"
              >
                {notice}
              </div>
            )}

            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#073858] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#07558B]"
            >
              Submit enquiry <span aria-hidden="true">→</span>
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#263746]">
        <ReadingProgressRule />
        <ContactHero />
        <ContactChannels />
        <EnquirySection />
        <section className="border-t border-slate-200 bg-[#073858] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="text-sm text-slate-200">
              Explore SSHRC’s 2027–2031 research tracks and planned outputs.
            </p>
            <Link
              to="/research"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-3 text-sm font-semibold text-[#073858] transition-colors hover:bg-[#F1B43B]"
            >
              Explore research <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Contact