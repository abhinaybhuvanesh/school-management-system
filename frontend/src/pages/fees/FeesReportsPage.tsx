import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  exportFees,
  getClassFeeReport,
  getCollectionReport,
  getFeeCategories,
  getPaidFeesReport,
  getPendingFeesReport,
  getStudentFeeHistory,
  getStudents,
} from '../../features/fees/feeService'

type ReportTab =
  | 'collection'
  | 'paid'
  | 'pending'
  | 'student'
  | 'class'

function getDateString(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatAmount(value: number | string) {
  return `₹${Number(value).toLocaleString('en-IN')}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function FeesReportsPage() {
  const today = useMemo(() => new Date(), [])
  const thirtyDaysAgo = useMemo(() => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date
  }, [])

  const [activeTab, setActiveTab] =
    useState<ReportTab>('collection')

  const [fromDate, setFromDate] = useState(
    getDateString(thirtyDaysAgo),
  )

  const [toDate, setToDate] = useState(
    getDateString(today),
  )

  const [studentId, setStudentId] = useState('')
  const [className, setClassName] = useState('')

  const studentsQuery = useQuery({
    queryKey: ['fee-report-students'],
    queryFn: getStudents,
  })

  const categoriesQuery = useQuery({
    queryKey: ['fee-report-categories'],
    queryFn: getFeeCategories,
  })

  const collectionQuery = useQuery({
    queryKey: [
      'fee-collection-report',
      fromDate,
      toDate,
    ],
    queryFn: () =>
      getCollectionReport(fromDate, toDate),
    enabled:
      activeTab === 'collection' &&
      Boolean(fromDate) &&
      Boolean(toDate),
  })

  const paidQuery = useQuery({
    queryKey: ['fee-paid-report'],
    queryFn: getPaidFeesReport,
    enabled: activeTab === 'paid',
  })

  const pendingQuery = useQuery({
    queryKey: ['fee-pending-report'],
    queryFn: getPendingFeesReport,
    enabled: activeTab === 'pending',
  })

  const studentHistoryQuery = useQuery({
    queryKey: [
      'fee-student-history',
      studentId,
    ],
    queryFn: () =>
      getStudentFeeHistory(studentId),
    enabled:
      activeTab === 'student' &&
      Boolean(studentId),
  })

  const classReportQuery = useQuery({
    queryKey: [
      'fee-class-report',
      className,
    ],
    queryFn: () =>
      getClassFeeReport(className),
    enabled:
      activeTab === 'class' &&
      Boolean(className),
  })

  const handleExport = async () => {
    try {
      const blob = await exportFees()

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = 'fees.csv'

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)
    } catch {
      window.alert('Failed to export fees. Please try again.')
    }
  }

  const classOptions = useMemo(() => {
    const values =
      studentsQuery.data?.map(
        (student) => student.className,
      ) ?? []

    return [...new Set(values)].sort((a, b) =>
      a.localeCompare(b, undefined, {
        numeric: true,
      }),
    )
  }, [studentsQuery.data])

  const selectedStudent = studentsQuery.data?.find(
    (student) => student.id === studentId,
  )

  const selectedCategoryName = (
    categoryId: string
  ) => {
    return (
      categoriesQuery.data?.find(
        (category) => category.id === categoryId,
      )?.name ?? categoryId
    )
  }

  const renderError = (message: string) => (
    <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  )

  const renderLoading = () => (
    <div className="border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
      Loading report...
    </div>
  )

  return (
    <div className="p-6 sm:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-700">
            Fees Management
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Fees Reports
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View fee collection, payment status, student history,
            class-wise records, and export data.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Export CSV
        </button>
      </div>

      {/* Report navigation */}
      <div className="mb-6 border border-slate-200 bg-white">
        <div className="flex flex-wrap border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('collection')}
            className={`border-r border-slate-200 px-5 py-3 text-sm font-medium ${
              activeTab === 'collection'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Collection
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('paid')}
            className={`border-r border-slate-200 px-5 py-3 text-sm font-medium ${
              activeTab === 'paid'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Paid Fees
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`border-r border-slate-200 px-5 py-3 text-sm font-medium ${
              activeTab === 'pending'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Pending Fees
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('student')}
            className={`border-r border-slate-200 px-5 py-3 text-sm font-medium ${
              activeTab === 'student'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Student History
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('class')}
            className={`px-5 py-3 text-sm font-medium ${
              activeTab === 'class'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Class Report
          </button>
        </div>
      </div>

      {/* Collection Report */}
      {activeTab === 'collection' && (
        <section>
          <div className="mb-5 border border-slate-200 bg-white p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Collection Report
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View payments collected within a selected date range.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="fromDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  From
                </label>

                <input
                  id="fromDate"
                  type="date"
                  value={fromDate}
                  onChange={(event) =>
                    setFromDate(event.target.value)
                  }
                  className="w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label
                  htmlFor="toDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  To
                </label>

                <input
                  id="toDate"
                  type="date"
                  value={toDate}
                  onChange={(event) =>
                    setToDate(event.target.value)
                  }
                  className="w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600"
                />
              </div>
            </div>
          </div>

          {fromDate > toDate &&
            renderError(
              'The From date cannot be later than the To date.',
            )}

          {fromDate <= toDate &&
            collectionQuery.isLoading &&
            renderLoading()}

          {fromDate <= toDate &&
            collectionQuery.isError &&
            renderError(
              'Failed to load the collection report.',
            )}

          {fromDate <= toDate &&
            collectionQuery.data && (
              <div className="border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Collection Records
                  </h3>
                </div>

                {collectionQuery.data.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-500">
                    No payments found for the selected date range.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-5 py-3">
                            Payment ID
                          </th>
                          <th className="px-5 py-3">
                            Fee ID
                          </th>
                          <th className="px-5 py-3">
                            Amount
                          </th>
                          <th className="px-5 py-3">
                            Payment Date
                          </th>
                          <th className="px-5 py-3">
                            Created At
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {collectionQuery.data.map(
                          (payment) => (
                            <tr key={payment.id}>
                              <td className="px-5 py-4 font-medium text-slate-900">
                                {payment.id}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {payment.feeId}
                              </td>

                              <td className="px-5 py-4 font-medium text-slate-900">
                                {formatAmount(payment.amount)}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {formatDate(
                                  payment.paymentDate,
                                )}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {formatDate(
                                  payment.createdAt,
                                )}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
        </section>
      )}

      {/* Paid Fees */}
      {activeTab === 'paid' && (
        <section>
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Paid Fees Report
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View fees where the complete amount has been paid.
            </p>
          </div>

          {paidQuery.isLoading && renderLoading()}

          {paidQuery.isError &&
            renderError(
              'Failed to load the paid fees report.',
            )}

          {paidQuery.data && (
            <div className="border border-slate-200 bg-white">
              {paidQuery.data.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-500">
                  No paid fee records found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3">
                          Fee ID
                        </th>
                        <th className="px-5 py-3">
                          Student ID
                        </th>
                        <th className="px-5 py-3">
                          Total Amount
                        </th>
                        <th className="px-5 py-3">
                          Paid Amount
                        </th>
                        <th className="px-5 py-3">
                          Due Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {paidQuery.data.map((fee) => (
                        <tr key={fee.feeId}>
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {fee.feeId}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {fee.studentId}
                          </td>

                          <td className="px-5 py-4 text-slate-900">
                            {formatAmount(
                              fee.totalAmount,
                            )}
                          </td>

                          <td className="px-5 py-4 font-medium text-slate-900">
                            {formatAmount(
                              fee.paidAmount,
                            )}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {formatAmount(
                              fee.dueAmount,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Pending Fees */}
      {activeTab === 'pending' && (
        <section>
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Pending Fees Report
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View outstanding fee amounts and partial payments.
            </p>
          </div>

          {pendingQuery.isLoading && renderLoading()}

          {pendingQuery.isError &&
            renderError(
              'Failed to load the pending fees report.',
            )}

          {pendingQuery.data && (
            <div className="border border-slate-200 bg-white">
              {pendingQuery.data.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-500">
                  No pending fee records found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3">
                          Fee ID
                        </th>
                        <th className="px-5 py-3">
                          Student ID
                        </th>
                        <th className="px-5 py-3">
                          Total Amount
                        </th>
                        <th className="px-5 py-3">
                          Paid Amount
                        </th>
                        <th className="px-5 py-3">
                          Due Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {pendingQuery.data.map((fee) => (
                        <tr key={fee.feeId}>
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {fee.feeId}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {fee.studentId}
                          </td>

                          <td className="px-5 py-4 text-slate-900">
                            {formatAmount(
                              fee.totalAmount,
                            )}
                          </td>

                          <td className="px-5 py-4 text-slate-900">
                            {formatAmount(
                              fee.paidAmount,
                            )}
                          </td>

                          <td className="px-5 py-4 font-medium text-slate-900">
                            {formatAmount(
                              fee.dueAmount,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Student History */}
      {activeTab === 'student' && (
        <section>
          <div className="mb-5 border border-slate-200 bg-white p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Student Fee History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View fee assignments and payments for a student.
              </p>
            </div>

            <div className="max-w-xl">
              <label
                htmlFor="reportStudent"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Student
              </label>

              <select
                id="reportStudent"
                value={studentId}
                onChange={(event) =>
                  setStudentId(event.target.value)
                }
                disabled={studentsQuery.isLoading}
                className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600 disabled:bg-slate-50"
              >
                <option value="">
                  Select student
                </option>

                {studentsQuery.data?.map((student) => (
                  <option
                    key={student.id}
                    value={student.id}
                  >
                    {student.firstName}{' '}
                    {student.lastName ?? ''} (
                    {student.admissionNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {studentsQuery.isError &&
            renderError(
              'Failed to load students.',
            )}

          {studentId &&
            studentHistoryQuery.isLoading &&
            renderLoading()}

          {studentId &&
            studentHistoryQuery.isError &&
            renderError(
              'Failed to load the student fee history.',
            )}

          {studentHistoryQuery.data && (
            <div className="space-y-5">
              {selectedStudent && (
                <div className="border border-slate-200 bg-white p-5">
                  <p className="text-sm text-slate-500">
                    Selected Student
                  </p>

                  <p className="mt-1 text-base font-semibold text-slate-900">
                    {selectedStudent.firstName}{' '}
                    {selectedStudent.lastName ?? ''}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedStudent.admissionNumber}
                  </p>
                </div>
              )}

              {studentHistoryQuery.data.length === 0 ? (
                <div className="border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
                  No fee history found for this student.
                </div>
              ) : (
                studentHistoryQuery.data.map((fee) => (
                  <div
                    key={fee.id}
                    className="border border-slate-200 bg-white"
                  >
                    <div className="grid gap-4 border-b border-slate-200 p-5 sm:grid-cols-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Fee
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {fee.id}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Category
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {selectedCategoryName(
                            fee.categoryId,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Amount
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {formatAmount(fee.amount)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Status
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {fee.status}
                        </p>
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="mb-3 text-sm font-semibold text-slate-900">
                        Payments
                      </h3>

                      {fee.payments.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No payments recorded.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                              <tr>
                                <th className="px-3 py-3">
                                  Payment ID
                                </th>
                                <th className="px-3 py-3">
                                  Amount
                                </th>
                                <th className="px-3 py-3">
                                  Payment Date
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                              {fee.payments.map(
                                (payment) => (
                                  <tr key={payment.id}>
                                    <td className="px-3 py-3 text-slate-700">
                                      {payment.id}
                                    </td>

                                    <td className="px-3 py-3 font-medium text-slate-900">
                                      {formatAmount(
                                        payment.amount,
                                      )}
                                    </td>

                                    <td className="px-3 py-3 text-slate-600">
                                      {formatDate(
                                        payment.paymentDate,
                                      )}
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
                ))
              )}
            </div>
          )}
        </section>
      )}

      {/* Class Report */}
      {activeTab === 'class' && (
        <section>
          <div className="mb-5 border border-slate-200 bg-white p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Class Fee Report
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View fee records and payments for a class.
              </p>
            </div>

            <div className="max-w-xl">
              <label
                htmlFor="reportClass"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Class
              </label>

              <select
                id="reportClass"
                value={className}
                onChange={(event) =>
                  setClassName(event.target.value)
                }
                disabled={studentsQuery.isLoading}
                className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600 disabled:bg-slate-50"
              >
                <option value="">
                  Select class
                </option>

                {classOptions.map((value) => (
                  <option key={value} value={value}>
                    Class {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {studentsQuery.isError &&
            renderError(
              'Failed to load class information.',
            )}

          {className &&
            classReportQuery.isLoading &&
            renderLoading()}

          {className &&
            classReportQuery.isError &&
            renderError(
              'Failed to load the class fee report.',
            )}

          {classReportQuery.data && (
            <div className="border border-slate-200 bg-white">
              {classReportQuery.data.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-500">
                  No fee records found for this class.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3">
                          Student
                        </th>
                        <th className="px-5 py-3">
                          Admission No.
                        </th>
                        <th className="px-5 py-3">
                          Category
                        </th>
                        <th className="px-5 py-3">
                          Amount
                        </th>
                        <th className="px-5 py-3">
                          Paid
                        </th>
                        <th className="px-5 py-3">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {classReportQuery.data.map(
                        (fee) => {
                          const paidAmount =
                            fee.payments.reduce(
                              (total, payment) =>
                                total +
                                Number(
                                  payment.amount,
                                ),
                              0,
                            )

                          return (
                            <tr key={fee.id}>
                              <td className="px-5 py-4 font-medium text-slate-900">
                                {fee.student.firstName}{' '}
                                {fee.student.lastName ??
                                  ''}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {
                                  fee.student
                                    .admissionNumber
                                }
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {selectedCategoryName(
                                  fee.categoryId,
                                )}
                              </td>

                              <td className="px-5 py-4 text-slate-900">
                                {formatAmount(
                                  fee.amount,
                                )}
                              </td>

                              <td className="px-5 py-4 text-slate-900">
                                {formatAmount(
                                  paidAmount,
                                )}
                              </td>

                              <td className="px-5 py-4 font-medium text-slate-700">
                                {fee.status}
                              </td>
                            </tr>
                          )
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}