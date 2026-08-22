import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Pill, LayoutDashboard, PillBottle, BarChart3, LogOut, Moon, Sun } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const links = [
    { to: '/dashboard', label: 'Today', icon: LayoutDashboard },
    { to: '/medications', label: 'Medications', icon: PillBottle },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ]

  return (
    <nav className="sticky top-0 z-30 bg-pine text-cream border-b border-pine-dark/40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-display text-xl font-semibold">
          <Pill className="w-5 h-5 text-amber" />
          MediTrack
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`focus-ring flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                location.pathname === to ? 'bg-amber text-ink' : 'hover:bg-pine-light'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="focus-ring p-2 rounded-full hover:bg-pine-light"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={async () => {
              await signOut()
              navigate('/')
            }}
            className="focus-ring flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium hover:bg-pine-light"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
      <div className="md:hidden flex items-center justify-around border-t border-pine-dark/40 py-2">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`focus-ring flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs ${
              location.pathname === to ? 'text-amber' : 'text-cream/80'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
