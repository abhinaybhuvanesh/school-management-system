import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate } from 'react-router-dom'
import Button from '../../components/ui/Button'
import FormInput from '../../components/ui/FormInput'
import { loginSchema, type LoginFormValues } from './schemas'
import { USE_MOCK, getErrorMessage } from './authService'
import { useAuth } from './useAuth'
import { useLogin } from './useLogin'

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen flex-col lg:flex-row">

        {/* Desktop brand section */}
        <section className="hidden bg-slate-950 lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:p-12">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/saanvika-logo.png"
                alt="Saanvika Software Solutions"
                className="h-12 w-auto object-contain"
              />

              <span className="text-xl font-semibold tracking-tight text-white">
                Saanvika Software Solutions
              </span>
            </div>

            <div className="mt-24 max-w-md">
              <p className="text-sm font-medium uppercase tracking-wide text-slate-400">
                Platform Administration
              </p>

              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-white">
                Manage your school management platform.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-7 text-slate-400">
                Secure access for authorized Saanvika platform administrators.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-500">
            Saanvika Software Solutions
          </p>
        </section>

        {/* Login section */}
        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">

            {/* Mobile brand */}
            <div className="mb-10 lg:hidden">
              <div className="flex items-center gap-3">
                <img
                  src="/saanvika-logo.png"
                  alt="Saanvika Software Solutions"
                  className="h-10 w-auto object-contain"
                />

                <span className="text-xl font-semibold tracking-tight text-slate-950">
                  Saanvika Software Solutions
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Platform Administration
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                Sign in
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Sign in with your Saanvika administrator account.
              </p>
            </div>

            {USE_MOCK && (
              <div className="mt-6 border border-slate-200 bg-white px-4 py-3">
                <p className="text-xs font-medium text-slate-700">
                  Development mode
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Mock authentication is currently enabled for local
                  development.
                </p>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-8 space-y-5"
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
                    className="text-sm font-medium text-slate-700 hover:text-slate-950"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                }
                {...register('password')}
              />

              {loginMutation.isError && (
                <p
                  role="alert"
                  className="border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-5 text-red-800"
                >
                  {getErrorMessage(loginMutation.error)}
                </p>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <p className="text-sm text-slate-600">
                Part of a school or college?{' '}
                <Link
                  to="/college/login"
                  className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-600"
                >
                  Go to college sign in
                </Link>
              </p>
            </div>

            <footer className="mt-10 flex gap-5 text-xs text-slate-500">
              <Link
                to="/privacy"
                className="hover:text-slate-900"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="hover:text-slate-900"
              >
                Terms and Conditions
              </Link>
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}