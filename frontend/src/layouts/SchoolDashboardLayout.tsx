import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  CreditCard,
  ClipboardList,
  CalendarDays,
  Bus,
  Library,
  Sparkles,
  BarChart3,
  Search,
  Menu,
  Bell,
  ChevronDown,
  X,
  UserRound,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { useOrganization } from '../features/organizations/OrganizationContext'

type NavigationItem = {
  label: string
  path: string
  icon: LucideIcon
}

const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', path: '/school/dashboard', icon: LayoutDashboard },
  { label: 'Students', path: '/school/students', icon: Users },
  { label: 'Teachers', path: '/school/teachers', icon: GraduationCap },
  { label: 'Academics', path: '/school/academics', icon: BookOpen },
  { label: 'Attendance', path: '/school/attendance', icon: CalendarCheck },
  { label: 'Fees', path: '/school/fees', icon: CreditCard },
  { label: 'Examinations', path: '/school/examinations', icon: ClipboardList },
  { label: 'Timetable', path: '/school/timetable', icon: CalendarDays },
  { label: 'Transport', path: '/school/transport', icon: Bus },
  { label: 'Library', path: '/school/library', icon: Library },
  { label: 'Notices & Announcements', path: '/school/notices', icon: Bell },
  { label: 'Activities', path: '/school/activities', icon: Sparkles },
  { label: 'Reports', path: '/school/reports', icon: BarChart3 },
]

function SchoolDashboardLayout() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [profilePanel, setProfilePanel] = useState<'profile' | 'settings' | null>(null)
  const [search, setSearch] = useState('')
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const location = useLocation()

  const {
    organizations,
    selectedOrganizationId,
    setSelectedOrganizationId,
    isSuperAdmin,
    isOrganizationsLoading,
    organizationsError,
  } = useOrganization()

  const sidebarWidth = collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'

  function closeMobile() {
    setMobileOpen(false)
  }

  function toggleSidebar() {
    if (window.innerWidth < 1024) {
      setMobileOpen((value) => !value)
    } else {
      setCollapsed((value) => !value)
    }
  }

  function renderOrganizationSelector(mobile = false) {
    if (!isSuperAdmin) return null

    return (
      <div
        className={
          mobile
            ? 'border-b border-slate-200 bg-white px-4 py-3'
            : 'hidden min-w-0 max-w-xs flex-1 sm:block'
        }
      >
        <label
          htmlFor={mobile ? 'mobile-organization-selector' : 'organization-selector'}
          className={
            mobile
              ? 'mb-1.5 block text-xs font-medium text-slate-600'
              : 'sr-only'
          }
        >
          {mobile ? 'Current organization' : 'Select organization'}
        </label>

        <select
          id={mobile ? 'mobile-organization-selector' : 'organization-selector'}
          value={selectedOrganizationId}
          onChange={(event) =>
            setSelectedOrganizationId(event.target.value)
          }
          disabled={isOrganizationsLoading || organizations.length === 0}
          className="h-10 w-full border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="">
            {isOrganizationsLoading
              ? 'Loading organizations...'
              : organizations.length === 0
                ? 'No organizations available'
                : 'Select organization'}
          </option>

          {organizations.map((organization) => (
            <option key={organization.id} value={organization.id}>
              {organization.name}
            </option>
          ))}
        </select>

        {organizationsError && (
          <p className="mt-1 text-xs text-red-600">
            {organizationsError}
          </p>
        )}
      </div>
    )
  }

  function renderSidebar(isMobile = false) {
    const isCollapsed = collapsed && !isMobile

    return (
      <div
        className="flex h-full flex-col text-white"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(180deg, #1b559f 0%, #174a91 55%, #123d7a 100%)',
          backgroundSize: '18px 18px, 100% 100%',
        }}
      >
        <div
          className={`flex h-[76px] shrink-0 items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center px-2' : 'gap-3 px-5'
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
            <GraduationCap
              size={24}
              strokeWidth={1.8}
              className="text-blue-700"
            />
          </div>

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold leading-5 text-white">
                School Management System
              </p>
              <p className="mt-1 text-xs text-blue-200">
                School Administration
              </p>
            </div>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close navigation"
              className="ml-auto flex h-9 w-9 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/10"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav
          aria-label="School navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
        >
          {!isCollapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-200">
              Main menu
            </p>
          )}

          {navigationItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/school/dashboard'}
                onClick={closeMobile}
                title={isCollapsed ? item.label : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-sm border-l-2 px-3 py-3 text-sm font-medium transition-colors ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'border-white bg-white/20 text-white'
                      : 'border-transparent text-blue-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon
                  size={19}
                  strokeWidth={1.8}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="shrink-0 border-t border-white/10 px-4 py-4">
          {!isCollapsed ? (
            <div className="flex items-center gap-2.5 px-1">
              <GraduationCap
                size={19}
                className="text-blue-200"
                strokeWidth={1.8}
              />
              <div>
                <p className="text-xs font-medium text-blue-100">
                  School workspace
                </p>
                <p className="mt-0.5 text-[11px] text-blue-200/80">
                  School management portal
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <GraduationCap
                size={19}
                className="text-blue-200"
                strokeWidth={1.8}
              />
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebar()}
      </aside>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebar(true)}
      </aside>

      <div
        className={`min-h-screen transition-[padding] duration-200 ${sidebarWidth}`}
      >
        <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
            onClick={toggleSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <span className="lg:hidden">
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </span>
            <span className="hidden lg:block">
              {collapsed ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}
            </span>
          </button>

          <div className="relative hidden max-w-xl flex-1 md:block">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students, teachers, pages..."
              aria-label="Global search"
              className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {renderOrganizationSelector()}

          <button
            type="button"
            aria-label="Toggle mobile search"
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((value) => !value)}
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 md:hidden"
          >
            {mobileSearchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          <button
            type="button"
            aria-label="Notifications"
            title="Notifications"
            className="relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 sm:flex"
          >
            <Bell size={20} strokeWidth={1.8} />
          </button>

          <div className="relative ml-auto shrink-0">
            <button
              type="button"
              aria-expanded={adminOpen}
              aria-haspopup="menu"
              onClick={() => setAdminOpen((value) => !value)}
              className="flex items-center gap-2 rounded-md p-1.5 transition hover:bg-slate-100 sm:gap-3 sm:px-2"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-sm font-semibold text-white">
                AD
              </span>

              <span className="hidden text-left sm:block">
                <span className="block text-sm font-semibold text-slate-800">
                  Administrator
                </span>
                <span className="block text-xs text-slate-500">
                  School Admin
                </span>
              </span>

              <ChevronDown
                size={15}
                className={`hidden text-blue-700 transition sm:block ${
                  adminOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {adminOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  onClick={() => setAdminOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-56 rounded-md border border-slate-200 bg-white p-2 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="text-sm font-semibold text-slate-800">
                      Administrator
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      School Admin
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAdminOpen(false)
                      setProfilePanel('profile')
                    }}
                    className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAdminOpen(false)
                      setProfilePanel('settings')
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <Settings size={17} />
                    Settings
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAdminOpen(false)
                      signOut()
                      navigate('/school/login', { replace: true })
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {profilePanel && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-800">
                  {profilePanel === 'profile' ? 'My Profile' : 'Settings'}
                </h2>
                <button
                  type="button"
                  onClick={() => setProfilePanel(null)}
                  aria-label="Close panel"
                  className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              {profilePanel === 'profile' ? (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-700 font-semibold text-white">
                      AD
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Administrator</p>
                      <p className="text-sm text-slate-500">School Admin</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500">
                    Profile information for the school administrator.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  <p className="text-sm text-slate-600">
                    School workspace settings
                  </p>
                  <p className="text-sm text-slate-500">
                    Your dashboard is currently running in its existing demo configuration.
                  </p>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setProfilePanel(null)}
                  className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {renderOrganizationSelector(true)}

        {mobileSearchOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search students, teachers, pages..."
                aria-label="Mobile global search"
                autoFocus
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/10"
              />
            </div>
          </div>
        )}

        <main
          key={location.pathname}
          className="min-h-[calc(100vh-76px)] min-w-0"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default SchoolDashboardLayout