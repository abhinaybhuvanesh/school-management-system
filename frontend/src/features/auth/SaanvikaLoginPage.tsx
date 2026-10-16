
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate } from 'react-router-dom'
import Button from '../../components/ui/Button'
import FormInput from '../../components/ui/FormInput'
import { loginSchema, type LoginFormValues } from './schemas'
import { USE_MOCK, getErrorMessage } from './authService'
import { useAuth } from './useAuth'
import { useLogin } from './useLogin'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565C0]'

const focusRingLight =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function Eyebrow({
  children,
  tone = 'blue',
}: {
  children: ReactNode
  tone?: 'blue' | 'muted'
}) {
  const color = tone === 'blue' ? 'text-[#1565C0]' : 'text-[#64748B]'

  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${color}`}>
      {children}
    </p>
  )
}

function ShieldIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3 19 6v5c0 4.7-3 8-7 10-4-2-7-5.3-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export default function SaanvikaLoginPage() {
  const { isAuthenticated } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values)
  }

  return (
    <main className="min-h-screen bg-white font-sans text-[#0F1A2A] antialiased lg:grid lg:grid-cols-[0.92fr_1.08fr]">
      {/* Left panel: matching Institution Registration */}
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

        <Link
          to="/"
          aria-label="Saanvika Software Solutions home"
          className={`relative z-10 flex w-fit items-center gap-3 ${focusRingLight}`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-white">
            <img
              src="/saanvika-logo.png"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9 object-contain"
            />
          </span>

          <span className="text-base font-semibold tracking-tight text-white">
            Saanvika{' '}
            <span className="font-normal text-blue-200">
              Software Solutions
            </span>
          </span>
        </Link>

        <div className="relative z-10 my-auto py-12 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
            Platform administration
          </p>

          <h1 className="mt-5 max-w-xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-[52px]">
            Manage your school management platform.
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-blue-100 sm:text-base">
            Secure access for authorised Saanvika platform administrators.
            Institution operations remain separate from platform
            administration.
          </p>

          <div className="mt-9 space-y-5">
            {[
              'Secure administrator access',
              'Manage institution operations',
              'Keep platform administration organised',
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
              Only authorised administrators can access this portal. Schools
              and colleges can submit their institution details for review.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-blue-200">
          <ShieldIcon className="h-4 w-4" />
          Saanvika Software Solutions
        </div>
      </section>

      {/* Right panel: same proportions and styling as registration */}
      <section className="flex min-h-screen flex-col justify-center bg-white px-6 py-10 sm:px-10 lg:px-12 lg:py-12 xl:px-20">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-8 flex items-center justify-between gap-4">
            <Eyebrow tone="blue">Get started</Eyebrow>

            <Link
              to="/"
              className={`text-sm font-medium text-slate-500 transition hover:text-[#154A9B] ${focusRing}`}
            >
              Back to home
            </Link>
          </div>

          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
              Sign in
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in with your Saanvika administrator account.
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100" />

          {USE_MOCK && (
            <div className="mt-6 border border-[#D8E4F0] bg-[#F5F9FE] px-4 py-3">
              <p className="text-[12px] font-semibold text-[#0F1A2A]">
                Development mode
              </p>
              <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                Mock authentication is currently enabled for local
                development.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-5"
          >
            <FormInput
              label="Email address"
              type="email"
              autoComplete="username"
              placeholder="name@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <FormInput
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              error={errors.password?.message}
              labelAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`text-[12px] font-medium text-[#64748B] transition-colors hover:text-[#1565C0] ${focusRing}`}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              }
              {...register('password')}
            />

            {loginMutation.isError && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {getErrorMessage(loginMutation.error)}
              </p>
            )}

            <Button
              type="submit"
              className="w-full !rounded-md !bg-[#1966C5] py-3.5 text-sm font-semibold text-white transition hover:!bg-[#154A9B] focus:!ring-2 focus:!ring-blue-300 focus:!ring-offset-2"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-8 border-t border-slate-100 pt-5">
            <p className="text-sm leading-6 text-slate-600">
              Represent a school or college?{' '}
              <Link
                to="/register-institution"
                className={`font-medium text-[#1565C0] underline-offset-2 hover:underline ${focusRing}`}
              >
                Register your institution
              </Link>
            </p>
          </div>

          <footer className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 pt-5 text-xs text-slate-400">
            <Link
              to="/privacy"
              className={`transition-colors hover:text-[#154A9B] ${focusRing}`}
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className={`transition-colors hover:text-[#154A9B] ${focusRing}`}
            >
              Terms and Conditions
            </Link>
          </footer>
        </div>
      </section>
    </main>
  )
}
