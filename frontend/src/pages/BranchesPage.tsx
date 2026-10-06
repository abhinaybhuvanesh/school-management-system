import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

interface CreateBranchResponse {
  success: boolean
  data: Branch
}

export default function BranchesPage() {
  const queryClient = useQueryClient()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [branchName, setBranchName] = useState('')
  const [branchCode, setBranchCode] = useState('')
  const [organizationId, setOrganizationId] = useState('')
  const [formError, setFormError] = useState('')

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['branches'],
    queryFn: async () => {
      const response = await api.get<BranchesResponse>('/branches')
      return response.data
    },
  })

  const createBranch = useMutation({
    mutationFn: async () => {
      const response = await api.post<CreateBranchResponse>(
        '/branches',
        {
          name: branchName.trim(),
          code: branchCode.trim(),
          organizationId: organizationId.trim(),
        },
      )

      return response.data
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['branches'],
      })

      setBranchName('')
      setBranchCode('')
      setOrganizationId('')
      setFormError('')
      setIsFormOpen(false)
    },

    onError: (error: unknown) => {
      if (error instanceof Error) {
        setFormError(error.message)
      } else {
        setFormError('Could not create the branch. Please try again.')
      }
    },
  })

  const branches = data?.data ?? []

  const handleCreateBranch = (event: React.FormEvent) => {
    event.preventDefault()

    const name = branchName.trim()
    const code = branchCode.trim()
    const orgId = organizationId.trim()

    if (!name || !code || !orgId) {
      setFormError(
        'Branch name, branch code, and organization ID are required.',
      )
      return
    }

    setFormError('')
    createBranch.mutate()
  }

  const handleOpenForm = () => {
    setBranchName('')
    setBranchCode('')
    setOrganizationId('')
    setFormError('')
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    if (createBranch.isPending) return

    setBranchName('')
    setBranchCode('')
    setOrganizationId('')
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
                    Branches
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Manage branches belonging to organizations registered
                    with Saanvika Software Solutions.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenForm}
                  className="w-fit border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Add branch
                </button>
              </div>

              {isFormOpen && (
                <section className="mt-6 border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 px-6 py-5">
                    <h2 className="text-base font-semibold text-slate-950">
                      Add branch
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Create a branch under an existing organization.
                    </p>
                  </div>

                  <form
                    onSubmit={handleCreateBranch}
                    className="px-6 py-6"
                  >
                    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="branch-name"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Branch name
                        </label>

                        <input
                          id="branch-name"
                          type="text"
                          value={branchName}
                          onChange={(event) =>
                            setBranchName(event.target.value)
                          }
                          placeholder="Hyderabad Branch"
                          disabled={createBranch.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="branch-code"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Branch code
                        </label>

                        <input
                          id="branch-code"
                          type="text"
                          value={branchCode}
                          onChange={(event) =>
                            setBranchCode(event.target.value)
                          }
                          placeholder="HYD01"
                          disabled={createBranch.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="organization-id"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Organization ID
                        </label>

                        <input
                          id="organization-id"
                          type="text"
                          value={organizationId}
                          onChange={(event) =>
                            setOrganizationId(event.target.value)
                          }
                          placeholder="Existing organization ID"
                          disabled={createBranch.isPending}
                          className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                          Use the ID of an existing organization.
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
                        disabled={createBranch.isPending}
                        className="border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {createBranch.isPending
                          ? 'Adding...'
                          : 'Add branch'}
                      </button>

                      <button
                        type="button"
                        onClick={handleCloseForm}
                        disabled={createBranch.isPending}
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
                    Branch list
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Branches registered under Saanvika organizations.
                  </p>
                </div>

                {isLoading && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-slate-500">
                      Loading branches...
                    </p>
                  </div>
                )}

                {isError && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      Could not load branches
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Please check the backend connection and try again.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && branches.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      No branches available
                    </p>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      There are currently no branch records to display.
                      Branches will appear here once they are added to the
                      platform.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && branches.length > 0 && (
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

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Users
                          </th>

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Students
                          </th>

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Fees
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 bg-white">
                        {branches.map((branch) => (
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

                            <td className="px-6 py-4 text-sm text-slate-700">
                              {branch._count.users}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-700">
                              {branch._count.students}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-700">
                              {branch._count.fees}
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