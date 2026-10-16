
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import {
  Settings as SettingsIcon,
  Building2,
  Mail,
  Phone,
  Clock,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { api } from '../lib/axios'

interface Settings {
  id: string
  companyName: string
  supportEmail: string
  supportPhone: string
  timezone: string
  createdAt: string
  updatedAt: string
}

interface SettingsResponse {
  success: boolean
  data: Settings
}

interface SettingsForm {
  companyName: string
  supportEmail: string
  supportPhone: string
  timezone: string
}

const emptyForm: SettingsForm = {
  companyName: '',
  supportEmail: '',
  supportPhone: '',
  timezone: '',
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      'Could not save settings. Please try again.'
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}

function formatDate(value?: string) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SettingsField({
  label,
  name,
  value,
  onChange,
  icon: Icon,
  type = 'text',
  placeholder,
  required = true,
  autoComplete,
}: {
  label: string
  name: keyof SettingsForm
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  icon: LucideIcon
  type?: string
  placeholder?: string
  required?: boolean
  autoComplete?: string
}) {
  const inputId = `settings-${name}`

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
          <Icon size={17} strokeWidth={1.8} />
        </div>

        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="min-h-11 w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
        />
      </div>
    </div>
  )
}

function InfoCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string
  value: string
  description: string
  icon: LucideIcon
}) {
  return (
    <div className="border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 break-words text-lg font-semibold text-slate-950">
            {value || 'Not configured'}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-blue-700">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const queryClient = useQueryClient()

  const [form, setForm] = useState<SettingsForm>(emptyForm)
  const [successMessage, setSuccessMessage] = useState('')

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await api.get<SettingsResponse>('/settings')
      return response.data.data
    },
  })

  useEffect(() => {
    if (data) {
      setForm({
        companyName: data.companyName ?? '',
        supportEmail: data.supportEmail ?? '',
        supportPhone: data.supportPhone ?? '',
        timezone: data.timezone ?? '',
      })
    }
  }, [data])

  const updateSettings = useMutation({
    mutationFn: async (values: SettingsForm) => {
      const response = await api.put<SettingsResponse>(
        '/settings',
        values,
      )

      return response.data.data
    },

    onSuccess: async (updatedSettings) => {
      queryClient.setQueryData(['settings'], updatedSettings)

      setForm({
        companyName: updatedSettings.companyName ?? '',
        supportEmail: updatedSettings.supportEmail ?? '',
        supportPhone: updatedSettings.supportPhone ?? '',
        timezone: updatedSettings.timezone ?? '',
      })

      setSuccessMessage('Settings saved successfully.')
    },

    onError: () => {
      setSuccessMessage('')
    },
  })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setSuccessMessage('')
    updateSettings.reset()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSuccessMessage('')
    updateSettings.mutate(form)
  }

  const isSaving = updateSettings.isPending

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1440px]">
              {/* Page header */}
              <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
                    <SettingsIcon size={16} />
                    Platform management
                  </div>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Settings
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Manage platform identity, support contact details,
                    and timezone configuration.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="inline-flex min-h-10 w-fit items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={15}
                    className={isFetching ? 'animate-spin' : ''}
                  />
                  Refresh
                </button>
              </section>

              {/* Loading state */}
{isLoading && (
  <div
    role="status"
    aria-live="polite"
    className="mt-6 flex min-h-64 items-center justify-center border border-slate-200 bg-white px-6 py-14"
  >
    <div className="flex flex-col items-center justify-center">
      <div
        className="h-8 w-8 animate-spin border-2 border-slate-200 border-b-blue-700"
        aria-hidden="true"
      />

      <p className="mt-4 text-sm text-slate-500">
        Loading settings...
      </p>
    </div>
  </div>
)}

              {/* Error state */}
              {isError && !isLoading && (
                <div className="mt-6 border border-red-200 bg-white p-6 sm:p-8">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-red-100 bg-red-50 text-red-700">
                      <AlertCircle size={20} />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Could not load settings
                      </h2>

                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {getErrorMessage(error)}
                      </p>

                      <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        <RefreshCw
                          size={15}
                          className={isFetching ? 'animate-spin' : ''}
                        />
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Settings content */}
              {!isLoading && !isError && data && (
                <>
                  {/* Overview */}
                  <section className="mt-6">
                    <div className="mb-4">
                      <h2 className="text-base font-semibold text-slate-950">
                        Configuration overview
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Current platform settings returned by the backend.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <InfoCard
                        title="Company"
                        value={data.companyName}
                        description="Platform display name"
                        icon={Building2}
                      />

                      <InfoCard
                        title="Support email"
                        value={data.supportEmail}
                        description="Primary support contact"
                        icon={Mail}
                      />

                      <InfoCard
                        title="Timezone"
                        value={data.timezone}
                        description="Platform timezone configuration"
                        icon={Clock}
                      />
                    </div>
                  </section>

                  {/* Settings form */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="flex items-start gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-100 bg-blue-50 text-blue-700">
                        <SettingsIcon size={19} />
                      </div>

                      <div>
                        <h2 className="text-base font-semibold text-slate-950">
                          Platform configuration
                        </h2>

                        <p className="mt-1 text-sm leading-5 text-slate-500">
                          Update the details used across Saanvika.
                          Changes are saved to the backend.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                      <div className="grid gap-x-6 gap-y-5 p-5 sm:p-6 md:grid-cols-2">
                        <SettingsField
                          label="Company name"
                          name="companyName"
                          value={form.companyName}
                          onChange={handleChange}
                          icon={Building2}
                          placeholder="Enter company name"
                          autoComplete="organization"
                        />

                        <SettingsField
                          label="Support email"
                          name="supportEmail"
                          value={form.supportEmail}
                          onChange={handleChange}
                          icon={Mail}
                          type="email"
                          placeholder="support@example.com"
                          autoComplete="email"
                        />

                        <SettingsField
                          label="Support phone"
                          name="supportPhone"
                          value={form.supportPhone}
                          onChange={handleChange}
                          icon={Phone}
                          type="tel"
                          placeholder="Enter support phone number"
                          autoComplete="tel"
                        />

                        <div>
                          <SettingsField
                            label="Timezone"
                            name="timezone"
                            value={form.timezone}
                            onChange={handleChange}
                            icon={Clock}
                            placeholder="Asia/Kolkata"
                          />

                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            Use a valid timezone identifier, such as
                            Asia/Kolkata.
                          </p>
                        </div>
                      </div>

                      {/* Form feedback and actions */}
                      <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div className="min-w-0">
                          {successMessage && (
                            <div
                              role="status"
                              className="flex items-center gap-2 text-sm font-medium text-emerald-700"
                            >
                              <CheckCircle2 size={16} />
                              {successMessage}
                            </div>
                          )}

                          {updateSettings.isError && (
                            <div
                              role="alert"
                              className="flex items-start gap-2 text-sm text-red-700"
                            >
                              <AlertCircle
                                size={16}
                                className="mt-0.5 shrink-0"
                              />
                              <span>
                                {getErrorMessage(updateSettings.error)}
                              </span>
                            </div>
                          )}

                          {!successMessage && !updateSettings.isError && (
                            <p className="text-xs leading-5 text-slate-500">
                              Review your changes before saving.
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={isSaving}
                          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isSaving ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Save size={16} />
                          )}

                          {isSaving ? 'Saving settings...' : 'Save settings'}
                        </button>
                      </div>
                    </form>
                  </section>

                  {/* Configuration details */}
                  <section className="mt-6 border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
                      <h2 className="text-base font-semibold text-slate-950">
                        Configuration details
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Metadata associated with this settings record.
                      </p>
                    </div>

                    <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                          <CalendarDays size={14} />
                          Created
                        </div>

                        <p className="mt-2 text-sm font-medium text-slate-800">
                          {formatDate(data.createdAt)}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                          <RefreshCw size={14} />
                          Last updated
                        </div>

                        <p className="mt-2 text-sm font-medium text-slate-800">
                          {formatDate(data.updatedAt)}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                          <ShieldCheck size={14} />
                          Settings record ID
                        </div>

                        <p className="mt-2 break-all font-mono text-xs text-slate-600">
                          {data.id}
                        </p>
                      </div>
                    </div>
                  </section>

                  <p className="mt-4 pb-3 text-xs leading-5 text-slate-400">
                    Settings are loaded and saved through the Saanvika
                    backend. Only the configuration fields exposed by this
                    page can be changed here.
                  </p>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
