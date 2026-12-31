import { useMemo, useState } from 'react'
import { Plus, ClipboardList, Search, Save, Trash2, X } from 'lucide-react'

type Exam = {
  id: string
  name: string
  className: string
  subject: string
  date: string
  maxMarks: number
}

type MarkRecord = Record<string, number | ''>

const KEY = 'school_demo_examinations_v1'
const MARKS_KEY = 'school_demo_exam_marks_v1'

const demoStudents = [
  { id: 'STU001', name: 'Aarav Sharma', className: 'Class 8 - A' },
  { id: 'STU002', name: 'Ananya Reddy', className: 'Class 8 - A' },
  { id: 'STU003', name: 'Arjun Kumar', className: 'Class 8 - B' },
  { id: 'STU004', name: 'Diya Patel', className: 'Class 8 - B' },
  { id: 'STU005', name: 'Ishaan Rao', className: 'Class 9 - A' },
  { id: 'STU006', name: 'Kavya Reddy', className: 'Class 9 - A' },
  { id: 'STU007', name: 'Rohan Verma', className: 'Class 9 - B' },
  { id: 'STU008', name: 'Saanvi Das', className: 'Class 9 - B' },
  { id: 'STU009', name: 'Vihaan Singh', className: 'Class 10 - A' },
  { id: 'STU010', name: 'Meera Nair', className: 'Class 10 - A' },
]

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

function grade(mark: number, max: number) {
  const percent = max > 0 ? mark / max * 100 : 0
  if (percent >= 90) return 'A+'
  if (percent >= 80) return 'A'
  if (percent >= 70) return 'B'
  if (percent >= 60) return 'C'
  if (percent >= 50) return 'D'
  if (percent >= 35) return 'E'
  return 'F'
}

export default function ExaminationsPage() {
  const [exams, setExams] = useState<Exam[]>(() => read(KEY, []))
  const [marks, setMarks] = useState<Record<string, MarkRecord>>(() => read(MARKS_KEY, {}))
  const [selected, setSelected] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    name: '', className: 'Class 8 - A', subject: 'Mathematics',
    date: new Date().toISOString().slice(0, 10), maxMarks: '100',
  })
  const [message, setMessage] = useState('')

  const activeExam = exams.find(exam => exam.id === selected)
  const students = useMemo(
    () => demoStudents.filter(student => !activeExam || student.className === activeExam.className),
    [activeExam]
  )
  const filteredExams = exams.filter(exam =>
    `${exam.name} ${exam.subject} ${exam.className}`.toLowerCase().includes(search.toLowerCase())
  )

  function saveExams(next: Exam[]) {
    setExams(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  function createExam(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const max = Number(form.maxMarks)
    if (!form.name.trim() || !form.subject.trim() || max < 1 || max > 1000) {
      setMessage('Enter valid examination details and maximum marks.')
      return
    }
    const exam: Exam = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      name: form.name.trim(),
      className: form.className,
      subject: form.subject.trim(),
      date: form.date,
      maxMarks: max,
    }
    saveExams([...exams, exam])
    setSelected(exam.id)
    setShowForm(false)
    setMessage('Examination created successfully.')
  }

  function updateMark(studentId: string, value: string) {
    if (!activeExam) return
    const number = value === '' ? '' : Number(value)
    if (number !== '' && (!Number.isFinite(number) || number < 0 || number > activeExam.maxMarks)) return
    const next: Record<string, MarkRecord> = {
      ...marks,
      [activeExam.id]: { ...(marks[activeExam.id] || {}), [studentId]: number },
    }
    setMarks(next)
    localStorage.setItem(MARKS_KEY, JSON.stringify(next))
    setMessage('')
  }

  function deleteExam(id: string) {
    if (!window.confirm('Delete this examination and its marks?')) return
    const next = exams.filter(exam => exam.id !== id)
    saveExams(next)
    const nextMarks = { ...marks }
    delete nextMarks[id]
    setMarks(nextMarks)
    localStorage.setItem(MARKS_KEY, JSON.stringify(nextMarks))
    if (selected === id) setSelected('')
  }

  const entered = activeExam
    ? students.filter(student => marks[activeExam.id]?.[student.id] !== undefined && marks[activeExam.id]?.[student.id] !== '').length
    : 0

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">School administration</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Examinations</h1>
            <p className="mt-1 text-sm text-slate-500">Create exams, enter marks and review student results.</p>
          </div>
          <button onClick={() => { setShowForm(true); setMessage('') }} className="inline-flex items-center justify-center gap-2 bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
            <Plus size={17} /> Create examination
          </button>
        </header>

        {message && <p className="border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{message}</p>}

        {showForm && (
          <section className="border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">New examination</h2>
              <button onClick={() => setShowForm(false)} aria-label="Close form"><X size={19} /></button>
            </div>
            <form onSubmit={createExam} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm text-slate-600">Examination name
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Unit Test 1" className="mt-1 h-10 w-full border border-slate-200 px-3 text-slate-800" />
              </label>
              <label className="text-sm text-slate-600">Class
                <select value={form.className} onChange={e => setForm({ ...form, className: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3 text-slate-800">
                  {['Class 8 - A','Class 8 - B','Class 9 - A','Class 9 - B','Class 10 - A'].map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="text-sm text-slate-600">Subject
                <input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3 text-slate-800" />
              </label>
              <label className="text-sm text-slate-600">Exam date
                <input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3 text-slate-800" />
              </label>
              <label className="text-sm text-slate-600">Maximum marks
                <input required type="number" min="1" max="1000" value={form.maxMarks} onChange={e => setForm({ ...form, maxMarks: e.target.value })} className="mt-1 h-10 w-full border border-slate-200 px-3 text-slate-800" />
              </label>
              <div className="flex items-end">
                <button type="submit" className="h-10 bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800">Save examination</button>
              </div>
            </form>
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Total examinations</p><p className="mt-2 text-2xl font-bold text-slate-900">{exams.length}</p></div>
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Classes covered</p><p className="mt-2 text-2xl font-bold text-slate-900">{new Set(exams.map(e => e.className)).size}</p></div>
          <div className="border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Marks entered</p><p className="mt-2 text-2xl font-bold text-slate-900">{Object.values(marks).reduce((sum, record) => sum + Object.values(record).filter(v => v !== '').length, 0)}</p></div>
        </div>

        <section className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <h2 className="font-semibold text-slate-900">Examination list</h2>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search examinations" className="h-10 border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-600" />
            </div>
          </div>
          {filteredExams.length ? (
            <div className="divide-y divide-slate-100">
              {filteredExams.map(exam => (
                <div key={exam.id} className={`flex flex-wrap items-center justify-between gap-3 px-4 py-4 ${selected === exam.id ? 'bg-blue-50/60' : ''}`}>
                  <button onClick={() => setSelected(exam.id)} className="min-w-0 text-left">
                    <p className="font-medium text-slate-800">{exam.name} · {exam.subject}</p>
                    <p className="mt-1 text-xs text-slate-500">{exam.className} · {exam.date} · Max {exam.maxMarks} marks</p>
                  </button>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setSelected(exam.id)} className="border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">Enter marks</button>
                    <button onClick={() => deleteExam(exam.id)} aria-label="Delete examination" className="p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : <div className="px-5 py-12 text-center"><ClipboardList className="mx-auto text-slate-300" size={32} /><p className="mt-3 text-sm text-slate-500">{exams.length ? 'No matching examinations.' : 'No examinations created yet. Create your first examination.'}</p></div>}
        </section>

        {activeExam && (
          <section className="border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
              <div>
                <h2 className="font-semibold text-slate-900">{activeExam.name} · Marks entry</h2>
                <p className="mt-1 text-xs text-slate-500">{activeExam.className} · {activeExam.subject} · Maximum {activeExam.maxMarks} marks</p>
              </div>
              <p className="text-sm text-slate-500">{entered} / {students.length} marks entered</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Student ID</th><th className="px-5 py-3">Marks</th><th className="px-5 py-3">Percentage</th><th className="px-5 py-3">Grade</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map(student => {
                    const value = marks[activeExam.id]?.[student.id] ?? ''
                    const numeric = value === '' ? null : Number(value)
                    const percent = numeric === null ? null : numeric / activeExam.maxMarks * 100
                    return <tr key={student.id}>
                      <td className="px-5 py-4 text-sm font-medium text-slate-800">{student.name}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">{student.id}</td>
                      <td className="px-5 py-4"><input type="number" min="0" max={activeExam.maxMarks} value={value} onChange={e => updateMark(student.id, e.target.value)} placeholder={`/${activeExam.maxMarks}`} className="h-9 w-24 border border-slate-200 px-2 text-sm outline-none focus:border-blue-600" /></td>
                      <td className="px-5 py-4 text-sm text-slate-600">{percent === null ? '—' : `${percent.toFixed(1)}%`}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">{numeric === null ? '—' : grade(numeric, activeExam.maxMarks)}</td>
                    </tr>
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500"><Save size={14} className="mr-1 inline" /> Marks are saved automatically in this browser as you enter them.</div>
          </section>
        )}
        <p className="text-xs text-slate-500">Demo mode: examinations and marks are stored in this browser only.</p>
      </div>
    </main>
  )
}
