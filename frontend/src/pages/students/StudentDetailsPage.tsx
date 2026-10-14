
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import StudentDetails from '../../components/students/StudentDetails'
import {
  activateStudent,
  deactivateStudent,
} from '../../features/students/studentService'
import type { Student } from '../../types/student'

interface StudentDetailsLocationState {
  student?: Student
}

function StudentDetailsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const state = location.state as StudentDetailsLocationState | null
  const student = state?.student

  if (!student) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/school/students"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            ← Back to Students
          </Link>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-semibold text-slate-900">
              Student details unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Please open a student from the Student List.
            </p>
            <button
              type="button"
              onClick={() => navigate('/school/students')}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Back to Students
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isInactive = student.status?.toUpperCase() === 'INACTIVE'
  const action = isInactive ? 'activate' : 'deactivate'

  const handleToggleStatus = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${student.firstName} ${student.lastName ?? ''}?`,
    )

    if (!confirmed) return

    try {
      setIsUpdatingStatus(true)
      setErrorMessage('')

      const updatedStudent = isInactive
        ? await activateStudent(student.id)
        : await deactivateStudent(student.id)

      navigate(`/school/students/${student.id}`, {
        state: { student: updatedStudent },
        replace: true,
      })
    } catch (error) {
      console.error(`Failed to ${action} student:`, error)
      setErrorMessage(`Could not ${action} student. Please try again.`)
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/school/students"
          className="text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          ← Back to Students
        </Link>

        <div className="mt-6 mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Student Management
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {student.firstName} {student.lastName ?? ''}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Admission No: {student.admissionNumber}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Status: {student.status}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(`/school/students/${student.id}/edit`, {
                  state: { student },
                })
              }
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Edit Student
            </button>

            <button
              type="button"
              onClick={handleToggleStatus}
              disabled={isUpdatingStatus}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                isInactive
                  ? 'border-green-200 bg-white text-green-700 hover:bg-green-50'
                  : 'border-red-200 bg-white text-red-600 hover:bg-red-50'
              }`}
            >
              {isUpdatingStatus
                ? 'Updating...'
                : isInactive
                  ? 'Activate Student'
                  : 'Deactivate'}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <StudentDetails student={student} />
      </div>
    </div>
  )
}

export default StudentDetailsPage
