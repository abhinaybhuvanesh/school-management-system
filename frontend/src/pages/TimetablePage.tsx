import { useState } from 'react'
import { Plus, CalendarDays, Trash2, Pencil, X, Clock } from 'lucide-react'

type Entry = {
  id: string
  day: string
  className: string
  period: string
  start: string
  end: string
  subject: string
  teacher: string
  room: string
}

const KEY = 'school_demo_timetable_v1'
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const CLASSES = ['Class 8 - A', 'Class 8 - B', 'Class 9 - A', 'Class 9 - B', 'Class 10 - A']
const PERIODS = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8']

const initial: Entry[] = [
  { id: '1', day: 'Monday', className: 'Class 8 - A', period: 'Period 1', start: '09:00', end: '09:45', subject: 'Mathematics', teacher: 'Priya Sharma', room: 'Room 101' },
  { id: '2', day: 'Monday', className: 'Class 8 - A', period: 'Period 2', start: '09:45', end: '10:30', subject: 'English', teacher: 'Rahul Reddy', room: 'Room 101' },
  { id: '3', day: 'Monday', className: 'Class 8 - A', period: 'Period 3', start: '10:45', end: '11:30', subject: 'Science', teacher: 'Sneha Kumar', room: 'Room 101' },
  { id: '4', day: 'Tuesday', className: 'Class 8 - A', period: 'Period 1', start: '09:00', end: '09:45', subject: 'English', teacher: 'Rahul Reddy', room: 'Room 101' },
  { id: '5', day: 'Wednesday', className: 'Class 8 - A', period: 'Period 1', start: '09:00', end: '09:45', subject: 'Science', teacher: 'Sneha Kumar', room: 'Room 101' },
]

function load(): Entry[] {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? JSON.parse(saved) as Entry[] : initial
  } catch {
    return initial
  }
}

const emptyForm = {
  day: 'Monday', className: 'Class 8 - A', period: 'Period 1',
  start: '09:00', end: '09:45', subject: '', teacher: '', room: '',
}

export default function TimetablePage() {
  const [entries, setEntries] = useState<Entry[]>(load)
  const [className, setClassName] = useState(CLASSES[0])
  const [day, setDay] = useState('Monday')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')

  const visible = entries.filter(e => e.className === className && e.day === day)
  const sorted = [...visible].sort((a, b) => a.period.localeCompare(b.period))

  function persist(next: Entry[]) {
    setEntries(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm, className, day })
    setShowForm(true)
    setMessage('')
  }

  function openEdit(entry: Entry) {
    setEditing(entry.id)
    setForm({
      day: entry.day, className: entry.className, period: entry.period,
      start: entry.start, end: entry.end, subject: entry.subject,
      teacher: entry.teacher, room: entry.room,
    })
    setShowForm(true)
    setMessage('')
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.start >= form.end) {
      setMessage('Period end time must be later than start time.')
      return
    }
    const duplicate = entries.some(e =>
      e.id !== editing && e.day === form.day &&
      e.className === form.className && e.period === form.period
    )
    if (duplicate) {
      setMessage('This class already has a timetable entry for that period.')
      return
    }
    const entry: Entry = {
      ...form,
      id: editing || globalThis.crypto?.randomUUID?.() || String(Date.now()),
    }
    persist(editing
      ? entries.map(e => e.id === editing ? entry : e)
      : [...entries, entry])
    setClassName(form.className)
    setDay(form.day)
    setShowForm(false)
    setMessage(editing ? 'Timetable entry updated.' : 'Timetable entry added.')
  }

  function remove(id: string) {
    if (!window.confirm('Delete this timetable entry?')) return
    persist(entries.filter(e => e.id !== id))
    setMessage('Timetable entry deleted.')
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">School administration</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Timetable</h1>
            <p className="mt-1 text-sm text-slate-500">Manage class schedules, subjects and teacher assignments.</p>
          </div>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
            <Plus size={17} /> Add timetable entry
          </button>
        </header>

        {message && <p className="border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{message}</p>}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Scheduled periods</p><p className="mt-2 text-2xl font-bold text-slate-900">{entries.length}</p></div>
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Classes scheduled</p><p className="mt-2 text-2xl font-bold text-slate-900">{new Set(entries.map(e => e.className)).size}</p></div>
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">School days</p><p className="mt-2 text-2xl font-bold text-slate-900">6</p></div>
        </div>

        {showForm && (
          <section className="border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">{editing ? 'Edit timetable entry' : 'Add timetable entry'}</h2>
              <button onClick={() => setShowForm(false)} aria-label="Close"><X size={19} /></button>
            </div>
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-sm text-slate-600">Class
                <select value={form.className} onChange={e => setForm({ ...form, className: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3">{CLASSES.map(c => <option key={c}>{c}</option>)}</select>
              </label>
              <label className="text-sm text-slate-600">Day
                <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3">{DAYS.map(d => <option key={d}>{d}</option>)}</select>
              </label>
              <label className="text-sm text-slate-600">Period
                <select value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3">{PERIODS.map(p => <option key={p}>{p}</option>)}</select>
              </label>
              <label className="text-sm text-slate-600">Subject
                <input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Mathematics" className="mt-1 h-10 w-full border border-slate-200 px-3" />
              </label>
              <label className="text-sm text-slate-600">Teacher
                <input required value={form.teacher} onChange={e => setForm({ ...form, teacher: e.target.value })} placeholder="Teacher name" className="mt-1 h-10 w-full border border-slate-200 px-3" />
              </label>
              <label className="text-sm text-slate-600">Room
                <input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} placeholder="e.g. Room 101" className="mt-1 h-10 w-full border border-slate-200 px-3" />
              </label>
              <label className="text-sm text-slate-600">Start time
                <input required type="time" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3" />
              </label>
              <label className="text-sm text-slate-600">End time
                <input required type="time" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3" />
              </label>
              <div className="flex items-end"><button type="submit" className="h-10 bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800">{editing ? 'Update entry' : 'Save entry'}</button></div>
            </form>
          </section>
        )}

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">Class timetable</h2>
              <p className="mt-1 text-xs text-slate-500">Choose a class and weekday to view its schedule.</p>
            </div>
            <select value={className} onChange={e => setClassName(e.target.value)} className="h-10 border border-slate-200 bg-white px-3 text-sm">{CLASSES.map(c => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-3">
            {DAYS.map(d => <button key={d} onClick={() => setDay(d)} className={`whitespace-nowrap border px-4 py-2 text-sm font-medium ${day === d ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{d}</button>)}
          </div>
          <div className="divide-y divide-slate-100">
            {sorted.length ? sorted.map(entry => (
              <div key={entry.id} className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="min-w-24 bg-slate-50 px-3 py-2 text-center">
                    <p className="text-xs font-semibold text-slate-700">{entry.period}</p>
                    <p className="mt-1 text-xs text-slate-500">{entry.start}–{entry.end}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{entry.subject}</p>
                    <p className="mt-1 text-sm text-slate-500">{entry.teacher}{entry.room ? ` · ${entry.room}` : ''}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(entry)} className="inline-flex items-center gap-1 border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"><Pencil size={14} /> Edit</button>
                  <button onClick={() => remove(entry.id)} className="inline-flex items-center gap-1 border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"><Trash2 size={14} /> Delete</button>
                </div>
              </div>
            )) : <div className="px-5 py-12 text-center"><CalendarDays size={32} className="mx-auto text-slate-300" /><p className="mt-3 text-sm text-slate-500">No periods scheduled for {className} on {day}.</p><button onClick={openCreate} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">Add a period</button></div>}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500"><Clock size={14} /> Timetable changes are saved automatically in this browser.</div>
        </section>
        <p className="text-xs text-slate-500">Demo mode: timetable records are stored locally in this browser.</p>
      </div>
    </main>
  )
}
