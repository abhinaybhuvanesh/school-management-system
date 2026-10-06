import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Student } from '../../types/student'

const studentSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required'),

  lastName: z
    .string()
    .optional(),

  dateOfBirth: z
    .string()
    .optional(),

  gender: z
    .string()
    .optional(),

  admissionDate: z
    .string()
    .optional(),

  className: z
    .string()
    .min(1, 'Class is required'),

  section: z
    .string()
    .min(1, 'Section is required'),

  branchId: z
    .string()
    .uuid('Enter a valid branch ID'),

  academicYearId: z
    .string()
    .uuid('Enter a valid academic year ID'),

  status: z
    .string()
    .default('ACTIVE'),

  guardians: z.array(
    z.object({
      name: z
        .string()
        .min(1, 'Parent/Guardian name is required'),

      relationship: z
        .string()
        .min(1, 'Relationship is required'),

      phone: z
  .string()
  .regex(
    /^[6-9]\d{9}$/,
    'Enter a valid 10-digit mobile number',
  ),

      email: z
  .string()
  .email('Enter a valid email')
  .optional()
  .or(z.literal('')),
    }),
  ),
})

export type StudentFormInput = z.input<typeof studentSchema>
export type StudentFormData = z.output<typeof studentSchema>

interface AddStudentFormProps {
  mode?: 'add' | 'edit'
  student?: Student
  onSave?: (data: StudentFormData) => void | Promise<void>
  onCancel?: () => void
}

function AddStudentForm({
  mode = 'add',
  student,
  onSave,
  onCancel,
}: AddStudentFormProps) {
  const isEditMode = mode === 'edit'

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormInput, undefined, StudentFormData>({
    resolver: zodResolver(studentSchema),

    defaultValues: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      gender: '',
      admissionDate: '',
      className: '',
      section: '',
      branchId: '',
      academicYearId: '',
      status: 'ACTIVE',

      guardians: [
        {
          name: '',
          relationship: '',
          phone: '',
          email: '',
        },
      ],
    },
  })

  /*
   * When editing an existing student,
   * load the student's current information into the form.
   */
  useEffect(() => {
    if (!student) {
      return
    }

    const firstGuardian = student.guardians?.[0]

    reset({
      firstName: student.firstName ?? '',
      lastName: student.lastName ?? '',
      dateOfBirth: student.dateOfBirth
        ? student.dateOfBirth.slice(0, 10)
        : '',
      gender: student.gender ?? '',
      admissionDate: student.admissionDate
        ? student.admissionDate.slice(0, 10)
        : '',
      className: student.className ?? '',
      section: student.section ?? '',
      branchId: student.branchId ?? '',
      academicYearId: student.academicYearId ?? '',
      status: student.status ?? 'ACTIVE',

      guardians: [
        {
          name: firstGuardian?.name ?? '',
          relationship: firstGuardian?.relationship ?? '',
          phone: firstGuardian?.phone ?? '',
          email: firstGuardian?.email ?? '',
        },
      ],
    })
  }, [student, reset])

  const onSubmit = async (data: StudentFormData) => {
    console.log(
      isEditMode
        ? 'Student update validated:'
        : 'Student creation validated:',
      data,
    )

    if (onSave) {
      await onSave(data)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditMode ? 'Edit Student' : 'Add Student'}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isEditMode
              ? 'Update the student information below.'
              : "Enter the student's information below."}
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-xl border border-slate-200 bg-white shadow-sm"
        >

          {/* Student Information */}
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Student Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Basic information about the student.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              {/* First Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  First Name <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('firstName')}
                  type="text"
                  placeholder="Enter first name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.firstName && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Last Name
                </label>

                <input
                  {...register('lastName')}
                  type="text"
                  placeholder="Enter last name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.lastName && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Date of Birth
                </label>

                <input
                  {...register('dateOfBirth')}
                  type="date"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.dateOfBirth && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              {/* Admission Date */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Admission Date
                </label>

                <input
                  {...register('admissionDate')}
                  type="date"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.admissionDate && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.admissionDate.message}
                  </p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Gender
                </label>

                <select
                  {...register('gender')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                {errors.gender && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              {/* Class */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Class <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('className')}
                  type="text"
                  placeholder="Enter class"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.className && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.className.message}
                  </p>
                )}
              </div>

              {/* Section */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Section <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('section')}
                  type="text"
                  placeholder="Enter section"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.section && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.section.message}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Academic Information */}
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Academic Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Branch and academic year information for this student.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              {/* Branch ID */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Branch ID <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('branchId')}
                  type="text"
                  placeholder="Enter branch UUID"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.branchId && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.branchId.message}
                  </p>
                )}
              </div>

              {/* Academic Year ID */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Academic Year ID <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('academicYearId')}
                  type="text"
                  placeholder="Enter academic year UUID"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.academicYearId && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.academicYearId.message}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Guardian Information */}
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Parent / Guardian Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Contact information for the student's parent or guardian.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              {/* Guardian Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Guardian Name <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('guardians.0.name')}
                  type="text"
                  placeholder="Enter guardian name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.guardians?.[0]?.name && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.guardians[0].name.message}
                  </p>
                )}
              </div>

              {/* Relationship */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Relationship <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('guardians.0.relationship')}
                  type="text"
                  placeholder="Example: Father, Mother, Guardian"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.guardians?.[0]?.relationship && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.guardians[0].relationship.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Phone <span className="text-red-500">*</span>
                </label>

                <input
                  {...register('guardians.0.phone')}
                  type="tel"
                  inputMode="tel"
                  placeholder="Enter guardian phone number"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.guardians?.[0]?.phone && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.guardians[0].phone.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email
                </label>

                <input
                  {...register('guardians.0.email')}
                  type="email"
                  placeholder="Enter guardian email"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                {errors.guardians?.[0]?.email && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.guardians[0].email.message}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Status */}
          <div className="p-6">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Status
            </label>

            <select
              {...register('status')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:max-w-xs"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Save Student'}
            </button>

          </div>

        </form>
      </div>
    </div>
  )
}

export default AddStudentForm