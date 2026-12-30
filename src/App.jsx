
import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Link,
} from 'react-router-dom'

// ======================================================
// LAZY-LOADED LAYOUTS
// ======================================================

const MainLayout = lazy(() => import('./layouts/MainLayout'))
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))

// ======================================================
// LAZY-LOADED PUBLIC PAGES
// ======================================================

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Research = lazy(() => import('./pages/Research'))

const ProgramInterventions = lazy(
  () => import('./pages/ProgramInterventions')
)

const Observatory = lazy(() => import('./pages/Observatory'))

const Publications = lazy(
  () => import('./pages/Publications')
)

const CapacityBuilding = lazy(
  () => import('./pages/CapacityBuilding')
)

const News = lazy(() => import('./pages/News'))

const NewsDetail = lazy(
  () => import('./pages/NewsDetail')
)

const Contact = lazy(() => import('./pages/Contact'))
const Team = lazy(() => import('./pages/Team'))

// ======================================================
// LAZY-LOADED ADMIN PAGES
// ======================================================

const Login = lazy(() => import('./admin/Login'))

const Dashboard = lazy(
  () => import('./admin/Dashboard')
)

const NewsAdmin = lazy(
  () => import('./admin/News')
)

const PublicationsAdmin = lazy(
  () => import('./admin/Publications')
)

const ResearchAdmin = lazy(
  () => import('./admin/Research')
)

const InterventionsAdmin = lazy(
  () => import('./admin/Interventions')
)

const FloodHotspotsAdmin = lazy(
  () => import('./admin/FloodHotspots')
)

// ======================================================
// INSTITUTIONAL LOADING SCREEN
// ======================================================

function LoadingScreen() {
  return (
    <div
      className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F4F7F9] px-5"
      role="status"
      aria-live="polite"
      aria-label="Loading SSHRC content"
    >
      {/* Institutional identity */}
      <div className="flex flex-col items-center">

        <div className="relative flex h-14 w-14 items-center justify-center">

          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#DCE7EC] border-t-[#16804A]" />

          <span className="font-editorial text-lg font-bold text-[#073858]">
            S
          </span>

        </div>

        <p className="mt-5 font-editorial text-lg font-bold tracking-wide text-[#073858]">
          SSHRC
        </p>

        <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Research · Evidence · Action
        </p>

        <p className="mt-5 text-sm text-slate-500">
          Loading institutional content...
        </p>

      </div>
    </div>
  )
}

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
          The page you are looking for may have been moved,
          removed, or is temporarily unavailable. Please return
          to the SSHRC homepage to continue exploring.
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

      <Suspense fallback={<LoadingScreen />}>

        <Routes>

          {/* ==========================================
              ADMINISTRATIVE AUTHENTICATION
          ========================================== */}

          <Route
            path="/admin/login"
            element={<Login />}
          />

          {/* ==========================================
              PROTECTED CMS ROUTES

              AdminLayout remains responsible for
              session and authentication protection.
          ========================================== */}

          <Route
            path="/admin"
            element={<AdminLayout />}
          >

            <Route
              index
              element={<Dashboard />}
            />

            <Route
              path="news"
              element={<NewsAdmin />}
            />

            <Route
              path="publications"
              element={<PublicationsAdmin />}
            />

            <Route
              path="research"
              element={<ResearchAdmin />}
            />

            <Route
              path="interventions"
              element={<InterventionsAdmin />}
            />

            <Route
              path="flood-hotspots"
              element={<FloodHotspotsAdmin />}
            />

            {/* Unknown admin routes */}
            <Route
              path="*"
              element={
                <Navigate to="/admin" replace />
              }
            />

          </Route>

          {/* ==========================================
              PUBLIC INSTITUTIONAL WEBSITE
          ========================================== */}

          <Route element={<MainLayout />}>

            {/* Homepage */}
            <Route
              path="/"
              element={<Home />}
            />

            {/* Institutional information */}
            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/team"
              element={<Team />}
            />

            {/* Research and programmes */}
            <Route
              path="/research/*"
              element={<Research />}
            />

            <Route
              path="/program-interventions"
              element={<ProgramInterventions />}
            />

            <Route
              path="/capacity-building"
              element={<CapacityBuilding />}
            />

            {/* Observatory */}
            <Route
              path="/observatory"
              element={<Observatory />}
            />

            {/* Publications and resources */}
            <Route
              path="/publications/*"
              element={<Publications />}
            />

            {/* News and insights */}
            <Route
              path="/news"
              element={<News />}
            />

            <Route
              path="/news/:slug"
              element={<NewsDetail />}
            />

            {/* Contact */}
            <Route
              path="/contact"
              element={<Contact />}
            />

            {/* Public website 404 */}
            <Route
              path="*"
              element={<NotFound />}
            />

          </Route>

        </Routes>

      </Suspense>

    </BrowserRouter>
  )
}

export default App
