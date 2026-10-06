import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

interface CreateOrganizationResponse {
  success: boolean
  data: {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}

export default function OrganizationsPage() {
  const queryClient = useQueryClient()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [organizationName, setOrganizationName] = useState('')
  const [formError, setFormError] = useState('')

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const response =
        await api.get<OrganizationsResponse>('/organizations')

      return response.data
    },
  })

  const createOrganization = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post<CreateOrganizationResponse>(
        '/organizations',
        { name },
      )

      return response.data
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organizations'],
      })

      setOrganizationName('')
      setFormError('')
      setIsFormOpen(false)
    },

    onError: (error: unknown) => {
      if (error instanceof Error) {
        setFormError(error.message)
      } else {
        setFormError('Could not create the organization. Please try again.')
      }
    },
  })

  const organizations = data?.data ?? []

  const handleCreateOrganization = (event: React.FormEvent) => {
    event.preventDefault()

    const name = organizationName.trim()

    if (!name) {
      setFormError('Organization name is required.')
      return
    }

    setFormError('')
    createOrganization.mutate(name)
  }

  const handleOpenForm = () => {
    setOrganizationName('')
    setFormError('')
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    if (createOrganization.isPending) return

    setOrganizationName('')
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
                    Organizations
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Manage the school and college organizations registered
                    with Saanvika Software Solutions.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenForm}
                  className="w-fit border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Add organization
                </button>
              </div>

              {isFormOpen && (
                <section className="mt-6 border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 px-6 py-5">
                    <h2 className="text-base font-semibold text-slate-950">
                      Add organization
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Create a new school or college organization on the
                      Saanvika platform.
                    </p>
                  </div>

                  <form
                    onSubmit={handleCreateOrganization}
                    className="px-6 py-6"
                  >
                    <div className="max-w-xl">
                      <label
                        htmlFor="organization-name"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Organization name
                      </label>

                      <input
                        id="organization-name"
                        type="text"
                        value={organizationName}
                        onChange={(event) =>
                          setOrganizationName(event.target.value)
                        }
                        placeholder="Enter organization name"
                        disabled={createOrganization.isPending}
                        className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
                      />

                      {formError && (
                        <p className="mt-2 text-sm text-red-600">
                          {formError}
                        </p>
                      )}

                      <div className="mt-5 flex gap-3">
                        <button
                          type="submit"
                          disabled={createOrganization.isPending}
                          className="border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {createOrganization.isPending
                            ? 'Adding...'
                            : 'Add organization'}
                        </button>

                        <button
                          type="button"
                          onClick={handleCloseForm}
                          disabled={createOrganization.isPending}
                          className="border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              )}

              <section className="mt-6 border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-5">
                  <h2 className="text-base font-semibold text-slate-950">
                    Organization list
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Organizations registered on the Saanvika platform.
                  </p>
                </div>

                {isLoading && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-slate-500">
                      Loading organizations...
                    </p>
                  </div>
                )}

                {isError && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      Could not load organizations
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Please check the backend connection and try again.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && organizations.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      No organizations available
                    </p>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      There are currently no organization records to display.
                      Organizations will appear here once they are added to
                      the platform.
                    </p>
                  </div>
                )}

                {!isLoading && !isError && organizations.length > 0 && (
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

                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Created
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 bg-white">
                        {organizations.map((organization) => (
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

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {new Date(
                                organization.createdAt,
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