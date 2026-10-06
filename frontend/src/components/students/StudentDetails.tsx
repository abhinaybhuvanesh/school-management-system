import type { Student } from '../../types/student'

interface StudentDetailsProps {
  student: Student
}

function StudentDetails({ student }: StudentDetailsProps) {
  const fullName = `${student.firstName} ${student.lastName ?? ''}`.trim()

  const formatDate = (value?: string) => {
    if (!value) {
      return 'Not provided'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return value
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const isActive = student.status === 'ACTIVE'

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-sm font-medium text-slate-500">
              Student Profile
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {fullName}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Admission No: {student.admissionNumber}
            </p>
          </div>

          <span
            className={`inline-flex w-fit rounded-full px-3 py-1.5 text-sm font-semibold ${
              isActive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>

        </div>
      </div>

      {/* Student Information */}
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Personal Information
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Basic personal information of the student.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              First Name
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.firstName}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Last Name
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.lastName || 'Not provided'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Gender
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.gender || 'Not provided'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Date of Birth
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {formatDate(student.dateOfBirth)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Admission Date
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {formatDate(student.admissionDate)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Admission Number
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.admissionNumber}
            </p>
          </div>

        </div>
      </div>

      {/* Academic Information */}
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Academic Information
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Current academic assignment of the student.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Class
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.className || 'Not assigned'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Section
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {student.section || 'Not assigned'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Status
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {isActive ? 'Active' : 'Inactive'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Branch ID
            </p>
            <p className="mt-1 break-all text-sm font-medium text-slate-900">
              {student.branchId}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Academic Year ID
            </p>
            <p className="mt-1 break-all text-sm font-medium text-slate-900">
              {student.academicYearId}
            </p>
          </div>

        </div>
      </div>

      {/* Guardian Information */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Parent / Guardian Information
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Contact information provided for the student.
            </p>
          </div>

          {student.guardians && student.guardians.length > 0 && (
            <span className="text-sm font-medium text-slate-500">
              {student.guardians.length}{' '}
              {student.guardians.length === 1 ? 'Guardian' : 'Guardians'}
            </span>
          )}
        </div>

        {student.guardians && student.guardians.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {student.guardians.map((guardian, index) => (
              <div
                key={`${guardian.name}-${index}`}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {guardian.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {guardian.relationship}
                    </p>
                  </div>

                  <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-slate-500">
                    Guardian {index + 1}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      Phone
                    </p>

                    <p className="text-sm font-medium text-slate-900">
                      {guardian.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Email
                    </p>

                    <p className="break-all text-sm font-medium text-slate-900">
                      {guardian.email || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <p className="text-sm font-medium text-slate-700">
              No guardian information provided
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Guardian details will appear here when available.
            </p>
          </div>
        )}
      </div>

    </div>
  )
}

export default StudentDetails