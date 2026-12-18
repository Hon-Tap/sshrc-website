
import { Link } from 'react-router-dom'

function Hero() {
  return (
    <section className="relative isolate flex min-h-[490px] items-center overflow-hidden bg-[#063B68] sm:min-h-[510px] lg:min-h-[540px]">

      {/* ================================================
          BACKGROUND PHOTOGRAPHY
      ================================================= */}

      <div className="absolute inset-0 -z-20">

        <img
          src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=2400&q=90"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />

      </div>

      {/* ================================================
          INSTITUTIONAL BLUE OVERLAY
      ================================================= */}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[#063B68]/75"
      />

      {/* Layered gradient */}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#052F50]/45 via-[#063B68]/55 to-[#031F38]/85"
      />

      {/* ================================================
          BRAND GLOW
      ================================================= */}

      <div
        aria-hidden="true"
        className="absolute -left-32 top-1/4 -z-10 h-72 w-72 rounded-full bg-[#16804A]/10 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="absolute -right-32 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#07558B]/30 blur-[110px]"
      />

      {/* ================================================
          TOP BRAND ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 h-[4px] w-36 -translate-x-1/2 bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
      />

      {/* ================================================
          HERO CONTENT
      ================================================= */}

      <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-16">

        <div className="mx-auto max-w-5xl text-center">

          {/* Institutional identity */}

          <div className="mb-6 flex items-center justify-center gap-3 sm:mb-7">

            <span className="h-[2px] w-7 bg-[#E5A323] sm:w-10" />

            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/85 sm:text-xs sm:tracking-[0.23em]">
              South Sudan Humanitarian Research Centre
            </p>

            <span className="h-[2px] w-7 bg-[#E5A323] sm:w-10" />

          </div>

          {/* Main heading */}

          <h1 className="font-editorial text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-white sm:text-6xl lg:text-[72px] xl:text-[78px]">

            Research that listens.

            <span className="mt-1 block text-[#63E0B6]">
              Evidence that matters.
            </span>

          </h1>

          {/* Supporting description */}

          <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-white/85 sm:mt-6 sm:text-base sm:leading-8 lg:text-lg">
            Locally grounded research connecting humanitarian action,
            peacebuilding and development with the realities of people
            and communities in South Sudan.
          </p>

          {/* Calls to action */}

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">

            <Link
              to="/research"
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg bg-white px-7 py-3 text-sm font-bold text-[#07558B] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#E8FFF5] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#063B68] sm:w-auto"
            >
              Explore our research

              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>

            </Link>

            <Link
              to="/about"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border border-white/45 bg-white/[0.04] px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A323] sm:w-auto"
            >
              About SSHRC
            </Link>

          </div>

          {/* Institutional signature */}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-[10px] font-medium tracking-wide text-white/75 sm:mt-9 sm:gap-4 sm:text-xs">

            <span className="h-px w-6 bg-[#E5A323] sm:w-8" />

            <span>Local knowledge.</span>

            <span className="hidden text-white/35 sm:inline">|</span>

            <span>Rigorous research.</span>

            <span className="hidden text-white/35 sm:inline">|</span>

            <span>Human dignity.</span>

            <span className="h-px w-6 bg-[#E5A323] sm:w-8" />

          </div>

        </div>

      </div>

      {/* ================================================
          BOTTOM TRANSITION
      ================================================= */}

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#031F38]/35 to-transparent"
      />

      {/* Bottom brand accent */}

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 h-[3px] w-24 -translate-x-1/2 bg-gradient-to-r from-[#07558B] via-[#16804A] to-[#E5A323]"
      />

    </section>
  )
}

export default Hero
