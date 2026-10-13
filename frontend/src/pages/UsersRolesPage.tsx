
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
                    Users &amp; Roles
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                    Review platform access and assigned roles. Individual
                    student and fee records are managed within the institution.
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

              <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                  label="Total users"
                  value={isError ? 'Unavailable' : isLoading ? '...' : users.length}
                  description="Users returned by the platform API"
                />

                <SummaryCard
                  label="Platform administrators"
                  value={
                    isError
                      ? 'Unavailable'
                      : isLoading
                        ? '...'
                        : roleCounts.SUPER_ADMIN ?? 0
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
                        : roleCounts.BRANCH_ADMIN ?? 0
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
                        : roleCounts.TEACHER ?? 0
                  }
                  description="Teacher accounts in the returned records"
                />
              </section>

              <section className="mt-7 border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      User directory
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Search accounts and filter by assigned role.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label>
                      <span className="sr-only">Search users</span>
                      <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search email, ID, or branch"
                        className="min-h-10 w-full border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-600 focus:ring-1 focus:ring-slate-600"
                      />
                    </label>

                    <label>
                      <span className="sr-only">Filter by role</span>
                      <select
                        value={selectedRole}
                        onChange={(event) =>
                          setSelectedRole(event.target.value as Role | 'ALL')
                        }
                        className="min-h-10 w-full border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600"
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

                {isLoading && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-slate-600">Loading users...</p>
                  </div>
                )}

                {isError && (
                  <div className="px-6 py-16 text-center">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Users could not be loaded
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

                {!isLoading && !isError && filteredUsers.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {users.length === 0
                        ? 'No users available'
                        : 'No matching users'}
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {users.length === 0
                        ? 'User accounts will appear here when available through the platform API.'
                        : 'Try a different search term or role filter.'}
                    </p>

                    {(search || selectedRole !== 'ALL') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('')
                          setSelectedRole('ALL')
                        }}
                        className="mt-4 text-sm font-medium text-slate-800 underline underline-offset-4 hover:text-slate-500"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                {!isLoading && !isError && filteredUsers.length > 0 && (
                  <>
                    <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
                      <p className="text-xs font-medium text-slate-500">
                        Showing {filteredUsers.length} of {users.length} users
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left">
                        <thead className="bg-slate-50">
                          <tr className="border-b border-slate-200">
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Account
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Role
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Branch
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                              Date created
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {filteredUsers.map((user) => (
                            <tr
                              key={user.id}
                              className="transition-colors hover:bg-slate-50"
                            >
                              <td className="px-5 py-4 sm:px-6">
                                <p className="text-sm font-medium text-slate-900">
                                  {user.email}
                                </p>

                                <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                  {user.id}
                                </p>
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-700 sm:px-6">
                                {formatRole(user.role)}
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-700 sm:px-6">
                                {user.branch ? (
                                  <>
                                    <p>{user.branch.name}</p>
                                    <p className="mt-1 font-mono text-xs text-slate-500">
                                      {user.branch.code}
                                    </p>
                                  </>
                                ) : (
                                  <span className="text-slate-500">
                                    Platform level
                                  </span>
                                )}
                              </td>

                              <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 sm:px-6">
                                {new Date(user.createdAt).toLocaleDateString()}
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
