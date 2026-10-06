import { useQuery } from '@tanstack/react-query'
import { getFees } from '../features/fees/feeService'

export default function SchoolFeesPage() {
  const {
    data: fees = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['fees'],
    queryFn: getFees,
  })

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
          Manage student fees, payments, pending amounts, and collection
          records.
        </p>
      </div>

      <div className="border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Fee Records
          </h2>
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

        {!isLoading && !isError && fees.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No fee records found.
          </div>
        )}

        {!isLoading && !isError && fees.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student ID
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Category ID
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Amount
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white">
                {fees.map((fee) => (
                  <tr key={fee.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                      {fee.studentId}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                      {fee.categoryId}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                      ₹{fee.amount.toLocaleString('en-IN')}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                      {fee.status}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                      {new Date(fee.createdAt).toLocaleDateString('en-IN')}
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