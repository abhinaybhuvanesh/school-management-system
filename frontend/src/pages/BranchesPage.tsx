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
        branch.id.toLowerCase().includes(query) ||
        branch.organization.name.toLowerCase().includes(query),
    )
  }, [branches, search])

  const totalUsers = branches.reduce(
    (total, branch) => total + (branch._count?.users ?? 0),
    0,
  )

  const totalStudents = branches.reduce(
    (total, branch) => total + (branch._count?.students ?? 0),
    0,
  )

  const totalFees = branches.reduce(
    (total, branch) => total + (branch._count?.fees ?? 0),
    0,
  )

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
                    Branches
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    View branches registered under institutions on the
                    Saanvika platform.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    className={`h-4 w-4 ${
                      isFetching ? 'animate-spin' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 7v5h-5M4 17v-5h5"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"
                    />
                  </svg>

                  {isFetching ? 'Refreshing...' : 'Refresh data'}
                </button>
              </header>

              {/* Summary cards */}
              <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <SummaryCard
                  label="Total branches"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : branches.length.toLocaleString()
                  }
                  description="Branches returned by the platform API"
                  accent
                />

                <SummaryCard
                  label="Users across branches"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : totalUsers.toLocaleString()
                  }
                  description="Users associated with listed branches"
                />

                <SummaryCard
                  label="Students across branches"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : totalStudents.toLocaleString()
                  }
                  description="Students associated with listed branches"
                />
              </section>

              {/* Branch directory */}
              <section className="mt-7 overflow-hidden border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      Branch directory
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Review branch names, organizations, and current record
                      counts.
                    </p>
                  </div>

                  <label className="relative block w-full lg:max-w-sm">
                    <span className="sr-only">
                      Search branches
                    </span>

                    <svg
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path
                        strokeLinecap="round"
                        d="m16 16 4 4"
                      />
                    </svg>

                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search by branch, code or organization"
                      className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                    />
                  </label>
                </div>

                {/* Loading state */}
                {isLoading && (
                  <div
                    role="status"
                    className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-14 text-sm text-slate-500"
                  >
                    <span
                      className="h-7 w-7 animate-spin border-2 border-slate-200 border-t-[#1954A8]"
                      aria-hidden="true"
                    />

                    <p>Loading branches...</p>
                  </div>
                )}

                {/* Error state */}
                {isError && (
                  <div
                    role="alert"
                    className="m-5 border border-red-200 bg-red-50 p-5 sm:m-6"
                  >
                    <h3 className="text-sm font-semibold text-red-900">
                      Branches could not be loaded
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-red-800">
                      Check your connection and try again.
                    </p>

                    <button
                      type="button"
                      onClick={() => void refetch()}
                      disabled={isFetching}
                      className="mt-4 border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-900 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isFetching ? 'Retrying...' : 'Try again'}
                    </button>
                  </div>
                )}

                {/* Empty state */}
                {!isLoading &&
                  !isError &&
                  filteredBranches.length === 0 && (
                    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-14 text-center">
                      <div className="flex h-11 w-11 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="h-5 w-5"
                          aria-hidden="true"
                        >
                          <rect
                            x="4"
                            y="3"
                            width="16"
                            height="18"
                            rx="1"
                          />
                          <path d="M8 8h8M8 12h8M8 16h4" />
                        </svg>
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-900">
                        {branches.length === 0
                          ? 'No branches available'
                          : 'No matching branches'}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                        {branches.length === 0
                          ? 'Branches will appear here when they are available through the platform API.'
                          : 'Try another branch name, branch code, ID, or organization name.'}
                      </p>

                      {search.trim() && (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  )}

                {/* Branch table */}
                {!isLoading &&
                  !isError &&
                  filteredBranches.length > 0 && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
                        <p className="text-sm font-medium text-slate-700">
                          Registered branches
                        </p>

                        <p className="text-sm tabular-nums text-slate-500">
                          Showing {filteredBranches.length} of{' '}
                          {branches.length}
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                          <thead className="bg-slate-50">
                            <tr className="border-b border-slate-200">
                              <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Branch
                              </th>

                              <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Organization
                              </th>

                              <th
                                scope="col"
                                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Users
                              </th>

                              <th
                                scope="col"
                                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Students
                              </th>

                              <th
                                scope="col"
                                className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Fees
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {filteredBranches.map((branch) => (
                              <tr
                                key={branch.id}
                                className="transition-colors hover:bg-slate-50/80"
                              >
                                <td className="px-5 py-4 sm:px-6">
                                  <p className="text-sm font-medium text-slate-900">
                                    {branch.name}
                                  </p>

                                  <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                    {branch.code}
                                  </p>

                                  <p className="mt-1 break-all font-mono text-xs text-slate-400">
                                    {branch.id}
                                  </p>
                                </td>

                                <td className="max-w-64 px-5 py-4 sm:px-6">
                                  <p className="break-words text-sm text-slate-700">
                                    {branch.organization.name}
                                  </p>

                                  <p className="mt-1 break-all font-mono text-xs text-slate-400">
                                    {branch.organization.id}
                                  </p>
                                </td>

                                <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                  {(branch._count?.users ?? 0).toLocaleString()}
                                </td>

                                <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                  {(branch._count?.students ?? 0).toLocaleString()}
                                </td>

                                <td className="px-5 py-4 text-right text-sm tabular-nums text-slate-700 sm:px-6">
                                  {(branch._count?.fees ?? 0).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
              </section>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                Branch and record counts are based on the records returned by
                the platform API.
              </p>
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
  accent = false,
}: {
  label: string
  value: string | number
  description: string
  accent?: boolean
}) {
  return (
    <div className="relative overflow-hidden border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <span
        className={`absolute inset-x-0 top-0 h-[3px] ${
          accent ? 'bg-[#1954A8]' : 'bg-slate-200'
        }`}
        aria-hidden="true"
      />

      <p className="text-sm font-medium text-slate-600">
        {label}
      </p>

      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums text-slate-950">
        {value}
      </p>

      <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500">
        {description}
      </p>
    </div>
  )
}
