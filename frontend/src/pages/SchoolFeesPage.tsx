
import { useMemo, useState } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  getFeePayments,
  getFees,
} from '../features/fees/feeService'

type FeeStatus = 'PAID' | 'PENDING' | 'PARTIALLY_PAID'

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`

const escapeCsv = (value: unknown) => {
  const text = String(value ?? '')
  return `"${text.replace(/"/g, '""')}"`
}

export default function SchoolFeesPage() {
  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const {
    data: fees = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['fees'],
    queryFn: getFees,
  })

  // Load payment history for every fee so partial payments
  // are included in the totals and status calculations.
  const paymentQueries = useQueries({
    queries: fees.map((fee) => ({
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

  const feeRows = useMemo(
    () =>
      fees.map((fee, index) => {
        const payments = paymentQueries[index]?.data ?? []
        const totalPaid = payments.reduce(
          (total, payment) => total + Number(payment.amount),
          0,
        )
        const amount = Number(fee.amount)
        const remaining = Math.max(amount - totalPaid, 0)

        const status: FeeStatus =
          remaining <= 0
            ? 'PAID'
            : totalPaid > 0
              ? 'PARTIALLY_PAID'
              : fee.status.toUpperCase() === 'PAID'
                ? 'PAID'
                : 'PENDING'

        return {
          fee,
          totalPaid,
          remaining,
          status,
        }
      }),
    [fees, paymentQueries],
  )

  const summary = useMemo(() => {
    const totalAmount = fees.reduce(
      (total, fee) => total + Number(fee.amount),
      0,
    )

    const paidAmount = feeRows.reduce(
      (total, row) => total + row.totalPaid,
      0,
    )

    const pendingAmount = feeRows.reduce(
      (total, row) => total + row.remaining,
      0,
    )

    return {
      totalAmount,
      paidAmount,
      pendingAmount,
      records: fees.length,
    }
  }, [fees, feeRows])

  const filteredRows = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return feeRows.filter(({ fee, status }) => {
      const studentName =
        `${fee.student.firstName} ${fee.student.lastName ?? ''}`
          .toLowerCase()

      const admissionNumber =
        fee.student.admissionNumber?.toLowerCase() ?? ''

      const matchesSearch =
        !search ||
        studentName.includes(search) ||
        admissionNumber.includes(search)

      const matchesStatus =
        statusFilter === 'ALL' || status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [feeRows, searchTerm, statusFilter])

  function handleExportCsv() {
    if (filteredRows.length === 0) return

    const headers = [
      'Student',
      'Admission Number',
      'Class',
      'Fee Category',
      'Academic Year',
      'Fee Amount',
      'Amount Paid',
      'Remaining Amount',
      'Status',
    ]

    const rows = filteredRows.map(
      ({ fee, totalPaid, remaining, status }) => [
        `${fee.student.firstName} ${fee.student.lastName ?? ''}`.trim(),
        fee.student.admissionNumber,
        `${fee.student.className}-${fee.student.section}`,
        fee.category.name,
        fee.academicYear.name,
        Number(fee.amount).toFixed(2),
        totalPaid.toFixed(2),
        remaining.toFixed(2),
        status.replaceAll('_', ' '),
      ],
    )

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\r\n')

    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' },
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `fee-records-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8">
        <p className="text-sm font-medium text-[#1565C0]">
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
            <p className="text-sm text-slate-500">Total Fees</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {formatCurrency(summary.totalAmount)}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Paid</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {paymentsLoading
                ? 'Loading...'
                : paymentsError
                  ? '—'
                  : formatCurrency(summary.paidAmount)}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {paymentsLoading
                ? 'Loading...'
                : paymentsError
                  ? '—'
                  : formatCurrency(summary.pendingAmount)}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Fee Records</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {summary.records}
            </p>
          </div>
        </div>
      )}

      <div className="border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-2 text-base font-semibold text-slate-900">
              Fee Records
            </h2>

            <button
              type="button"
              onClick={() => navigate('/school/fees/categories')}
              className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Manage Categories
            </button>

            <button
              type="button"
              onClick={() => navigate('/school/fees/create')}
              className="bg-[#1966C5] px-4 py-2 text-sm font-medium text-white hover:bg-[#154A9B]"
            >
              Create Fee
            </button>

<button
  type="button"
  onClick={() => navigate('/school/fees/reports')}
  className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
>
  Fee Reports
</button>


            <button
              type="button"
              onClick={handleExportCsv}
              disabled={
                isLoading ||
                isError ||
                paymentsLoading ||
                paymentsError ||
                filteredRows.length === 0
              }
              className="border border-[#1565C0] bg-white px-4 py-2 text-sm font-medium text-[#1565C0] hover:bg-[#1565C0]/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download CSV
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search student or admission no."
              aria-label="Search fee records"
              className="w-full border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1565C0] sm:w-64"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter fees by status"
              className="border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1565C0]"
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="PAID">Paid</option>
            </select>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isFetching ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            Loading fee records...
          </div>
        )}

        {isError && (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-red-600">
              Failed to load fee records. Please try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !isError && paymentsError && (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-3 text-sm text-amber-800">
            Some payment histories could not be loaded. Totals and CSV
            export may be incomplete. Refresh and try again.
          </div>
        )}

        {!isLoading && !isError && filteredRows.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No fee records match your search or filter.
          </div>
        )}

        {!isLoading && !isError && filteredRows.length > 0 && (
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
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredRows.map(
                  ({ fee, totalPaid, remaining, status }) => (
                    <tr key={fee.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                        {fee.student.firstName}{' '}
                        {fee.student.lastName ?? ''}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.student.admissionNumber}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.student.className}-{fee.student.section}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.category.name}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {fee.academicYear.name}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-900">
                        {formatCurrency(Number(fee.amount))}
                        {totalPaid > 0 && remaining > 0 && (
                          <p className="mt-1 text-xs font-normal text-slate-500">
                            Paid: {formatCurrency(totalPaid)}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-700">
                        {status.replaceAll('_', ' ')}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/school/fees/${fee.id}`, {
                              state: { fee },
                            })
                          }
                          className="border border-[#1565C0] px-3 py-2 text-sm font-medium text-[#1565C0] hover:bg-[#1565C0]/5"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
