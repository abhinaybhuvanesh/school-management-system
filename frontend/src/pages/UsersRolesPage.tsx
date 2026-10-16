
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

type Role =
  | 'SUPER_ADMIN'
  | 'BRANCH_ADMIN'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'

interface Branch {
  id: string
  name: string
  code: string
}

interface User {
  id: string
  email: string
  role: Role
  branchId: string | null
  createdAt: string
  updatedAt: string
  branch: Branch | null
}

interface UsersResponse {
  success: boolean
  data: User[]
}

export default function UsersRolesPage() {
  const [search, setSearch] = useState('')
  const [selectedRole, setSelectedRole] = useState<Role | 'ALL'>('ALL')

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get<UsersResponse>('/users')
      return response.data
    },
  })

  const users = data?.data ?? []

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.email.toLowerCase().includes(query) ||
        user.id.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query) ||
        (user.branch?.name.toLowerCase().includes(query) ?? false) ||
        (user.branch?.code.toLowerCase().includes(query) ?? false)

      const matchesRole =
        selectedRole === 'ALL' || user.role === selectedRole

      return matchesSearch && matchesRole
    })
  }, [users, search, selectedRole])

  const roleCounts = useMemo(() => {
    return users.reduce<Record<string, number>>((counts, user) => {
      counts[user.role] = (counts[user.role] ?? 0) + 1
      return counts
    }, {})
  }, [users])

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
                    Users &amp; Roles
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Review platform access and assigned roles. Individual
                    student and fee records are managed within the institution.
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
              <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                  label="Total users"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : users.length.toLocaleString()
                  }
                  description="Users returned by the platform API"
                  accent
                />

                <SummaryCard
                  label="Platform administrators"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : (roleCounts.SUPER_ADMIN ?? 0).toLocaleString()
                  }
                  description="Accounts with platform-level access"
                />

                <SummaryCard
                  label="Branch administrators"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : (roleCounts.BRANCH_ADMIN ?? 0).toLocaleString()
                  }
                  description="Accounts assigned the branch admin role"
                />

                <SummaryCard
                  label="Teachers"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : (roleCounts.TEACHER ?? 0).toLocaleString()
                  }
                  description="Teacher accounts in the returned records"
                />
              </section>

              {/* User directory */}
              <section className="mt-7 overflow-hidden border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      User directory
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Search accounts and filter by assigned role.
                    </p>
                  </div>

                  <div className="grid w-full gap-3 sm:grid-cols-2 lg:max-w-2xl">
                    <label className="relative block">
                      <span className="sr-only">Search users</span>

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
                        placeholder="Search email, ID, or branch"
                        className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                      />
                    </label>

                    <label className="block">
                      <span className="sr-only">Filter by role</span>

                      <select
                        value={selectedRole}
                        onChange={(event) =>
                          setSelectedRole(event.target.value as Role | 'ALL')
                        }
                        className="min-h-11 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                      >
                        <option value="ALL">All roles</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="BRANCH_ADMIN">Branch Admin</option>
                        <option value="TEACHER">Teacher</option>
                        <option value="STUDENT">Student</option>
                        <option value="PARENT">Parent</option>
                      </select>
                    </label>
                  </div>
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

                    <p>Loading users...</p>
                  </div>
                )}

                {/* Error state */}
                {isError && (
                  <div
                    role="alert"
                    className="m-5 border border-red-200 bg-red-50 p-5 sm:m-6"
                  >
                    <h3 className="text-sm font-semibold text-red-900">
                      Users could not be loaded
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
                {!isLoading && !isError && filteredUsers.length === 0 && (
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
                      {users.length === 0
                        ? 'No users available'
                        : 'No matching users'}
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {users.length === 0
                        ? 'User accounts will appear here when available through the platform API.'
                        : 'Try another email, user ID, branch, or role filter.'}
                    </p>

                    {(search.trim() || selectedRole !== 'ALL') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('')
                          setSelectedRole('ALL')
                        }}
                        className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                {/* User table */}
                {!isLoading && !isError && filteredUsers.length > 0 && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
                      <p className="text-sm font-medium text-slate-700">
                        Registered users
                      </p>

                      <p className="text-sm tabular-nums text-slate-500">
                        Showing {filteredUsers.length} of {users.length}
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left">
                        <thead className="bg-slate-50">
                          <tr className="border-b border-slate-200">
                            <th
                              scope="col"
                              className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                            >
                              Account
                            </th>

                            <th
                              scope="col"
                              className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                            >
                              Role
                            </th>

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
                              Date created
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {filteredUsers.map((user) => (
                            <tr
                              key={user.id}
                              className="transition-colors hover:bg-slate-50/80"
                            >
                              <td className="px-5 py-4 sm:px-6">
                                <p className="break-words text-sm font-medium text-slate-900">
                                  {user.email}
                                </p>

                                <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                  {user.id}
                                </p>
                              </td>

                              <td className="px-5 py-4 sm:px-6">
                                <span className="inline-flex items-center border border-blue-100 bg-blue-50 px-2.5 py-1 text-sm font-medium text-[#1954A8]">
                                  {formatRole(user.role)}
                                </span>
                              </td>

                              <td className="max-w-64 px-5 py-4 sm:px-6">
                                {user.branch ? (
                                  <>
                                    <p className="break-words text-sm text-slate-900">
                                      {user.branch.name}
                                    </p>

                                    <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                      {user.branch.code}
                                    </p>

                                    <p className="mt-1 break-all font-mono text-xs text-slate-400">
                                      {user.branch.id}
                                    </p>
                                  </>
                                ) : (
                                  <span className="text-sm text-slate-500">
                                    Platform level
                                  </span>
                                )}
                              </td>

                              <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 sm:px-6">
                                {user.createdAt &&
                                !Number.isNaN(Date.parse(user.createdAt))
                                  ? new Date(
                                      user.createdAt,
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
                User accounts and role counts are based on the records returned
                by the platform API. Access permissions are managed by the
                platform&apos;s authorization system.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function formatRole(role: Role) {
  return role
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ')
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

      <p className="text-sm font-medium text-slate-600">{label}</p>

      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums text-slate-950">
        {value}
      </p>

      <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500">
        {description}
      </p>
    </div>
  )
}
