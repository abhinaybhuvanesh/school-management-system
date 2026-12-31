
import type { Role } from './types'

export function getRoleHome(role: Role): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/dashboard'

    case 'BRANCH_ADMIN':
      return '/school/dashboard'

    case 'TEACHER':
      return '/teacher/dashboard'

    case 'STUDENT':
      return '/student/dashboard'

    case 'PARENT':
      return '/student/dashboard'

    default:
      return '/school/login'
  }
}
