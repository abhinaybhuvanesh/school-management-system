import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { isAxiosError } from 'axios'
import { ArrowLeft, CalendarDays, Loader2, Save } from 'lucide-react'

import {
  createAcademicYear,
  getAcademicYearById,
  updateAcademicYear,
} from '../../../features/academics/academicYearService'

import {
  academicYearSchema,
  type AcademicYearFormValues,
} from '../../../features/academics/schemas'

import type {
  AcademicYearOverlapWarning,
} from '../../../features/academics/types'

import { useOrganization } from '../../../features/organizations/OrganizationContext'

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    return error.response?.data?.message ?? 'Something went wrong. Please try again.'
  }

  return 'Something went wrong. Please try again.'
}

export default function AcademicYearForm() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { id } = useParams<{ id: string }>()

  const isEditMode = Boolean(id)

  const {
    selectedOrganizationId,
    isSuperAdmin,
    isOrganizationReady,
    isOrganizationsLoading,
    organizationsError,
  } = useOrganization()

  const organizationId = isSuperAdmin
    ? selectedOrganizationId
    : undefined

  const [overlapWarnings, setOverlapWarnings] =
    useState<AcademicYearOverlapWarning[]>([])

  const academicYearQuery = useQuery({
    queryKey: ['academic-year', organizationId, id],
    queryFn: () => getAcademicYearById(id!, organizationId),
    enabled: isEditMode && isOrganizationReady,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AcademicYearFormValues>({
    resolver: zodResolver(academicYearSchema),
    defaultValues: {
      name: '',
      startDate: '',
      endDate: '',
    },
  })

  useEffect(() => {
    if (academicYearQuery.data) {
      reset({
        name: academicYearQuery.data.name,
        startDate: academicYearQuery.data.startDate.slice(0, 10),
        endDate: academicYearQuery.data.endDate.slice(0, 10),
      })
    }
  }, [academicYearQuery.data, reset])

  const saveMutation = useMutation({
    mutationFn: (values: AcademicYearFormValues) => {
      if (isEditMode && id) {
        return updateAcademicYear(
          id,
          values,
          organizationId,
        )
      }

      return createAcademicYear({
        ...values,
        ...(organizationId ? { organizationId } : {}),
      })
    },

    onSuccess: async (response) => {
      const warnings = response.warnings ?? []
      setOverlapWarnings(warnings)

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['academic-years'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['academic-year'],
        }),
      ])

      if (warnings.length === 0) {
        navigate('/school/academics/academic-years', {
          replace: true,
        })
      }
    },
  })

  function onSubmit(values: AcademicYearFormValues) {
    setOverlapWarnings([])
    saveMutation.mutate(values)
  }

  if (isSuperAdmin && !isOrganizationReady) {
    return (
      <main className="min-h-full bg-slate-50 p-8">
        <div className="mx-auto max-w-3xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="font-semibold text-slate-900">
            {isOrganizationsLoading
              ? 'Loading organizations...'
              : 'Select an organization'}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {organizationsError ??
              'Choose an organization from the dashboard header before managing academic years.'}
          </p>

          <Link
            to="/school/academics/academic-years"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Academic Years
          </Link>
        </div>
      </main>
    )
  }

  if (isEditMode && academicYearQuery.isLoading) {
    return (
      <main className="min-h-full bg-slate-50 p-8">
        <div className="mx-auto max-w-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <Loader2 className="mx-auto mb-3 animate-spin" size={22} />
          Loading academic year...
        </div>
      </main>
    )
  }

  if (isEditMode && academicYearQuery.isError) {
    return (
      <main className="min-h-full bg-slate-50 p-8">
        <div className="mx-auto max-w-3xl border border-slate-200 bg-white p-8">
          <h2 className="font-semibold text-slate-900">
            Unable to load academic year
          </h2>
          <p className="mt-2 text-sm text-red-700">
            {getErrorMessage(academicYearQuery.error)}
          </p>
          <Link
            to="/school/academics/academic-years"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Academic Years
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-full bg-slate-50 p-5 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <Link
            to="/school/academics/academic-years"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
          >
            <ArrowLeft size={16} />
            Back to Academic Years
          </Link>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center bg-blue-50 text-blue-700">
              <CalendarDays size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-slate-950">
                {isEditMode ? 'Edit Academic Year' : 'Create Academic Year'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditMode
                  ? 'Update the academic year details.'
                  : 'Set up a new academic session for your organization.'}
              </p>
            </div>
          </div>
        </header>

        <section className="border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">
              Academic Year Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Academic years are shared across all branches in your organization.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 p-5 sm:p-6"
          >
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Academic Year Name <span className="text-red-600">*</span>
              </label>

              <input
                id="name"
                type="text"
                maxLength={50}
                placeholder="Example: 2026-27"
                {...register('name')}
                className="min-h-11 w-full border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
              />

              {errors.name && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.name.message}
                </p>
              )}

              <p className="mt-1.5 text-xs text-slate-500">
                Enter a unique academic year name for your organization.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="startDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Start Date <span className="text-red-600">*</span>
                </label>

                <input
                  id="startDate"
                  type="date"
                  {...register('startDate')}
                  className="min-h-11 w-full border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                />

                {errors.startDate && (
                  <p className="mt-1.5 text-sm text-red-600">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="endDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  End Date <span className="text-red-600">*</span>
                </label>

                <input
                  id="endDate"
                  type="date"
                  {...register('endDate')}
                  className="min-h-11 w-full border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                />

                {errors.endDate && (
                  <p className="mt-1.5 text-sm text-red-600">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-medium text-blue-900">
                Important information
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-5 text-blue-800">
                <li>Academic years are organization-wide.</li>
                <li>End date must be later than start date.</li>
                <li>
                  Overlapping academic years are allowed, but the backend may
                  return a warning.
                </li>
                <li>
                  Deactivated academic years remain available for historical
                  records.
                </li>
              </ul>
            </div>

            {overlapWarnings.length > 0 && (
              <div
                role="status"
                className="border border-amber-300 bg-amber-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-700"
                  />

                  <div>
                    <h3 className="text-sm font-semibold text-amber-900">
                      Academic year overlap detected
                    </h3>

                    <ul className="mt-2 space-y-2 text-sm text-amber-800">
                      {overlapWarnings.map((warning) => (
                        <li key={warning.academicYearId}>
                          {warning.message}
                        </li>
                      ))}
                    </ul>

                    <p className="mt-2 text-xs text-amber-800">
                      This is a warning only. The academic year was saved
                      successfully.
                    </p>

                    <Link
                      to="/school/academics/academic-years"
                      className="mt-3 inline-flex text-sm font-semibold text-amber-900 underline"
                    >
                      Continue to Academic Years
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {saveMutation.isError && (
              <div
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {getErrorMessage(saveMutation.error)}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
              <Link
                to="/school/academics/academic-years"
                className="inline-flex min-h-11 items-center justify-center border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  saveMutation.isPending ||
                  (isSuperAdmin && !organizationId)
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 border border-blue-800 bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    {isEditMode ? 'Save Changes' : 'Create Academic Year'}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}