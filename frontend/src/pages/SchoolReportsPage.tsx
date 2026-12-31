import { useMemo, useState } from 'react'
import { Download, Users, GraduationCap, CalendarCheck, BookOpen, FileSpreadsheet } from 'lucide-react'

function readStorage(key: string): unknown {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

function collectionCount(key: string): number {
  const value = readStorage(key)
  return Array.isArray(value) ? value.length : 0
}

function downloadCSV(filename: string, rows: string[][]) {
  const csv = rows.map(row =>
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function getAttendance() {
  const records: { type: string; date: string; present: number; absent: number; late: number; leave: number; total: number }[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || !key.startsWith('school_attendance_')) continue
    const value = readStorage(key)
    if (!value || typeof value !== 'object') continue
    const statuses = Object.values(value as Record<string, string>)
    records.push({
      type: key.includes('_teachers_') ? 'Teachers' : 'Students',
      date: key.split('_').pop() || '',
      present: statuses.filter(s => s === 'PRESENT').length,
      absent: statuses.filter(s => s === 'ABSENT').length,
      late: statuses.filter(s => s === 'LATE').length,
      leave: statuses.filter(s => s === 'LEAVE').length,
      total: statuses.length,
    })
  }
  return records.sort((a, b) => b.date.localeCompare(a.date))
}

export default function SchoolReportsPage() {
  const [range, setRange] = useState('all')
  const students = collectionCount('school_demo_students_v1')
  const teachers = collectionCount('school_demo_teachers_v1')
  const exams = (readStorage('school_demo_examinations_v1') as { id: string; name: string; className: string; subject: string; date: string; maxMarks: number }[] | null) || []
  const marks = (readStorage('school_demo_exam_marks_v1') as Record<string, Record<string, number | ''>> | null) || {}
  const attendance = useMemo(() => getAttendance(), [])

  const filteredAttendance = attendance.filter(record => {
    if (range === 'all') return true
    const days = Number(range)
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    return record.date >= cutoff.toISOString().slice(0, 10)
  })

  const attendanceTotals = filteredAttendance.reduce(
    (total, record) => ({
      present: total.present + record.present,
      absent: total.absent + record.absent,
      late: total.late + record.late,
      leave: total.leave + record.leave,
      total: total.total + record.total,
    }),
    { present: 0, absent: 0, late: 0, leave: 0, total: 0 }
  )

  const percentage = attendanceTotals.total
    ? Math.round(attendanceTotals.present / attendanceTotals.total * 100)
    : 0

  const markRows = exams.map(exam => {
    const values = Object.values(marks[exam.id] || {}).filter(v => v !== '') as number[]
    const average = values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null
    return { ...exam, entered: values.length, average }
  })

  const totalMarksEntered = markRows.reduce((sum, exam) => sum + exam.entered, 0)
  const feeKeys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) || '')
    .filter(key => key.toLowerCase().includes('fee') && key.toLowerCase().includes('demo'))

  function exportAttendance() {
    downloadCSV('attendance-report.csv', [
      ['Date', 'Category', 'Present', 'Absent', 'Late', 'Leave', 'Marked'],
      ...filteredAttendance.map(r => [r.date, r.type, String(r.present), String(r.absent), String(r.late), String(r.leave), String(r.total)]),
    ])
  }

  function exportExams() {
    downloadCSV('examination-report.csv', [
      ['Examination', 'Class', 'Subject', 'Date', 'Maximum Marks', 'Marks Entered', 'Average Marks'],
      ...markRows.map(e => [e.name, e.className, e.subject, e.date, String(e.maxMarks), String(e.entered), e.average === null ? '' : e.average.toFixed(2)]),
    ])
  }

  function exportOverview() {
    downloadCSV('school-overview-report.csv', [
      ['Metric', 'Value'],
      ['Students', String(students)],
      ['Teachers', String(teachers)],
      ['Examinations', String(exams.length)],
      ['Marks entered', String(totalMarksEntered)],
      ['Attendance records', String(filteredAttendance.length)],
      ['Attendance percentage', `${percentage}%`],
    ])
  }

  const cards = [
    { label: 'Students', value: students, icon: Users, note: 'Records in local demo storage' },
    { label: 'Teachers', value: teachers, icon: GraduationCap, note: 'Records in local demo storage' },
    { label: 'Examinations', value: exams.length, icon: BookOpen, note: 'Examinations created' },
    { label: 'Marks entered', value: totalMarksEntered, icon: FileSpreadsheet, note: 'Student marks recorded' },
  ]

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">School administration</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Reports</h1>
            <p className="mt-1 text-sm text-slate-500">Review school activity and export your demo reports.</p>
          </div>
          <button onClick={exportOverview} className="inline-flex items-center justify-center gap-2 bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
            <Download size={17} /> Export overview
          </button>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(card => {
            const Icon = card.icon
            return <div key={card.label} className="border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <Icon size={19} className="text-blue-700" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.note}</p>
            </div>
          })}
        </div>

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">Attendance report</h2>
              <p className="mt-1 text-xs text-slate-500">Summary of attendance entries saved from the Attendance module.</p>
            </div>
            <div className="flex gap-2">
              <select value={range} onChange={e => setRange(e.target.value)} className="h-10 border border-slate-200 px-3 text-sm">
                <option value="all">All dates</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
              <button onClick={exportAttendance} className="inline-flex items-center gap-2 border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download size={15} /> CSV</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-5">
            {[
              ['Marked', attendanceTotals.total],
              ['Present', attendanceTotals.present],
              ['Absent', attendanceTotals.absent],
              ['Late', attendanceTotals.late],
              ['Leave', attendanceTotals.leave],
            ].map(([label, value]) => <div key={String(label)} className="bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
            </div>)}
          </div>
          <div className="px-4 pb-4">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-600">Present percentage</span>
              <strong className="text-slate-900">{percentage}%</strong>
            </div>
            <div className="h-2 overflow-hidden bg-slate-100">
              <div className="h-full bg-emerald-500" style={{ width: `${percentage}%` }} />
            </div>
          </div>
          {filteredAttendance.length ? (
            <div className="overflow-x-auto border-t border-slate-100">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Present</th><th className="px-4 py-3">Absent</th><th className="px-4 py-3">Late</th><th className="px-4 py-3">Leave</th></tr></thead>
                <tbody className="divide-y divide-slate-100">{filteredAttendance.map((r, i) => <tr key={`${r.date}-${r.type}-${i}`}><td className="px-4 py-3">{r.date}</td><td className="px-4 py-3">{r.type}</td><td className="px-4 py-3 text-emerald-700">{r.present}</td><td className="px-4 py-3 text-red-600">{r.absent}</td><td className="px-4 py-3">{r.late}</td><td className="px-4 py-3">{r.leave}</td></tr>)}</tbody>
              </table>
            </div>
          ) : <p className="px-4 pb-5 text-sm text-slate-500">No saved attendance records found for this date range.</p>}
        </section>

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">Examination performance</h2>
              <p className="mt-1 text-xs text-slate-500">Marks entry progress and average marks for each examination.</p>
            </div>
            <button onClick={exportExams} className="inline-flex items-center gap-2 border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download size={15} /> Export CSV</button>
          </div>
          {markRows.length ? <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Examination</th><th className="px-4 py-3">Class</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Marks entered</th><th className="px-4 py-3">Average</th></tr></thead>
              <tbody className="divide-y divide-slate-100">{markRows.map(exam => <tr key={exam.id}><td className="px-4 py-3 font-medium">{exam.name}</td><td className="px-4 py-3">{exam.className}</td><td className="px-4 py-3">{exam.subject}</td><td className="px-4 py-3">{exam.date}</td><td className="px-4 py-3">{exam.entered}</td><td className="px-4 py-3">{exam.average === null ? '—' : `${exam.average.toFixed(1)} / ${exam.maxMarks}`}</td></tr>)}</tbody>
            </table>
          </div> : <p className="p-5 text-sm text-slate-500">No examinations created yet.</p>}
        </section>

        <section className="border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2"><CalendarCheck size={19} className="text-blue-700" /><h2 className="font-semibold text-slate-900">Other report sources</h2></div>
          <p className="mt-2 text-sm text-slate-500">Fee and library data will appear here when their modules expose structured demo records. No totals are invented.</p>
          <p className="mt-3 text-xs text-slate-400">Detected fee-related demo storage keys: {feeKeys.length}</p>
        </section>

        <p className="text-xs text-slate-500">Demo mode: reports use data stored in this browser. They are not connected to a live school database.</p>
      </div>
    </main>
  )
}
