import { Link } from 'react-router-dom'

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-2xl font-semibold">Privacy Policy</h1>
      <p className="mt-4 text-slate-700">
        This page will be published after Saanvika Software Solutions reviews and approves
        the policy text.
      </p>
      <Link to="/login" className="mt-6 inline-block text-sm text-teal-800 hover:underline">
        Back to sign in
      </Link>
    </main>
  )
}