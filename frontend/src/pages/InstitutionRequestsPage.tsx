

import { useEffect, useMemo, useState } from 'react'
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

  const [actionLoading, setActionLoading] = useState(false)
  const [requests, setRequests] = useState<InstitutionRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [statusCounts, setStatusCounts] = useState<Record<StatusFilter, number>>({ PENDING: 0, APPROVED: 0, REJECTED: 0, ALL: 0 })
  const [successMessage, setSuccessMessage] = useState('')
  const [setupTokenInfo, setSetupTokenInfo] = useState<{ token: string; expiresAt: string; email: string } | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setListError('')
    api.get('/institution-registrations', { params: { status: selectedStatus, page, limit: 10 } })
      .then((response) => {
        if (!active) return
        setRequests(Array.isArray(response.data?.data) ? response.data.data : [])
        setPagination(response.data?.pagination ?? { page, limit: 10, total: 0, totalPages: 0 })
      })
      .catch((error) => {
        if (!active) return
        setListError(error.response?.data?.message || error.message || 'Unable to load institution requests.')
        setRequests([])
        setPagination({ page, limit: 10, total: 0, totalPages: 0 })
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedStatus, page])

  useEffect(() => {
    let active = true
    Promise.all((['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as StatusFilter[]).map(async (status) => {
      const response = await api.get('/institution-registrations', { params: { status, page: 1, limit: 1 } })
      return [status, Number(response.data?.pagination?.total ?? 0)] as const
    })).then((entries) => {
      if (active) setStatusCounts(Object.fromEntries(entries) as Record<StatusFilter, number>)
    }).catch(() => {})
    return () => { active = false }
  }, [])

  async function submitAction() {
    if (!selectedRequest || !dialogAction || actionLoading) return
    setActionError('')
    const reason = rejectionReason.trim()
    if (dialogAction === 'REJECT' && (reason.length < 5 || reason.length > 1000)) {
      setActionError('Rejection reason must be between 5 and 1000 characters after trimming.')
      return
    }
    setActionLoading(true)
    try {
      if (dialogAction === 'APPROVE') {
        const response = await api.patch(`/institution-registrations/${selectedRequest.id}/approve`)
        const result = response.data?.data
        if (result?.setupToken) setSetupTokenInfo({ token: result.setupToken, expiresAt: result.setupTokenExpiresAt, email: result.admin?.email || selectedRequest.email })
        setSuccessMessage(response.data?.message || 'Institution approved successfully.')
      } else {
        const response = await api.patch(`/institution-registrations/${selectedRequest.id}/reject`, { rejectionReason: reason })
        setSuccessMessage(response.data?.message || 'Institution registration rejected successfully.')
      }
      setSelectedRequest(null)
      setDialogAction(null)
      setRejectionReason('')
      setPage(1)
      const [listResponse, ...countEntries] = await Promise.all([
        api.get('/institution-registrations', { params: { status: selectedStatus, page: 1, limit: 10 } }),
        ...(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as StatusFilter[]).map(async (status) => {
          const response = await api.get('/institution-registrations', { params: { status, page: 1, limit: 1 } })
          return [status, Number(response.data?.pagination?.total ?? 0)] as const
        }),
      ])
      setRequests(Array.isArray(listResponse.data?.data) ? listResponse.data.data : [])
      setPagination(listResponse.data?.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 })
      setStatusCounts(Object.fromEntries(countEntries) as Record<StatusFilter, number>)
    } catch (error: any) {
      setActionError(error.response?.data?.message || error.message || 'The request could not be completed.')
    } finally {
      setActionLoading(false)
    }
  }

  const counts = statusCounts


  const filteredRequests = useMemo(() => {

    const query = search.trim().toLowerCase()



    return requests.filter((request) => {

      const matchesStatus =

        selectedStatus === 'ALL' || request.status === selectedStatus

      const matchesSearch =

        !query ||

        request.institutionName.toLowerCase().includes(query) ||

        request.contactPerson.toLowerCase().includes(query) ||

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

              {successMessage && (
                <div className="mt-5 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <div className="flex items-start justify-between gap-3">
                    <p>{successMessage}</p>
                    <button type="button" onClick={() => { setSuccessMessage(''); setSetupTokenInfo(null) }} className="text-xs underline">Dismiss</button>
                  </div>
                  {setupTokenInfo && (
                    <div className="mt-3 border-t border-emerald-200 pt-3">
                      <p className="font-semibold">One-time setup token for {setupTokenInfo.email}</p>
                      <p className="mt-1 break-all font-mono">{setupTokenInfo.token}</p>
                      <p className="mt-1 text-xs">Expires: {setupTokenInfo.expiresAt ? new Date(setupTokenInfo.expiresAt).toLocaleString() : 'Within 24 hours'}</p>
                      <button type="button" onClick={() => navigator.clipboard?.writeText(setupTokenInfo.token)} className="mt-2 border border-emerald-800 px-3 py-1.5 text-xs font-medium">Copy setup token</button>
                    </div>
                  )}
                </div>
              )}

              <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">

                {statusFilters.map((filter) => {

                  const selected = selectedStatus === filter.value



                  return (

                    <button

                      key={filter.value}

                      type="button"

                      onClick={() => { setSelectedStatus(filter.value); setPage(1); setSuccessMessage(''); setSetupTokenInfo(null) }}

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

                    {pagination.total} results

                  </p>

                </div>



                {loading ? (
                <div className="flex min-h-64 items-center justify-center px-6 py-14 text-sm text-slate-500">Loading institution requests...</div>
              ) : listError ? (
                <div role="alert" className="m-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{listError}</div>
              ) : filteredRequests.length === 0 ? (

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

                              <p className="text-sm">{request.contactPerson}</p>

                              <p className="mt-1 text-sm text-slate-500">{request.email}</p>

                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">

                              {new Date(request.createdAt).toLocaleDateString()}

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



              {!loading && !listError && pagination.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border border-slate-200 bg-white px-5 py-3">
                  <p className="text-sm text-slate-600">Page {pagination.page} of {pagination.totalPages}</p>
                  <div className="flex gap-2">
                    <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Previous</button>
                    <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)} className="border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Next</button>
                  </div>
                </div>
              )}

              <p className="mt-4 text-xs leading-5 text-slate-500">
                Institution requests and review decisions are loaded from the backend.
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

              <Detail label="Contact person" value={selectedRequest.contactPerson} />

              <Detail label="Email" value={selectedRequest.email} />

              <Detail label="Phone" value={selectedRequest.phone} />

              <Detail label="Submitted" value={new Date(selectedRequest.createdAt).toLocaleString()} />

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

                      maxLength={1000}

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
                    onClick={submitAction}
                    disabled={actionLoading || (dialogAction === 'REJECT' && (rejectionReason.trim().length < 5 || rejectionReason.trim().length > 1000))}
                    className="border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? 'Processing...' : dialogAction === 'APPROVE' ? 'Confirm approval' : 'Confirm rejection'}
                  </button>

                </div>

                <p className="mt-3 text-xs text-slate-500">

                  Rejection reasons must contain 5–1000 characters. Actions are recorded by the backend.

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
