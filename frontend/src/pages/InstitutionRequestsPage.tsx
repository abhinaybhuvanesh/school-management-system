
import { useMemo, useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
type StatusFilter = RequestStatus | 'ALL'
type DialogAction = 'APPROVE' | 'REJECT' | null

interface InstitutionRequest {
  id: string
  institutionName: string
  institutionType?: string
  contactName: string
  email: string
  phone?: string
  address?: string
  submittedAt: string
  status: RequestStatus
  rejectionReason?: string
}

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'All requests', value: 'ALL' },
]

export default function InstitutionRequestsPage() {
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>('PENDING')
  const [search, setSearch] = useState('')
  const [selectedRequest, setSelectedRequest] =
    useState<InstitutionRequest | null>(null)
  const [dialogAction, setDialogAction] = useState<DialogAction>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionError, setActionError] = useState('')
 const [actionLoading] = useState(false)
  const [requests] = useState<InstitutionRequest[]>([])

  const counts = useMemo(
    () => ({
      PENDING: requests.filter((request) => request.status === 'PENDING').length,
      APPROVED: requests.filter((request) => request.status === 'APPROVED').length,
      REJECTED: requests.filter((request) => request.status === 'REJECTED').length,
      ALL: requests.length,
    }),
    [requests],
  )

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()

    return requests.filter((request) => {
      const matchesStatus =
        selectedStatus === 'ALL' || request.status === selectedStatus
      const matchesSearch =
        !query ||
        request.institutionName.toLowerCase().includes(query) ||
        request.contactName.toLowerCase().includes(query) ||
        request.email.toLowerCase().includes(query) ||
        request.id.toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [requests, selectedStatus, search])

  function openAction(action: Exclude<DialogAction, null>) {
    setActionError('')
    setRejectionReason('')
    setDialogAction(action)
  }

  function closeDialogs() {
    if (actionLoading) return
    setSelectedRequest(null)
    setDialogAction(null)
    setRejectionReason('')
    setActionError('')
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-7 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-[1440px]">
              <header className="border-b border-slate-200 pb-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Platform administration
                </p>

                <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                      Institution requests
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                      Review school and college registration applications before
                      granting access to the platform.
                    </p>
                  </div>

                  <div className="border border-slate-200 bg-white px-5 py-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Total applications
                    </p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {counts.ALL}
                    </p>
                  </div>
                </div>
              </header>

              <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {statusFilters.map((filter) => {
                  const selected = selectedStatus === filter.value

                  return (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setSelectedStatus(filter.value)}
                      aria-pressed={selected}
                      className={`border p-4 text-left transition-colors sm:p-5 ${
                        selected
                          ? 'border-slate-800 bg-white'
                          : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <span className="block text-sm font-medium text-slate-600">
                        {filter.label}
                      </span>
                      <span className="mt-3 block text-2xl font-semibold tabular-nums">
                        {counts[filter.value]}
                      </span>
                    </button>
                  )
                })}
              </section>

              <section className="mt-7 border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <h2 className="text-base font-semibold">
                      Registration applications
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Open an application to review its details.
                    </p>
                  </div>

                  <label className="w-full sm:max-w-sm">
                    <span className="sr-only">Search applications</span>
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search institution, contact or email"
                      className="w-full border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-600"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-6">
                  <p className="text-sm text-slate-600">
                    {statusFilters.find((item) => item.value === selectedStatus)?.label}
                  </p>
                  <p className="text-sm tabular-nums text-slate-500">
                    {filteredRequests.length} results
                  </p>
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center px-6 py-14 text-center">
                    <div className="flex h-12 w-12 items-center justify-center border border-slate-200 bg-slate-50">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-6 w-6 text-slate-500"
                        aria-hidden="true"
                      >
                        <rect x="4" y="3" width="16" height="18" rx="1" />
                        <path d="M8 8h8M8 12h8M8 16h4" />
                      </svg>
                    </div>
                    <h3 className="mt-5 text-sm font-semibold">
                      {requests.length === 0
                        ? 'No registration requests yet'
                        : 'No matching applications'}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {requests.length === 0
                        ? 'Requests will appear here after the registration API is connected.'
                        : 'Try a different search term or status filter.'}
                    </p>
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="mt-4 border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left">
                      <thead className="bg-slate-50">
                        <tr className="border-b border-slate-200">
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Institution</th>
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact</th>
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Submitted</th>
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRequests.map((request) => (
                          <tr key={request.id} className="hover:bg-slate-50">
                            <td className="px-5 py-4">
                              <p className="text-sm font-semibold">{request.institutionName}</p>
                              <p className="mt-1 font-mono text-xs text-slate-500">{request.id}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="text-sm">{request.contactName}</p>
                              <p className="mt-1 text-sm text-slate-500">{request.email}</p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                              {new Date(request.submittedAt).toLocaleDateString()}
                            </td>
                            <td className="px-5 py-4">
                              <StatusLabel status={request.status} />
                            </td>
                            <td className="px-5 py-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRequest(request)
                                  setActionError('')
                                }}
                                className="border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                              >
                                View details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                API integration is pending. No applications or decisions are
                stored by this page yet.
              </p>
            </div>
          </main>
        </div>
      </div>

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialogs()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-dialog-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Registration application
                </p>
                <h2 id="request-dialog-title" className="mt-2 text-xl font-semibold">
                  {selectedRequest.institutionName}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{selectedRequest.id}</p>
              </div>
              <button
                type="button"
                onClick={closeDialogs}
                disabled={actionLoading}
                aria-label="Close details"
                className="border border-slate-300 px-3 py-1 text-lg disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail label="Institution type" value={selectedRequest.institutionType} />
              <Detail label="Contact person" value={selectedRequest.contactName} />
              <Detail label="Email" value={selectedRequest.email} />
              <Detail label="Phone" value={selectedRequest.phone} />
              <Detail label="Submitted" value={new Date(selectedRequest.submittedAt).toLocaleString()} />
              <Detail label="Status" value={selectedRequest.status} />
              <div className="sm:col-span-2">
                <Detail label="Address" value={selectedRequest.address} />
              </div>
              {selectedRequest.rejectionReason && (
                <div className="sm:col-span-2">
                  <Detail label="Rejection reason" value={selectedRequest.rejectionReason} />
                </div>
              )}
            </div>

            {actionError && (
              <p role="alert" className="mt-5 border border-slate-300 bg-slate-50 p-3 text-sm text-slate-700">
                {actionError}
              </p>
            )}

            {dialogAction && (
              <div className="mt-6 border-t border-slate-200 pt-5">
                <h3 className="text-base font-semibold">
                  {dialogAction === 'APPROVE' ? 'Confirm approval' : 'Reject application'}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {dialogAction === 'APPROVE'
                    ? 'Approval will allow the backend workflow to provision the organisation and its first admin account.'
                    : 'Provide a reason so the rejection can be recorded clearly.'}
                </p>

                {dialogAction === 'REJECT' && (
                  <label className="mt-4 block">
                    <span className="mb-2 block text-sm font-medium">Rejection reason</span>
                    <textarea
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      rows={3}
                      maxLength={500}
                      placeholder="Explain why this application is being rejected"
                      className="w-full border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-600"
                    />
                  </label>
                )}

                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDialogAction(null)
                      setActionError('')
                    }}
                    disabled={actionLoading}
                    className="border border-slate-300 px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Waiting for the confirmed backend API contract"
                    className="border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-500"
                  >
                    {actionLoading
                      ? 'Processing...'
                      : dialogAction === 'APPROVE'
                        ? 'Approve unavailable until API is ready'
                        : 'Reject unavailable until API is ready'}
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Actions will be enabled after the backend endpoints and response formats are confirmed.
                </p>
              </div>
            )}

            {!dialogAction && selectedRequest.status === 'PENDING' && (
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => openAction('REJECT')}
                  className="border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => openAction('APPROVE')}
                  className="border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  Approve
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm text-slate-900">
        {value || 'Not provided'}
      </p>
    </div>
  )
}

function StatusLabel({ status }: { status: RequestStatus }) {
  const styles: Record<RequestStatus, string> = {
    PENDING: 'border-slate-300 bg-slate-50 text-slate-700',
    APPROVED: 'border-slate-300 bg-white text-slate-800',
    REJECTED: 'border-slate-300 bg-slate-100 text-slate-600',
  }

  return (
    <span className={`inline-flex border px-2.5 py-1 text-xs font-medium ${styles[status]}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}
