import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom'

// ======================================================
// LAYOUTS
// ======================================================

import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'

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
// ADMIN PAGES
// ======================================================

import Login from './admin/Login'
import Dashboard from './admin/Dashboard'
import NewsAdmin from './admin/News'
import PublicationsAdmin from './admin/Publications'
import ResearchAdmin from './admin/Research'
import InterventionsAdmin from './admin/Interventions'
import FloodHotspotsAdmin from './admin/FloodHotspots'

// ======================================================
// 404 - PAGE NOT FOUND
// ======================================================

function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#F4F7F9] px-5 py-20">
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
          The page you are looking for may have been moved, removed, or is
          temporarily unavailable. Please return to the SSHRC homepage to
          continue exploring.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#07558B] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#073858] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16804A]"
        >
          Return to homepage
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

// ======================================================
// APPLICATION ROUTER
// ======================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Standalone Admin Login */}
        <Route path="/admin/login" element={<Login />} />

        {/* Protected / Session-Gated CMS */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="news" element={<NewsAdmin />} />
          <Route path="publications" element={<PublicationsAdmin />} />
          <Route path="research" element={<ResearchAdmin />} />
          <Route path="interventions" element={<InterventionsAdmin />} />
          <Route path="flood-hotspots" element={<FloodHotspotsAdmin />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Public Website */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/team" element={<Team />} />
          <Route path="/research/*" element={<Research />} />
          <Route
            path="/program-interventions"
            element={<ProgramInterventions />}
          />
          <Route path="/observatory" element={<Observatory />} />
          <Route path="/publications/*" element={<Publications />} />
          <Route path="/capacity-building" element={<CapacityBuilding />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<NewsDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App