
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function MainLayout({ children }) {
  const { pathname } = useLocation()

  // Return the user to the top when navigating between pages.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">

      {/* Global public navigation */}
      <Navbar />

      {/* Public page content */}
      <main
        id="main-content"
        className="relative flex-1"
        key={pathname}
      >
        {children}
      </main>

      {/* Global public footer */}
      <Footer />

    </div>
  )
}

export default MainLayout
