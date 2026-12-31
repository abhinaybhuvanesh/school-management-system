import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  createFee,
  getBranches,
  getFeeCategories,
  getStudents,
  type CreateFeeInput,
} from '../../features/fees/feeService'

export default function CreateFeePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [studentId, setStudentId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [branchId, setBranchId] = useState('')
  const [academicYearId, setAcademicYearId] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const studentsQuery = useQuery({
    queryKey: ['fee-create-students'],
    queryFn: getStudents,
  })

  const categoriesQuery = useQuery({
    queryKey: ['fee-categories'],
    queryFn: getFeeCategories,
  })

  const branchesQuery = useQuery({
    queryKey: ['fee-create-branches'],
    queryFn: getBranches,
  })

  const createFeeMutation = useMutation({
    mutationFn: (fee: CreateFeeInput) => createFee(fee),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['fees'],
      })

      navigate('/school/fees')
    },

    onError: (mutationError: unknown) => {
      const message =
        mutationError &&
        typeof mutationError === 'object' &&
        'response' in mutationError &&
        mutationError.response &&
        typeof mutationError.response === 'object' &&
        'data' in mutationError.response &&
        mutationError.response.data &&
        typeof mutationError.response.data === 'object' &&
        'message' in mutationError.response.data
          ? String(mutationError.response.data.message)
          : 'Failed to create fee. Please check the details and try again.'

      setError(message)
    },
  })

  const handleStudentChange = (value: string) => {
    setStudentId(value)
    setError('')

    const selectedStudent = studentsQuery.data?.find(
      (student) => student.id === value,
    )

    if (selectedStudent) {
      // Branch is automatically taken from the selected student.
      setBranchId(selectedStudent.branchId)

      // Academic year is automatically taken from the selected student.
      setAcademicYearId(selectedStudent.academicYearId)
    } else {
      setBranchId('')
      setAcademicYearId('')
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const numericAmount = Number(amount)

    if (!studentId) {
      setError('Please select a student.')
      return
    }

    if (!categoryId) {
      setError('Please select a fee category.')
      return
    }

    if (!branchId) {
      setError(
        'The selected student does not have a branch assigned.',
      )
      return
    }

    if (!academicYearId) {
      setError(
        'The selected student does not have an academic year assigned.',
      )
      return
    }

    if (!numericAmount || numericAmount <= 0) {
      setError('Amount must be greater than 0.')
      return
    }

    createFeeMutation.mutate({
      studentId,
      categoryId,
      academicYearId,
      branchId,
      amount: numericAmount,
      status: 'PENDING',
    })
  }

  const isLoading =
    studentsQuery.isLoading ||
    categoriesQuery.isLoading ||
    branchesQuery.isLoading

  const isLookupError =
    studentsQuery.isError ||
    categoriesQuery.isError ||
    branchesQuery.isError

  const selectedBranch = branchesQuery.data?.find(
    (branch) => branch.id === branchId,
  )

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => navigate('/school/fees')}
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            ← Back to Fees
          </button>
        </div>

        <p className="text-sm font-medium text-blue-700">
          Fees Management
        </p>

        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Create Fee
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Create a fee record for a student.
        </p>
      </div>

      <div className="max-w-3xl border border-slate-200 bg-white">
        <form onSubmit={handleSubmit}>
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-base font-semibold text-slate-900">
              Fee Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select the student and fee details.
            </p>
          </div>

          {isLoading && (
            <div className="px-6 py-6 text-sm text-slate-500">
              Loading students, fee categories, and branches...
            </div>
          )}

          {isLookupError && (
            <div className="mx-6 mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Failed to load the required fee information. Please try
              again.
            </div>
          )}

          {!isLoading && !isLookupError && (
            <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
              {/* Student */}
              <div>
                <label
                  htmlFor="student"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Student
                </label>

                <select
                  id="student"
                  value={studentId}
                  onChange={(event) =>
                    handleStudentChange(event.target.value)
                  }
                  className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="">Select student</option>

                  {studentsQuery.data?.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.firstName} {student.lastName ?? ''} (
                      {student.admissionNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Fee Category */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Fee Category
                </label>

                <select
                  id="category"
                  value={categoryId}
                  onChange={(event) =>
                    setCategoryId(event.target.value)
                  }
                  className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="">Select fee category</option>

                  {categoriesQuery.data?.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch */}
              <div>
                <label
                  htmlFor="branch"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Branch
                </label>

                <input
                  id="branch"
                  type="text"
                  value={
                    selectedBranch
                      ? `${selectedBranch.name} (${selectedBranch.code})`
                      : ''
                  }
                  readOnly
                  placeholder="Select a student first"
                  className="w-full border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                <p className="mt-1 text-xs text-slate-500">
                  Branch is automatically taken from the selected
                  student.
                </p>
              </div>

              {/* Academic Year */}
              <div>
                <label
                  htmlFor="academicYear"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Academic Year
                </label>

                <input
                  id="academicYear"
                  type="text"
                  value={
                    academicYearId
                      ? 'Linked to selected student'
                      : ''
                  }
                  readOnly
                  placeholder="Select a student first"
                  className="w-full border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                <p className="mt-1 text-xs text-slate-500">
                  Academic year is automatically taken from the
                  selected student's academic-year assignment.
                </p>
              </div>

              {/* Amount */}
              <div>
                <label
                  htmlFor="amount"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Amount
                </label>

                <input
                  id="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(event) =>
                    setAmount(event.target.value)
                  }
                  placeholder="Enter amount"
                  className="w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-600"
                />
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Status
                </label>

                <input
                  id="status"
                  type="text"
                  value="Pending"
                  readOnly
                  className="w-full border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none"
                />

                <p className="mt-1 text-xs text-slate-500">
                  New fee records start as pending. Payment updates
                  the status automatically.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mx-6 mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
            <button
              type="button"
              onClick={() => navigate('/school/fees')}
              className="border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                createFeeMutation.isPending ||
                isLoading ||
                isLookupError
              }
              className="bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createFeeMutation.isPending
                ? 'Creating...'
                : 'Create Fee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}