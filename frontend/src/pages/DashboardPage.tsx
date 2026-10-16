
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

interface Organization {
  id: string
  name: string
  _count: {
    branches: number
  }
}

interface Branch {
  id: string
  name: string
  code: string
  organizationId: string
  organization: {
    id: string
    name: string
  }
}

interface DashboardResponse {
  success: boolean
  data: {
    platform: {
      organizations: number
      branches: number
      users: number
    }
    organizations: Organization[]
    branches: Branch[]
  }
}

export default function DashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await api.get<DashboardResponse>('/dashboard')
      return response.data
    },
  })

  const dashboard = data?.data

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
            <div className="mx-auto w-full max-w-[1440px]">
              {/* Page heading */}
              <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1954A8]">
                    Platform administration
                  </p>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Dashboard
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Manage institutions, monitor branch coverage, and oversee
                    platform access from one place.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      d="M20 7v5h-5M4 17v-5h5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {isFetching ? 'Refreshing...' : 'Refresh data'}
                </button>
              </header>

              {/* Loading state */}
              {isLoading && (
                <div
                  role="status"
                  className="mt-7 flex min-h-64 flex-col items-center justify-center border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
                >
                  <span className="h-8 w-8 animate-spin border-2 border-slate-200 border-t-[#1954A8]" />
                  <p className="mt-4 text-sm font-medium text-slate-800">
                    Loading platform overview
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Fetching the latest platform data.
                  </p>
                </div>
              )}

              {/* Error state */}
              {isError && (
                <div
                  role="alert"
                  className="mt-7 border border-red-200 bg-white p-6 shadow-sm sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-red-200 bg-red-50 text-red-700">
                      <svg
                        aria-hidden="true"
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path
                          d="M12 8v5m0 3h.01"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900">
                        Dashboard data is unavailable
                      </h2>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        We couldn&apos;t load the platform overview. Check your
                        connection and try again.
                      </p>

                      <button
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        className="mt-4 inline-flex min-h-10 items-center justify-center bg-[#1954A8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#15468D] disabled:opacity-60"
                      >
                        {isFetching ? 'Retrying...' : 'Try again'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Dashboard content */}
              {!isLoading && !isError && dashboard && (
                <>
                  {/* Summary cards */}
                  <section className="mt-7">
                    <div className="mb-4">
                      <h2 className="text-base font-semibold text-slate-950">
                        Platform overview
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        A summary of registered platform resources.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <DashboardStat
                        title="Organizations"
                        value={dashboard.platform.organizations}
                        detail="Registered institutions"
                        path="/organizations"
                        marker="O"
                      />

                      <DashboardStat
                        title="Branches"
                        value={dashboard.platform.branches}
                        detail="Across all organizations"
                        path="/branches"
                        marker="B"
                      />

                      <DashboardStat
                        title="Users"
                        value={dashboard.platform.users}
                        detail="Platform-wide user count"
                        path="/users"
                        marker="U"
                      />
                    </div>
                  </section>

                  {/* Data tables */}
                  <section className="mt-8 grid items-start gap-6 xl:grid-cols-2">
                    <div className="min-w-0 overflow-hidden border border-slate-200 bg-white shadow-sm">
                      <SectionHeader
                        title="Organizations"
                        description="Institutions registered on the platform."
                        path="/organizations"
                      />

                      {dashboard.organizations.length === 0 ? (
                        <EmptyState message="No organizations are available yet." />
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[360px] text-left">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50/80">
                                <th
                                  scope="col"
                                  className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                                >
                                  Institution
                                </th>
                                <th
                                  scope="col"
                                  className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                                >
                                  Branches
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                              {dashboard.organizations.map((organization) => (
                                <tr
                                  key={organization.id}
                                  className="transition-colors hover:bg-slate-50/80"
                                >
                                  <td className="px-5 py-4 sm:px-6">
                                    <p className="break-words text-sm font-medium text-slate-900">
                                      {organization.name}
                                    </p>
                                    <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                      {organization.id}
                                    </p>
                                  </td>

                                  <td className="px-5 py-4 text-right text-sm font-medium tabular-nums text-slate-700 sm:px-6">
                                    {organization._count.branches.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <SectionFooter
                        title="Manage organizations"
                        path="/organizations"
                      />
                    </div>

                    <div className="min-w-0 overflow-hidden border border-slate-200 bg-white shadow-sm">
                      <SectionHeader
                        title="Branches"
                        description="Branches across registered institutions."
                        path="/branches"
                      />

                      {dashboard.branches.length === 0 ? (
                        <EmptyState message="No branches are available yet." />
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[360px] text-left">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50/80">
                                <th
                                  scope="col"
                                  className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                                >
                                  Branch
                                </th>
                                <th
                                  scope="col"
                                  className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                                >
                                  Organization
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                              {dashboard.branches.map((branch) => (
                                <tr
                                  key={branch.id}
                                  className="transition-colors hover:bg-slate-50/80"
                                >
                                  <td className="px-5 py-4 sm:px-6">
                                    <p className="break-words text-sm font-medium text-slate-900">
                                      {branch.name}
                                    </p>
                                    <p className="mt-1 font-mono text-xs text-slate-500">
                                      {branch.code}
                                    </p>
                                  </td>

                                  <td className="max-w-48 px-5 py-4 text-right text-sm text-slate-600 sm:px-6">
                                    <span className="break-words">
                                      {branch.organization.name}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <SectionFooter
                        title="Manage branches"
                        path="/branches"
                      />
                    </div>
                  </section>

                  {/* Administration links */}
                  <section className="mt-8">
                    <div className="mb-4">
                      <h2 className="text-base font-semibold text-slate-950">
                        Administration
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Quick access to platform management areas.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <ManagementLink
                        title="Organizations"
                        description="Review registered institutions."
                        path="/organizations"
                      />

                      <ManagementLink
                        title="Branches"
                        description="View and manage institution branches."
                        path="/branches"
                      />

                      <ManagementLink
                        title="Users & Roles"
                        description="Manage platform access and roles."
                        path="/users"
                      />

                      <ManagementLink
                        title="Reports"
                        description="Access available platform reports."
                        path="/reports"
                      />
                    </div>
                  </section>
                </>
              )}

              {/* Unexpected empty response */}
              {!isLoading && !isError && !dashboard && (
                <div className="mt-7 border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-base font-semibold text-slate-900">
                    No dashboard data available
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    The server did not return a dashboard overview. Try
                    refreshing the data.
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Refresh data
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function DashboardStat({
  title,
  value,
  detail,
  path,
  marker,
}: {
  title: string
  value: number
  detail: string
  path: string
  marker: string
}) {
  return (
    <Link
      to={path}
      className="group relative block overflow-hidden border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-300 sm:p-6"
    >
      <div className="absolute inset-x-0 top-0 h-[3px] bg-[#1954A8] opacity-80 transition-opacity group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-4xl">
            {value.toLocaleString()}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-sm font-semibold text-[#1954A8]">
          {marker}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">{detail}</p>
        <span
          aria-hidden="true"
          className="text-lg text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#1954A8]"
        >
          →
        </span>
      </div>
    </Link>
  )
}

function SectionHeader({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
      <div>
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm leading-5 text-slate-500">{description}</p>
      </div>

      <Link
        to={path}
        className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-[#1954A8] transition-colors hover:text-[#10366F]"
      >
        View all
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function SectionFooter({
  title,
  path,
}: {
  title: string
  path: string
}) {
  return (
    <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-3.5 sm:px-6">
      <Link
        to={path}
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition-colors hover:text-[#1954A8]"
      >
        {title}
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="px-6 py-12">
      <div className="mx-auto max-w-sm text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="4" y="4" width="16" height="16" rx="1" />
            <path d="M8 9h8M8 13h5" strokeLinecap="round" />
          </svg>
        </div>

        <p className="mt-4 text-sm font-medium text-slate-800">{message}</p>
        <p className="mt-1 text-sm leading-5 text-slate-500">
          This section will update when platform data is available.
        </p>
      </div>
    </div>
  )
}

function ManagementLink({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}) {
  return (
    <Link
      to={path}
      className="group flex min-h-32 flex-col justify-between border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-300 hover:bg-slate-50/70"
    >
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-sm leading-5 text-slate-500">{description}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-sm font-medium text-slate-600 transition-colors group-hover:text-[#1954A8]">
          Open section
        </span>
        <span
          aria-hidden="true"
          className="text-lg text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#1954A8]"
        >
          →
        </span>
      </div>
    </Link>
  )
}
