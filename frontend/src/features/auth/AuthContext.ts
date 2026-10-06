import { createContext } from 'react'
import type { User } from './types'

export interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  signIn: (token: string, user: User) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)