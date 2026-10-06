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
import { NavLink, Outlet, useLocation } from 'react-router-dom'

type NavigationItem = {
  label: string
  path: string
  icon: LucideIcon
}

const navigationItems: NavigationItem[] = [
  {
    label: 'Dashboard',
    path: '/school/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Students',
    path: '/school/students',
    icon: Users,
  },
  {
    label: 'Teachers',
    path: '/school/teachers',
    icon: GraduationCap,
  },
  {
    label: 'Academics',
    path: '/school/academics',
    icon: BookOpen,
  },
  {
    label: 'Attendance',
    path: '/school/attendance',
    icon: CalendarCheck,
  },
  {
    label: 'Fees',
    path: '/school/fees',
    icon: CreditCard,
  },
  {
    label: 'Examinations',
    path: '/school/examinations',
    icon: ClipboardList,
  },
  {
    label: 'Timetable',
    path: '/school/timetable',
    icon: CalendarDays,
  },
  {
    label: 'Transport',
    path: '/school/transport',
    icon: Bus,
  },
  {
    label: 'Library',
    path: '/school/library',
    icon: Library,
  },
  {
    label: 'Activities',
    path: '/school/activities',
    icon: Sparkles,
  },
  {
    label: 'Reports',
    path: '/school/reports',
    icon: BarChart3,
  },
]

function SchoolDashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const location = useLocation()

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

  function renderSidebar(isMobile = false) {
    const isCollapsed = collapsed && !isMobile

    return (
      <div className="flex h-full flex-col bg-[#020617] text-white">
        {/* Brand */}
        <div
          className={`flex h-[76px] shrink-0 items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center px-2' : 'gap-3 px-5'
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-teal-700">
            <GraduationCap size={24} strokeWidth={1.8} />
          </div>

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                School Management
              </p>

              <p className="mt-1 text-xs text-slate-400">
                SaaS Platform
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

        {/* Navigation */}
        <nav
          aria-label="School navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
        >
          {!isCollapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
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
                  `flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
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

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-white/10 px-4 py-4">
          {!isCollapsed ? (
            <div className="flex items-center gap-2.5 px-1">
              <GraduationCap
                size={19}
                className="text-teal-400"
                strokeWidth={1.8}
              />

              <div>
                <p className="text-xs font-medium text-slate-300">
                  School workspace
                </p>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Management portal
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <GraduationCap
                size={19}
                className="text-teal-400"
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
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebar()}
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Mobile drawer */}
      <aside
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebar(true)}
      </aside>

      {/* Main content */}
      <div
        className={`min-h-screen transition-[padding] duration-200 ${sidebarWidth}`}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          {/* Sidebar toggle */}
          <button
            type="button"
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
            onClick={toggleSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100"
          >
            <span className="lg:hidden">
              {mobileOpen ? (
                <X size={21} />
              ) : (
                <Menu size={21} />
              )}
            </span>

            <span className="hidden lg:block">
              {collapsed ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}
            </span>
          </button>

          {/* Desktop search */}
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
              className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10"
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

          {/* Mobile search */}
          <button
            type="button"
            aria-label="Toggle mobile search"
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((value) => !value)}
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 md:hidden"
          >
            {mobileSearchOpen ? (
              <X size={20} />
            ) : (
              <Search size={20} />
            )}
          </button>

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            title="Notifications"
            className="relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 sm:flex"
          >
            <Bell size={20} strokeWidth={1.8} />
          </button>

          {/* Administrator menu */}
          <div className="relative shrink-0">
            <button
              type="button"
              aria-expanded={adminOpen}
              aria-haspopup="menu"
              onClick={() => setAdminOpen((value) => !value)}
              className="flex items-center gap-2 rounded-md p-1.5 transition hover:bg-slate-100 sm:gap-3 sm:px-2"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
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
                className={`hidden text-slate-500 transition sm:block ${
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
                    onClick={() => setAdminOpen(false)}
                    className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setAdminOpen(false)}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <Settings size={17} />
                    Settings
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setAdminOpen(false)}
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

        {/* Mobile search */}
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
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10"
              />
            </div>
          </div>
        )}

        {/* Page content */}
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