import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AddStudentForm from '../../components/students/AddStudentForm'
import {
  createStudent,
  getStudents,
} from '../../features/students/studentService'
import type {
  Student,
  StudentListPagination,
} from '../../types/student'

function StudentList() {
  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [sectionFilter, setSectionFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [students, setStudents] = useState<Student[]>([])
  const [errorMessage, setErrorMessage] = useState('')

  const [pagination, setPagination] = useState<StudentListPagination>({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
})

  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false)
  const loadStudents = async () => {
  try {
    setErrorMessage('')
    const result = await getStudents()
    setStudents(result.data)
    setPagination(result.pagination)
  } catch (error) {
    console.error('Failed to load students:', error)
    setErrorMessage('Could not load students. Please try again.')
  }
}

useEffect(() => {
  void loadStudents()
}, [])

const handleSaveStudent = async (
  data: import('../../components/students/AddStudentForm').StudentFormData,
) => {
  try {
    setErrorMessage('')
    await createStudent(data)
    await loadStudents()
    setIsAddStudentOpen(false)
  } catch (error) {
    console.error('Failed to save student:', error)
    setErrorMessage(
      'Could not save student. Check the form details and try again.',
    )
  }
}

  const hasFilters =
    searchTerm !== '' ||
    classFilter !== '' ||
    sectionFilter !== '' ||
    statusFilter !== ''

  const clearFilters = () => {
    setSearchTerm('')
    setClassFilter('')
    setSectionFilter('')
    setStatusFilter('')
    setCurrentPage(1)
  }

  const goToPreviousPage = () => {
    setCurrentPage((page) => Math.max(page - 1, 1))
  }

  const goToNextPage = () => {
    setCurrentPage((page) =>
      Math.min(page + 1, pagination.totalPages),
    )
  }

  /*
   * Add Student page
   */
  if (isAddStudentOpen) {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <button
              type="button"
              onClick={() => setIsAddStudentOpen(false)}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              ← Back to Students
            </button>
          </div>

          <AddStudentForm
  onSave={handleSaveStudent}
  onCancel={() => setIsAddStudentOpen(false)}
/>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Student Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage student records, information, and status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddStudentOpen(true)}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            + Add Student
          </button>
        </div>
        {errorMessage && (
  <div
    role="alert"
    className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
  >
    {errorMessage}
  </div>
)}

        {/* Students Card */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* Card Header */}
          <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Students
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  View and manage all students in this branch.
                </p>
              </div>

              {/* Search */}
              <div className="w-full lg:max-w-sm">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder="Search by name or admission number..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">

              <select
                value={classFilter}
                onChange={(event) => {
                  setClassFilter(event.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">All Classes</option>
              </select>

              <select
                value={sectionFilter}
                onChange={(event) => {
                  setSectionFilter(event.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">All Sections</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Student Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">

              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Admission No.
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Name
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Class
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Section
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Guardian
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white">

                {students.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center"
                    >
                      <div className="mx-auto max-w-md">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                          <span
                            className="text-2xl text-slate-400"
                            aria-hidden="true"
                          >
                            👤
                          </span>
                        </div>

                        <h3 className="mt-4 text-base font-semibold text-slate-900">
                          No students found
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Student records will appear here when they are
                          available in the system.
                        </p>

                        {hasFilters && (
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            Clear current filters
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                        {student.admissionNumber}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {student.firstName}{' '}
                        {student.lastName ?? ''}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {student.className}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {student.section}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {student.guardians?.[0]?.name ??
                          'Not provided'}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            student.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {student.status === 'ACTIVE'
                            ? 'Active'
                            : 'Inactive'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/school/students/${student.id}`, {
                              state: { student },
                            })
                          }
                          className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}

              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.total > 0 && (
            <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
                {' · '}
                {pagination.total} students
              </div>

              <div className="flex items-center gap-2">

                <select
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value))
                    setCurrentPage(1)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>

                <button
                  type="button"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={goToNextPage}
                  disabled={
                    pagination.totalPages === 0 ||
                    currentPage >= pagination.totalPages
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>

              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}

export default StudentList