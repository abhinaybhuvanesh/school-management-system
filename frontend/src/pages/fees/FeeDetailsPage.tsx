
import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getFeeById,
  getFeePayments,
} from '../../features/fees/feeService'
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from '../../features/fees/razorpayFeeService'

interface RazorpaySuccessResponse {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

interface RazorpayFailureResponse {
  error?: {
    description?: string
    reason?: string
  }
}

interface RazorpayCheckoutOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  handler: (response: RazorpaySuccessResponse) => void
  modal: {
    ondismiss: () => void
  }
  theme?: {
    color: string
  }
}

interface RazorpayCheckoutInstance {
  open: () => void
  on: (
    event: 'payment.failed',
    callback: (response: RazorpayFailureResponse) => void,
  ) => void
}

declare global {
  interface Window {
    Razorpay?: new (
      options: RazorpayCheckoutOptions,
    ) => RazorpayCheckoutInstance
  }
}

type PaymentNotice = {
  type: 'success' | 'error' | 'info'
  message: string
} | null

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.'
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}

function loadRazorpayCheckout(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(
      new Error('Online payment is unavailable in this environment.'),
    )
  }

  if (window.Razorpay) {
    return Promise.resolve()
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
  )

  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener(
        'load',
        () => {
          if (window.Razorpay) {
            resolve()
          } else {
            reject(new Error('Razorpay Checkout could not be initialized.'))
          }
        },
        { once: true },
      )

      existingScript.addEventListener(
        'error',
        () => reject(new Error('Unable to load Razorpay Checkout.')),
        { once: true },
      )

      if (window.Razorpay) resolve()
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true

    script.onload = () => {
      if (window.Razorpay) {
        resolve()
      } else {
        reject(new Error('Razorpay Checkout could not be initialized.'))
      }
    }

    script.onerror = () => {
      reject(new Error('Unable to load Razorpay Checkout.'))
    }

    document.body.appendChild(script)
  })
}

export default function FeeDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [isOpeningCheckout, setIsOpeningCheckout] = useState(false)
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false)
  const [paymentNotice, setPaymentNotice] =
    useState<PaymentNotice>(null)
  const [checkoutError, setCheckoutError] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')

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

  async function refreshFeeData() {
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
      queryClient.invalidateQueries({
        queryKey: ['my-fees'],
      }),
    ])
  }

  async function handleVerifyPayment(
    response: RazorpaySuccessResponse,
  ) {
    setIsVerifyingPayment(true)

    setPaymentNotice({
      type: 'info',
      message: 'Payment received. Verifying with the server...',
    })

    try {
      const result = await verifyRazorpayPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      })

      if (result.verified !== true) {
        setPaymentNotice({
          type: 'error',
          message:
            'Payment has not yet been confirmed by the server. If money was deducted, do not pay again. Contact your school.',
        })
        return
      }

      setPaymentNotice({
        type: 'success',
        message: 'Payment successfully verified.',
      })

      await refreshFeeData()
    } catch (error) {
      setPaymentNotice({
        type: 'error',
        message:
          `Payment verification failed: ${getErrorMessage(error)}. ` +
          'If money was deducted, do not retry until the payment status is confirmed.',
      })
    } finally {
      setIsVerifyingPayment(false)
      setIsOpeningCheckout(false)
    }
  }

  async function handlePayOnline() {
    if (
      isOpeningCheckout ||
      isVerifyingPayment ||
      !fee
    ) {
      return
    }

    const totalAmount = Number(fee.amount)

    const paidAmount = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    )

    const remainingAmount = Math.max(totalAmount - paidAmount, 0)

    if (remainingAmount <= 0) {
      setPaymentNotice({
        type: 'info',
        message: 'This fee has no outstanding balance.',
      })
      return
    }

    const selectedAmount = Number(
      paymentAmount.trim() ? paymentAmount : remainingAmount.toFixed(2),
    )

    const amountText = paymentAmount.trim()
      ? paymentAmount
      : remainingAmount.toFixed(2)

    if (
      !/^\d+(\.\d{1,2})?$/.test(amountText) ||
      !Number.isFinite(selectedAmount) ||
      selectedAmount <= 0 ||
      selectedAmount > remainingAmount
    ) {
      setPaymentNotice({
        type: 'error',
        message:
          'Enter a valid payment amount that does not exceed the remaining balance.',
      })
      return
    }

    setCheckoutError('')
    setPaymentNotice(null)
    setIsOpeningCheckout(true)

    try {
      await loadRazorpayCheckout()

      const order = await createRazorpayOrder(
        fee.id,
        selectedAmount,
      )

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout could not be initialized.')
      }

      if (
        !order.keyId ||
        !order.orderId ||
        !Number.isFinite(order.amount) ||
        order.amount <= 0
      ) {
        throw new Error('Invalid Razorpay order details received.')
      }

      const studentName = fee.student
        ? `${fee.student.firstName} ${fee.student.lastName ?? ''}`.trim()
        : 'Student'

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'School Management System School Management',
        description: `Fee payment - ${studentName}`,
        order_id: order.orderId,

        handler: (response) => {
          void handleVerifyPayment(response)
        },

        modal: {
          ondismiss: () => {
            setIsOpeningCheckout(false)
            setPaymentNotice({
              type: 'info',
              message: 'Razorpay Checkout was closed.',
            })
          },
        },

        theme: {
          color: '#1966C5',
        },
      })

      checkout.on('payment.failed', (response) => {
        setIsOpeningCheckout(false)

        setPaymentNotice({
          type: 'error',
          message:
            response.error?.description ||
            response.error?.reason ||
            'Payment failed. Check the payment status before trying again.',
        })
      })

      checkout.open()
    } catch (error) {
      setIsOpeningCheckout(false)
      setCheckoutError(getErrorMessage(error))
    }
  }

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
          className="mb-6 text-sm font-medium text-[#1565C0]"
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

  const totalAmount = Number(fee.amount)

  const totalPayments = payments.reduce(
    (total, payment) => total + Number(payment.amount),
    0,
  )

  const remainingAmount = Math.max(totalAmount - totalPayments, 0)

  const paymentProgress =
    totalAmount > 0
      ? Math.min((totalPayments / totalAmount) * 100, 100)
      : 0

  const feeStatus =
    remainingAmount === 0
      ? 'PAID'
      : totalPayments > 0
        ? 'PARTIALLY_PAID'
        : fee.status

  const studentName = fee.student
    ? `${fee.student.firstName} ${fee.student.lastName ?? ''}`.trim()
    : 'Student information unavailable'

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate('/school/fees')}
          className="mb-4 text-sm font-medium text-[#1565C0] hover:text-[#154A9B]"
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
          View fee information and online payment history.
        </p>
      </div>

      {paymentNotice && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-6 border px-4 py-3 text-sm ${
            paymentNotice.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : paymentNotice.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-blue-200 bg-blue-50 text-blue-800'
          }`}
        >
          {paymentNotice.message}
        </div>
      )}

      {isVerifyingPayment && (
        <p className="mb-6 text-sm text-slate-600">
          Please wait while the server verifies your payment. Do not
          attempt another payment.
        </p>
      )}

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
                {fee.student?.admissionNumber ?? fee.studentId}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Class
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {fee.student
                  ? `${fee.student.className}-${fee.student.section}`
                  : 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Fee Category
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {fee.category?.name ?? fee.categoryId}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Academic Year
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {fee.academicYear?.name ?? fee.academicYearId}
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
            {formatCurrency(totalAmount)}
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
              Payments Received
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {formatCurrency(totalPayments)}
            </p>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
              Remaining Balance
            </p>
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

          {remainingAmount > 0 && (
            <div className="mt-5">
              <label
                htmlFor="admin-payment-amount"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Payment Amount (₹)
              </label>

              <input
                id="admin-payment-amount"
                type="number"
                min="0.01"
                max={remainingAmount}
                step="0.01"
                value={
                  paymentAmount || remainingAmount.toFixed(2)
                }
                onChange={(event) =>
                  setPaymentAmount(event.target.value)
                }
                disabled={isOpeningCheckout || isVerifyingPayment}
                className="w-full border border-slate-300 px-3 py-3 text-sm text-slate-900 outline-none focus:border-teal-700 disabled:bg-slate-100"
              />

              <p className="mt-2 text-xs text-slate-500">
                Maximum payable amount: {formatCurrency(remainingAmount)}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handlePayOnline()}
            disabled={
              remainingAmount <= 0 ||
              isOpeningCheckout ||
              isVerifyingPayment
            }
            className="mt-6 w-full border border-teal-700 bg-teal-700 px-4 py-3 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {remainingAmount <= 0
              ? 'Fee Fully Paid'
              : isVerifyingPayment
                ? 'Verifying Payment...'
                : isOpeningCheckout
                  ? 'Opening Razorpay...'
                  : 'Pay Online (Razorpay)'}
          </button>

          {checkoutError && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {checkoutError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">
            Payment History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Payments are added automatically after server verification.
          </p>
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
              No payments have been received for this fee.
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
                        {payment.method === 'RAZORPAY'
                          ? 'Razorpay'
                          : payment.method ?? 'Not recorded'}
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
