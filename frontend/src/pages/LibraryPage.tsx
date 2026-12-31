import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createLibraryBook,
  getLibraryBooks,
  getLibraryDashboard,
  getLibraryInventory,
  getLibraryIssues,
  getOverdueLibraryIssues,
  issueLibraryBook,
  returnLibraryBook,
  updateLibraryBook,
  type LibraryBook,
  type LibraryDashboard,
  type LibraryIssue,
} from '../features/library/libraryService'
import {
  getAllStudents,
  getBranches,
  type Branch,
  type StudentLookup,
} from '../features/fees/feeService'

type Tab = 'Books' | 'Inventory' | 'Issue & Return' | 'Overdue'

const inputClass = 'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
const buttonClass = 'rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50'
const secondaryButtonClass = 'rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50'
const emptyBookForm = { title: '', author: '', isbn: '', category: '', totalCopies: '1' }

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dateAfterDays = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dateOnly = (value?: string | null) => value ? value.slice(0, 10) : '—'
const studentLabel = (s: StudentLookup) => `${s.firstName} ${s.lastName ?? ''}`.trim()

export default function LibraryPage() {
  const [books, setBooks] = useState<LibraryBook[]>([])
  const [inventory, setInventory] = useState<LibraryBook[]>([])
  const [issues, setIssues] = useState<LibraryIssue[]>([])
  const [overdueIssues, setOverdueIssues] = useState<LibraryIssue[]>([])
  const [students, setStudents] = useState<StudentLookup[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [dashboard, setDashboard] = useState<LibraryDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [issueSearch, setIssueSearch] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('Books')
  const [showBookForm, setShowBookForm] = useState(false)
  const [editingBookId, setEditingBookId] = useState<string | null>(null)
  const [selectedBranchId, setSelectedBranchId] = useState('')
  const [message, setMessage] = useState('')
  const [bookForm, setBookForm] = useState(emptyBookForm)
  const [issueForm, setIssueForm] = useState({ studentId: '', bookId: '', dueDate: dateAfterDays(14) })
  const selectedBook = books.find(book => book.id === issueForm.bookId)
  const eligibleStudents = useMemo(() => {
  if (!issueForm.bookId) return []

  return students.filter(student => {
    const status = String(student.status ?? '').trim().toUpperCase()
    return status === 'ACTIVE' || status === ''
  })
}, [students, issueForm.bookId])
  console.log('Selected book:', selectedBook)
console.log('Students loaded:', students.length)
console.log('Eligible students:', eligibleStudents.length)
console.log(
  'Student branch IDs:',
  students.map(student => ({
    name: `${student.firstName} ${student.lastName ?? ''}`.trim(),
    status: student.status,
    branchId: student.branchId,
  }))
)

  const loadLibrary = useCallback(async (showLoading = true) => {
    
    if (showLoading) setLoading(true)
    try {
      const [bookResult, inventoryResult, issueResult, overdueResult, dashboardResult] = await Promise.all([
        getLibraryBooks({ limit: 100 }),
        getLibraryInventory({ limit: 100 }),
        getLibraryIssues({ status: 'ISSUED', limit: 100 }),
        getOverdueLibraryIssues(),
        getLibraryDashboard(),
      ])
      setBooks(bookResult.books)
      setInventory(inventoryResult.items)
      setIssues(issueResult.issues)
      setOverdueIssues(overdueResult)
      setDashboard(dashboardResult)
    } catch (error) {
      console.error('Failed to load library data:', error)
      setMessage('Could not load library data. Check the backend, login, and your access permissions.')
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [])

  useEffect(() => {
  void loadLibrary()

  Promise.all([getAllStudents(), getBranches()])
    .then(([studentList, branchList]) => {

      setStudents(studentList)
      setBranches(branchList)

console.log(
  'Library students:',
  studentList.map(student => ({
    name: `${student.firstName} ${student.lastName ?? ''}`.trim(),
    status: student.status,
    branchId: student.branchId,
  })),
)

console.log(
  'Library branches:',
  branchList.map(branch => ({
    id: branch.id,
    name: branch.name,
  })),
)

console.log('Library books at initial load:', books)



      if (branchList.length === 1) {
        setSelectedBranchId(branchList[0].id)
      }
    })
    .catch(error => {
      console.error('Failed to load students or branches:', error)
      setMessage('Could not load students or branches. Check your access permissions.')
    })
}, [loadLibrary])

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter(b => `${b.title} ${b.author} ${b.isbn ?? ''} ${b.category}`.toLowerCase().includes(q))
  }, [books, search])

  const activeIssues = issues.filter(issue => !issue.returnedAt)
  const issueMatches = (issue: LibraryIssue) => {
    const student = issue.student ?? students.find(s => s.id === issue.studentId)
    const name = student ? `${student.firstName} ${student.lastName ?? ''}`.trim() : 'Unknown student'
    const admission = student && 'admissionNumber' in student ? student.admissionNumber : issue.studentId
    const title = issue.book?.title ?? books.find(b => b.id === issue.bookId)?.title ?? ''
    return `${name} ${admission} ${title}`.toLowerCase().includes(issueSearch.trim().toLowerCase())
  }
  const filteredIssues = activeIssues.filter(issueMatches)
  const filteredOverdueIssues = overdueIssues.filter(issueMatches)

  function openAddBook() {
    setEditingBookId(null)
    setBookForm(emptyBookForm)
    setShowBookForm(true)
    setMessage('')
  }

  function openEditBook(book: LibraryBook) {
    setEditingBookId(book.id)
    setBookForm({ title: book.title, author: book.author, isbn: book.isbn ?? '', category: book.category, totalCopies: String(book.totalCopies) })
    setShowBookForm(true)
    setMessage('')
  }

  async function saveBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = bookForm.title.trim()
    const author = bookForm.author.trim()
    const isbn = bookForm.isbn.trim()
    const category = bookForm.category.trim()
    const totalCopies = Number(bookForm.totalCopies)

    if (!title || !author || !category) {
      setMessage('Please fill in all required book fields.')
      return
    }
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      setMessage('Total copies must be a positive whole number.')
      return
    }
    if (!editingBookId && !selectedBranchId) {
      setMessage('Select the correct branch before adding a book.')
      return
    }

    setSaving(true)
    setMessage('')
    try {
      if (editingBookId) {
        await updateLibraryBook(editingBookId, { title, author, isbn: isbn || undefined, category, totalCopies })
      } else {
        await createLibraryBook({ branchId: selectedBranchId, title, author, isbn: isbn || undefined, category, totalCopies })
      }
      setShowBookForm(false)
      setEditingBookId(null)
      setBookForm(emptyBookForm)
      setMessage(editingBookId ? 'Book updated successfully.' : 'Book added successfully.')
      await loadLibrary(false)
    } catch (error) {
      console.error('Could not save book:', error)
      setMessage('Could not save the book. Check the API response and your branch permissions.')
    } finally {
      setSaving(false)
    }
  }

  async function issueBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!issueForm.studentId || !issueForm.bookId) {
      setMessage('Select a student and a book.')
      return
    }
    if (issueForm.dueDate < today()) {
      setMessage('The due date cannot be in the past.')
      return
    }

    setSaving(true)
    setMessage('')
    try {
      await issueLibraryBook({ studentId: issueForm.studentId, bookId: issueForm.bookId, dueDate: issueForm.dueDate })
      setIssueForm({ studentId: '', bookId: '', dueDate: dateAfterDays(14) })
      setMessage('Book issued successfully.')
      await loadLibrary(false)
    } catch (error) {
      console.error('Could not issue book:', error)
      setMessage('Could not issue the book. Check availability, student eligibility, and branch permissions.')
    } finally {
      setSaving(false)
    }
  }

  async function returnBook(issueId: string) {
    setSaving(true)
    setMessage('')
    try {
      await returnLibraryBook(issueId)
      setMessage('Book returned successfully.')
      await loadLibrary(false)
    } catch (error) {
      console.error('Could not return book:', error)
      setMessage('Could not return this book. It may already have been returned or you may lack permission.')
    } finally {
      setSaving(false)
    }
  }

  const tabs: Tab[] = ['Books', 'Inventory', 'Issue & Return', 'Overdue']

  return (
    <div className="min-h-full bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-700">School Management</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Library Management</h1>
            <p className="mt-1 text-sm text-gray-500">Manage books, inventory and circulation.</p>
          </div>
          {activeTab === 'Books' && <button onClick={openAddBook} className={buttonClass}>+ Add Book</button>}
        </header>

        {message && (
          <div role="status" className="flex items-start justify-between gap-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="font-medium" aria-label="Dismiss message">×</button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Book titles', dashboard?.totalTitles ?? books.length, 'Unique books in catalogue'],
            ['Total copies', dashboard?.totalCopies ?? 0, 'Across all titles'],
            ['Available copies', dashboard?.availableCopies ?? 0, 'Ready to issue'],
            ['Issued copies', dashboard?.issuedCopies ?? 0, 'Currently on loan'],
          ].map(([label, value, note]) => (
            <div key={String(label)} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">{label}</p>
              <p className="mt-3 text-3xl font-semibold text-gray-900">{value}</p>
              <p className="mt-2 text-xs text-gray-500">{note}</p>
            </div>
          ))}
        </section>

        {showBookForm && (
          <form onSubmit={saveBook} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">{editingBookId ? 'Edit book' : 'Add a book'}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium text-gray-700">Book title *
                <input required className={inputClass} value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} />
              </label>
              <label className="text-sm font-medium text-gray-700">Author *
                <input required className={inputClass} value={bookForm.author} onChange={e => setBookForm({ ...bookForm, author: e.target.value })} />
              </label>
              <label className="text-sm font-medium text-gray-700">ISBN
                <input className={inputClass} value={bookForm.isbn} onChange={e => setBookForm({ ...bookForm, isbn: e.target.value })} />
              </label>
              <label className="text-sm font-medium text-gray-700">Category *
                <input required className={inputClass} value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })} />
              </label>
              <label className="text-sm font-medium text-gray-700">Total copies *
                <input required type="number" min="1" step="1" className={inputClass} value={bookForm.totalCopies} onChange={e => setBookForm({ ...bookForm, totalCopies: e.target.value })} />
              </label>
              {!editingBookId && (
                <label className="text-sm font-medium text-gray-700">Branch *
                  <select required className={inputClass} value={selectedBranchId} onChange={e => setSelectedBranchId(e.target.value)}>
                    <option value="">Select branch</option>
                    {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name} ({branch.code})</option>)}
                  </select>
                </label>
              )}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="submit" className={buttonClass} disabled={saving}>{saving ? 'Saving…' : editingBookId ? 'Save changes' : 'Add book'}</button>
              <button type="button" className={secondaryButtonClass} disabled={saving} onClick={() => { setShowBookForm(false); setEditingBookId(null) }}>Cancel</button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
            <div>
              <h2 className="font-semibold text-gray-900">{activeTab === 'Books' ? 'Library catalogue' : activeTab === 'Inventory' ? 'Book inventory' : activeTab === 'Overdue' ? 'Overdue books' : 'Issue & return'}</h2>
              <p className="mt-1 text-sm text-gray-500">
                {loading ? 'Loading library records…' : activeTab === 'Books' ? `${filteredBooks.length} titles shown` : activeTab === 'Inventory' ? `${inventory.length} titles tracked` : activeTab === 'Overdue' ? `${filteredOverdueIssues.length} overdue issues` : `${filteredIssues.length} active issues`}
              </p>
            </div>
            {(activeTab === 'Books' || activeTab === 'Issue & Return' || activeTab === 'Overdue') && (
              <input aria-label="Search library records" placeholder={activeTab === 'Books' ? 'Search title, author, ISBN...' : 'Search book or student...'} value={activeTab === 'Books' ? search : issueSearch} onChange={e => activeTab === 'Books' ? setSearch(e.target.value) : setIssueSearch(e.target.value)} className={`${inputClass} mt-0 sm:max-w-xs`} />
            )}
          </div>

          <div className="flex flex-wrap gap-1 border-b border-gray-200 px-4 pt-3">
            {tabs.map(tab => (
              <button key={tab} onClick={() => { setActiveTab(tab); setMessage(''); setShowBookForm(false) }} className={`border-b-2 px-3 py-2 text-sm font-medium ${activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
                {tab}
              </button>
            ))}
          </div>

          {loading ? <p className="px-5 py-12 text-center text-sm text-gray-500">Loading library data…</p> : (
            <>
              {activeTab === 'Books' && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Book</th><th className="px-5 py-3">ISBN</th><th className="px-5 py-3">Category</th><th className="px-5 py-3 text-right">Total</th><th className="px-5 py-3 text-right">Available</th><th className="px-5 py-3 text-right">Issued</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredBooks.map(book => <tr key={book.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4"><p className="font-medium text-gray-900">{book.title}</p><p className="mt-1 text-xs text-gray-500">{book.author}</p></td>
                        <td className="px-5 py-4 text-gray-600">{book.isbn || '—'}</td>
                        <td className="px-5 py-4"><span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">{book.category}</span></td>
                        <td className="px-5 py-4 text-right tabular-nums">{book.totalCopies}</td>
                        <td className="px-5 py-4 text-right font-medium text-emerald-700 tabular-nums">{book.availableCopies}</td>
                        <td className="px-5 py-4 text-right tabular-nums">{book.issuedCopies ?? book.totalCopies - book.availableCopies}</td>
                        <td className="px-5 py-4 text-right"><button className="font-medium text-blue-700 hover:underline" onClick={() => openEditBook(book)}>Edit</button></td>
                      </tr>)}
                      {filteredBooks.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-500">No books match your search.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'Inventory' && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Book</th><th className="px-5 py-3">Total copies</th><th className="px-5 py-3">Available</th><th className="px-5 py-3">Issued</th><th className="px-5 py-3">Stock status</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {inventory.map(book => {
                        const issued = book.issuedCopies ?? book.totalCopies - book.availableCopies
                        const empty = book.availableCopies === 0
                        return <tr key={book.id}>
                          <td className="px-5 py-4"><p className="font-medium text-gray-900">{book.title}</p><p className="text-xs text-gray-500">{book.author}</p></td>
                          <td className="px-5 py-4">{book.totalCopies}</td><td className="px-5 py-4">{book.availableCopies}</td><td className="px-5 py-4">{issued}</td>
                          <td className="px-5 py-4"><span className={`rounded px-2 py-1 text-xs font-medium ${empty ? 'bg-red-50 text-red-700' : book.availableCopies <= 2 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{empty ? 'Out of stock' : book.availableCopies <= 2 ? 'Low stock' : 'In stock'}</span></td>
                        </tr>
                      })}
                      {inventory.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">No inventory records found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'Issue & Return' && (
                <div className="space-y-6 p-4">
                  <form onSubmit={issueBook} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <h3 className="font-semibold text-gray-900">Issue a book</h3>
                    <p className="mt-1 text-xs text-gray-500">Choose an active student and an available book. The backend validates eligibility and branch access.</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="text-sm font-medium text-gray-700">Book *
                        <select
                          required
                          className={inputClass}
                          value={issueForm.bookId}
                          onChange={e =>
  setIssueForm({
    ...issueForm,
    bookId: e.target.value,
    studentId: '',
  })
}
                        >
                          <option value="">Select available book</option>
                          {books.filter(book => book.availableCopies > 0).map(book => (
                            <option key={book.id} value={book.id}>
                              {book.title} ({book.availableCopies} available)
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-sm font-medium text-gray-700">Student *
                        <select
  required
  className={inputClass}
  value={issueForm.studentId}
  onChange={e =>
    setIssueForm({ ...issueForm, studentId: e.target.value })
  }
>
  <option value="">
    {issueForm.bookId ? 'Select student' : 'Select a book first'}
  </option>

  {eligibleStudents.map(student => (
    <option key={student.id} value={student.id}>
      {studentLabel(student)} ({student.admissionNumber})
    </option>
  ))}
</select>
                        <span className="mt-1 block text-xs font-normal text-gray-500">
                          Only students assigned to the selected book’s branch can be issued this book. The server validates this when you submit.
                        </span>
                      </label>
                      <label className="text-sm font-medium text-gray-700">Due date *
                        <input required type="date" min={today()} className={inputClass} value={issueForm.dueDate} onChange={e => setIssueForm({ ...issueForm, dueDate: e.target.value })} />
                      </label>
                    </div>
                    <button type="submit" disabled={saving} className={`${buttonClass} mt-4`}>{saving ? 'Processing…' : 'Issue book'}</button>
                  </form>

                  <div>
                    <h3 className="mb-3 font-semibold text-gray-900">Active issues</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Book</th><th className="px-4 py-3">Issued</th><th className="px-4 py-3">Due date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
                        <tbody className="divide-y divide-gray-100">
                          {filteredIssues.map(issue => {
                            const student = issue.student ?? students.find(s => s.id === issue.studentId)
                            const book = issue.book ?? books.find(b => b.id === issue.bookId)
                            const overdue = dateOnly(issue.dueDate) < today()
                            return <tr key={issue.id}>
                              <td className="px-4 py-4"><p className="font-medium text-gray-900">{student ? `${student.firstName} ${student.lastName ?? ''}`.trim() : 'Unknown student'}</p><p className="text-xs text-gray-500">{student && 'admissionNumber' in student ? student.admissionNumber : issue.studentId}</p></td>
                              <td className="px-4 py-4">{book?.title ?? 'Book unavailable'}</td><td className="px-4 py-4">{dateOnly(issue.issuedAt)}</td><td className="px-4 py-4">{dateOnly(issue.dueDate)}</td>
                              <td className="px-4 py-4"><span className={`rounded px-2 py-1 text-xs ${overdue ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{overdue ? 'Overdue' : 'Issued'}</span></td>
                              <td className="px-4 py-4"><button disabled={saving} className={secondaryButtonClass} onClick={() => void returnBook(issue.id)}>Return</button></td>
                            </tr>
                          })}
                          {filteredIssues.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">No active issues found.</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Overdue' && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Book</th><th className="px-5 py-3">Due date</th><th className="px-5 py-3">Days overdue</th><th className="px-5 py-3">Action</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredOverdueIssues.map(issue => {
                        const student = issue.student ?? students.find(s => s.id === issue.studentId)
                        const book = issue.book ?? books.find(b => b.id === issue.bookId)
                        const due = dateOnly(issue.dueDate)
                        const days = Math.max(0, Math.floor((new Date(`${today()}T00:00:00`).getTime() - new Date(`${due}T00:00:00`).getTime()) / 86400000))
                        return <tr key={issue.id}>
                          <td className="px-5 py-4"><p className="font-medium text-gray-900">{student ? `${student.firstName} ${student.lastName ?? ''}`.trim() : 'Unknown student'}</p><p className="text-xs text-gray-500">{student && 'admissionNumber' in student ? student.admissionNumber : issue.studentId}</p></td>
                          <td className="px-5 py-4">{book?.title ?? 'Book unavailable'}</td><td className="px-5 py-4">{due}</td><td className="px-5 py-4 font-medium text-red-700">{days} days</td>
                          <td className="px-5 py-4"><button disabled={saving} className={secondaryButtonClass} onClick={() => void returnBook(issue.id)}>Mark returned</button></td>
                        </tr>
                      })}
                      {filteredOverdueIssues.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-500">No overdue books found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
