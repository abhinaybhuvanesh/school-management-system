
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
    <div className="min-h-screen bg-[#F4F6F9] text-[#172033]">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-7 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-[1440px]">
              <header className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Platform administration
                  </p>
                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                    Dashboard
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                    Monitor registered institutions, branch coverage, and platform access from one place.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="inline-flex min-h-10 items-center justify-center border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  {isFetching ? 'Refreshing...' : 'Refresh data'}
                </button>
              </header>

              {isLoading && (
                <div className="mt-7 border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-sm text-slate-600">
                    Loading platform overview...
                  </p>
                </div>
              )}

              {isError && (
                <div className="mt-7 border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-semibold text-slate-900">
                    Dashboard data is unavailable
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    The platform overview could not be loaded. Check the connection and try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Try again
                  </button>
                </div>
              )}

              {!isLoading && !isError && dashboard && (
                <>
                  <section className="mt-7">
                    <div className="mb-4">
                      <h2 className="text-base font-semibold text-slate-950">
                        Platform at a glance
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Current totals from the platform.
                      </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <DashboardStat
                        title="Organizations"
                        value={dashboard.platform.organizations}
                        detail="Registered institutions"
                        path="/organizations"
                      />
                      <DashboardStat
                        title="Branches"
                        value={dashboard.platform.branches}
                        detail="Across all organizations"
                        path="/branches"
                      />
                      <DashboardStat
                        title="Users"
                        value={dashboard.platform.users}
                        detail="Platform-wide user count"
                        path="/users"
                      />
                    </div>
                  </section>

                  <section className="mt-8 grid items-start gap-6 xl:grid-cols-2">
                    <div className="min-w-0 border border-slate-200 bg-white">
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
                              <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                                  Institution
                                </th>
                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                                  Branches
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {dashboard.organizations.map((organization) => (
                                <tr
                                  key={organization.id}
                                  className="hover:bg-slate-50"
                                >
                                  <td className="px-5 py-4 sm:px-6">
                                    <p className="text-sm font-semibold text-slate-900">
                                      {organization.name}
                                    </p>
                                    <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                      {organization.id}
                                    </p>
                                  </td>
                                  <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                    {organization._count.branches}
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

                    <div className="min-w-0 border border-slate-200 bg-white">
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
                              <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                                  Branch
                                </th>
                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                                  Organization
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {dashboard.branches.map((branch) => (
                                <tr
                                  key={branch.id}
                                  className="hover:bg-slate-50"
                                >
                                  <td className="px-5 py-4 sm:px-6">
                                    <p className="text-sm font-semibold text-slate-900">
                                      {branch.name}
                                    </p>
                                    <p className="mt-1 font-mono text-xs text-slate-500">
                                      {branch.code}
                                    </p>
                                  </td>
                                  <td className="px-5 py-4 text-right text-sm text-slate-600 sm:px-6">
                                    {branch.organization.name}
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

                  <section className="mt-8">
                    <div className="mb-4">
                      <h2 className="text-base font-semibold text-slate-950">
                        Administration
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Navigate to other platform management areas.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <ManagementLink
                        title="Organizations"
                        description="Review registered institutions"
                        path="/organizations"
                      />
                      <ManagementLink
                        title="Branches"
                        description="View institution branches"
                        path="/branches"
                      />
                      <ManagementLink
                        title="Users & Roles"
                        description="Manage platform access"
                        path="/users"
                      />
                      <ManagementLink
                        title="Reports"
                        description="View available platform reports"
                        path="/reports"
                      />
                    </div>
                  </section>
                </>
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
}: {
  title: string
  value: number
  detail: string
  path: string
}) {
  return (
    <Link
      to={path}
      className="group block border border-slate-200 bg-white p-5 transition-colors hover:border-slate-400 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{title}</p>
      </div>

      <p className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 tabular-nums">
        {value.toLocaleString()}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">{detail}</p>
        <span className="text-lg text-slate-400 group-hover:text-slate-900">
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
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <Link
        to={path}
        className="text-sm font-semibold text-slate-800 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-800"
      >
        View all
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
    <div className="border-t border-slate-200 px-5 py-3 sm:px-6">
      <Link
        to={path}
        className="text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        {title} <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="px-6 py-12">
      <p className="text-sm font-medium text-slate-700">{message}</p>
      <p className="mt-1 text-sm text-slate-500">
        This section will update when platform data is available.
      </p>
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
      className="group flex min-h-28 flex-col justify-between border border-slate-200 bg-white p-5 transition-colors hover:border-slate-400 hover:bg-slate-50"
    >
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-sm leading-5 text-slate-500">{description}</p>
      </div>
      <span className="mt-4 text-sm font-medium text-slate-500 group-hover:text-slate-950">
        Open section <span aria-hidden="true">→</span>
      </span>
    </Link>
  )
}
