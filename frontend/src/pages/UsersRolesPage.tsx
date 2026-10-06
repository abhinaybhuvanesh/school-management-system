import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

interface CreateUserResponse {
  success: boolean
  data: User
}

const roles: Role[] = [
  'SUPER_ADMIN',
  'BRANCH_ADMIN',
  'TEACHER',
  'STUDENT',
  'PARENT',
]

export default function UsersRolesPage() {
  const queryClient = useQueryClient()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('TEACHER')
  const [branchId, setBranchId] = useState('')
  const [formError, setFormError] = useState('')

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get<UsersResponse>('/users')
      return response.data
    },
  })

  const createUser = useMutation({
    mutationFn: async () => {
      const response = await api.post<CreateUserResponse>('/users', {
        email: email.trim(),
        password,
        role,
        branchId: branchId.trim(),
      })

      return response.data
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['users'],
      })

      setEmail('')
      setPassword('')
      setRole('TEACHER')
      setBranchId('')
      setFormError('')
      setIsFormOpen(false)
    },

    onError: (error: unknown) => {
      if (error instanceof Error) {
        setFormError(error.message)
      } else {
        setFormError('Could not create the user. Please try again.')
      }
    },
  })

  const users = data?.data ?? []

  const handleCreateUser = (event: React.FormEvent) => {
    event.preventDefault()

    const trimmedEmail = email.trim()
    const trimmedBranchId = branchId.trim()

    if (!trimmedEmail || !password || !role) {
      setFormError('Email, password, and role are required.')
      return
    }

    if (role !== 'SUPER_ADMIN' && !trimmedBranchId) {
      setFormError('Branch ID is required for this role.')
      return
    }

    setFormError('')
    createUser.mutate()
  }

  const handleOpenForm = () => {
    setEmail('')
    setPassword('')
    setRole('TEACHER')
    setBranchId('')
    setFormError('')
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    if (createUser.isPending) return

    setEmail('')
    setPassword('')
    setRole('TEACHER')
    setBranchId('')
    setFormError('')
    setIsFormOpen(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Platform management
                  </p>

                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    Users & Roles
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Manage platform users and their access based on the roles
                    available in the Saanvika management system.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenForm}
                  className="w-fit border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Add user
                </button>
              </div>

              {isFormOpen && (
                <section className="mt-6 border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 px-6 py-5">
                    <h2 className="text-base font-semibold text-slate-950">
                      Add user
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Create a user and assign their platform role.
                    </p>
                  </div>

                  <form
                    onSubmit={handleCreateUser}
                    className="px-6 py-6"
                  >
                    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="user-email"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Email
                        </label>

                        <input
                          id="user-email"
                          type="email"
                          value={email}
                          onChange={(event) =>
                            setEmail(event.target.value)
                          }
                          placeholder="teacher@example.com"
                          disabled={createUser.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="user-password"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Password
                        </label>

                        <input
                          id="user-password"
                          type="password"
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          placeholder="Enter password"
                          disabled={createUser.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="user-role"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Role
                        </label>

                        <select
                          id="user-role"
                          value={role}
                          onChange={(event) =>
                            setRole(event.target.value as Role)
                          }
                          disabled={createUser.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                        >
                          {roles.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="user-branch"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Branch ID
                        </label>

                        <input
                          id="user-branch"
                          type="text"
                          value={branchId}
                          onChange={(event) =>
                            setBranchId(event.target.value)
                          }
                          placeholder="Existing branch ID"
                          disabled={createUser.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                          Required for branch-level users.
                        </p>
                      </div>
                    </div>

                    {formError && (
                      <p className="mt-4 text-sm text-red-600">
                        {formError}
                      </p>
                    )}

                    <div className="mt-5 flex gap-3">
                      <button
                        type="submit"
                        disabled={createUser.isPending}
                        className="border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {createUser.isPending ? 'Adding...' : 'Add user'}
                      </button>

                      <button
                        type="button"
                        onClick={handleCloseForm}
                        disabled={createUser.isPending}
                        className="border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </section>
              )}

              <section className="mt-6 border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-5">
                  <h2 className="text-base font-semibold text-slate-950">
                    Users and roles
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Users and their assigned roles on the platform.
                  </p>
                </div>

                {isLoading && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-slate-500">
                      Loading users...
                    </p>
                  </div>
                )}

                {isError && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      Could not load users
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Please check the backend connection and try again.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && users.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      No users available
                    </p>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      There are currently no user records to display.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && users.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Email
                          </th>

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Role
                          </th>

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Branch
                          </th>

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Created
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 bg-white">
                        {users.map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-slate-900">
                                {user.email}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {user.id}
                              </p>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-700">
                              {user.role}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-700">
                              {user.branch
                                ? `${user.branch.name} (${user.branch.code})`
                                : 'Platform level'}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {new Date(
                                user.createdAt,
                              ).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}