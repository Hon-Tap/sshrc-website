
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function MainLayout() {
  const { pathname, search } = useLocation()

  // Reset scroll position when navigating between public routes.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, search])

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#073858]">
      {/* Accessibility: skip directly to page content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#05243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Global public navigation */}
      <Navbar />

      {/* Public page content */}
      <main
        id="main-content"
        className="relative flex-1"
      >
        <Outlet />
      </main>

      {/* Global public footer */}
      <Footer />
    </div>
  )
}
