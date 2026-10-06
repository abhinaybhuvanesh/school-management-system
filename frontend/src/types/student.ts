export interface Guardian {
  name: string
  relationship: string
  phone: string
  email?: string
}

export interface Student {
  id: string
  admissionNumber: string
  firstName: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  admissionDate?: string
  className: string
  section: string
  status: string
  branchId: string
  academicYearId: string
  guardians?: Guardian[]

  branch?: {
    id: string
    [key: string]: unknown
  }

  academicYear?: {
    id: string
    [key: string]: unknown
  }
}

export interface StudentListPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}