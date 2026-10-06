import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  createFeePayment,
  getFeeById,
  getFeePayments,
  type Fee,
} from '../../features/fees/feeService'

export default function FeeDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const feeFromList = location.state?.fee as Fee | undefined

  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split('T')[0],
  )
  const [paymentError, setPaymentError] = useState('')

  const {
    data: fee,
    isLoading: isFeeLoading,
    isError: isFeeError,
  } = useQuery({
    queryKey: ['fee', id],
    queryFn: () => getFeeById(id as string),
    enabled: Boolean(id),
  })

  const {
    data: payments = [],
    isLoading: isPaymentsLoading,
    isError: isPaymentsError,
  } = useQuery({
    queryKey: ['fee-payments', id],
    queryFn: () => getFeePayments(id as string),
    enabled: Boolean(id),
  })

  const paymentMutation = useMutation({
    mutationFn: createFeePayment,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['fee-payments', id],
        }),
        queryClient.invalidateQueries({
          queryKey: ['fee', id],
        }),
        queryClient.invalidateQueries({
          queryKey: ['fees'],
        }),
      ])

      setPaymentAmount('')
      setPaymentDate(new Date().toISOString().split('T')[0])
      setPaymentError('')
      setShowPaymentForm(false)
    },

    onError: (error: unknown) => {
      if (error instanceof Error) {
        setPaymentError(error.message)
      } else {
        setPaymentError('Failed to record payment. Please try again.')
      }
    },
  })

  if (isFeeLoading) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-slate-500">
          Loading fee details...
        </p>
      </div>
    )
  }

  if (isFeeError || !fee) {
    return (
      <div className="p-6 sm:p-8">
        <button
          type="button"
          onClick={() => navigate('/school/fees')}
          className="mb-6 text-sm font-medium text-teal-700 hover:text-teal-800"
        >
          ← Back to Fees
        </button>

        <div className="border border-red-200 bg-white p-6">
          <p className="text-sm text-red-600">
            Failed to load fee details.
          </p>
        </div>
      </div>
    )
  }

  const displayFee = feeFromList ?? fee

  const studentName = displayFee.student
    ? `${displayFee.student.firstName} ${
        displayFee.student.lastName ?? ''
      }`.trim()
    : 'Student information unavailable'

  const totalPayments = payments.reduce(
    (total: number, payment) => total + Number(payment.amount),
    0,
  )

  const remainingAmount = Math.max(
    Number(displayFee.amount) - totalPayments,
    0,
  )

  const handleRecordPayment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setPaymentError('')

    const amount = Number(paymentAmount)

    if (!paymentAmount || Number.isNaN(amount) || amount <= 0) {
      setPaymentError('Enter a valid payment amount.')
      return
    }

    if (!paymentDate) {
      setPaymentError('Select a payment date.')
      return
    }

    if (amount > remainingAmount) {
      setPaymentError(
        `Payment cannot exceed the remaining amount of ₹${remainingAmount.toLocaleString(
          'en-IN',
        )}.`,
      )
      return
    }

    paymentMutation.mutate({
      feeId: displayFee.id,
      amount,
      paymentDate,
    })
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate('/school/fees')}
          className="mb-4 text-sm font-medium text-teal-700 hover:text-teal-800"
        >
          ← Back to Fees
        </button>

        <p className="text-sm font-medium text-teal-700">
          Fees Management
        </p>

        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Fee Details
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View fee information and payment history.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="mb-6 text-base font-semibold text-slate-900">
            Fee Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Student
              </p>

              <p className="mt-1 text-sm font-medium text-slate-900">
                {studentName}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Admission No.
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {displayFee.student?.admissionNumber ??
                  displayFee.studentId}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Class
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {displayFee.student
                  ? `${displayFee.student.className}-${displayFee.student.section}`
                  : 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Fee Category
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {displayFee.category?.name ??
                  displayFee.categoryId}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Academic Year
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {displayFee.academicYear?.name ??
                  displayFee.academicYearId}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Status
              </p>

              <p className="mt-1 text-sm font-medium text-slate-700">
                {fee.status}
              </p>
            </div>
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">
            Total Fee
          </p>

          <p className="mt-2 text-2xl font-semibold text-slate-900">
            ₹{Number(displayFee.amount).toLocaleString('en-IN')}
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
              Payments Recorded
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              ₹{totalPayments.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
              Remaining
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              ₹{remainingAmount.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPaymentError('')
              setShowPaymentForm((current) => !current)
            }}
            disabled={remainingAmount === 0}
            className="mt-6 w-full border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300"
          >
            {remainingAmount === 0
              ? 'Fee Fully Paid'
              : showPaymentForm
                ? 'Cancel Payment'
                : 'Record Payment'}
          </button>
        </div>
      </div>

      {showPaymentForm && remainingAmount > 0 && (
        <div className="mt-6 border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Record Payment
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Record a payment against this fee.
          </p>

          <form
            onSubmit={handleRecordPayment}
            className="mt-6 grid gap-5 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="paymentAmount"
                className="block text-sm font-medium text-slate-700"
              >
                Amount
              </label>

              <input
                id="paymentAmount"
                type="number"
                min="1"
                max={remainingAmount}
                step="0.01"
                value={paymentAmount}
                onChange={(event) =>
                  setPaymentAmount(event.target.value)
                }
                placeholder="Enter amount"
                className="mt-2 block w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Remaining: ₹
                {remainingAmount.toLocaleString('en-IN')}
              </p>
            </div>

            <div>
              <label
                htmlFor="paymentDate"
                className="block text-sm font-medium text-slate-700"
              >
                Payment Date
              </label>

              <input
                id="paymentDate"
                type="date"
                value={paymentDate}
                onChange={(event) =>
                  setPaymentDate(event.target.value)
                }
                className="mt-2 block w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </div>

            {paymentError && (
              <div className="sm:col-span-2 border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-700">
                  {paymentError}
                </p>
              </div>
            )}

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setShowPaymentForm(false)
                  setPaymentError('')
                }}
                className="border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={paymentMutation.isPending}
                className="border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentMutation.isPending
                  ? 'Recording...'
                  : 'Record Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-6 border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">
            Payment History
          </h2>
        </div>

        {isPaymentsLoading && (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            Loading payment history...
          </div>
        )}

        {isPaymentsError && (
          <div className="px-6 py-10 text-center text-sm text-red-600">
            Failed to load payment history.
          </div>
        )}

        {!isPaymentsLoading &&
          !isPaymentsError &&
          payments.length === 0 && (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No payments have been recorded for this fee.
            </div>
          )}

        {!isPaymentsLoading &&
          !isPaymentsError &&
          payments.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Payment Date
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Amount
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Recorded
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {new Date(
                          payment.paymentDate,
                        ).toLocaleDateString('en-IN')}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                        ₹
                        {Number(payment.amount).toLocaleString(
                          'en-IN',
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(
                          payment.createdAt,
                        ).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  )
}