import { Link, useLocation, useNavigate } from 'react-router-dom'
import AddStudentForm from '../../components/students/AddStudentForm'
import type { Student } from '../../types/student'
import { updateStudent } from '../../features/students/studentService'

interface StudentEditLocationState {
  student?: Student
}

function StudentEditPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const state = location.state as StudentEditLocationState | null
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
              Student information unavailable
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Please open the student from the Student Details page.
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
          to={`/students/${student.id}`}
          state={{ student }}
          className="text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          ← Back to Student Details
        </Link>

        {/* Header */}
        <div className="mb-6 mt-6">
          <p className="text-sm font-medium text-slate-500">
            Student Management
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Edit Student
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update the student's information and guardian details.
          </p>
        </div>

        {/* Edit Form */}
        <AddStudentForm
          mode="edit"
          student={student}
          onSave={async (data) => {
  try {
    const updatedStudent = await updateStudent(student.id, data)

    navigate(`/school/students/${student.id}`, {
      state: { student: updatedStudent },
      replace: true,
    })
  } catch (error) {
    console.error('Failed to update student:', error)
    throw error
  }
}}
          onCancel={() =>
            navigate(`/school/students/${student.id}`, {
              state: { student },
            })
          }
        />
      </div>
    </div>
  )
}

export default StudentEditPage