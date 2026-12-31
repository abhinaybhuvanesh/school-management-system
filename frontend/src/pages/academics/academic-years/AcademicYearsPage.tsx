import { useEffect, useState } from 'react'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Plus,
  Search,
  Pencil,
  Power,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react'

import {
  getAcademicYears,
  updateAcademicYearActivation,
} from '../../../features/academics/academicYearService'

import type { AcademicYear } from '../../../features/academics/types'
import { useOrganization } from '../../../features/organizations/OrganizationContext'

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    return error.response?.data?.message ?? 'Something went wrong.'
  }

  return 'Unable to complete the request. Please try again.'
}

export default function AcademicYearsPage() {
  const queryClient = useQueryClient()

  const {
    selectedOrganizationId,
    isSuperAdmin,
    isOrganizationReady,
    isOrganizationsLoading,
    organizations,
    organizationsError,
  } = useOrganization()

  const organizationId = isSuperAdmin
    ? selectedOrganizationId
    : undefined

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const limit = 10

  useEffect(() => {
    setPage(1)
    setSearch('')
  }, [organizationId])

  const academicYearsQuery = useQuery({
    queryKey: ['academic-years', organizationId, page, limit],
    queryFn: () =>
      getAcademicYears({
        page,
        limit,
        organizationId,
      }),
    enabled: isOrganizationReady,
  })

  const activationMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string
      isActive: boolean
    }) =>
      updateAcademicYearActivation(
        id,
        { isActive },
        organizationId,
      ),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['academic-years'],
      })
    },
  })

  const academicYears = academicYearsQuery.data?.data ?? []
  const meta = academicYearsQuery.data?.meta

  const filteredYears = academicYears.filter((year) =>
    year.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  function handleActivation(year: AcademicYear) {
    const nextStatus = !year.isActive

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? 'activate' : 'deactivate'
      } the academic year "${year.name}"?`,
    )

    if (!confirmed) return

    activationMutation.mutate({
      id: year.id,
      isActive: nextStatus,
    })
  }

  function goToPage(nextPage: number) {
    if (nextPage < 1 || nextPage > (meta?.totalPages ?? 1)) return
    setPage(nextPage)
  }

  return (
    <main className="min-h-full bg-slate-50 p-5 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/school/academics"
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              ← Academics
            </Link>

            <h1 className="mt-3 text-2xl font-semibold text-slate-950">
              Academic Years
            </h1>

            <p className="mt-1 text-sm text-slate-600">
              Create and manage academic years for your organization.
            </p>
          </div>

          <Link
            to="/school/academics/academic-years/create"
            aria-disabled={isSuperAdmin && !selectedOrganizationId}
            className={`inline-flex min-h-11 items-center justify-center gap-2 border border-blue-800 bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 ${
              isSuperAdmin && !selectedOrganizationId
                ? 'pointer-events-none opacity-50'
                : ''
            }`}
          >
            <Plus size={17} />
            Create Academic Year
          </Link>
        </header>

        {isSuperAdmin && (
          <div className="border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="text-sm font-medium text-blue-900">
              {organizations.find(
                (organization) => organization.id === selectedOrganizationId,
              )?.name ?? 'Organization selection'}
            </p>
            <p className="mt-1 text-xs text-blue-800">
              Academic years shown below belong to the selected organization.
            </p>
          </div>
        )}

        {activationMutation.isError && (
          <div
            role="alert"
            className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {getErrorMessage(activationMutation.error)}
          </div>
        )}

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                All Academic Years
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage your organization's academic sessions.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search academic years..."
                aria-label="Search academic years"
                className="min-h-10 w-full border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
              />
            </div>
          </div>

          {isSuperAdmin && !isOrganizationReady ? (
            <div className="p-10 text-center">
              <RefreshCw
                size={20}
                className="mx-auto mb-3 animate-spin text-slate-500"
              />
              <p className="font-medium text-slate-900">
                {isOrganizationsLoading
                  ? 'Loading organizations...'
                  : 'Select an organization'}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {organizationsError ??
                  'Choose an organization from the dashboard selector.'}
              </p>
            </div>
          ) : isSuperAdmin && organizations.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-900">
                No organizations available
              </p>
              <p className="mt-2 text-sm text-slate-500">
                The organizations API did not return any organizations.
              </p>
            </div>
          ) : academicYearsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
              <RefreshCw size={17} className="animate-spin" />
              Loading academic years...
            </div>
          ) : academicYearsQuery.isError ? (
            <div className="p-8 text-center">
              <p className="font-medium text-slate-900">
                Unable to load academic years
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {getErrorMessage(academicYearsQuery.error)}
              </p>

              <button
                type="button"
                onClick={() => academicYearsQuery.refetch()}
                className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Try again
              </button>
            </div>
          ) : filteredYears.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center bg-blue-50 text-blue-700">
                <CalendarDays size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-900">
                {search
                  ? 'No matching academic years'
                  : 'No academic years created yet'}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search
                  ? 'Try another search term.'
                  : 'Create your first academic year to start organizing your institution.'}
              </p>

              {!search && (
                <Link
                  to="/school/academics/academic-years/create"
                  className="mt-5 inline-flex min-h-10 items-center gap-2 border border-blue-800 bg-blue-800 px-4 text-sm font-medium text-white hover:bg-blue-900"
                >
                  <Plus size={16} />
                  Create Academic Year
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Academic Year</th>
                      <th className="px-5 py-4">Start Date</th>
                      <th className="px-5 py-4">End Date</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredYears.map((year) => (
                      <tr
                        key={year.id}
                        className="text-sm transition-colors hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="font-medium text-slate-900">
                            {year.name}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            Organization academic year
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {formatDate(year.startDate)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {formatDate(year.endDate)}
                        </td>

                        <td className="px-5 py-4">
                          {year.isActive ? (
                            <span className="inline-flex border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/school/academics/academic-years/${year.id}/edit`}
                              title="Edit academic year"
                              aria-label={`Edit ${year.name}`}
                              className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              type="button"
                              title={year.isActive ? 'Deactivate' : 'Activate'}
                              aria-label={`${year.isActive ? 'Deactivate' : 'Activate'} ${year.name}`}
                              disabled={activationMutation.isPending}
                              onClick={() => handleActivation(year)}
                              className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Power size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta && (
                <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Showing{' '}
                    {meta.total === 0
                      ? 0
                      : (meta.page - 1) * meta.limit + 1}
                    {' '}to{' '}
                    {Math.min(meta.page * meta.limit, meta.total)}
                    {' '}of {meta.total} academic years
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={meta.page <= 1}
                      onClick={() => goToPage(meta.page - 1)}
                      className="flex h-9 w-9 items-center justify-center border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <span className="px-2 text-sm text-slate-600">
                      Page {meta.page} of {Math.max(meta.totalPages, 1)}
                    </span>

                    <button
                      type="button"
                      disabled={!meta.hasNextPage}
                      onClick={() => goToPage(meta.page + 1)}
                      className="flex h-9 w-9 items-center justify-center border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Next page"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}