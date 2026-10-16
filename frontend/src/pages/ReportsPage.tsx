
import { useQuery } from '@tanstack/react-query'
import {
  BarChart3,
  Building2,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Users,
  GitBranch,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

interface OrganizationReport {
  id: string
  name: string
  createdAt: string
  _count: {
    branches: number
  }
}

interface BranchReport {
  id: string
  name: string
  code: string
  organizationId: string
  createdAt: string
  organization: {
    id: string
    name: string
  }
  _count: {
    users: number
    students: number
  }
}

interface ReportsResponse {
  success: boolean
  data: {
    summary: {
      organizations: number
      branches: number
      users: number
    }
    organizations: OrganizationReport[]
    branches: BranchReport[]
  }
}

function formatDate(value?: string) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  accent = false,
}: {
  title: string
  value: number
  description: string
  icon: typeof Building2
  accent?: boolean
}) {
  return (
    <div
      className={`relative overflow-hidden border bg-white p-5 sm:p-6 ${
        accent ? 'border-blue-200' : 'border-slate-200'
      }`}
    >
      {accent && (
        <div className="absolute inset-x-0 top-0 h-1 bg-blue-700" />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {value.toLocaleString('en-IN')}
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
            accent
              ? 'border-blue-100 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const response = await api.get<ReportsResponse>('/reports')
      return response.data
    },
  })

  const report = data?.data

  const handleDownloadExcel = () => {
    if (!report) return

    const workbook = XLSX.utils.book_new()

    const summarySheet = XLSX.utils.json_to_sheet([
      {
        Organizations: report.summary.organizations,
        Branches: report.summary.branches,
        Users: report.summary.users,
        'Generated On': formatDate(new Date().toISOString()),
      },
    ])

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      'Summary',
    )

    const organizationsData = report.organizations.map(
      (organization) => ({
        Organization: organization.name,
        'Branch Count': organization._count.branches,
        Created: formatDate(organization.createdAt),
        ID: organization.id,
      }),
    )

    const organizationsSheet = XLSX.utils.json_to_sheet(
      organizationsData.length
        ? organizationsData
        : [{ Organization: 'No organizations available' }],
    )

    XLSX.utils.book_append_sheet(
      workbook,
      organizationsSheet,
      'Organizations',
    )

    const branchesData = report.branches.map((branch) => ({
      Branch: branch.name,
      Code: branch.code,
      Organization: branch.organization?.name ?? '—',
      Users: branch._count.users,
      Students: branch._count.students,
      Created: formatDate(branch.createdAt),
      ID: branch.id,
      'Organization ID': branch.organizationId,
    }))

    const branchesSheet = XLSX.utils.json_to_sheet(
      branchesData.length
        ? branchesData
        : [{ Branch: 'No branches available' }],
    )

    XLSX.utils.book_append_sheet(
      workbook,
      branchesSheet,
      'Branches',
    )

    XLSX.writeFile(
      workbook,
      'saanvika-platform-report.xlsx',
    )
  }

  const handleDownloadPDF = () => {
    if (!report) return

    const doc = new jsPDF()
    const generatedDate = formatDate(new Date().toISOString())

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(19)
    doc.setTextColor(15, 23, 42)
    doc.text('Saanvika Platform Report', 14, 20)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(100, 116, 139)
    doc.text(`Generated on ${generatedDate}`, 14, 28)

    autoTable(doc, {
      startY: 36,
      head: [['Platform Metric', 'Total']],
      body: [
        [
          'Organizations',
          String(report.summary.organizations),
        ],
        ['Branches', String(report.summary.branches)],
        ['Users', String(report.summary.users)],
      ],
      theme: 'grid',
      headStyles: {
        fillColor: [25, 84, 168],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
        lineColor: [226, 232, 240],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })

    let lastY =
      (doc as jsPDF & {
        lastAutoTable?: { finalY: number }
      }).lastAutoTable?.finalY ?? 36

    autoTable(doc, {
      startY: lastY + 12,
      head: [['Organization', 'Branches', 'Created']],
      body: report.organizations.length
        ? report.organizations.map((organization) => [
            organization.name,
            String(organization._count.branches),
            formatDate(organization.createdAt),
          ])
        : [['No organizations available', '—', '—']],
      theme: 'grid',
      headStyles: {
        fillColor: [25, 84, 168],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [226, 232, 240],
        overflow: 'linebreak',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })

    lastY =
      (doc as jsPDF & {
        lastAutoTable?: { finalY: number }
      }).lastAutoTable?.finalY ?? lastY

    autoTable(doc, {
      startY: lastY + 12,
      head: [[
        'Branch',
        'Code',
        'Organization',
        'Users',
        'Students',
      ]],
      body: report.branches.length
        ? report.branches.map((branch) => [
            branch.name,
            branch.code,
            branch.organization?.name ?? '—',
            String(branch._count.users),
            String(branch._count.students),
          ])
        : [['No branches available', '—', '—', '—', '—']],
      theme: 'grid',
      headStyles: {
        fillColor: [25, 84, 168],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 3,
        lineColor: [226, 232, 240],
        overflow: 'linebreak',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })

    doc.save('saanvika-platform-report.pdf')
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
              <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
                    <BarChart3 size={16} />
                    Platform management
                  </div>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Reports
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Review organization, branch, and user totals.
                    Export platform data for reporting and analysis.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="inline-flex min-h-10 items-center justify-center gap-2 border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw
                      size={15}
                      className={isFetching ? 'animate-spin' : ''}
                    />
                    Refresh
                  </button>

                  {report && (
                    <>
                      <button
                        type="button"
                        onClick={handleDownloadExcel}
                        className="inline-flex min-h-10 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                      >
                        <FileSpreadsheet size={16} />
                        Download Excel
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPDF}
                        className="inline-flex min-h-10 items-center justify-center gap-2 border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                      >
                        <FileText size={16} />
                        Download PDF
                      </button>
                    </>
                  )}
                </div>
              </section>

              {/* Loading state */}
{isLoading && (
  <div
    role="status"
    aria-live="polite"
    className="mt-6 flex min-h-64 items-center justify-center border border-slate-200 bg-white px-6 py-14"
  >
    <div className="flex flex-col items-center justify-center">
      <div
        className="h-8 w-8 animate-spin border-2 border-slate-200 border-b-blue-700"
        aria-hidden="true"
      />

      <p className="mt-4 text-sm text-slate-500">
        Loading reports...
      </p>
    </div>
  </div>
)}
              {/* Error state */}
              {isError && !isLoading && (
                <div className="mt-6 border border-red-200 bg-white p-6 sm:p-8">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-red-100 bg-red-50 text-red-700">
                      <AlertCircle size={20} />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Could not load reports
                      </h2>

                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        The report data could not be retrieved.
                        Check the backend connection and try again.
                      </p>

                      <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        <RefreshCw
                          size={15}
                          className={isFetching ? 'animate-spin' : ''}
                        />
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Report content */}
              {!isLoading && !isError && report && (
                <>
                  {/* Summary cards */}
                  <section className="mt-6">
                    <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-slate-950">
                          Platform overview
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          Current totals returned by the reports API.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        Report data loaded
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <SummaryCard
                        title="Organizations"
                        value={report.summary.organizations}
                        description="Organizations registered on the platform"
                        icon={Building2}
                        accent
                      />

                      <SummaryCard
                        title="Branches"
                        value={report.summary.branches}
                        description="Branches across all organizations"
                        icon={GitBranch}
                      />

                      <SummaryCard
                        title="Users"
                        value={report.summary.users}
                        description="Total users reported by the platform"
                        icon={Users}
                      />
                    </div>
                  </section>

                  {/* Organizations table */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-blue-700">
                          <Building2 size={19} />
                        </div>

                        <div>
                          <h2 className="text-base font-semibold text-slate-950">
                            Organizations
                          </h2>

                          <p className="mt-1 text-sm text-slate-500">
                            Organization records and branch totals.
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex w-fit items-center border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {report.organizations.length} records
                      </span>
                    </div>

                    {report.organizations.length === 0 ? (
                      <div className="px-6 py-14 text-center">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
                          <Building2 size={20} />
                        </div>

                        <h3 className="mt-3 text-sm font-semibold text-slate-900">
                          No organizations available
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Organization records will appear here when available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
                                Organization
                              </th>

                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Branches
                              </th>

                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Created
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {report.organizations.map((organization) => (
                              <tr
                                key={organization.id}
                                className="transition-colors hover:bg-slate-50/80"
                              >
                                <td className="px-5 py-4 sm:px-6">
                                  <p className="text-sm font-medium text-slate-900">
                                    {organization.name}
                                  </p>

                                  <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                    ID: {organization.id}
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <span className="inline-flex min-w-9 items-center justify-center border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-700">
                                    {organization._count.branches}
                                  </span>
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                  <span className="inline-flex items-center gap-2">
                                    <CalendarDays
                                      size={14}
                                      className="text-slate-400"
                                    />
                                    {formatDate(organization.createdAt)}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Branches table */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-blue-700">
                          <GitBranch size={19} />
                        </div>

                        <div>
                          <h2 className="text-base font-semibold text-slate-950">
                            Branches
                          </h2>

                          <p className="mt-1 text-sm text-slate-500">
                            Branch ownership, user totals, and student totals.
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex w-fit items-center border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {report.branches.length} records
                      </span>
                    </div>

                    {report.branches.length === 0 ? (
                      <div className="px-6 py-14 text-center">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
                          <GitBranch size={20} />
                        </div>

                        <h3 className="mt-3 text-sm font-semibold text-slate-900">
                          No branches available
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Branch records will appear here when available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
                                Branch
                              </th>

                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Organization
                              </th>

                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Users
                              </th>

                              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Students
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {report.branches.map((branch) => (
                              <tr
                                key={branch.id}
                                className="transition-colors hover:bg-slate-50/80"
                              >
                                <td className="px-5 py-4 sm:px-6">
                                  <p className="text-sm font-medium text-slate-900">
                                    {branch.name}
                                  </p>

                                  <div className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center border border-blue-100 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                                      {branch.code}
                                    </span>

                                    <span className="max-w-xs truncate text-xs text-slate-400">
                                      ID: {branch.id}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-medium text-slate-700">
                                    {branch.organization?.name ?? '—'}
                                  </p>

                                  <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                                    {branch.organizationId}
                                  </p>
                                </td>

                                <td className="px-5 py-4 text-sm font-medium tabular-nums text-slate-700">
                                  {branch._count.users.toLocaleString('en-IN')}
                                </td>

                                <td className="px-5 py-4 text-sm font-medium tabular-nums text-slate-700">
                                  {branch._count.students.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Export footer */}
                  <div className="mt-6 flex flex-col gap-3 border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Export platform reports
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Download organization and branch data for offline
                        review. Exports use the report data currently loaded.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadExcel}
                        className="inline-flex min-h-9 items-center justify-center gap-2 border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download size={15} />
                        Excel
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPDF}
                        className="inline-flex min-h-9 items-center justify-center gap-2 border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download size={15} />
                        PDF
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 pb-3 text-xs leading-5 text-slate-400">
                    Report totals and records are provided by the Saanvika
                    backend. This page does not modify platform data.
                  </p>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
