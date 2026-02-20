import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

const Navbar = () => {
  const location = useLocation()
  const { isDark, toggleTheme } = useTheme()

  const isProjectsPage = location.pathname === '/projects'

  const navLinks = isProjectsPage
    ? [{ name: 'Home', href: '/' }]
    : [
        { name: 'Home', href: '#' },
        { name: 'Skills', href: '#skills' },
        { name: 'Projects', href: '/projects' },
      ]

  const showDashboardLink = !isProjectsPage

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-colors ${
      isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-100'
    }`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a
            href="#"
            className={`text-xl font-bold transition-colors ${
              isDark ? 'text-white hover:text-primary-400' : 'text-slate-900 hover:text-primary-600'
            }`}
          >
            <span className="text-primary-500">&lt;</span>Dani<span className="text-primary-500">/&gt;</span>
          </a>

          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`px-5 py-2.5 rounded-2xl transition-all font-medium ${
                  isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-primary-50'
                }`}
              >
                {link.name}
              </a>
            ))}

            {showDashboardLink && (
              <Link
                to="/dashboard"
                className={`px-5 py-2.5 rounded-2xl transition-all font-medium ${
                  isDark
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-primary-50'
                }`}
              >
                Dashboard
              </Link>
            )}

            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-2xl transition-all ${
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-primary-50'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>

          <button className={`md:hidden p-2 rounded-xl transition-colors ${
            isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
          }`}>
            <svg className={`w-6 h-6 ${isDark ? 'text-white' : 'text-slate-900'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
