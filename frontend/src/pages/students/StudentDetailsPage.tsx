import { Link, useLocation, useNavigate } from 'react-router-dom'
import StudentDetails from '../../components/students/StudentDetails'
import type { Student } from '../../types/student'

interface StudentDetailsLocationState {
  student?: Student
}

function StudentDetailsPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const state = location.state as StudentDetailsLocationState | null
  const student = state?.student

  if (!student) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/students"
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
              onClick={() => navigate('/students')}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Back to Students
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Back */}
        <Link
          to="/students"
          className="text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          ← Back to Students
        </Link>

        {/* Header */}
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
          </div>

          <div className="flex flex-wrap gap-3">

            {/* Edit Student */}
            <button
              type="button"
              onClick={() =>
                navigate(`/students/${student.id}/edit`, {
                  state: { student },
                })
              }
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Edit Student
            </button>

            {/* Deactivate Student */}
            <button
              type="button"
              onClick={() => {
                const confirmed = window.confirm(
                  `Are you sure you want to deactivate ${student.firstName} ${student.lastName ?? ''}?`
                )

                if (!confirmed) {
                  return
                }

                console.log(
                  'Student selected for deactivation:',
                  student.id
                )
              }}
              className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              Deactivate
            </button>

          </div>
        </div>

        {/* Student Details */}
        <StudentDetails student={student} />

      </div>
    </div>
  )
}

export default StudentDetailsPage