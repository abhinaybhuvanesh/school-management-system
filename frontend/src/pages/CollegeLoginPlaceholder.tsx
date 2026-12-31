import { Link } from 'react-router-dom'

export default function CollegeLoginPlaceholder() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="text-2xl font-semibold">School sign in</h1>
      <p className="text-slate-600">This page is being built by Nikhitha.</p>
      <Link to="/login" className="text-sm text-teal-800 hover:underline">
        Back to School Management System sign in
      </Link>
    </main>
  )
}