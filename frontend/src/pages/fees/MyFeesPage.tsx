
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../../lib/axios'
import { useAuth } from '../../features/auth/useAuth'

interface MyFee {
  id: string
  amount: number | string
  paidAmount: number | string
  dueAmount: number | string
  status: string
  student?: {
    firstName?: string
    lastName?: string
    admissionNumber?: string
  }
  category?: {
    name?: string
  }
  academicYear?: {
    name?: string
  }
}

interface MyFeesResponse {
  success: boolean
  data: MyFee[]
}

function money(value: number | string | undefined) {
  const amount = Number(value ?? 0)

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

export default function MyFeesPage() {
  const { user, signOut } = useAuth()

  const feesQuery = useQuery({
    queryKey: ['my-fees'],
    queryFn: async () => {
      const response = await api.get<MyFeesResponse>('/fees/my')
      return response.data.data
    },
    enabled: user?.role === 'STUDENT' || user?.role === 'PARENT',
  })

  const fees = feesQuery.data ?? []

  const totalAmount = fees.reduce(
    (sum, fee) => sum + Number(fee.amount || 0),
    0,
  )

  const totalPaid = fees.reduce(
    (sum, fee) => sum + Number(fee.paidAmount || 0),
    0,
  )

  const totalDue = fees.reduce(
    (sum, fee) => sum + Number(fee.dueAmount || 0),
    0,
  )

  return (
    <main className="min-h-screen bg-slate-50 p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Student and Parent Portal
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-950">
              My Fees
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              View your fee details, payments and outstanding balance.
            </p>
          </div>

          <button
            type="button"
            onClick={signOut}
            className="min-h-10 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Sign out
          </button>
        </header>

        {feesQuery.isLoading ? (
          <section className="border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading your fees...
          </section>
        ) : feesQuery.isError ? (
          <section className="border border-red-200 bg-white p-6">
            <h2 className="font-semibold text-red-800">
              Unable to load fees
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {isAxiosError(feesQuery.error)
                ? feesQuery.error.response?.data?.message ??
                  'The fees service is unavailable. Please try again.'
                : 'Something went wrong. Please try again.'}
            </p>
            <button
              type="button"
              onClick={() => void feesQuery.refetch()}
              className="mt-4 border border-blue-800 bg-blue-800 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
            >
              Retry
            </button>
          </section>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Total fees</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">
                  {money(totalAmount)}
                </p>
              </div>

              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Total paid</p>
                <p className="mt-2 text-2xl font-semibold text-green-700">
                  {money(totalPaid)}
                </p>
              </div>

              <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Outstanding balance</p>
                <p className="mt-2 text-2xl font-semibold text-blue-800">
                  {money(totalDue)}
                </p>
              </div>
            </section>

            <section className="border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-5">
                <h2 className="font-semibold text-slate-950">
                  Fee breakdown
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your assigned fees and current payment status.
                </p>
              </div>

              {fees.length === 0 ? (
                <p className="p-6 text-sm text-slate-600">
                  No fees are currently assigned to your account.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-5 py-3 font-medium">Fee</th>
                        <th className="px-5 py-3 font-medium">Academic year</th>
                        <th className="px-5 py-3 font-medium">Total</th>
                        <th className="px-5 py-3 font-medium">Paid</th>
                        <th className="px-5 py-3 font-medium">Due</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {fees.map((fee) => (
                        <tr key={fee.id}>
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {fee.category?.name ?? 'Fee'}
                            {fee.student?.firstName && (
                              <p className="mt-1 text-xs font-normal text-slate-500">
                                {fee.student.firstName}{' '}
                                {fee.student.lastName ?? ''}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {fee.academicYear?.name ?? 'Not specified'}
                          </td>
                          <td className="px-5 py-4 text-slate-700">
                            {money(fee.amount)}
                          </td>
                          <td className="px-5 py-4 text-green-700">
                            {money(fee.paidAmount)}
                          </td>
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {money(fee.dueAmount)}
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-block border border-slate-200 px-2 py-1 text-xs text-slate-700">
                              {fee.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="text-xs text-slate-500">
              Online payment will be available after the backend payment
              endpoints and Razorpay test credentials are configured.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
