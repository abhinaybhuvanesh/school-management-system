
import { isAxiosError } from 'axios'
import { api } from '../../lib/axios'
import type { LoginFormValues } from './schemas'
import type { LoginResponse, Role } from './types'

export const USE_MOCK =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== 'false'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function mockLogin(values: LoginFormValues): Promise<LoginResponse> {
  await wait(400)

  const email = values.email.trim().toLowerCase()

  if (email === 'demo@school.local' && values.password === 'SchoolDemo@2026') {
    return {
      token: 'local-admin-demo-session',
      user: { id: 'local-admin', email, role: 'SUPER_ADMIN' },
    }
  }

  if (email === 'school@school.local' && values.password === 'SchoolAdmin@2026') {
    return {
      token: 'local-school-demo-session',
      user: { id: 'local-school-admin', email, role: 'BRANCH_ADMIN' },
    }
  }

  throw new Error('Invalid demo email or password.')
}

export async function login(values: LoginFormValues): Promise<LoginResponse> {
  if (USE_MOCK) {
    return mockLogin(values)
  }

  const { data } = await api.post<{
    success: boolean
    data: {
      token: string
      user: {
        id: string
        email: string
        role: string
      }
    }
  }>('/auth/login', values)

  return {
    token: data.data.token,
    user: {
      id: data.data.user.id,
      email: data.data.user.email,
      role: data.data.user.role as Role,
    },
  }
}

export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      'Could not reach the server. Check your connection and try again.'
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Try again.'
}
