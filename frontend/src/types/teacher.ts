
export type TeacherStatus = 'ACTIVE' | 'INACTIVE'

export interface Teacher {
  id: string
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  specialization?: string | null
  status: TeacherStatus
  branchId: string
  createdAt: string
  updatedAt: string
}

export interface TeacherListPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface TeacherFilters {
  search: string
  status: 'ALL' | TeacherStatus
  specialization: string
  page: number
  limit: number
}

export interface CreateTeacherInput {
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  specialization?: string
}

export interface UpdateTeacherInput {
  employeeCode?: string
  firstName?: string
  lastName?: string
  phone?: string
  specialization?: string
}
