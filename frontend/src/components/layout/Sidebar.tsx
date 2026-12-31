
import { NavLink, Link } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Institution Requests', path: '/institution-requests' },
  { label: 'Organizations', path: '/organizations' },
  { label: 'Branches', path: '/branches' },
  { label: 'Users & Roles', path: '/users' },
  { label: 'Reports', path: '/reports' },
  { label: 'Settings', path: '/settings' },
  { label: 'Audit Log', path: '/audit-log' },
]

export default function Sidebar() {
  return (
    <aside className="relative hidden w-64 shrink-0 flex-col overflow-hidden border-r border-blue-950/40 bg-gradient-to-br from-[#1954A8] via-[#154A9B] to-[#10366F] text-white lg:flex">
      {/* Dotted background matching Institution Registration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Brand */}
      <div className="relative z-10 border-b border-white/15 px-5 py-5">
        <Link to="/dashboard" className="flex items-center gap-3">
          <img
            src="/school-management-logo.svg"
            alt="School Management System "
            className="h-10 w-10 shrink-0 object-contain"
          />

          <span className="text-base font-semibold leading-6 tracking-tight text-white">
            School Management System
          </span>
        </Link>

        <p className="mt-2 text-xs text-blue-100/80">
          Platform Administration
        </p>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 px-3 py-6">
        <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
          Platform
        </p>

        <div className="space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block border-l-[3px] px-3 py-3 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'border-white bg-white/15 text-white'
                    : 'border-transparent text-blue-50/85 hover:border-blue-200/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="relative z-10 border-t border-white/15 px-5 py-5">
        <p className="text-xs font-medium text-white">
          School Management System
        </p>
        <p className="mt-1 text-xs text-blue-200">
          Platform Administration
        </p>
      </div>
    </aside>
  )
}
