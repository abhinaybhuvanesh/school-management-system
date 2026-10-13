
import { useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

type ActivityType = 'All' | 'Authentication' | 'Organizations' | 'Settings'

export default function AuditLogPage() {
  const [filter, setFilter] = useState<ActivityType>('All')
  const [search, setSearch] = useState('')

  const categories: ActivityType[] = [
    'All',
    'Authentication',
    'Organizations',
    'Settings',
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
              <div className="border-b border-slate-200 pb-6">
                <p className="text-sm font-medium text-slate-500">
                  Platform management
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Audit Log
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Review administrative activity and track important platform
                  changes.
                </p>
              </div>

              <section className="mt-6 border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-5">
                  <h2 className="text-base font-semibold text-slate-950">
                    Activity history
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Filter and search recorded platform events.
                  </p>
                </div>

                <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search activity..."
                    className="w-full border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900 sm:max-w-sm"
                    aria-label="Search activity"
                  />

                  <select
                    value={filter}
                    onChange={(event) =>
                      setFilter(event.target.value as ActivityType)
                    }
                    className="border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-900"
                    aria-label="Filter activity category"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="px-6 py-12 text-center">
                  <h3 className="text-sm font-semibold text-slate-900">
                    No audit events available
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Activity will appear here when audit logging is connected
                    to the backend. No sample events are being displayed.
                  </p>
                  {(search || filter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setFilter('All')
                      }}
                      className="mt-4 border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <div className="border-t border-slate-200 bg-slate-50 px-6 py-3">
                  <p className="text-xs text-slate-500">
                    Backend integration pending
                  </p>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
