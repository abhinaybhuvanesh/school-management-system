import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { getDemoOrganizations } from '../lib/platformDemoStore'

type Organization = {
  id: string
  name: string
  _count: { branches: number }
}

export default function DashboardPage() {
  const [refresh, setRefresh] = useState(0)
  const organizations = useMemo(
    () => getDemoOrganizations() as Organization[],
    [refresh],
  )
  const branches = organizations.reduce((sum, item) => sum + item._count.branches, 0)
  const users = Number(localStorage.getItem('school_demo_user_count') || 8)

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
            <div className="mx-auto w-full max-w-[1440px]">
              <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1954A8]">Platform administration</p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Dashboard</h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Manage institutions, monitor branch coverage, and oversee platform access from one place.</p>
                </div>
                <button type="button" onClick={() => setRefresh(value => value + 1)} className="min-h-10 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Refresh data</button>
              </header>

              <section className="mt-7">
                <h2 className="text-base font-semibold text-slate-950">Platform overview</h2>
                <p className="mt-1 text-sm text-slate-500">Current demo records stored in this browser.</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[
                    { title: 'Organizations', value: organizations.length, detail: 'Registered institutions', path: '/organizations', marker: 'O' },
                    { title: 'Branches', value: branches, detail: 'Across all organizations', path: '/branches', marker: 'B' },
                    { title: 'Users', value: users, detail: 'Demo platform users', path: '/users', marker: 'U' },
                  ].map(item => (
                    <Link key={item.title} to={item.path} className="border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-600">{item.title}</p>
                        <span className="flex h-9 w-9 items-center justify-center border border-slate-200 bg-slate-50 text-sm font-semibold text-[#1954A8]">{item.marker}</span>
                      </div>
                      <p className="mt-4 text-3xl font-semibold text-slate-950">{item.value}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                    </Link>
                  ))}
                </div>
              </section>

              <section className="mt-8 border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200 p-5">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">Organizations</h2>
                    <p className="mt-1 text-sm text-slate-500">Approved institutions in this demo.</p>
                  </div>
                  <Link to="/organizations" className="text-sm font-medium text-[#1954A8] hover:underline">View all</Link>
                </div>
                {organizations.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">No approved organizations yet. Approve an institution request to see it here.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr><th className="px-5 py-3">Institution</th><th className="px-5 py-3 text-right">Branches</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {organizations.map(item => (
                          <tr key={item.id}>
                            <td className="px-5 py-4"><p className="text-sm font-medium text-slate-900">{item.name}</p><p className="mt-1 font-mono text-xs text-slate-500">{item.id}</p></td>
                            <td className="px-5 py-4 text-right text-sm">{item._count.branches}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
              <p className="mt-4 text-xs text-slate-400">Demo mode: platform overview data is saved in this browser.</p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
