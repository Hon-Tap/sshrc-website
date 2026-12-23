import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'

import Reveal from '../components/animations/Reveal'

const CONTACT_CHANNELS = [
  {
    label: 'Headquarters',
    value: 'Juba, Republic of South Sudan',
    note: 'Pending formal registration and premises confirmation.',
    accent: '#07558B',
  },
  {
    label: 'Email Desk',
    value: 'To be confirmed upon launch',
    note: 'Official correspondence channel.',
    accent: '#16804A',
  },
  {
    label: 'Telephone',
    value: 'To be confirmed upon launch',
    note: 'Direct institutional enquiries.',
    accent: '#E5A323',
  },
]

const ENQUIRY_TYPES = [
  'General enquiry',
  'Research collaboration',
  'Publications & data',
  'Partnership opportunities',
  'Capacity building & fellowships',
  'Media & communications',
]

const ENGAGEMENT_TRACKS = [
  'Researchers & Universities — joint studies and peer exchange',
  'Humanitarian & Policy Actors — assessments and briefs',
  'Development Partners — consultations and alignment',
  'Communities & Civil Society — ethics and local priorities',
]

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

function ContactHero() {
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative overflow-hidden bg-[#05243A] text-white">
      {!heroFailed && (
        <img
          src="/images/hero/slide-2-peace.jpg"
          alt="Dialogue and consultation in South Sudan"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#041D30]/95 via-[#073858]/80 to-[#041D30]/70"
      />

      <div className="relative z-10 mx-auto flex min-h-[340px] max-w-[1280px] flex-col justify-between px-5 py-10 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/75"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#F8D37D]">Contact</span>
        </nav>

        <div className="max-w-2xl py-6">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#6EE7B7]">
            Institutional Correspondence
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-bold leading-tight text-white sm:text-5xl">
            Connect with <span className="text-[#F8D37D]">SSHRC</span>
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-100">
            Reach out for research collaboration, publications, partnerships, or
            general questions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#enquiry-form"
              className="rounded-xl bg-[#16804A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#136E3F]"
            >
              Send an enquiry ↓
            </a>
            <Link
              to="/about"
              className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Founding profile
            </Link>
          </div>
        </div>

        <p className="border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
          Juba, Republic of South Sudan · Founding consultation stage
        </p>
      </div>
    </section>
  )
}

function ContactChannels() {
  return (
    <section className="border-b border-slate-200 bg-[#F4F7F9]">
      <div className="mx-auto grid max-w-[1280px] gap-4 px-5 py-10 sm:px-8 md:grid-cols-3 lg:px-10">
        {CONTACT_CHANNELS.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
            style={{ borderLeftWidth: 4, borderLeftColor: item.accent }}
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              {item.label}
            </p>
            <p className="mt-1.5 font-editorial text-lg font-bold text-[#073858]">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-slate-600">{item.note}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function EnquirySection() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organisation: '',
    enquiryType: 'General enquiry',
    message: '',
    consent: false,
  })
  const [notice, setNotice] = useState('')

  function updateField(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (notice) setNotice('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    setNotice(
      'Draft saved locally for preview. Live inbox routing activates once SSHRC completes registration.'
    )
  }

  function handleReset() {
    setForm({
      fullName: '',
      email: '',
      organisation: '',
      enquiryType: 'General enquiry',
      message: '',
      consent: false,
    })
    setNotice('')
  }

  const fieldClass =
    'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]'

  return (
    <section
      id="enquiry-form"
      className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-14 sm:px-8 lg:px-10"
    >
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="space-y-5">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#07558B]">
                Enquiry Desk
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#073858]">
                Send a short note
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-slate-600">
                Share your question or collaboration idea. Please avoid sending
                sensitive personal details or confidential field files.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs leading-6 text-slate-700">
              {ENGAGEMENT_TRACKS.map((track) => (
                <li
                  key={track}
                  className="rounded-xl border border-slate-200 bg-[#F7FAFC] px-4 py-2.5"
                >
                  {track}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-bold text-[#073858]"
                >
                  Full name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={updateField}
                  placeholder="Your name"
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold text-[#073858]"
                >
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={updateField}
                  placeholder="name@institution.org"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="organisation"
                  className="block text-xs font-bold text-[#073858]"
                >
                  Organisation
                </label>
                <input
                  id="organisation"
                  name="organisation"
                  type="text"
                  value={form.organisation}
                  onChange={updateField}
                  placeholder="University, NGO, or agency"
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="enquiryType"
                  className="block text-xs font-bold text-[#073858]"
                >
                  Topic
                </label>
                <select
                  id="enquiryType"
                  name="enquiryType"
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

            <div>
              <label
                htmlFor="message"
                className="block text-xs font-bold text-[#073858]"
              >
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                minLength={10}
                value={form.message}
                onChange={updateField}
                placeholder="How can we help?"
                className={`${fieldClass} resize-y`}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-6 text-slate-600">
              <input
                type="checkbox"
                name="consent"
                required
                checked={form.consent}
                onChange={updateField}
                className="mt-1 h-4 w-4 shrink-0 accent-[#07558B]"
              />
              <span>
                I agree to have this note held for review once SSHRC’s official
                correspondence desk opens. *
              </span>
            </label>

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-[#E5A323]/50 bg-[#FFF9EA] px-4 py-3 text-xs text-[#6B4E16]"
              >
                {notice}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#073858] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#07558B]"
              >
                Send enquiry →
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-white text-[#073858]">
        <ReadingProgressRule />
        <ContactHero />
        <ContactChannels />
        <EnquirySection />
        <section className="border-t border-slate-200 bg-[#05243A] text-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="text-sm text-slate-200">
              Explore SSHRC’s 2027–2031 research tracks and planned outputs.
            </p>
            <Link
              to="/research"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E5A323] px-5 py-2.5 text-sm font-bold text-[#05243A] transition hover:bg-[#F8D37D]"
            >
              Explore research →
            </Link>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default Contact