
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

interface Organization {
  id: string
  name: string
}

interface Branch {
  id: string
  name: string
  code: string
  organizationId: string
  createdAt: string
  updatedAt: string
  organization: Organization
  _count: {
    users: number
    students: number
    fees: number
  }
}

interface BranchesResponse {
  success: boolean
  data: Branch[]
}

export default function BranchesPage() {
  const [search, setSearch] = useState('')

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['branches'],
    queryFn: async () => {
      const response = await api.get<BranchesResponse>('/branches')
      return response.data
    },
  })

  const branches = data?.data ?? []

  const filteredBranches = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return branches

    return branches.filter(
      (branch) =>
        branch.name.toLowerCase().includes(query) ||
        branch.code.toLowerCase().includes(query) ||
        branch.organization.name.toLowerCase().includes(query),
    )
  }, [branches, search])

  const totalUsers = branches.reduce(
    (total, branch) => total + branch._count.users,
    0,
  )

  const totalStudents = branches.reduce(
    (total, branch) => total + branch._count.students,
    0,
  )

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900">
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

                  <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                    Branches
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                    View branches registered under institutions on the
                    Saanvika platform.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="min-h-10 self-start border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
                >
                  {isFetching ? 'Refreshing...' : 'Refresh data'}
                </button>
              </header>

              <section className="mt-7 grid gap-4 sm:grid-cols-3">
                <SummaryCard
                  label="Total branches"
                  value={
                    isError ? 'Unavailable' : isLoading ? '...' : branches.length
                  }
                  description="Branches returned by the platform API"
                />

                <SummaryCard
                  label="Users across branches"
                  value={
                    isError ? 'Unavailable' : isLoading ? '...' : totalUsers
                  }
                  description="Users associated with listed branches"
                />

                <SummaryCard
                  label="Students across branches"
                  value={
                    isError ? 'Unavailable' : isLoading ? '...' : totalStudents
                  }
                  description="Students associated with listed branches"
                />
              </section>

              <section className="mt-7 border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      Branch directory
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Review branch names, organizations, and current record counts.
                    </p>
                  </div>

                  <label className="block w-full sm:max-w-sm">
                    <span className="sr-only">Search branches</span>
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search branch or organization"
                      className="min-h-10 w-full border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-600 focus:ring-1 focus:ring-slate-600"
                    />
                  </label>
                </div>

                {isLoading && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-slate-600">
                      Loading branches...
                    </p>
                  </div>
                )}

                {isError && (
                  <div className="px-6 py-16 text-center">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Branches could not be loaded
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Check the connection and try again.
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

                {!isLoading && !isError && filteredBranches.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {branches.length === 0
                        ? 'No branches available'
                        : 'No matching branches'}
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {branches.length === 0
                        ? 'Branches will appear here when they are available through the platform API.'
                        : 'Try a different branch name, branch code, or organization name.'}
                    </p>

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="mt-4 text-sm font-medium text-slate-800 underline underline-offset-4 hover:text-slate-500"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                )}

                {!isLoading && !isError && filteredBranches.length > 0 && (
                  <>
                    <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
                      <p className="text-xs font-medium text-slate-500">
                        Showing {filteredBranches.length} of {branches.length} branches
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[760px] text-left">
                        <thead className="bg-slate-50">
                          <tr className="border-b border-slate-200">
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Branch
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Organization
                            </th>

                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Users
                            </th>

                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Students
                            </th>

                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Fees
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {filteredBranches.map((branch) => (
                            <tr
                              key={branch.id}
                              className="transition-colors hover:bg-slate-50"
                            >
                              <td className="px-5 py-4 sm:px-6">
                                <p className="text-sm font-semibold text-slate-900">
                                  {branch.name}
                                </p>

                                <p className="mt-1 font-mono text-xs text-slate-500">
                                  {branch.code}
                                </p>
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-700 sm:px-6">
                                {branch.organization.name}
                              </td>

                              <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                {branch._count.users}
                              </td>

                              <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                {branch._count.students}
                              </td>

                              <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                {branch._count.fees}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string
  value: string | number
  description: string
}) {
  return (
    <div className="border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-sm font-medium text-slate-600">{label}</p>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>

      <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500">
        {description}
      </p>
    </div>
  )
}
