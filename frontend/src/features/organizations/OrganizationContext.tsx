import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/axios'
import { useAuth } from '../auth/useAuth'

export interface Organization {
  id: string
  name: string
  createdAt?: string
  updatedAt?: string
  _count?: {
    branches: number
  }
}

interface OrganizationsResponse {
  success: boolean
  data: Organization[]
}

interface OrganizationContextValue {
  organizations: Organization[]
  selectedOrganizationId: string
  setSelectedOrganizationId: (id: string) => void
  isSuperAdmin: boolean
  isOrganizationsLoading: boolean
  organizationsError: string | null
  isOrganizationReady: boolean
}

const STORAGE_KEY = 'school_selected_organization_id'

const OrganizationContext =
  createContext<OrganizationContextValue | undefined>(undefined)

export function OrganizationProvider({
  children,
}: {
  children: ReactNode
}) {
  const { user, isAuthenticated } = useAuth()
  const isSuperAdmin = user?.role === 'SUPER_ADMIN'

  const [selectedOrganizationId, setSelectedOrganizationIdState] =
    useState<string>(() => {
      if (typeof window === 'undefined') return ''
      return window.localStorage.getItem(STORAGE_KEY) ?? ''
    })

  const organizationsQuery = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const response =
        await api.get<OrganizationsResponse>('/organizations')

      return response.data.data
    },
    enabled: isAuthenticated && isSuperAdmin,
    staleTime: 5 * 60 * 1000,
  })

  const organizations = organizationsQuery.data ?? (
    isSuperAdmin && user?.id === 'local-admin'
      ? [{ id: '33333333-3333-4333-8333-333333333333', name: 'Demo School Organization' }]
      : []
  )

  useEffect(() => {
    if (!isSuperAdmin || !organizationsQuery.isSuccess) return

    const selectedOrganizationExists = organizations.some(
      (organization) => organization.id === selectedOrganizationId,
    )

    if (selectedOrganizationExists) return

    const nextOrganizationId = organizations[0]?.id ?? ''

    setSelectedOrganizationIdState(nextOrganizationId)

    if (nextOrganizationId) {
      window.localStorage.setItem(STORAGE_KEY, nextOrganizationId)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [
    isSuperAdmin,
    organizations,
    organizationsQuery.isSuccess,
    selectedOrganizationId,
  ])

  const setSelectedOrganizationId = useCallback((id: string) => {
    setSelectedOrganizationIdState(id)

    if (id) {
      window.localStorage.setItem(STORAGE_KEY, id)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const isOrganizationReady =
    !isSuperAdmin ||
    (organizationsQuery.isSuccess &&
      (organizations.length === 0 || Boolean(selectedOrganizationId)))

  const value = useMemo<OrganizationContextValue>(
    () => ({
      organizations,
      selectedOrganizationId,
      setSelectedOrganizationId,
      isSuperAdmin,
      isOrganizationsLoading: organizationsQuery.isLoading,
      organizationsError: organizationsQuery.isError
        ? 'Unable to load organizations. Please try again.'
        : null,
      isOrganizationReady,
    }),
    [
      organizations,
      selectedOrganizationId,
      setSelectedOrganizationId,
      isSuperAdmin,
      organizationsQuery.isLoading,
      organizationsQuery.isError,
      isOrganizationReady,
    ],
  )

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  )
}

export function useOrganization() {
  const context = useContext(OrganizationContext)

  if (!context) {
    throw new Error(
      'useOrganization must be used inside OrganizationProvider',
    )
  }

  return context
}