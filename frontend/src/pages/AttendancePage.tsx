import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, Users, GraduationCap, Search, CheckCircle2,
  XCircle, Clock3, Save, UserCheck
} from 'lucide-react'

type Person = {
  id: string
  name: string
  code: string
  className?: string
}

type Status = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE'
type AttendanceMap = Record<string, Status>

const students: Person[] = [
  { id: 's1', name: 'Aarav Sharma', code: 'STU001', className: 'Class 8 - A' },
  { id: 's2', name: 'Ananya Reddy', code: 'STU002', className: 'Class 8 - A' },
  { id: 's3', name: 'Arjun Kumar', code: 'STU003', className: 'Class 8 - B' },
  { id: 's4', name: 'Diya Patel', code: 'STU004', className: 'Class 8 - B' },
  { id: 's5', name: 'Ishaan Rao', code: 'STU005', className: 'Class 9 - A' },
  { id: 's6', name: 'Kavya Reddy', code: 'STU006', className: 'Class 9 - A' },
  { id: 's7', name: 'Rohan Verma', code: 'STU007', className: 'Class 9 - B' },
  { id: 's8', name: 'Saanvi Das', code: 'STU008', className: 'Class 9 - B' },
  { id: 's9', name: 'Vihaan Singh', code: 'STU009', className: 'Class 10 - A' },
  { id: 's10', name: 'Meera Nair', code: 'STU010', className: 'Class 10 - A' },
]

const teachers: Person[] = [
  { id: 't1', name: 'Priya Sharma', code: 'TCH001' },
  { id: 't2', name: 'Rahul Reddy', code: 'TCH002' },
  { id: 't3', name: 'Sneha Kumar', code: 'TCH003' },
  { id: 't4', name: 'Vikram Rao', code: 'TCH004' },
  { id: 't5', name: 'Anjali Patel', code: 'TCH005' },
  { id: 't6', name: 'Kiran Das', code: 'TCH006' },
]

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const storageKey = (type: string, date: string) =>
  `school_attendance_${type}_${date}`

export default function AttendancePage() {
  const [type, setType] = useState<'students' | 'teachers'>('students')
  const [date, setDate] = useState(today())
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All Classes')
  const [attendance, setAttendance] = useState<AttendanceMap>({})
  const [saved, setSaved] = useState(false)

  const people = type === 'students' ? students : teachers

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey(type, date))
      setAttendance(stored ? JSON.parse(stored) : {})
    } catch {
      setAttendance({})
    }
    setSaved(false)
  }, [type, date])

  const classes = useMemo(
    () => ['All Classes', ...Array.from(new Set(students.map(p => p.className || '')))],
    []
  )

  const filtered = people.filter(person => {
    const matchesSearch =
      person.name.toLowerCase().includes(search.toLowerCase()) ||
      person.code.toLowerCase().includes(search.toLowerCase())
    const matchesClass =
      type === 'teachers' || classFilter === 'All Classes' ||
      person.className === classFilter
    return matchesSearch && matchesClass
  })

  const counts = {
    PRESENT: Object.values(attendance).filter(v => v === 'PRESENT').length,
    ABSENT: Object.values(attendance).filter(v => v === 'ABSENT').length,
    LATE: Object.values(attendance).filter(v => v === 'LATE').length,
    LEAVE: Object.values(attendance).filter(v => v === 'LEAVE').length,
  }

  const marked = Object.keys(attendance).length

  function mark(id: string, status: Status) {
    setAttendance(previous => ({ ...previous, [id]: status }))
    setSaved(false)
  }

  function markAllPresent() {
    setAttendance(previous => {
      const next = { ...previous }
      filtered.forEach(person => { next[person.id] = 'PRESENT' })
      return next
    })
    setSaved(false)
  }

  function saveAttendance() {
    localStorage.setItem(storageKey(type, date), JSON.stringify(attendance))
    setSaved(true)
  }

  const statusStyles: Record<Status, string> = {
    PRESENT: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    ABSENT: 'border-red-200 bg-red-50 text-red-700',
    LATE: 'border-amber-200 bg-amber-50 text-amber-700',
    LEAVE: 'border-blue-200 bg-blue-50 text-blue-700',
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              School administration
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Attendance</h1>
            <p className="mt-1 text-sm text-slate-500">
              Record and manage daily student and teacher attendance.
            </p>
          </div>
          <div className="flex items-center gap-2 border border-slate-200 bg-white px-3 py-2">
            <CalendarDays size={18} className="text-slate-500" />
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="text-sm text-slate-700 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Present', value: counts.PRESENT, icon: CheckCircle2, color: 'text-emerald-600' },
            { label: 'Absent', value: counts.ABSENT, icon: XCircle, color: 'text-red-600' },
            { label: 'Late', value: counts.LATE, icon: Clock3, color: 'text-amber-600' },
            { label: 'On Leave', value: counts.LEAVE, icon: UserCheck, color: 'text-blue-600' },
          ].map(item => {
            const Icon = item.icon
            return (
              <div key={item.label} className="border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <Icon size={19} className={item.color} />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
            )
          })}
        </div>

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <div className="flex gap-2">
              <button
                onClick={() => { setType('students'); setSearch(''); setClassFilter('All Classes') }}
                className={`flex items-center gap-2 border px-4 py-2 text-sm font-medium ${type === 'students' ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <Users size={17} /> Students
              </button>
              <button
                onClick={() => { setType('teachers'); setSearch(''); setClassFilter('All Classes') }}
                className={`flex items-center gap-2 border px-4 py-2 text-sm font-medium ${type === 'teachers' ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <GraduationCap size={17} /> Teachers
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {type === 'students' && (
                <select
                  value={classFilter}
                  onChange={e => setClassFilter(e.target.value)}
                  className="h-10 border border-slate-200 bg-white px-3 text-sm text-slate-700"
                >
                  {classes.map(c => <option key={c}>{c}</option>)}
                </select>
              )}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search name or ID"
                  className="h-10 w-full border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-600 sm:w-56"
                />
              </div>
              <button
                onClick={markAllPresent}
                className="h-10 border border-emerald-200 px-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
              >
                Mark all present
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-medium text-slate-700">
              {type === 'students' ? 'Student attendance' : 'Teacher attendance'}
            </p>
            <p className="text-xs text-slate-500">{marked} of {people.length} marked</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">ID</th>
                  {type === 'students' && <th className="px-5 py-3 font-semibold">Class</th>}
                  <th className="px-5 py-3 font-semibold">Attendance status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(person => (
                  <tr key={person.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 text-sm font-medium text-slate-800">{person.name}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{person.code}</td>
                    {type === 'students' && <td className="px-5 py-4 text-sm text-slate-600">{person.className}</td>}
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] as Status[]).map(status => (
                          <button
                            key={status}
                            onClick={() => mark(person.id, status)}
                            className={`border px-2.5 py-1.5 text-xs font-semibold transition ${attendance[person.id] === status ? statusStyles[status] + ' ring-1 ring-current' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}
                          >
                            {status === 'LEAVE' ? 'Leave' : status.charAt(0) + status.slice(1).toLowerCase()}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={type === 'students' ? 4 : 3} className="px-5 py-10 text-center text-sm text-slate-500">No matching records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-slate-200 p-4 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Attendance is stored locally in this browser for demo purposes.
            </p>
            <button
              onClick={saveAttendance}
              disabled={marked === 0}
              className="inline-flex items-center justify-center gap-2 bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} /> Save attendance
            </button>
          </div>
          {saved && (
            <div className="border-t border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              Attendance saved successfully for {date}.
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
