import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/axios'

type RegistrationForm = {
  institutionName: string
  institutionType: string
  contactPerson: string
  email: string
  phone: string
  address: string
}

const initialForm: RegistrationForm = {
  institutionName: '',
  institutionType: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
}

export default function InstitutionRegistrationPage() {
  const [form, setForm] = useState<RegistrationForm>(initialForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function updateField(field: keyof RegistrationForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccess(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess(false)

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (!/^[0-9+\s()-]{10,20}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/institution-registrations', {
        ...form,
        institutionName: form.institutionName.trim(),
        institutionType: form.institutionType,
        contactPerson: form.contactPerson.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      })

      setSuccess(true)
      setForm(initialForm)
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const response = (
          err as { response?: { data?: { message?: string } } }
        ).response

        setError(
          response?.data?.message ??
            'Registration failed. Please check your details and try again.',
        )
      } else {
        setError(
          'Unable to connect to the server. Please ensure the backend is running.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1B66C9] focus:ring-2 focus:ring-blue-100'

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[0.92fr_1.08fr]">
      {/* Left blue panel: matches the School Management System login page */}
      <section className="relative flex min-h-[380px] flex-col overflow-hidden bg-gradient-to-br from-[#1954A8] via-[#154A9B] to-[#10366F] px-7 py-7 text-white sm:px-10 sm:py-9 lg:min-h-screen lg:px-14 lg:py-10 xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        <Link to="/" className="relative z-10 flex w-fit items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-white">
            <img
              src="/school-management-logo.svg"
              alt="School Management System logo"
              className="h-9 w-9 object-contain"
            />
          </span>
          <span className="text-base font-semibold tracking-tight">
            School Management System{' '}
            <span className="font-normal text-blue-200">

            </span>
          </span>
        </Link>

        <div className="relative z-10 my-auto py-12 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
            Institution onboarding
          </p>

          <h1 className="mt-5 max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl xl:text-[52px]">
            Bring your institution onto School Management System.
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-blue-100 sm:text-base">
            Register your school to begin onboarding. Our team will
            review your application before account setup proceeds.
          </p>

          <div className="mt-9 space-y-5">
            {[
              'Share your institution details',
              'Submit your application for review',
              'Receive updates after review',
            ].map((item, index) => (
              <div key={item} className="flex items-center gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <p className="text-sm text-blue-50">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 max-w-lg border-t border-white/20 pt-5">
            <p className="text-xs leading-6 text-blue-200 sm:text-sm">
              Your institution details will be reviewed before account setup.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-blue-200">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path
              d="M12 3 19 6v5c0 4.7-3 8-7 10-4-2-7-5.3-7-10V6l7-3Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="m9 12 2 2 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          School Management System
        </div>
      </section>

      {/* Right white panel: full-height form, not a centered card */}
      <section className="flex min-h-screen flex-col bg-white px-6 py-10 sm:px-10 lg:justify-center lg:px-12 lg:py-12 xl:px-20">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-8 flex items-center justify-between gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#154A9B]">
              Get started
            </p>
            <Link
              to="/"
              className="text-sm font-medium text-slate-500 transition hover:text-[#154A9B]"
            >
              Back to home
            </Link>
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
            Institution details
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Complete the details below to submit your institution for review.
          </p>

          <div className="mt-6 border-t border-slate-100" />

          {success ? (
            <div
              role="status"
              className="mt-8 border border-green-200 bg-green-50 p-5"
            >
              <h3 className="font-semibold text-green-900">
                Registration submitted successfully
              </h3>
              <p className="mt-2 text-sm leading-6 text-green-800">
                Your application has been submitted for review. Our team will
                review your institution details before setup proceeds.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false)
                  setError('')
                }}
                className="mt-4 text-sm font-semibold text-[#154A9B] hover:underline"
              >
                Register another institution
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="institutionName"
                  className="text-sm font-medium text-slate-700"
                >
                  Institution name *
                </label>
                <input
                  id="institutionName"
                  name="institutionName"
                  className={inputClass}
                  placeholder="e.g. ABC Public School"
                  value={form.institutionName}
                  onChange={(e) =>
                    updateField('institutionName', e.target.value)
                  }
                  required
                  maxLength={150}
                />
              </div>

              <div>
                <label
                  htmlFor="institutionType"
                  className="text-sm font-medium text-slate-700"
                >
                  Institution type *
                </label>
                <select
                  id="institutionType"
                  name="institutionType"
                  className={inputClass}
                  value={form.institutionType}
                  onChange={(e) =>
                    updateField('institutionType', e.target.value)
                  }
                  required
                >
                  <option value="">Select institution type</option>
                  <option value="SCHOOL">School</option>
                  <option value="COLLEGE">School</option>
                  <option value="UNIVERSITY">University</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contactPerson"
                  className="text-sm font-medium text-slate-700"
                >
                  Contact person's full name *
                </label>
                <input
                  id="contactPerson"
                  name="contactPerson"
                  className={inputClass}
                  placeholder="Enter full name"
                  value={form.contactPerson}
                  onChange={(e) =>
                    updateField('contactPerson', e.target.value)
                  }
                  required
                  maxLength={120}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-slate-700"
                  >
                    Official email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={inputClass}
                    placeholder="name@institution.edu"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    required
                    maxLength={254}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="text-sm font-medium text-slate-700"
                  >
                    Phone number *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className={inputClass}
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    required
                    maxLength={20}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="text-sm font-medium text-slate-700"
                >
                  Institution address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  className={inputClass}
                  placeholder="Street, city, state and PIN code"
                  rows={3}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  required
                  maxLength={500}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#1966C5] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#154A9B] focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting registration...' : 'Submit registration'}
              </button>

              <p className="text-center text-xs leading-5 text-slate-500">
                Your application will require review before institution setup.
              </p>
            </form>
          )}

          <div className="mt-8 flex gap-6 border-t border-slate-100 pt-5 text-xs text-slate-400">
            <span>Privacy Policy</span>
            <span>Terms and Conditions</span>
          </div>
        </div>
      </section>
    </main>
  )
}
