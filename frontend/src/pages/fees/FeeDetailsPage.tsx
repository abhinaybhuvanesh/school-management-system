
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  createFeePayment,
  getFeeById,
  getFeePayments,
  type Fee,
} from '../../features/fees/feeService'

type PaymentMethod =
  | 'UPI'
  | 'BANK_TRANSFER'
  | 'CASH'
  | 'CARD'
  | 'CHEQUE'

const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' },
  { value: 'CHEQUE', label: 'Cheque' },
]

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

export default function FeeDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const feeFromList = location.state?.fee as Fee | undefined
  const [showPaymentForm, setShowPaymentForm] = useState(true)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split('T')[0],
  )
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('UPI')
  const [referenceNumber, setReferenceNumber] = useState('')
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
        queryClient.invalidateQueries({ queryKey: ['fee-payments', id] }),
        queryClient.invalidateQueries({ queryKey: ['fee', id] }),
        queryClient.invalidateQueries({ queryKey: ['fees'] }),
      ])

      setPaymentAmount('')
      setPaymentDate(new Date().toISOString().split('T')[0])
      setPaymentMethod('UPI')
      setReferenceNumber('')
      setPaymentError('')
      setShowPaymentForm(false)
    },

    onError: (error: unknown) => {
      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Failed to record payment. Please try again.',
      )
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
          className="mb-6 text-sm font-medium text-[#1565C0] hover:text-[#1565C0]"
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
    (total, payment) => total + Number(payment.amount),
    0,
  )

  const feeAmount = Number(displayFee.amount)
  const remainingAmount = Math.max(feeAmount - totalPayments, 0)
  const paymentProgress =
    feeAmount > 0
      ? Math.min((totalPayments / feeAmount) * 100, 100)
      : 0

  const feeStatus =
    remainingAmount === 0
      ? 'PAID'
      : totalPayments > 0
        ? 'PARTIALLY_PAID'
        : displayFee.status

  const handleRecordPayment = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setPaymentError('')

    const amount = Number(paymentAmount)

    if (!paymentAmount || !Number.isFinite(amount) || amount <= 0) {
      setPaymentError('Enter a valid payment amount.')
      return
    }

    if (!paymentDate) {
      setPaymentError('Select a payment date.')
      return
    }

    if (amount > remainingAmount) {
      setPaymentError(
        `Payment cannot exceed the remaining amount of ${formatCurrency(
          remainingAmount,
        )}.`,
      )
      return
    }

    paymentMutation.mutate({
      feeId: displayFee.id,
      amount,
      paymentDate,
      method: paymentMethod,
      referenceNumber: referenceNumber.trim() || undefined,
    })
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate('/school/fees')}
          className="mb-4 text-sm font-medium text-[#1565C0] hover:text-[#1565C0]"
        >
          ← Back to Fees
        </button>

        <p className="text-sm font-medium text-[#1565C0]">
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
                {displayFee.category?.name ?? displayFee.categoryId}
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
                {feeStatus.replaceAll('_', ' ')}
              </p>
            </div>
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Total Fee</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {formatCurrency(feeAmount)}
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">Payments Recorded</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatCurrency(totalPayments)}
            </p>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">Remaining</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatCurrency(remainingAmount)}
            </p>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs text-slate-500">
              <span>Payment progress</span>
              <span>{paymentProgress.toFixed(0)}%</span>
            </div>
            <div
              className="h-2 w-full bg-slate-100"
              role="progressbar"
              aria-label="Fee payment progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(paymentProgress)}
            >
              <div
                className="h-2 bg-[#1966C5] transition-[width]"
                style={{ width: `${paymentProgress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPaymentError('')
              setShowPaymentForm((current) => !current)
            }}
            disabled={remainingAmount === 0}
            className="mt-6 w-full border border-[#1565C0] bg-[#1966C5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#154A9B] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300"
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
            Record a full or partial payment against this fee.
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
                min="0.01"
                max={remainingAmount}
                step="0.01"
                required
                value={paymentAmount}
                onChange={(event) =>
                  setPaymentAmount(event.target.value)
                }
                placeholder="Enter amount"
                className="mt-2 block w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#1565C0] focus:ring-1 focus:ring-[#1565C0]"
              />
              <p className="mt-1 text-xs text-slate-500">
                Remaining: {formatCurrency(remainingAmount)}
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
                required
                value={paymentDate}
                onChange={(event) =>
                  setPaymentDate(event.target.value)
                }
                className="mt-2 block w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#1565C0] focus:ring-1 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label
                htmlFor="paymentMethod"
                className="block text-sm font-medium text-slate-700"
              >
                Payment Method
              </label>
              <select
                id="paymentMethod"
                required
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value as PaymentMethod)
                }
                className="mt-2 block w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#1565C0] focus:ring-1 focus:ring-[#1565C0]"
              >
                {paymentMethods.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="referenceNumber"
                className="block text-sm font-medium text-slate-700"
              >
                Transaction / Reference Number
              </label>
              <input
                id="referenceNumber"
                type="text"
                maxLength={120}
                value={referenceNumber}
                onChange={(event) =>
                  setReferenceNumber(event.target.value)
                }
                placeholder="Transaction ID (optional)"
                className="mt-2 block w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#1565C0] focus:ring-1 focus:ring-[#1565C0]"
              />
            </div>

            {paymentError && (
              <div
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 sm:col-span-2"
              >
                <p className="text-sm text-red-700">{paymentError}</p>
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
                className="border border-[#1565C0] bg-[#1966C5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#154A9B] disabled:cursor-not-allowed disabled:opacity-60"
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
                      Method
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Reference Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Recorded
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {new Date(payment.paymentDate).toLocaleDateString(
                          'en-IN',
                        )}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-900">
                        {formatCurrency(Number(payment.amount))}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {paymentMethods.find(
                          (method) => method.value === payment.method,
                        )?.label ?? payment.method ?? 'Not recorded'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {payment.referenceNumber || 'Not provided'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                        {new Date(payment.createdAt).toLocaleDateString(
                          'en-IN',
                        )}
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
