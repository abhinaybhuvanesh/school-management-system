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
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response =
        await api.get<DashboardResponse>('/dashboard')

      return response.data
    },
  })

  const dashboard = data?.data

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Platform overview
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Dashboard
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Manage organizations, branches, users, and other
                  platform-level information from one place.
                </p>
              </div>

              {isLoading && (
                <div className="mt-8 border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-sm text-slate-500">
                    Loading dashboard...
                  </p>
                </div>
              )}

              {isError && (
                <div className="mt-8 border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    Could not load dashboard
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Please check the backend connection and try again.
                  </p>
                </div>
              )}

              {!isLoading && !isError && dashboard && (
                <>
                  {/* Real platform counts */}
                  <section className="mt-8 grid gap-4 sm:grid-cols-3">
                    <DashboardStat
                      title="Organizations"
                      value={dashboard.platform.organizations}
                      path="/organizations"
                    />

                    <DashboardStat
                      title="Branches"
                      value={dashboard.platform.branches}
                      path="/branches"
                    />

                    <DashboardStat
                      title="Users"
                      value={dashboard.platform.users}
                      path="/users"
                    />
                  </section>

                  {/* Organizations */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-5">
                      <h2 className="text-base font-semibold text-slate-950">
                        Organizations
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Organizations currently registered on the
                        Saanvika platform.
                      </p>
                    </div>

                    {dashboard.organizations.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <p className="text-sm text-slate-500">
                          No organizations available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Organization
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Branches
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-200">
                            {dashboard.organizations.map(
                              (organization) => (
                                <tr key={organization.id}>
                                  <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-slate-900">
                                      {organization.name}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      {organization.id}
                                    </p>
                                  </td>

                                  <td className="px-6 py-4 text-sm text-slate-700">
                                    {organization._count.branches}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="border-t border-slate-200 px-6 py-4">
                      <Link
                        to="/organizations"
                        className="text-sm font-medium text-slate-900 underline underline-offset-4 hover:text-slate-600"
                      >
                        Manage organizations
                      </Link>
                    </div>
                  </section>

                  {/* Branches */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-5">
                      <h2 className="text-base font-semibold text-slate-950">
                        Branches
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Branches currently registered on the platform.
                      </p>
                    </div>

                    {dashboard.branches.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <p className="text-sm text-slate-500">
                          No branches available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Branch
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Organization
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-200">
                            {dashboard.branches.map((branch) => (
                              <tr key={branch.id}>
                                <td className="px-6 py-4">
                                  <p className="text-sm font-medium text-slate-900">
                                    {branch.name}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {branch.code}
                                  </p>
                                </td>

                                <td className="px-6 py-4 text-sm text-slate-700">
                                  {branch.organization.name}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="border-t border-slate-200 px-6 py-4">
                      <Link
                        to="/branches"
                        className="text-sm font-medium text-slate-900 underline underline-offset-4 hover:text-slate-600"
                      >
                        Manage branches
                      </Link>
                    </div>
                  </section>

                  {/* Management */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-5">
                      <h2 className="text-base font-semibold text-slate-950">
                        Platform management
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Access the main areas of the Saanvika management
                        system.
                      </p>
                    </div>

                    <div className="grid divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                      <ManagementLink
                        title="Organizations"
                        description="Schools and colleges"
                        path="/organizations"
                      />

                      <ManagementLink
                        title="Branches"
                        description="Organization branches"
                        path="/branches"
                      />

                      <ManagementLink
                        title="Users & Roles"
                        description="Platform access"
                        path="/users"
                      />

                      <ManagementLink
                        title="Reports"
                        description="Platform reporting"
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

interface DashboardStatProps {
  title: string
  value: number
  path: string
}

function DashboardStat({
  title,
  value,
  path,
}: DashboardStatProps) {
  return (
    <Link
      to={path}
      className="border border-slate-200 bg-white p-6 hover:border-slate-300 hover:bg-slate-50"
    >
      <p className="text-sm text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-semibold text-slate-950">
        {value}
      </p>
    </Link>
  )
}

interface ManagementLinkProps {
  title: string
  description: string
  path: string
}

function ManagementLink({
  title,
  description,
  path,
}: ManagementLinkProps) {
  return (
    <Link
      to={path}
      className="block px-6 py-5 hover:bg-slate-50"
    >
      <p className="text-sm font-semibold text-slate-950">
        {title}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>
    </Link>
  )
}