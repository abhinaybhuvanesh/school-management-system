
import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/axios'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
type StatusFilter = RequestStatus | 'ALL'
type DialogAction = 'APPROVE' | 'REJECT' | null

interface InstitutionRequest {
  id: string
  institutionName: string
  institutionType?: string
  contactPerson: string
  email: string
  phone?: string
  address?: string
  createdAt: string
  reviewedAt?: string | null
  status: RequestStatus
  rejectionReason?: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'All requests', value: 'ALL' },
]

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
}

const initialCounts: Record<StatusFilter, number> = {
  PENDING: 0,
  APPROVED: 0,
  REJECTED: 0,
  ALL: 0,
}

export default function InstitutionRequestsPage() {
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>('PENDING')
  const [search, setSearch] = useState('')
  const [selectedRequest, setSelectedRequest] =
    useState<InstitutionRequest | null>(null)
  const [dialogAction, setDialogAction] = useState<DialogAction>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const [requests, setRequests] = useState<InstitutionRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [listError, setListError] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination)
  const [statusCounts, setStatusCounts] =
    useState<Record<StatusFilter, number>>(initialCounts)
  const [successMessage, setSuccessMessage] = useState('')
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)

  const [setupTokenInfo, setSetupTokenInfo] = useState<{
    token: string
    expiresAt: string
    email: string
  } | null>(null)

  const fetchRequests = useCallback(
    async (showRefreshState = false, requestedPage = page) => {
      if (showRefreshState) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setListError('')

      try {
        const [listResponse, ...countResponses] = await Promise.all([
          api.get('/institution-registrations', {
            params: {
              status: selectedStatus,
              page: requestedPage,
              limit: 10,
            },
          }),
          ...(
            ['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as StatusFilter[]
          ).map((status) =>
            api.get('/institution-registrations', {
              params: { status, page: 1, limit: 1 },
            }),
          ),
        ])

        const listData = listResponse.data?.data
        const newPagination =
          listResponse.data?.pagination ?? {
            ...initialPagination,
            page: requestedPage,
          }

        setRequests(Array.isArray(listData) ? listData : [])
        setPagination(newPagination)

        const newCounts = {} as Record<StatusFilter, number>
        const statuses: StatusFilter[] = [
          'PENDING',
          'APPROVED',
          'REJECTED',
          'ALL',
        ]

        statuses.forEach((status, index) => {
          newCounts[status] = Number(
            countResponses[index]?.data?.pagination?.total ?? 0,
          )
        })

        setStatusCounts(newCounts)
        setLastRefreshed(new Date())
      } catch (error: any) {
        setListError(
          error.response?.data?.message ||
            error.message ||
            'Unable to load institution requests. Please try again.',
        )
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [page, selectedStatus],
  )

  useEffect(() => {
    void fetchRequests(false, page)
  }, [fetchRequests, page])

  async function submitAction() {
    if (!selectedRequest || !dialogAction || actionLoading) return

    setActionError('')
    const reason = rejectionReason.trim()

    if (
      dialogAction === 'REJECT' &&
      (reason.length < 5 || reason.length > 1000)
    ) {
      setActionError(
        'Rejection reason must be between 5 and 1000 characters.',
      )
      return
    }

    setActionLoading(true)

    try {
      if (dialogAction === 'APPROVE') {
        const response = await api.patch(
          `/institution-registrations/${selectedRequest.id}/approve`,
        )

        const result = response.data?.data

        if (result?.setupToken) {
          setSetupTokenInfo({
            token: result.setupToken,
            expiresAt: result.setupTokenExpiresAt,
            email: result.admin?.email || selectedRequest.email,
          })
        } else {
          setSetupTokenInfo(null)
        }

        setSuccessMessage(
          response.data?.message || 'Institution approved successfully.',
        )
      } else {
        const response = await api.patch(
          `/institution-registrations/${selectedRequest.id}/reject`,
          { rejectionReason: reason },
        )

        setSetupTokenInfo(null)
        setSuccessMessage(
          response.data?.message ||
            'Institution registration rejected successfully.',
        )
      }

      setSelectedRequest(null)
      setDialogAction(null)
      setRejectionReason('')
      setPage(1)

      await fetchRequests(true, 1)
    } catch (error: any) {
      setActionError(
        error.response?.data?.message ||
          error.message ||
          'The request could not be completed.',
      )
    } finally {
      setActionLoading(false)
    }
  }

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()

    return requests.filter((request) => {
      if (
        selectedStatus !== 'ALL' &&
        request.status !== selectedStatus
      ) {
        return false
      }

      if (!query) return true

      return [
        request.institutionName,
        request.contactPerson,
        request.email,
        request.id,
        request.phone ?? '',
      ].some((value) => value.toLowerCase().includes(query))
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

  function changeStatus(status: StatusFilter) {
    setSelectedStatus(status)
    setPage(1)
    setSearch('')
    setSuccessMessage('')
    setSetupTokenInfo(null)
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
            <div className="mx-auto w-full max-w-[1440px]">
              {/* Page heading */}
              <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1954A8]">
                    Platform administration
                  </p>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Institution requests
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Review institution applications, verify their details,
                    and manage onboarding decisions.
                  </p>

                  {lastRefreshed && (
                    <p className="mt-2 text-xs text-slate-500">
                      Last updated:{' '}
                      {lastRefreshed.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void fetchRequests(true, page)}
                  disabled={refreshing || loading}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 7v5h-5M4 17v-5h5"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"
                    />
                  </svg>
                  {refreshing ? 'Refreshing...' : 'Refresh data'}
                </button>
              </header>

              {/* Success message and setup token */}
              {successMessage && (
                <div
                  role="status"
                  className="mt-5 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p>{successMessage}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSuccessMessage('')
                        setSetupTokenInfo(null)
                      }}
                      className="shrink-0 font-medium underline underline-offset-2"
                    >
                      Dismiss
                    </button>
                  </div>

                  {setupTokenInfo && (
                    <div className="mt-4 border-t border-emerald-200 pt-4">
                      <p className="font-semibold">
                        One-time setup token for {setupTokenInfo.email}
                      </p>
                      <p className="mt-2 break-all font-mono text-xs">
                        {setupTokenInfo.token}
                      </p>
                      <p className="mt-2 text-xs">
                        Expires:{' '}
                        {setupTokenInfo.expiresAt
                          ? new Date(
                              setupTokenInfo.expiresAt,
                            ).toLocaleString()
                          : 'Within 24 hours'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(
                            setupTokenInfo.token,
                          )
                        }}
                        className="mt-3 border border-emerald-800 px-3 py-2 text-xs font-medium transition-colors hover:bg-emerald-100"
                      >
                        Copy setup token
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Status cards */}
              <section
                aria-label="Application status filters"
                className="mt-7 grid grid-cols-2 gap-4 xl:grid-cols-4"
              >
                {statusFilters.map((filter) => {
                  const selected = selectedStatus === filter.value

                  return (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => changeStatus(filter.value)}
                      aria-pressed={selected}
                      className={`group relative min-h-32 overflow-hidden border p-5 text-left shadow-sm transition-colors sm:p-6 ${
                        selected
                          ? 'border-blue-300 bg-white'
                          : 'border-slate-200 bg-white hover:border-blue-200'
                      }`}
                    >
                      <span
                        className={`absolute inset-x-0 top-0 h-[3px] ${
                          selected
                            ? 'bg-[#1954A8]'
                            : 'bg-transparent group-hover:bg-blue-200'
                        }`}
                      />

                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-600">
                          {filter.label}
                        </span>
                        {selected && (
                          <span
                            className="h-2 w-2 rounded-full bg-[#1954A8]"
                            aria-hidden="true"
                          />
                        )}
                      </span>

                      <span className="mt-4 block text-3xl font-semibold tracking-tight tabular-nums text-slate-950">
                        {statusCounts[filter.value].toLocaleString()}
                      </span>

                      <span className="mt-3 block border-t border-slate-100 pt-3 text-xs text-slate-500">
                        {filter.value === 'PENDING'
                          ? 'Awaiting review'
                          : filter.value === 'APPROVED'
                            ? 'Successfully approved'
                            : filter.value === 'REJECTED'
                              ? 'Applications declined'
                              : 'All submitted applications'}
                      </span>
                    </button>
                  )
                })}
              </section>

              {/* Applications table */}
              <section className="mt-7 overflow-hidden border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      Registration applications
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Search and open an application to review its details.
                    </p>
                  </div>

                  <label className="relative block w-full lg:max-w-sm">
                    <span className="sr-only">Search applications</span>
                    <svg
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path strokeLinecap="round" d="m16 16 4 4" />
                    </svg>
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search institution, contact or email"
                      className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
                  <p className="text-sm font-medium text-slate-700">
                    {statusFilters.find(
                      (item) => item.value === selectedStatus,
                    )?.label}
                  </p>
                  <p className="text-sm tabular-nums text-slate-500">
                    {search.trim()
                      ? `${filteredRequests.length} matching on this page`
                      : `${pagination.total.toLocaleString()} results`}
                  </p>
                </div>

                {loading ? (
                  <div
                    role="status"
                    className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-14 text-sm text-slate-500"
                  >
                    <span
                      className="h-7 w-7 animate-spin border-2 border-slate-200 border-t-[#1954A8]"
                      aria-hidden="true"
                    />
                    Loading institution requests...
                  </div>
                ) : listError ? (
                  <div
                    role="alert"
                    className="m-5 border border-red-200 bg-red-50 p-5"
                  >
                    <p className="text-sm font-semibold text-red-900">
                      Could not load applications
                    </p>
                    <p className="mt-1 text-sm leading-6 text-red-800">
                      {listError}
                    </p>
                    <button
                      type="button"
                      onClick={() => void fetchRequests(true, page)}
                      disabled={refreshing}
                      className="mt-4 border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-50 disabled:opacity-50"
                    >
                      Try again
                    </button>
                  </div>
                ) : filteredRequests.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center px-6 py-14 text-center">
                    <div className="flex h-11 w-11 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <rect x="4" y="3" width="16" height="18" rx="1" />
                        <path d="M8 8h8M8 12h8M8 16h4" />
                      </svg>
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-slate-900">
                      {search.trim()
                        ? 'No matching applications'
                        : 'No registration requests'}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {search.trim()
                        ? 'Try another search term or clear your search.'
                        : selectedStatus === 'PENDING'
                          ? 'There are no pending applications right now.'
                          : 'Applications matching this status will appear here.'}
                    </p>

                    {search.trim() && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="border-b border-slate-200">
                          {[
                            'Institution',
                            'Contact',
                            'Submitted',
                            'Status',
                            'Action',
                          ].map((heading) => (
                            <th
                              key={heading}
                              scope="col"
                              className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredRequests.map((request) => (
                          <tr
                            key={request.id}
                            className="transition-colors hover:bg-slate-50/80"
                          >
                            <td className="px-5 py-4 sm:px-6">
                              <p className="text-sm font-medium text-slate-900">
                                {request.institutionName}
                              </p>
                              <p className="mt-1 break-all font-mono text-xs text-slate-500">
                                {request.id}
                              </p>
                            </td>

                            <td className="px-5 py-4 sm:px-6">
                              <p className="text-sm text-slate-800">
                                {request.contactPerson}
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                {request.email}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 sm:px-6">
                              {new Date(request.createdAt).toLocaleDateString()}
                            </td>

                            <td className="px-5 py-4 sm:px-6">
                              <StatusLabel status={request.status} />
                            </td>

                            <td className="px-5 py-4 sm:px-6">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRequest(request)
                                  setDialogAction(null)
                                  setActionError('')
                                }}
                                className="whitespace-nowrap border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#1954A8] hover:text-[#1954A8]"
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

              {/* Pagination */}
              {!loading && !listError && pagination.totalPages > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-5 py-3 shadow-sm">
                  <p className="text-sm text-slate-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1 || refreshing}
                      onClick={() => setPage((current) => current - 1)}
                      className="border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      disabled={
                        page >= pagination.totalPages || refreshing
                      }
                      onClick={() => setPage((current) => current + 1)}
                      className="border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              <p className="mt-4 text-xs leading-5 text-slate-500">
                Application records and review decisions are retrieved from
                the backend.
              </p>
            </div>
          </main>
        </div>
      </div>

      {/* Application details dialog */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialogs()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-dialog-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1954A8]">
                  Registration application
                </p>
                <h2
                  id="request-dialog-title"
                  className="mt-2 break-words text-xl font-semibold tracking-tight text-slate-950"
                >
                  {selectedRequest.institutionName}
                </h2>
                <p className="mt-1 break-all font-mono text-xs text-slate-500">
                  {selectedRequest.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDialogs}
                disabled={actionLoading}
                aria-label="Close details"
                className="shrink-0 border border-slate-300 px-3 py-1 text-xl text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-6">
              <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                <Detail
                  label="Institution type"
                  value={selectedRequest.institutionType}
                />
                <Detail
                  label="Contact person"
                  value={selectedRequest.contactPerson}
                />
                <Detail label="Email" value={selectedRequest.email} />
                <Detail label="Phone" value={selectedRequest.phone} />
                <Detail
                  label="Submitted"
                  value={new Date(selectedRequest.createdAt).toLocaleString()}
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Status
                  </p>
                  <div className="mt-2">
                    <StatusLabel status={selectedRequest.status} />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Detail label="Address" value={selectedRequest.address} />
                </div>

                {selectedRequest.reviewedAt && (
                  <Detail
                    label="Reviewed at"
                    value={new Date(selectedRequest.reviewedAt).toLocaleString()}
                  />
                )}

                {selectedRequest.rejectionReason && (
                  <div className="sm:col-span-2">
                    <Detail
                      label="Rejection reason"
                      value={selectedRequest.rejectionReason}
                    />
                  </div>
                )}
              </div>

              {actionError && (
                <p
                  role="alert"
                  className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                >
                  {actionError}
                </p>
              )}

              {dialogAction && (
                <div className="mt-6 border-t border-slate-200 pt-5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {dialogAction === 'APPROVE'
                      ? 'Confirm approval'
                      : 'Reject application'}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {dialogAction === 'APPROVE'
                      ? 'Confirm that the institution details have been reviewed. The backend will process the approval workflow.'
                      : 'Provide a clear reason so the rejection can be recorded.'}
                  </p>

                  {dialogAction === 'REJECT' && (
                    <label className="mt-4 block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">
                        Rejection reason
                      </span>
                      <textarea
                        value={rejectionReason}
                        onChange={(event) =>
                          setRejectionReason(event.target.value)
                        }
                        rows={4}
                        maxLength={1000}
                        placeholder="Explain why this application is being rejected"
                        className="w-full resize-y border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#1954A8] focus:ring-1 focus:ring-[#1954A8]"
                      />
                      <span className="mt-1 block text-right text-xs text-slate-500">
                        {rejectionReason.trim().length}/1000 characters
                      </span>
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
                      className="border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                      Back
                    </button>

                    <button
                      type="button"
                      onClick={() => void submitAction()}
                      disabled={
                        actionLoading ||
                        (dialogAction === 'REJECT' &&
                          (rejectionReason.trim().length < 5 ||
                            rejectionReason.trim().length > 1000))
                      }
                      className={`border px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        dialogAction === 'APPROVE'
                          ? 'border-[#1954A8] bg-[#1954A8] hover:bg-[#15468D]'
                          : 'border-red-700 bg-red-700 hover:bg-red-800'
                      }`}
                    >
                      {actionLoading
                        ? 'Processing...'
                        : dialogAction === 'APPROVE'
                          ? 'Confirm approval'
                          : 'Confirm rejection'}
                    </button>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Rejection reasons must contain 5–1000 characters.
                    Decisions are submitted to the backend.
                  </p>
                </div>
              )}

              {!dialogAction && selectedRequest.status === 'PENDING' && (
                <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
                  <button
                    type="button"
                    onClick={() => openAction('REJECT')}
                    className="border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => openAction('APPROVE')}
                    className="border border-[#1954A8] bg-[#1954A8] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#15468D]"
                  >
                    Approve
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function Detail({
  label,
  value,
}: {
  label: string
  value?: string | null
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm leading-6 text-slate-900">
        {value || 'Not provided'}
      </p>
    </div>
  )
}

function StatusLabel({ status }: { status: RequestStatus }) {
  const styles: Record<RequestStatus, string> = {
    PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
    APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    REJECTED: 'border-red-200 bg-red-50 text-red-800',
  }

  const dotStyles: Record<RequestStatus, string> = {
    PENDING: 'bg-amber-500',
    APPROVED: 'bg-emerald-600',
    REJECTED: 'bg-red-600',
  }

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap border px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dotStyles[status]}`}
        aria-hidden="true"
      />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}
