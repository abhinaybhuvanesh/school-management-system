
import { useState } from 'react'
import {
  ClipboardList,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Clock3,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

type ActivityType =
  | 'All'
  | 'Authentication'
  | 'Organizations'
  | 'Settings'

export default function AuditLogPage() {
  const [filter, setFilter] = useState<ActivityType>('All')
  const [search, setSearch] = useState('')

  const categories: ActivityType[] = [
    'All',
    'Authentication',
    'Organizations',
    'Settings',
  ]

  const hasActiveFilters = search.trim() !== '' || filter !== 'All'

  const clearFilters = () => {
    setSearch('')
    setFilter('All')
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1440px]">
              {/* Page header */}
              <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
                    <ShieldCheck size={16} />
                    Platform management
                  </div>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Audit Log
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Review administrative activity and track important
                    changes across the School Management System platform.
                  </p>
                </div>

                <div className="inline-flex w-fit items-center gap-2 border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                  <AlertCircle size={16} />
                  <span>Integration pending</span>
                </div>
              </section>

              {/* Activity history */}
              <section className="mt-6 border border-slate-200 bg-white">
                {/* Section heading */}
                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-blue-700">
                      <ClipboardList size={19} />
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-slate-950">
                        Activity history
                      </h2>

                      <p className="mt-1 text-sm leading-5 text-slate-500">
                        Search and filter recorded platform events.
                      </p>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex min-h-9 w-fit items-center justify-center gap-2 border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                    >
                      <RotateCcw size={14} />
                      Clear filters
                    </button>
                  )}
                </div>

                {/* Search and filters */}
                <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
                    <div>
                      <label
                        htmlFor="audit-search"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Search activity
                      </label>

                      <div className="relative">
                        <Search
                          size={17}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          id="audit-search"
                          type="search"
                          value={search}
                          onChange={(event) =>
                            setSearch(event.target.value)
                          }
                          placeholder="Search recorded events..."
                          className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                          aria-label="Search activity"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="audit-category"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        Activity category
                      </label>

                      <div className="relative">
                        <SlidersHorizontal
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <select
                          id="audit-category"
                          value={filter}
                          onChange={(event) =>
                            setFilter(
                              event.target.value as ActivityType,
                            )
                          }
                          className="min-h-11 w-full appearance-none border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-700 outline-none transition-colors hover:border-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                          aria-label="Filter activity category"
                        >
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>

                        <svg
                          aria-hidden="true"
                          viewBox="0 0 20 20"
                          fill="none"
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        >
                          <path
                            d="m5 7.5 5 5 5-5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <p className="mt-3 text-xs text-slate-500">
                      Filters are selected. They will apply when audit
                      event data is connected.
                    </p>
                  )}
                </div>

                {/* Empty state */}
                <div className="px-5 py-16 text-center sm:px-6 sm:py-20">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
                    <ClipboardList size={25} strokeWidth={1.6} />
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-slate-900">
                    No audit events available
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Audit events will appear here once activity logging
                    is connected to the backend. No sample records are
                    being displayed.
                  </p>

                  <div className="mx-auto mt-6 flex max-w-sm items-start gap-3 border border-slate-200 bg-slate-50 p-4 text-left">
                    <Clock3
                      size={17}
                      className="mt-0.5 shrink-0 text-slate-500"
                    />

                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Waiting for backend integration
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Connect an audit-log endpoint to display actual
                        authentication, organization, and settings events.
                      </p>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                    >
                      <RotateCcw size={15} />
                      Clear all filters
                    </button>
                  )}
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-1 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-xs text-slate-500">
                    Audit log data source
                  </p>

                  <p className="text-xs font-medium text-slate-600">
                    Backend integration pending
                  </p>
                </div>
              </section>

              <p className="mt-4 pb-3 text-xs leading-5 text-slate-400">
                This page does not generate, modify, or display fabricated
                audit records.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
