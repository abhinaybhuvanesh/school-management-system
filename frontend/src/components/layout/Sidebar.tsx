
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
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
      <div className="border-b border-slate-200 px-6 py-5">
        <Link to="/dashboard" className="flex items-center gap-3">
          <img
            src="/saanvika-logo.png"
            alt="Saanvika Software Solutions"
            className="h-10 w-auto object-contain"
          />
          <span className="text-lg font-semibold tracking-tight text-slate-950">
            Saanvika Software Solutions
          </span>
        </Link>

        <p className="mt-1 text-xs text-slate-500">
          Platform Administration
        </p>
      </div>

      <nav className="flex-1 px-3 py-5">
        <p className="px-3 pb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
          Platform
        </p>

        <div className="space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block border-l-2 px-3 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'border-slate-900 bg-slate-100 text-slate-950'
                    : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </aside>
  )
}
