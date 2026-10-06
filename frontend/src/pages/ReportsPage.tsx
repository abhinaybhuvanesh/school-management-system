import { useQuery } from '@tanstack/react-query'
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

export default function ReportsPage() {
  const {
    data,
    isLoading,
    isError,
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

    // Summary sheet
    const summaryData = [
      {
        Organizations: report.summary.organizations,
        Branches: report.summary.branches,
        Users: report.summary.users,
      },
    ]

    const summarySheet = XLSX.utils.json_to_sheet(summaryData)

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      'Summary',
    )

    // Organizations sheet
    const organizationsData = report.organizations.map(
      (organization) => ({
        Organization: organization.name,
        'Branch Count': organization._count.branches,
        Created: new Date(
          organization.createdAt,
        ).toLocaleDateString(),
        ID: organization.id,
      }),
    )

    const organizationsSheet =
      XLSX.utils.json_to_sheet(organizationsData)

    XLSX.utils.book_append_sheet(
      workbook,
      organizationsSheet,
      'Organizations',
    )

    // Branches sheet
    const branchesData = report.branches.map((branch) => ({
      Branch: branch.name,
      Code: branch.code,
      Organization: branch.organization.name,
      Users: branch._count.users,
      Students: branch._count.students,
      Created: new Date(
        branch.createdAt,
      ).toLocaleDateString(),
      ID: branch.id,
    }))

    const branchesSheet =
      XLSX.utils.json_to_sheet(branchesData)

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

    doc.setFontSize(18)
    doc.text('Saanvika Platform Report', 14, 20)

    doc.setFontSize(10)
    doc.text(
      `Generated: ${new Date().toLocaleDateString()}`,
      14,
      28,
    )

    // Summary
    autoTable(doc, {
      startY: 36,
      head: [['Metric', 'Count']],
      body: [
        [
          'Organizations',
          String(report.summary.organizations),
        ],
        [
          'Branches',
          String(report.summary.branches),
        ],
        [
          'Users',
          String(report.summary.users),
        ],
      ],
    })

    // Organizations
    autoTable(doc, {
      startY:
        (doc as any).lastAutoTable.finalY + 12,
      head: [
        [
          'Organization',
          'Branches',
          'Created',
        ],
      ],
      body: report.organizations.map(
        (organization) => [
          organization.name,
          String(organization._count.branches),
          new Date(
            organization.createdAt,
          ).toLocaleDateString(),
        ],
      ),
    })

    // Branches
    autoTable(doc, {
      startY:
        (doc as any).lastAutoTable.finalY + 12,
      head: [
        [
          'Branch',
          'Code',
          'Organization',
          'Users',
          'Students',
        ],
      ],
      body: report.branches.map((branch) => [
        branch.name,
        branch.code,
        branch.organization.name,
        String(branch._count.users),
        String(branch._count.students),
      ]),
    })

    doc.save('saanvika-platform-report.pdf')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
              {/* Header */}
              <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Platform management
                  </p>

                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    Reports
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    View platform-level reports and
                    organization and branch information from
                    the Saanvika management system.
                  </p>
                </div>

                {report && (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadExcel}
                      className="border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                      Download Excel
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      className="border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Download PDF
                    </button>
                  </div>
                )}
              </div>

              {/* Loading */}
              {isLoading && (
                <div className="mt-6 border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-sm text-slate-500">
                    Loading reports...
                  </p>
                </div>
              )}

              {/* Error */}
              {isError && (
                <div className="mt-6 border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    Could not load reports
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Please check the backend connection and try
                    again.
                  </p>
                </div>
              )}

              {/* Report data */}
              {!isLoading && !isError && report && (
                <>
                  {/* Summary */}
                  <section className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="border border-slate-200 bg-white p-6">
                      <p className="text-sm text-slate-500">
                        Organizations
                      </p>

                      <p className="mt-2 text-3xl font-semibold text-slate-950">
                        {report.summary.organizations}
                      </p>
                    </div>

                    <div className="border border-slate-200 bg-white p-6">
                      <p className="text-sm text-slate-500">
                        Branches
                      </p>

                      <p className="mt-2 text-3xl font-semibold text-slate-950">
                        {report.summary.branches}
                      </p>
                    </div>

                    <div className="border border-slate-200 bg-white p-6">
                      <p className="text-sm text-slate-500">
                        Users
                      </p>

                      <p className="mt-2 text-3xl font-semibold text-slate-950">
                        {report.summary.users}
                      </p>
                    </div>
                  </section>

                  {/* Organizations */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-5">
                      <h2 className="text-base font-semibold text-slate-950">
                        Organizations
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Organization-level platform information.
                      </p>
                    </div>

                    {report.organizations.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <p className="text-sm text-slate-500">
                          No organizations available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Organization
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Branches
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Created
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-200 bg-white">
                            {report.organizations.map(
                              (organization) => (
                                <tr
                                  key={organization.id}
                                >
                                  <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-slate-900">
                                      {organization.name}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      {organization.id}
                                    </p>
                                  </td>

                                  <td className="px-6 py-4 text-sm text-slate-700">
                                    {organization._count.branches}
                                  </td>

                                  <td className="px-6 py-4 text-sm text-slate-600">
                                    {new Date(
                                      organization.createdAt,
                                    ).toLocaleDateString()}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Branches */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-5">
                      <h2 className="text-base font-semibold text-slate-950">
                        Branches
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Branch-level platform information.
                      </p>
                    </div>

                    {report.branches.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <p className="text-sm text-slate-500">
                          No branches available.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Branch
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Organization
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Users
                              </th>

                              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Students
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-200 bg-white">
                            {report.branches.map((branch) => (
                              <tr key={branch.id}>
                                <td className="px-6 py-4">
                                  <p className="text-sm font-medium text-slate-900">
                                    {branch.name}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {branch.code}
                                  </p>
                                </td>

                                <td className="px-6 py-4 text-sm text-slate-700">
                                  {branch.organization.name}
                                </td>

                                <td className="px-6 py-4 text-sm text-slate-700">
                                  {branch._count.users}
                                </td>

                                <td className="px-6 py-4 text-sm text-slate-700">
                                  {branch._count.students}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}