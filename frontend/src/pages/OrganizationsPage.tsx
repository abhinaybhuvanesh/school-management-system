
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

interface Organization {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  _count: {
    branches: number
  }
}

interface OrganizationsResponse {
  success: boolean
  data: Organization[]
}

export default function OrganizationsPage() {
  const [search, setSearch] = useState('')

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const response =
        await api.get<OrganizationsResponse>('/organizations')
      return response.data
    },
  })

  const organizations = data?.data ?? []

  const filteredOrganizations = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return organizations

    return organizations.filter(
      (organization) =>
        organization.name.toLowerCase().includes(query) ||
        organization.id.toLowerCase().includes(query),
    )
  }, [organizations, search])

  const totalBranches = organizations.reduce(
    (total, organization) =>
      total + (organization._count?.branches ?? 0),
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
                    Organizations
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    View approved schools and colleges registered on
                    the Saanvika platform.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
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
              <section className="mt-7 grid gap-4 sm:grid-cols-2">
                <SummaryCard
                  label="Total organizations"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : organizations.length.toLocaleString()
                  }
                  description="Institutions registered on the platform"
                  accent
                />

                <SummaryCard
                  label="Total branches"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : totalBranches.toLocaleString()
                  }
                  description="Branches across all listed organizations"
                />
              </section>

              {/* Organization directory */}
              <section className="mt-7 overflow-hidden border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      Organization directory
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Search and review registered institutions.
                    </p>
                  </div>

                  <label className="relative block w-full lg:max-w-sm">
                    <span className="sr-only">
                      Search organizations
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
                      placeholder="Search by name or ID"
                      className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                    />
                  </label>
                </div>

                {isLoading && (
                  <div
                    role="status"
                    className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-14 text-sm text-slate-500"
                  >
                    <span
                      className="h-7 w-7 animate-spin border-2 border-slate-200 border-t-[#1954A8]"
                      aria-hidden="true"
                    />
                    Loading organizations...
                  </div>
                )}

                {isError && (
                  <div
                    role="alert"
                    className="m-5 border border-red-200 bg-red-50 p-5 sm:m-6"
                  >
                    <h3 className="text-sm font-semibold text-red-900">
                      Organizations could not be loaded
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-red-800">
                      Check your connection and try again.
                    </p>
                    <button
                      type="button"
                      onClick={() => void refetch()}
                      disabled={isFetching}
                      className="mt-4 border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-900 transition-colors hover:bg-red-50 disabled:opacity-50"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!isLoading &&
                  !isError &&
                  filteredOrganizations.length === 0 && (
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
                        {organizations.length === 0
                          ? 'No organizations available'
                          : 'No matching organizations'}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                        {organizations.length === 0
                          ? 'Approved organizations will appear here when they are available through the platform API.'
                          : 'Try another organization name or ID.'}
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

                {!isLoading &&
                  !isError &&
                  filteredOrganizations.length > 0 && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
                        <p className="text-sm font-medium text-slate-700">
                          Registered organizations
                        </p>
                        <p className="text-sm tabular-nums text-slate-500">
                          Showing {filteredOrganizations.length} of{' '}
                          {organizations.length}
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                          <thead className="bg-slate-50">
                            <tr className="border-b border-slate-200">
                              <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Organization
                              </th>
                              <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Branches
                              </th>
                              <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                              >
                                Date registered
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {filteredOrganizations.map((organization) => (
                              <tr
                                key={organization.id}
                                className="transition-colors hover:bg-slate-50/80"
                              >
                                <td className="px-5 py-4 sm:px-6">
                                  <p className="text-sm font-medium text-slate-900">
                                    {organization.name}
                                  </p>
                                  <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                    {organization.id}
                                  </p>
                                </td>

                                <td className="px-5 py-4 sm:px-6">
                                  <span className="inline-flex min-w-8 items-center justify-center border border-blue-100 bg-blue-50 px-2.5 py-1 text-sm font-medium tabular-nums text-[#1954A8]">
                                    {organization._count?.branches ?? 0}
                                  </span>
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 sm:px-6">
                                  {organization.createdAt &&
                                  !Number.isNaN(
                                    Date.parse(organization.createdAt),
                                  )
                                    ? new Date(
                                        organization.createdAt,
                                      ).toLocaleDateString()
                                    : '—'}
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
                Organization and branch totals are based on the records
                returned by the platform API.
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
