import {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  updateTeacherStatus,
} from '../services/teacherService'

import { useCallback, useEffect, useMemo, useState } from 'react'

import {

  Search,

  Plus,

  Users,

  UserCheck,

  UserX,


  Phone,


  ChevronLeft,

  ChevronRight,

  X,

  Eye,

  Pencil,

} from 'lucide-react'

import Button from '../components/ui/Button'

import FormInput from '../components/ui/FormInput'

import { getErrorMessage } from '../features/auth/authService'

import type {

  Teacher,

  TeacherStatus,

  CreateTeacherInput,

} from '../types/teacher'

const PAGE_SIZE = 5

const statusStyles: Record<TeacherStatus, string> = {

  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',

  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20',

}

type TeacherFormValues = CreateTeacherInput

function displayName(teacher: Teacher) {

  return `${teacher.firstName} ${teacher.lastName}`.trim()

}

function StatusBadge({ status }: { status: TeacherStatus }) {

  return (

    <span

      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}

    >

      {status === 'ACTIVE' ? 'Active' : 'Inactive'}

    </span>

  )

}

export default function TeacherList() {

  const [teachers, setTeachers] = useState<Teacher[]>([])

  const [loading, setLoading] = useState(true)

  const [loadError, setLoadError] = useState('')

  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')

  const [statusFilter, setStatusFilter] = useState<'ALL' | TeacherStatus>('ALL')

  const [specializationFilter, setSpecializationFilter] = useState('ALL')

  const [page, setPage] = useState(1)


  const [pagination, setPagination] = useState({

  page: 1,

  limit: PAGE_SIZE,

  total: 0,

  totalPages: 0,

})

  const [modalOpen, setModalOpen] = useState(false)

  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
const [detailsError, setDetailsError] = useState('')

  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)

  const [notice, setNotice] = useState('')

  const [noticeType, setNoticeType] = useState<'success' | 'error'>('success')

  const loadTeachers = useCallback(async () => {

    setLoading(true)

    setLoadError('')

    try {

      const result = await getTeachers({

        page,

        limit: PAGE_SIZE,

        search: search.trim() || undefined,

        status: statusFilter === 'ALL' ? undefined : statusFilter,

        specialization:

          specializationFilter === 'ALL' ? undefined : specializationFilter,

        sortBy: 'firstName',

        sortOrder: 'asc',

      })

      setTeachers(result.data)

      setPagination(result.pagination)

    } catch (error) {

      setLoadError(getErrorMessage(error))

    } finally {

      setLoading(false)

    }

  }, [page, search, statusFilter, specializationFilter])

  useEffect(() => {

    void loadTeachers()

  }, [loadTeachers])

  const specializations = useMemo(

    () =>

      [...new Set(teachers.map((teacher) => teacher.specialization))]

        .filter(Boolean)

        .sort(),

    [teachers],

  )

  const currentPage = pagination.page || page

  const totalPages = Math.max(1, pagination.totalPages)

  const visibleTeachers = teachers

  const activeCount = teachers.filter(

    (teacher) => teacher.status === 'ACTIVE',

  ).length

  const inactiveCount = teachers.filter(

    (teacher) => teacher.status === 'INACTIVE',

  ).length


  function showError(message: string) {

    setNoticeType('error')

    setNotice(message)

  }

  function showSuccess(message: string) {

    setNoticeType('success')

    setNotice(message)

  }

  function resetPage() {

    setPage(1)

  }

  async function saveTeacher(values: TeacherFormValues) {

    setSaving(true)

    setNotice('')

    try {

      if (editingTeacher) {

        const updateValues = {
          employeeCode: values.employeeCode,
          firstName: values.firstName,
          lastName: values.lastName,
          ...(values.phone?.trim() ? { phone: values.phone.trim() } : {}),
          ...(values.specialization?.trim()
            ? { specialization: values.specialization.trim() }
            : {}),
        }
        await updateTeacher(editingTeacher.id, updateValues)

        showSuccess('Teacher updated successfully.')

      } else {

        await createTeacher(values)

        showSuccess('Teacher created successfully.')

      }

      setModalOpen(false)

      setEditingTeacher(null)

      resetPage()

      await loadTeachers()

    } catch (error) {

      showError(getErrorMessage(error))

    } finally {

      setSaving(false)

    }

  }

  async function toggleStatus(teacher: Teacher) {

    const nextStatus: TeacherStatus =

      teacher.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'

    const confirmed = window.confirm(

      `${nextStatus === 'ACTIVE' ? 'Activate' : 'Deactivate'} ${displayName(teacher)}?`,

    )

    if (!confirmed) return

    setSaving(true)

    setNotice('')

    try {

      await updateTeacherStatus(teacher.id, { status: nextStatus })

      showSuccess(`${displayName(teacher)} was updated successfully.`)

      await loadTeachers()

    } catch (error) {

      showError(getErrorMessage(error))

    } finally {

      setSaving(false)

    }

  }

  async function openTeacherDetails(teacher: Teacher) {

    setSelectedTeacher(teacher)

    setDetailsLoading(true)

    setDetailsError('')

    try {

      const latestTeacher = await getTeacherById(teacher.id)

      setSelectedTeacher(latestTeacher)

    } catch (error) {

      setDetailsError(getErrorMessage(error))

    } finally {

      setDetailsLoading(false)

    }

  }


  return (

    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl space-y-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">

              Branch administration

            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">

              Teachers

            </h1>

            <p className="mt-2 text-sm text-slate-600">

              Manage teacher profiles and employment status.

            </p>

          </div>

          <div className="flex flex-wrap gap-2">


            <Button

              onClick={() => {

                setEditingTeacher(null)

                setModalOpen(true)

              }}

              disabled={saving}

            >

              <span className="inline-flex items-center gap-2">

                <Plus size={17} /> Add teacher

              </span>

            </Button>

          </div>

        </div>

        {notice && (

          <div

            role="status"

            className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${

              noticeType === 'error'

                ? 'border-red-200 bg-red-50 text-red-800'

                : 'border-blue-200 bg-blue-50 text-blue-900'

            }`}

          >

            <span>{notice}</span>

            <button

              type="button"

              aria-label="Dismiss message"

              onClick={() => setNotice('')}

              className="rounded p-0.5 hover:bg-black/5"

            >

              <X size={16} />

            </button>

          </div>

        )}

        {loadError && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">

            <p className="font-semibold">Unable to load teachers</p>

            <p className="mt-1">{loadError}</p>

            <Button variant="secondary" className="mt-3" onClick={() => void loadTeachers()}>

              Retry

            </Button>

          </div>

        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <SummaryCard

            label="Total teachers"

            value={teachers.length}

            detail="Records on the current page"

            icon={<Users size={20} />}

          />

          <SummaryCard

            label="Active teachers"

            value={activeCount}

            detail="Active records on this page"

            icon={<UserCheck size={20} />}

          />

          <SummaryCard

            label="Inactive teachers"

            value={inactiveCount}

            detail="Inactive records on this page"

            icon={<UserX size={20} />}

          />


        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-4 sm:p-5">

            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

              <div>

                <h2 className="text-lg font-semibold text-slate-950">

                  Teacher directory

                </h2>

                <p className="mt-1 text-sm text-slate-500">

                  Search and filter teacher records.

                </p>

              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:flex">

                <label className="relative block xl:w-72">

                  <Search

                    size={17}

                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"

                  />

                  <input

                    value={search}

                    onChange={(event) => {

                      setSearch(event.target.value)

                      resetPage()

                    }}

                    placeholder="Name, code, email or phone"

                    aria-label="Search teachers"

                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"

                  />

                </label>

                <select

                  value={statusFilter}

                  onChange={(event) => {

                    setStatusFilter(event.target.value as 'ALL' | TeacherStatus)

                    resetPage()

                  }}

                  aria-label="Filter by employment status"

                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"

                >

                  <option value="ALL">All statuses</option>

                  <option value="ACTIVE">Active</option>

                  <option value="INACTIVE">Inactive</option>

                </select>

                <select

                  value={specializationFilter}

                  onChange={(event) => {

                    setSpecializationFilter(event.target.value)

                    resetPage()

                  }}

                  aria-label="Filter by specialization"

                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"

                >

                  <option value="ALL">All specializations</option>

                  {specializations.map((specialization) => (

                    <option key={specialization} value={specialization ?? ''}>

                      {specialization || 'Not specified'}

                    </option>

                  ))}

                </select>

              </div>

            </div>

          </div>

          {loading ? (

            <div className="px-6 py-16 text-center text-sm text-slate-500" role="status">

              Loading teachers…

            </div>

          ) : visibleTeachers.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">

                <Users size={22} />

              </div>

              <h3 className="mt-4 text-base font-semibold text-slate-900">

                {loadError ? 'Teacher records unavailable' : 'No teachers found'}

              </h3>

              <p className="mt-1 text-sm text-slate-500">

                {loadError

                  ? 'Check that the backend is running, then retry.'

                  : 'No records match your search or filters.'}

              </p>

              <div className="mt-4 flex justify-center gap-2">

                {loadError && (

                  <Button variant="secondary" onClick={() => void loadTeachers()}>

                    Retry

                  </Button>

                )}

                <Button

                  variant="secondary"

                  onClick={() => {

                    setSearch('')

                    setStatusFilter('ALL')

                    setSpecializationFilter('ALL')

                    setPage(1)

                  }}

                >

                  Clear filters

                </Button>

              </div>

            </div>

          ) : (

            <>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[950px] text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                    <tr>

                      <th className="px-5 py-3.5 font-semibold">Teacher</th>

                      <th className="px-5 py-3.5 font-semibold">Employee code</th>

                      <th className="px-5 py-3.5 font-semibold">Specialization</th>

                      <th className="px-5 py-3.5 font-semibold">Contact</th>

                      <th className="px-5 py-3.5 font-semibold">Status</th>


                      <th className="px-5 py-3.5 text-right font-semibold">Actions</th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {visibleTeachers.map((teacher) => (

                      <tr key={teacher.id} className="transition hover:bg-slate-50/80">

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-800">

                              {(teacher.firstName?.[0] ?? '')}{(teacher.lastName?.[0] ?? '')}

                            </div>

                            <div>

                              <p className="font-semibold text-slate-900">

                                {displayName(teacher)}

                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">

                                {teacher.email}

                              </p>

                            </div>

                          </div>

                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700">

                          {teacher.employeeCode}

                        </td>

                        <td className="px-5 py-4 text-slate-700">

                          {teacher.specialization || 'Not specified'}

                        </td>

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2 text-slate-600">

                            <Phone size={14} />

                            {teacher.phone || 'Not provided'}

                          </div>

                        </td>

                        <td className="px-5 py-4">

                          <StatusBadge status={teacher.status} />

                        </td>

                        <td className="px-5 py-4">

                          <div className="flex justify-end gap-1">

                            <button

                              type="button"

                              title="View teacher"

                              aria-label={`View ${displayName(teacher)}`}

                              onClick={() => void openTeacherDetails(teacher)}

                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"

                            >

                              <Eye size={17} />

                            </button>

                            <button

                              type="button"

                              title="Edit teacher"

                              aria-label={`Edit ${displayName(teacher)}`}

                              disabled={saving}

                              onClick={() => {

                                setEditingTeacher(teacher)

                                setModalOpen(true)

                              }}

                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-800 disabled:opacity-50"

                            >

                              <Pencil size={17} />

                            </button>

                            <button

                              type="button"

                              disabled={saving}

                              onClick={() => void toggleStatus(teacher)}

                              className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"

                            >

                              {teacher.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}

                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">

                <p className="text-sm text-slate-500">

                  Showing{' '}

                  <strong className="font-semibold text-slate-800">

                    {pagination.total === 0

                      ? 0

                     : (currentPage - 1) * pagination.limit}

                    {'–'}

                    {Math.min(

                     currentPage * pagination.limit,

                      pagination.total,

                    )}

                  </strong>{' '}

                  of{' '}

                  <strong className="font-semibold text-slate-800">

                    {pagination.total}

                  </strong>{' '}

                  teachers

                </p>

                <div className="flex items-center gap-2">

                  <Button

                    variant="secondary"

                    disabled={currentPage <= 1}

                    onClick={() => setPage((value) => Math.max(1, value - 1))}

                  >

                    <span className="inline-flex items-center gap-1">

                      <ChevronLeft size={16} /> Previous

                    </span>

                  </Button>

                  <span className="px-2 text-sm text-slate-600">

                    Page {currentPage} of {totalPages}

                  </span>

                  <Button

                    variant="secondary"

                    disabled={currentPage >= totalPages}

                    onClick={() => setPage((value) => Math.min(totalPages, value + 1))}

                  >

                    <span className="inline-flex items-center gap-1">

                      Next <ChevronRight size={16} />

                    </span>

                  </Button>

                </div>

              </div>

            </>

          )}

        </section>

        {modalOpen && (

          <TeacherFormModal

            initialTeacher={editingTeacher}

            existingTeachers={teachers}

            saving={saving}

            onClose={() => {

              if (saving) return

              setModalOpen(false)

              setEditingTeacher(null)

            }}

            onSave={saveTeacher}

          />

        )}

        {selectedTeacher && (

          <div

            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"

            onMouseDown={(event) => {

              if (event.target === event.currentTarget) setSelectedTeacher(null)

            }}

          >

            <section

              role="dialog"

              aria-modal="true"

              aria-labelledby="teacher-details-title"

              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"

            >

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">

                    Teacher profile

                  </p>

                  <h2 id="teacher-details-title" className="mt-1 text-xl font-bold text-slate-950">

                    {displayName(selectedTeacher)}

                  </h2>

                </div>

                <button

                  type="button"

                  aria-label="Close teacher details"

                  onClick={() => setSelectedTeacher(null)}

                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"

                >

                  <X size={18} />

                </button>

              </div>

              {detailsLoading && (

                <p className="mt-6 text-sm text-slate-500" role="status">

                  Loading teacher details...

                </p>

              )}

              {detailsError && (

                <div className="mt-6 space-y-3 text-sm text-red-700" role="alert">

                  <p>{detailsError}</p>

                  <div>

                    <Button

                      variant="secondary"

                      onClick={() => {

                        if (selectedTeacher) {

                          void openTeacherDetails(selectedTeacher)

                        }

                      }}

                    >

                      Retry

                    </Button>

                  </div>

                </div>

              )}

              {!detailsLoading && !detailsError && (

                <div className="mt-6 grid gap-4 sm:grid-cols-2">

                  <Detail label="Employee code" value={selectedTeacher.employeeCode} />

                  <Detail label="Specialization" value={selectedTeacher.specialization ?? 'Not specified'} />

                  <Detail label="Email" value={selectedTeacher.email} />

                  <Detail label="Phone" value={selectedTeacher.phone ?? 'Not provided'} />

                  <div>

                    <p className="text-xs text-slate-500">Employment status</p>

                    <div className="mt-1">

                      <StatusBadge status={selectedTeacher.status} />

                    </div>

                  </div>

                  

                </div>

              )}

              <div className="mt-6 flex justify-end">

                <Button variant="secondary" onClick={() => setSelectedTeacher(null)}>

                  Close

                </Button>

              </div>

            </section>

          </div>

        )}

      </div>

    </div>

  )

}

function SummaryCard({

  label,

  value,

  detail,

  icon,

}: {

  label: string

  value: number

  detail: string

  icon: React.ReactNode

}) {

  return (

    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-600">{label}</p>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800">

          {icon}

        </span>

      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">{value}</p>

      <p className="mt-1 text-xs text-slate-500">{detail}</p>

    </div>

  )

}

function Detail({ label, value }: { label: string; value: string }) {

  return (

    <div className="min-w-0">

      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 break-words text-sm font-medium text-slate-800">

        {value || '—'}

      </p>

    </div>

  )

}

function TeacherFormModal({

  initialTeacher,

  existingTeachers,

  saving,

  onClose,

  onSave,

}: {

  initialTeacher: Teacher | null

  existingTeachers: Teacher[]

  saving: boolean

  onClose: () => void

  onSave: (values: TeacherFormValues) => Promise<void>

}) {

  const [employeeCode, setEmployeeCode] = useState(initialTeacher?.employeeCode ?? '')

  const [firstName, setFirstName] = useState(initialTeacher?.firstName ?? '')

  const [lastName, setLastName] = useState(initialTeacher?.lastName ?? '')

  const [email, setEmail] = useState(initialTeacher?.email ?? '')

  const [phone, setPhone] = useState(initialTeacher?.phone ?? '')

  const [specialization, setSpecialization] = useState(initialTeacher?.specialization ?? '')

  const [errors, setErrors] = useState<Record<string, string>>({})

  async function submit(event: React.FormEvent<HTMLFormElement>) {

    event.preventDefault()

    const nextErrors: Record<string, string> = {}

    if (!employeeCode.trim()) nextErrors.employeeCode = 'Employee code is required.'

    if (!firstName.trim()) nextErrors.firstName = 'First name is required.'

    if (!lastName.trim()) nextErrors.lastName = 'Last name is required.'

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

      nextErrors.email = 'Enter a valid email address.'

    }

    if (phone.trim() && !/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {

      nextErrors.phone = 'Enter a valid phone number.'

    }

    if (!specialization.trim()) {

      nextErrors.specialization = 'Specialization is required.'

    }

    const duplicateCode = existingTeachers.some(

      (teacher) =>

        teacher.id !== initialTeacher?.id &&

        teacher.employeeCode.toLowerCase() === employeeCode.trim().toLowerCase(),

    )

    const duplicateEmail = existingTeachers.some(

      (teacher) =>

        teacher.id !== initialTeacher?.id &&

        teacher.email.toLowerCase() === email.trim().toLowerCase(),

    )

    if (duplicateCode) nextErrors.employeeCode = 'This employee code already exists.'

    if (duplicateEmail) nextErrors.email = 'This email is already in the directory.'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    await onSave({

      employeeCode: employeeCode.trim(),

      firstName: firstName.trim(),

      lastName: lastName.trim(),

      email: email.trim().toLowerCase(),

      phone: phone.trim(),

      specialization: specialization.trim(),

    })

  }

  return (

    <div

      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"

      onMouseDown={(event) => {

        if (event.target === event.currentTarget && !saving) onClose()

      }}

    >

      <section

        role="dialog"

        aria-modal="true"

        aria-labelledby="teacher-form-title"

        className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"

      >

        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">

          <div>

            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">

              Teacher management

            </p>

            <h2 id="teacher-form-title" className="mt-1 text-xl font-bold text-slate-950">

              {initialTeacher ? 'Edit teacher' : 'Add teacher'}

            </h2>

            <p className="mt-1 text-sm text-slate-500">

              Enter the teacher details below.

            </p>

          </div>

          <button

            type="button"

            aria-label="Close form"

            disabled={saving}

            onClick={onClose}

            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"

          >

            <X size={18} />

          </button>

        </div>

        <form onSubmit={submit} noValidate className="space-y-5 p-6">

          <div className="grid gap-5 sm:grid-cols-2">

            <FormInput

              label="Employee code"

              name="employeeCode"

              placeholder="e.g. TCH-007"

              value={employeeCode}

              onChange={(event) => setEmployeeCode(event.target.value)}

              error={errors.employeeCode}

              required

            />

            <FormInput

              label="Specialization"

              name="specialization"

              placeholder="e.g. Mathematics"

              value={specialization}

              onChange={(event) => setSpecialization(event.target.value)}

              error={errors.specialization}

              required

            />

            <FormInput

              label="First name"

              name="firstName"

              autoComplete="given-name"

              value={firstName}

              onChange={(event) => setFirstName(event.target.value)}

              error={errors.firstName}

              required

            />

            <FormInput

              label="Last name"

              name="lastName"

              autoComplete="family-name"

              value={lastName}

              onChange={(event) => setLastName(event.target.value)}

              error={errors.lastName}

              required

            />

            <FormInput

              label="Email address"

              name="email"

              type="email"

              autoComplete="email"

              placeholder="teacher@school.edu"

              value={email}

              onChange={(event) => setEmail(event.target.value)}

              error={errors.email}

              required

            />

            <FormInput

              label="Phone number"

              name="phone"

              type="tel"

              autoComplete="tel"

              placeholder="Enter contact number"

              value={phone}

              onChange={(event) => setPhone(event.target.value)}

              error={errors.phone}

              required

            />

          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">

            Email cannot be changed after a teacher is created.

          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">

            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>

              Cancel

            </Button>

            <Button type="submit" disabled={saving}>

              {saving

                ? 'Saving…'

                : initialTeacher

                  ? 'Save changes'

                  : 'Add teacher'}

            </Button>

          </div>

        </form>

      </section>

    </div>

  )

}
