
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/axios'
import { getFeeCategories } from '../../features/fees/feeService'

const suggestedCategories = [
  'Admission Fee',
  'Tuition Fee',
  'Registration Fee',
  'Examination Fee',
  'Laboratory Fee',
  'Library Fee',
  'Transport Fee',
  'Hostel Fee',
  'Sports Fee',
  'Caution Deposit',
  'Miscellaneous Fee',
]

export default function FeeCategoriesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const categoriesQuery = useQuery({
    queryKey: ['fee-categories'],
    queryFn: getFeeCategories,
  })

  const createCategory = useMutation({
    mutationFn: async (categoryName: string) => {
      const response = await api.post('/fees/categories', {
        name: categoryName,
      })
      return response.data
    },
    onSuccess: async () => {
      setName('')
      setError('')
      setMessage('Fee category created successfully.')
      await queryClient.invalidateQueries({
        queryKey: ['fee-categories'],
      })
    },
    onError: (err: unknown) => {
      setMessage('')
      setError(
        isAxiosError(err)
          ? err.response?.data?.message ?? 'Could not create category.'
          : 'Something went wrong. Please try again.',
      )
    },
  })

  const existingNames = new Set(
    (categoriesQuery.data ?? []).map((category) =>
      category.name.trim().toLowerCase(),
    ),
  )

  const missingCategories = suggestedCategories.filter(
    (category) => !existingNames.has(category.toLowerCase()),
  )

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')

    const normalizedName = name.trim()

    if (!normalizedName) {
      setError('Enter a category name.')
      return
    }

    if (existingNames.has(normalizedName.toLowerCase())) {
      setError('This category already exists.')
      return
    }

    createCategory.mutate(normalizedName)
  }

  return (
    <main className="min-h-full bg-slate-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Navigation and page heading */}
        <header>
          <button
            type="button"
            onClick={() => navigate('/school/fees')}
            className="mb-5 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            &larr; Back to Fees
          </button>

          <p className="text-sm font-medium text-blue-700">
            Fees Management
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-slate-950">
            Fee Categories
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage the types of fees your institution collects.
          </p>
        </header>

        {/* Add a category */}
        <section className="border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Add a category
          </h2>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              placeholder="e.g. Examination Fee"
              aria-label="New fee category name"
              className="min-h-11 flex-1 border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
            />

            <button
              type="submit"
              disabled={createCategory.isPending}
              className="min-h-11 border border-blue-800 bg-blue-800 px-5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createCategory.isPending
                ? 'Adding...'
                : 'Add category'}
            </button>
          </form>

          {message && (
            <p role="status" className="mt-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>

        {/* Existing categories */}
        <section className="border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900">
              Existing categories
            </h2>
          </div>

          {categoriesQuery.isLoading ? (
            <p className="p-5 text-sm text-slate-500">
              Loading categories...
            </p>
          ) : categoriesQuery.isError ? (
            <p className="p-5 text-sm text-red-700">
              Could not load categories. Refresh the page to try again.
            </p>
          ) : categoriesQuery.data?.length ? (
            <ul className="divide-y divide-slate-100">
              {categoriesQuery.data.map((category) => (
                <li
                  key={category.id}
                  className="px-5 py-3 text-sm text-slate-800"
                >
                  {category.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-slate-500">
              No categories found.
            </p>
          )}
        </section>

        {/* Suggested categories */}
        <section className="border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">
            Suggested categories
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Select a suggestion to fill the input, then click Add category.
            Suggestions are not added automatically.
          </p>

          {categoriesQuery.isLoading ? null : missingCategories.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {missingCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  disabled={createCategory.isPending}
                  onClick={() => {
                    setName(category)
                    setMessage('')
                    setError('')
                  }}
                  className="border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:border-blue-700 hover:text-blue-800 disabled:opacity-60"
                >
                  {category}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              All suggested categories already exist.
            </p>
          )}
        </section>

      </div>
    </main>
  )
}
