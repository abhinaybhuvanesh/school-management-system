
import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createRazorpayOrder,
  getMyOutstandingFees,
  verifyRazorpayPayment,
  type MyOutstandingFee,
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

type Notice = {
  type: 'success' | 'error' | 'info'
  message: string
} | null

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

function formatINR(value: string | number): string {
  const amount = Number(value)

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

function getStatusClasses(status: string): string {
  switch (status.toUpperCase()) {
    case 'PAID':
      return 'bg-green-50 text-green-700'

    case 'PARTIALLY_PAID':
      return 'bg-amber-50 text-amber-700'

    case 'OVERDUE':
      return 'bg-red-50 text-red-700'

    case 'PENDING':
    case 'UNPAID':
      return 'bg-slate-100 text-slate-700'

    default:
      return 'bg-slate-100 text-slate-700'
  }
}

function loadRazorpayCheckout(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(
      new Error('Online payment is not available in this environment.'),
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

      if (window.Razorpay) {
        resolve()
      }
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
      reject(
        new Error(
          'Unable to load Razorpay Checkout. Check your internet connection.',
        ),
      )
    }

    document.body.appendChild(script)
  })
}

export default function MyFeesPage() {
  const queryClient = useQueryClient()

  const [notice, setNotice] = useState<Notice>(null)
  const [payingFeeId, setPayingFeeId] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [paymentAmounts, setPaymentAmounts] = useState<
    Record<string, string>
  >({})

  const feesQuery = useQuery({
    queryKey: ['my-fees'],
    queryFn: getMyOutstandingFees,
    retry: 1,
  })

  const fees: MyOutstandingFee[] = feesQuery.data ?? []

  const totalAmount = fees.reduce(
    (sum, fee) => sum + Number(fee.totalAmount || 0),
    0,
  )

  const totalPaid = fees.reduce(
    (sum, fee) => sum + Number(fee.paidAmount || 0),
    0,
  )

  const totalDue = fees.reduce(
    (sum, fee) => sum + Number(fee.balance || 0),
    0,
  )

  async function refreshFees() {
    await queryClient.invalidateQueries({
      queryKey: ['my-fees'],
    })
  }

  async function handleVerifyPayment(
    response: RazorpaySuccessResponse,
  ): Promise<void> {
    setIsVerifying(true)

    setNotice({
      type: 'info',
      message: 'Payment received. Verifying the payment with the server...',
    })

    try {
      const result = await verifyRazorpayPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      })

      if (result.verified !== true) {
        setNotice({
          type: 'error',
          message:
            'The server has not confirmed this payment. If money was deducted, do not pay again yet. Contact your school with your Razorpay payment details.',
        })

        return
      }

      setNotice({
        type: 'success',
        message: 'Payment verified successfully.',
      })

      await refreshFees()
    } catch (error) {
      setNotice({
        type: 'error',
        message:
          `Payment verification could not be completed: ${getErrorMessage(error)} ` +
          'If money was deducted, do not pay again until your school confirms the payment.',
      })
    } finally {
      setIsVerifying(false)
      setPayingFeeId(null)
    }
  }

  async function handlePayNow(
    fee: MyOutstandingFee,
    requestedAmount: string,
  ): Promise<void> {
    if (payingFeeId || isVerifying) {
      return
    }

    if (Number(fee.balance) <= 0) {
      setNotice({
        type: 'info',
        message: 'There is no outstanding balance for this fee.',
      })

      return
    }

    const selectedAmount = Number(requestedAmount)

    if (
      !requestedAmount.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(requestedAmount) ||
      !Number.isFinite(selectedAmount) ||
      selectedAmount <= 0 ||
      selectedAmount > Number(fee.balance)
    ) {
      setNotice({
        type: 'error',
        message:
          'Enter a valid payment amount that does not exceed the outstanding balance.',
      })

      return
    }

    setNotice(null)
    setPayingFeeId(fee.feeId)

    try {
      await loadRazorpayCheckout()

      const order = await createRazorpayOrder(
        fee.feeId,
        selectedAmount,
      )

      if (!window.Razorpay) {
        throw new Error(
          'Razorpay Checkout is unavailable. Please try again.',
        )
      }

      if (!order.keyId || !order.orderId || order.amount <= 0) {
        throw new Error(
          'The server returned invalid payment order details.',
        )
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'School Management System School Management',
        description: `${fee.category.name} - ${fee.academicYear.name}`,
        order_id: order.orderId,

        handler: (response) => {
          void handleVerifyPayment(response)
        },

        modal: {
          ondismiss: () => {
            setPayingFeeId(null)
            setNotice({
              type: 'info',
              message:
                'Checkout was closed. Your fee has not been marked as paid by this page.',
            })
          },
        },

        theme: {
          color: '#0f766e',
        },
      })

      checkout.on('payment.failed', (response) => {
        setPayingFeeId(null)

        setNotice({
          type: 'error',
          message:
            response.error?.description ||
            response.error?.reason ||
            'Payment failed. Please check the payment status before trying again.',
        })
      })

      checkout.open()
    } catch (error) {
      setPayingFeeId(null)

      setNotice({
        type: 'error',
        message: getErrorMessage(error),
      })
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-teal-700">
            Student portal
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            My Fees
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Review your school fees, check your outstanding balance, and
            make an online payment.
          </p>
        </div>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 border px-4 py-3 text-sm ${
              notice.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-800'
                : notice.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-blue-200 bg-blue-50 text-blue-800'
            }`}
          >
            {notice.message}
          </div>
        )}

        {isVerifying && (
          <p className="mb-6 text-sm text-slate-600">
            Please wait while the server verifies your payment. Do not
            refresh the page or attempt another payment.
          </p>
        )}

        {feesQuery.isLoading ? (
          <div className="border border-slate-200 bg-white p-8 text-sm text-slate-600">
            Loading your fees...
          </div>
        ) : feesQuery.isError ? (
          <div className="border border-red-200 bg-white p-6">
            <h2 className="font-semibold text-red-800">
              Unable to load your fees
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              {getErrorMessage(feesQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void feesQuery.refetch()}
              className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <section
              aria-label="Fee summary"
              className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">
                  Total fees
                </p>

                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {formatINR(totalAmount)}
                </p>
              </div>

              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">
                  Amount paid
                </p>

                <p className="mt-2 text-2xl font-semibold text-green-700">
                  {formatINR(totalPaid)}
                </p>
              </div>

              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">
                  Outstanding balance
                </p>

                <p className="mt-2 text-2xl font-semibold text-amber-700">
                  {formatINR(totalDue)}
                </p>
              </div>
            </section>

            <section className="border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Fee details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your fees and current payment status.
                </p>
              </div>

              {fees.length === 0 ? (
                <div className="p-8 text-center">
                  <h3 className="font-medium text-slate-900">
                    No outstanding fees
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    No outstanding fees were returned for your account.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-5 py-3 font-medium">
                          Fee / Student
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Admission No.
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Academic year
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Total
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Paid
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Balance
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Status
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {fees.map((fee) => {
                        const isPaying = payingFeeId === fee.feeId
                        const balance = Number(fee.balance || 0)

                        return (
                          <tr key={fee.feeId}>
                            <td className="px-5 py-4">
                              <p className="font-medium text-slate-900">
                                {fee.category?.name ?? 'Fee'}
                              </p>

                              <p className="mt-1 text-slate-500">
                                {fee.student?.firstName ?? ''}{' '}
                                {fee.student?.lastName ?? ''}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {fee.student?.admissionNumber ?? '—'}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {fee.academicYear?.name ?? '—'}
                            </td>

                            <td className="px-5 py-4 text-slate-700">
                              {formatINR(fee.totalAmount)}
                            </td>

                            <td className="px-5 py-4 text-green-700">
                              {formatINR(fee.paidAmount)}
                            </td>

                            <td className="px-5 py-4 font-medium text-slate-900">
                              {formatINR(fee.balance)}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-block px-2 py-1 text-xs font-medium ${getStatusClasses(fee.status)}`}
                              >
                                {fee.status.replaceAll('_', ' ')}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              {balance > 0 ? (
                                <div className="flex min-w-[150px] flex-col gap-2">
                                  <label
                                    htmlFor={`payment-amount-${fee.feeId}`}
                                    className="text-xs font-medium text-slate-600"
                                  >
                                    Payment amount (₹)
                                  </label>

                                  <input
                                    id={`payment-amount-${fee.feeId}`}
                                    type="number"
                                    min="0.01"
                                    max={balance}
                                    step="0.01"
                                    value={
                                      paymentAmounts[fee.feeId] ??
                                      fee.balance
                                    }
                                    onChange={(event) =>
                                      setPaymentAmounts((previous) => ({
                                        ...previous,
                                        [fee.feeId]: event.target.value,
                                      }))
                                    }
                                    disabled={
                                      Boolean(payingFeeId) || isVerifying
                                    }
                                    className="w-full border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-700"
                                  />

                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handlePayNow(
                                        fee,
                                        paymentAmounts[fee.feeId] ??
                                          fee.balance,
                                      )
                                    }
                                    disabled={
                                      Boolean(payingFeeId) || isVerifying
                                    }
                                    className="border border-teal-700 bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {isPaying
                                      ? 'Processing...'
                                      : 'Pay now'}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-sm text-green-700">
                                  Settled
                                </span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Online payments are confirmed by the server. If your
              payment is pending verification or money has been deducted
              without confirmation, contact your school before attempting
              another payment.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
