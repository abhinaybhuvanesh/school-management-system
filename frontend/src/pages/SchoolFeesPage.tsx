import { useMemo, useState } from 'react'
import {
  useQueries,
  useQuery,
} from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  getFeePayments,
  getFees,
} from '../features/fees/feeService'

export default function SchoolFeesPage() {
  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const {
    data: fees = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['fees'],
    queryFn: getFees,
  })

  /*
   * Only pending fees need payment history to calculate
   * their actual outstanding amount.
   */
  const pendingFees = useMemo(
    () =>
      fees.filter(
        (fee) => fee.status.toUpperCase() === 'PENDING',
      ),
    [fees],
  )

  const paymentQueries = useQueries({
    queries: pendingFees.map((fee) => ({
      queryKey: ['fee-payments', fee.id],
      queryFn: () => getFeePayments(fee.id),
      enabled: Boolean(fee.id),
    })),
  })

  const paymentsLoading = paymentQueries.some(
    (query) => query.isLoading,
  )

  const paymentsError = paymentQueries.some(
    (query) => query.isError,
  )

  const summary = useMemo(() => {
    const totalAmount = fees.reduce(
      (total, fee) => total + Number(fee.amount),
      0,
    )

    const paidAmount = fees
      .filter(
        (fee) => fee.status.toUpperCase() === 'PAID',
      )
      .reduce(
        (total, fee) => total + Number(fee.amount),
        0,
      )

    let pendingAmount = 0

    pendingFees.forEach((fee, index) => {
      const payments = paymentQueries[index]?.data ?? []

      const paidForFee = payments.reduce(
        (total, payment) =>
          total + Number(payment.amount),
        0,
      )

      const remaining = Math.max(
        Number(fee.amount) - paidForFee,
        0,
      )

      pendingAmount += remaining
    })

    return {
      totalAmount,
      paidAmount,
      pendingAmount,
      records: fees.length,
    }
  }, [fees, pendingFees, paymentQueries])

  const filteredFees = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return fees.filter((fee) => {
      const studentName =
        `${fee.student.firstName} ${fee.student.lastName ?? ''}`.toLowerCase()

      const matchesSearch =
        !search ||
        studentName.includes(search) ||
        fee.student.admissionNumber
          .toLowerCase()
          .includes(search)

      const matchesStatus =
        statusFilter === 'ALL' ||
        fee.status.toUpperCase() === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [fees, searchTerm, statusFilter])

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8">
        <p className="text-sm font-medium text-teal-700">
          School Management
        </p>

        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Fees Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage student fees, payments, pending amounts, and
          collection records.
        </p>
      </div>

      {!isLoading && !isError && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Total Fees
            </p>

            <p className="mt-2 text-xl font-semibold text-slate-900">
              ₹{summary.totalAmount.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Paid
            </p>

            <p className="mt-2 text-xl font-semibold text-slate-900">
              ₹{summary.paidAmount.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Pending
            </p>

            <p className="mt-2 text-xl font-semibold text-slate-900">
              {paymentsLoading
                ? 'Loading...'
                : paymentsError
                  ? '—'
                  : `₹${summary.pendingAmount.toLocaleString('en-IN')}`}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Fee Records
            </p>

            <p className="mt-2 text-xl font-semibold text-slate-900">
              {summary.records}
            </p>
          </div>
        </div>
      )}

      <div className="border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              Fee Records
            </h2>

            <button
              type="button"
              onClick={() =>
                navigate('/school/fees/create')
              }
              className="bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Create Fee
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search student or admission no."
              className="w-full border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 sm:w-72"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-600"
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            Loading fee records...
          </div>
        )}

        {isError && (
          <div className="px-6 py-10 text-center text-sm text-red-600">
            Failed to load fee records. Please try again.
          </div>
        )}

        {!isLoading &&
          !isError &&
          filteredFees.length === 0 && (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No fee records match your search or filter.
            </div>
          )}

        {!isLoading &&
          !isError &&
          filteredFees.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Student
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Admission No.
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Class
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Fee Category
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Academic Year
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Amount
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredFees.map((fee) => (
                    <tr
                      key={fee.id}
                      onClick={() =>
                        navigate(
                          `/school/fees/${fee.id}`,
                          {
                            state: { fee },
                          },
                        )
                      }
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                        {fee.student.firstName}{' '}
                        {fee.student.lastName ?? ''}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.student.admissionNumber}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.student.className}-
                        {fee.student.section}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.category.name}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.academicYear.name}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-900">
                        ₹
                        {Number(
                          fee.amount,
                        ).toLocaleString('en-IN')}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-700">
                        {fee.status}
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