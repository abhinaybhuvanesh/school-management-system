import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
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

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>(emptyForm)
  const [successMessage, setSuccessMessage] = useState('')

  const {
    data,
    isLoading,
    isError,
    error,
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

    onSuccess: (updatedSettings) => {
      setForm({
        companyName: updatedSettings.companyName ?? '',
        supportEmail: updatedSettings.supportEmail ?? '',
        supportPhone: updatedSettings.supportPhone ?? '',
        timezone: updatedSettings.timezone ?? '',
      })

      setSuccessMessage('Settings saved successfully.')

      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)
    },
  })

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setSuccessMessage('')
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSuccessMessage('')
    updateSettings.mutate(form)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="flex min-h-screen">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />

            <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
              <div className="mx-auto max-w-7xl">
                <div className="border-b border-slate-200 pb-6">
                  <p className="text-sm font-medium text-slate-500">
                    Platform management
                  </p>

                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    Settings
                  </h1>
                </div>

                <div className="mt-6 border border-slate-200 bg-white px-6 py-12 text-center">
                  <p className="text-sm text-slate-500">
                    Loading settings...
                  </p>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="flex min-h-screen">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />

            <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
              <div className="mx-auto max-w-7xl">
                <div className="border-b border-slate-200 pb-6">
                  <p className="text-sm font-medium text-slate-500">
                    Platform management
                  </p>

                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    Settings
                  </h1>
                </div>

                <div className="mt-6 border border-red-200 bg-white px-6 py-12 text-center">
                  <p className="text-sm font-medium text-red-700">
                    Failed to load settings
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    {getErrorMessage(error)}
                  </p>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />

          <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
              <div className="border-b border-slate-200 pb-6">
                <p className="text-sm font-medium text-slate-500">
                  Platform management
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Manage platform configuration and support information.
                </p>
              </div>

              <section className="mt-6 border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-5">
                  <h2 className="text-base font-semibold text-slate-950">
                    Platform settings
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Update the platform configuration used across Saanvika.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="grid gap-6 px-6 py-6 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="companyName"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Company Name
                      </label>

                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        value={form.companyName}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="supportEmail"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Support Email
                      </label>

                      <input
                        id="supportEmail"
                        name="supportEmail"
                        type="email"
                        value={form.supportEmail}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="supportPhone"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Support Phone
                      </label>

                      <input
                        id="supportPhone"
                        name="supportPhone"
                        type="tel"
                        value={form.supportPhone}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="timezone"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Timezone
                      </label>

                      <input
                        id="timezone"
                        name="timezone"
                        type="text"
                        value={form.timezone}
                        onChange={handleChange}
                        required
                        placeholder="Asia/Kolkata"
                        className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
                    <div>
                      {successMessage && (
                        <p className="text-sm font-medium text-green-700">
                          {successMessage}
                        </p>
                      )}

                      {updateSettings.isError && (
                        <p className="text-sm font-medium text-red-700">
                          {getErrorMessage(updateSettings.error)}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={updateSettings.isPending}
                      className="border border-slate-900 bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updateSettings.isPending
                        ? 'Saving...'
                        : 'Save Settings'}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}