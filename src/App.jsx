import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

// ======================================================
// PUBLIC LAYOUT
// ======================================================

import MainLayout from './layouts/MainLayout'

// ======================================================
// PUBLIC PAGES
// ======================================================

import Home from './pages/Home'
import About from './pages/About'
import Research from './pages/Research'
import ProgramInterventions from './pages/ProgramInterventions'
import Observatory from './pages/Observatory'
import Publications from './pages/Publications'
import CapacityBuilding from './pages/CapacityBuilding'
import News from './pages/News'
import NewsDetail from './pages/NewsDetail'
import Contact from './pages/Contact'
import Team from './pages/Team'

// ======================================================
// 404 - PAGE NOT FOUND
// ======================================================

function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#F5F8FA] px-5 py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#16804A]">
          SSHRC | Page Not Found
        </p>

        <h1 className="mt-5 font-editorial text-7xl font-bold text-[#073858] sm:text-8xl">
          404
        </h1>

        <h2 className="mt-5 font-editorial text-xl font-semibold text-[#073858] sm:text-2xl">
          We couldn&apos;t find that page.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          The page you are looking for may have been moved, removed or is
          temporarily unavailable. Please return to the SSHRC homepage to
          continue exploring.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-3 rounded-lg bg-[#07558B] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#073858] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16804A]"
        >
          Return to homepage
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

// ======================================================
// PUBLIC WEBSITE ROUTES
// ======================================================

function PublicRoutes() {
  return (
    <MainLayout>
      <Routes>
        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Institutional profile */}
        <Route path="/about" element={<About />} />
        
        <Route path="/team" element={<Team />} />

        {/* Research and research programmes */}
        <Route path="/research/*" element={<Research />} />

        {/* Program interventions */}
        <Route path="/program-interventions" element={<ProgramInterventions />} />

        {/* Humanitarian Research Observatory */}
        <Route path="/observatory" element={<Observatory />} />

        {/* Publications and resources */}
        <Route path="/publications/*" element={<Publications />} />

        {/* Capacity building */}
        <Route path="/capacity-building" element={<CapacityBuilding />} />

        {/* Newsroom & single dispatch */}
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsDetail />} />

        {/* Contact SSHRC */}
        <Route path="/contact" element={<Contact />} />

        {/* Unmatched routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MainLayout>
  )
}

// ======================================================
// MAIN APPLICATION
// ======================================================

function App() {
  return (
    <BrowserRouter>
      <PublicRoutes />
    </BrowserRouter>
  )
}

export default App