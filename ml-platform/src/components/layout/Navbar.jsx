import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import {
  LogOut,
  Cpu,
  LayoutDashboard,
  History,
  Upload,
  Moon,
  Sun,
} from 'lucide-react'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'New Experiment', icon: Upload },
  { to: '/history', label: 'History', icon: History },
]

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const { isLight, toggle } = useTheme()

  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-3">
      {/* SAFE TOP SHIMMER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div
          className="absolute top-0 left-[-50%] w-[50%] h-[1px]"
          style={{
            background: isLight
              ? 'linear-gradient(90deg, transparent, #3b82f6, #06b6d4, transparent)'
              : 'linear-gradient(90deg, transparent, #60a5fa, #22d3ee, transparent)',

            filter: 'blur(1px)',
            opacity: 0.7,

            animation: 'shimmer 6s linear infinite',
          }}
        />
      </div>

      <nav
        className="relative max-w-7xl mx-auto rounded-3xl overflow-hidden transition-all duration-500"
        style={{
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',

          background: isLight
            ? 'rgba(255,255,255,0.72)'
            : 'rgba(6,10,22,0.78)',

          border: isLight
            ? '1px solid rgba(37,99,235,0.10)'
            : '1px solid rgba(96,165,250,0.10)',

          boxShadow: isLight
            ? `
              0 10px 40px rgba(37,99,235,0.08),
              inset 0 1px 0 rgba(255,255,255,0.8)
            `
            : `
              0 0 0 1px rgba(255,255,255,0.03),
              0 10px 40px rgba(0,0,0,0.45),
              0 0 60px rgba(59,130,246,0.10),
              inset 0 1px 0 rgba(255,255,255,0.04)
            `,
        }}
      >
        {/* NAVBAR GLOW */}
        <div
          className="absolute inset-0 opacity-60 pointer-events-none"
          style={{
            background: isLight
              ? 'radial-gradient(circle at top left, rgba(59,130,246,0.08), transparent 35%)'
              : 'radial-gradient(circle at top left, rgba(59,130,246,0.16), transparent 35%)',
          }}
        />

        <div className="relative px-6 h-[72px] flex items-center justify-between">
          {/* LOGO */}
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-3 group relative z-10"
          >
            <div
              className="relative overflow-hidden isolate w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105"
              style={{
                background: isLight
                  ? 'linear-gradient(135deg,#3b82f6,#06b6d4)'
                  : 'linear-gradient(135deg,#2563eb,#22d3ee)',

                boxShadow: isLight
                  ? '0 10px 30px rgba(59,130,246,0.22)'
                  : '0 0 30px rgba(59,130,246,0.35)',
              }}
            >
              {/* SAFE INNER SHINE */}
              <div
                className="absolute inset-0 rounded-2xl"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.22), transparent 60%)',

                  pointerEvents: 'none',
                }}
              />

              <Cpu
                size={18}
                className="text-white relative z-10"
              />
            </div>

            <h1
              className="text-[28px] font-[800] tracking-tight leading-none"
              style={{
                color: isLight ? '#0f172a' : '#f8fafc',
              }}
            >
              Neural
              <span
  style={{
    color: isLight ? '#2563eb' : '#67e8f9',

    textShadow: isLight
      ? '0 0 18px rgba(37,99,235,0.18)'
      : '0 0 22px rgba(34,211,238,0.35)',
  }}
>
  Flow
</span>
            </h1>
          </Link>

          {/* NAVIGATION */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to

                return (
                  <Link
                    key={to}
                    to={to}
                    className="relative px-4 py-2 rounded-2xl flex items-center gap-2 text-sm font-medium transition-all duration-300 hover:scale-[1.03]"
                    style={{
                      color: active
                        ? isLight
                          ? '#2563eb'
                          : '#7dd3fc'
                        : isLight
                        ? '#475569'
                        : '#94a3b8',

                      background: active
                        ? isLight
                          ? 'rgba(59,130,246,0.10)'
                          : 'rgba(59,130,246,0.12)'
                        : 'transparent',

                      border: active
                        ? isLight
                          ? '1px solid rgba(59,130,246,0.15)'
                          : '1px solid rgba(125,211,252,0.12)'
                        : '1px solid transparent',

                      boxShadow: active
                        ? isLight
                          ? '0 8px 20px rgba(37,99,235,0.10)'
                          : '0 0 25px rgba(59,130,246,0.14)'
                        : 'none',
                    }}
                  >
                    {active && (
                      <div
                        className="absolute inset-0 rounded-2xl opacity-70"
                        style={{
                          background: isLight
                            ? 'linear-gradient(135deg,rgba(59,130,246,0.08),transparent)'
                            : 'linear-gradient(135deg,rgba(59,130,246,0.14),transparent)',
                        }}
                      />
                    )}

                    <Icon
                      size={15}
                      className="relative z-10"
                    />

                    <span className="relative z-10">
                      {label}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}

          {/* RIGHT */}
          <div className="flex items-center gap-3">
            {/* THEME TOGGLE */}
            <button
              onClick={toggle}
              className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                background: isLight
                  ? 'rgba(255,255,255,0.82)'
                  : 'rgba(15,23,42,0.82)',

                border: isLight
                  ? '1px solid rgba(59,130,246,0.12)'
                  : '1px solid rgba(96,165,250,0.10)',

                boxShadow: isLight
                  ? '0 8px 20px rgba(37,99,235,0.08)'
                  : '0 0 25px rgba(59,130,246,0.10)',
              }}
            >
              {isLight ? (
                <Moon
                  size={16}
                  className="text-sky-600"
                />
              ) : (
                <Sun
                  size={16}
                  className="text-cyan-300"
                />
              )}
            </button>

            {isAuthenticated && (
              <>
                {/* USER */}
                <div className="hidden sm:flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{
                      background: isLight
                        ? 'linear-gradient(135deg,#eff6ff,#dbeafe)'
                        : 'linear-gradient(135deg,#0f172a,#1e293b)',

                      border: isLight
                        ? '1px solid rgba(59,130,246,0.16)'
                        : '1px solid rgba(125,211,252,0.16)',

                      color: isLight
                        ? '#2563eb'
                        : '#7dd3fc',

                      boxShadow: isLight
                        ? '0 8px 20px rgba(37,99,235,0.06)'
                        : '0 0 20px rgba(59,130,246,0.10)',
                    }}
                  >
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>

                  <span
                    className="text-sm font-medium"
                    style={{
                      color: isLight
                        ? '#334155'
                        : '#cbd5e1',
                    }}
                  >
                    {user?.name}
                  </span>
                </div>

                {/* LOGOUT */}
                <button
                  onClick={handleLogout}
                  className="px-4 h-11 rounded-2xl flex items-center gap-2 text-sm transition-all duration-300 hover:scale-105"
                  style={{
                    background: isLight
                      ? 'rgba(255,255,255,0.78)'
                      : 'rgba(15,23,42,0.75)',

                    border: isLight
                      ? '1px solid rgba(59,130,246,0.12)'
                      : '1px solid rgba(125,211,252,0.10)',

                    color: isLight
                      ? '#334155'
                      : '#e2e8f0',

                    boxShadow: isLight
                      ? '0 8px 20px rgba(37,99,235,0.06)'
                      : '0 0 20px rgba(59,130,246,0.08)',
                  }}
                >
                  <LogOut size={14} />

                  <span className="hidden sm:inline">
                    Sign out
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {isAuthenticated && (
        <nav className="mobile-nav-dock" aria-label="Mobile navigation">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link key={to} to={to} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
                <Icon size={17} />
                <span>{label === 'New Experiment' ? 'Experiment' : label}</span>
              </Link>
            )
          })}
        </nav>
      )}
    </header>
  )
}
